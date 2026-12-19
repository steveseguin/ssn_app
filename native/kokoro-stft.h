#pragma once

#include <arm_neon.h>
#include <cmath>
#include <cstring>

// The bundled Kokoro graph uses a real, one-sided 20-point STFT at stride 5.
// Match ORT 1.21.0's Bluestein transform, including its float rounding order.
// Each NEON lane processes an independent frame. Compile with -ffp-contract=off.
class KokoroStft {
	using Vector = float32x4_t;
	struct Complex { Vector real, imag; };
	Complex roots[64], chirp[20], spectrum[64]{};

	static Complex multiply(Complex a, Complex b) {
		return {a.real * b.real - a.imag * b.imag, a.real * b.imag + a.imag * b.real};
	}

	static Complex phase(float angle) {
		return {vdupq_n_f32(cosf(angle)), vdupq_n_f32(sinf(angle))};
	}

	static unsigned reverse(unsigned index) {
		return __builtin_bitreverse32(index) >> 26;
	}

	template<int Half = 1>
	void fft(Complex* values) const {
		for (int block = 0; block < 64; block += 2 * Half) {
			for (int j = 0; j < Half; ++j) {
				const int i = block + j, angle = j * (32 / Half);
				const Complex a = values[i], b = values[i + Half];
				const Complex c = multiply(roots[angle], b), d = multiply(roots[angle + 32], b);
				values[i] = {a.real + c.real, a.imag + c.imag};
				values[i + Half] = {a.real + d.real, a.imag + d.imag};
			}
		}
		if constexpr (Half < 32) fft<Half * 2>(values);
	}

public:
	KokoroStft() {
		for (int i = 0; i < 64; ++i) roots[i] = phase(-float(M_PI) / 32 * i);
		for (int i = 0; i < 20; ++i) {
			chirp[i] = phase(-float(M_PI) * i * i / 20);
			spectrum[reverse(i)] = {chirp[i].real, -chirp[i].imag};
			if (i) spectrum[reverse(64 - i)] = spectrum[reverse(i)];
		}
		fft(spectrum);
	}

	void transform(const float* input, const float* window, float* output, int frames) const {
		for (int i = 0; i < frames; i += 4) {
			Complex a[64]{}, b[64];
			const float* samples = input + i * 5;
			// Only unused lanes are padded. Never read past the final complete window.
			float tail[35]{};
			if (frames - i < 4) {
				std::memcpy(tail, samples, sizeof(float) * (20 + 5 * (frames - i - 1)));
				samples = tail;
			}
			for (int j = 0; j < 20; ++j) {
				Vector data = {samples[j], samples[j + 5], samples[j + 10], samples[j + 15]};
				const Vector weight = vdupq_n_f32(window[j]);
				a[reverse(j)] = multiply({data * weight, vdupq_n_f32(0.f) * weight}, chirp[j]);
			}
			fft(a);
			for (int j = 0; j < 64; ++j) b[reverse(j)] = multiply(a[j], spectrum[j]);
			fft(b);
			for (int j = 0; j < 11; ++j) {
				const Complex v = b[(64 - j) % 64];
				const Complex result = multiply({v.real * (1.f / 64), v.imag * (1.f / 64)}, chirp[j]);
				for (int lane = 0; lane < 4 && i + lane < frames; ++lane) {
					output[(i + lane) * 22 + j * 2] = result.real[lane];
					output[(i + lane) * 22 + j * 2 + 1] = result.imag[lane];
				}
			}
		}
	}
};
