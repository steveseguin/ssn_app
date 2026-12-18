// Isolate the M1 operator and its runtime from Electron. Only the bundled,
// rewritten Kokoro model is accepted. No paths or commands from the renderer.
#include "kokoro-stft.h"
#include "onnxruntime_cxx_api.h"
#include <CommonCrypto/CommonDigest.h>
#include <array>
#include <cstdio>
#include <cstdlib>
#include <stdexcept>
#include <thread>

namespace {
void require(bool condition) {
	if (!condition) throw std::runtime_error("Unexpected Kokoro input");
}

struct Kernel : KokoroStft {
	OrtStatusPtr ComputeV2(OrtKernelContext* context) noexcept {
		try {
			Ort::KernelContext c(context);
			const auto signal = c.GetInput(0), hop = c.GetInput(1), window = c.GetInput(2), width = c.GetInput(3);
			const auto dims = signal.GetTensorTypeAndShapeInfo().GetShape();
			require(dims.size() == 2 && dims[0] == 1 && dims[1] >= 20 && dims[1] <= 5000000);
			require(window.GetTensorTypeAndShapeInfo().GetElementCount() == 20);
			require(hop.GetTensorTypeAndShapeInfo().GetElementCount() == 1 && *hop.GetTensorData<int64_t>() == 5);
			require(width.GetTensorTypeAndShapeInfo().GetElementCount() == 1 && *width.GetTensorData<int64_t>() == 20);
			const int frames = 1 + (dims[1] - 20) / 5;
			const int64_t shape[] = {1, frames, 11, 2};
			auto output = c.GetOutput(0, shape, 4);
			transform(signal.GetTensorData<float>(), window.GetTensorData<float>(),
				output.GetTensorMutableData<float>(), frames);
			return nullptr;
		} catch (...) {
			return Ort::GetApi().CreateStatus(ORT_FAIL, "Invalid Kokoro transform");
		}
	}
};

struct Operator : Ort::CustomOpBase<Operator, Kernel, true> {
	const char* GetName() const { return "KokoroSTFT"; }
	size_t GetInputTypeCount() const { return 4; }
	size_t GetOutputTypeCount() const { return 1; }
	ONNXTensorElementDataType GetInputType(size_t index) const {
		return index % 2 ? ONNX_TENSOR_ELEMENT_DATA_TYPE_INT64 : ONNX_TENSOR_ELEMENT_DATA_TYPE_FLOAT;
	}
	ONNXTensorElementDataType GetOutputType(size_t) const { return ONNX_TENSOR_ELEMENT_DATA_TYPE_FLOAT; }
	OrtStatusPtr CreateKernelV2(const OrtApi&, const OrtKernelInfo*, void** out) const noexcept {
		*out = new (std::nothrow) Kernel;
		return *out ? nullptr : Ort::GetApi().CreateStatus(ORT_FAIL, "Cannot allocate Kokoro transform");
	}
};

void readExact(void* data, size_t size) {
	// EOF also handles a parent that exited in the middle of an inference.
	if (std::fread(data, 1, size, stdin) != size) std::_Exit(0);
}

void writeResult(uint32_t count, const float* data = nullptr) {
	unsigned char digest[CC_SHA256_DIGEST_LENGTH];
	if (data) CC_SHA256(data, count * sizeof(float), digest);
	if (std::fwrite(&count, sizeof(count), 1, stdout) != 1 ||
		(data && std::fwrite(data, sizeof(float), count, stdout) != count) ||
		(data && std::fwrite(digest, 1, sizeof(digest), stdout) != sizeof(digest)) ||
		std::fflush(stdout) != 0) std::_Exit(1);
}

Ort::Session load(Ort::Env& env, Ort::CustomOpDomain& domain) {
	require(std::strcmp(OrtGetApiBase()->GetVersionString(), "1.21.0") == 0);
	// SHA-256 after the pinned weight layout and custom operator rewrite.
	const unsigned char expected[] = {
		0xac,0xc1,0x1b,0x3d,0x5b,0x84,0x27,0x51,0xca,0xc1,0xd8,0xad,0xc3,0x37,0xb8,0x6b,
		0xa5,0x87,0x85,0xd3,0x2e,0x5d,0xac,0x7f,0x19,0x3a,0x32,0x34,0x53,0x2c,0x5f,0xcb
	};
	std::vector<unsigned char> graph(92406522);
	readExact(graph.data(), graph.size());
	unsigned char digest[CC_SHA256_DIGEST_LENGTH];
	CC_SHA256(graph.data(), graph.size(), digest);
	require(!std::memcmp(digest, expected, sizeof(digest)));
	Ort::SessionOptions options;
	options.SetGraphOptimizationLevel(ORT_DISABLE_ALL);
	options.AddConfigEntry("session.intra_op.allow_spinning", "0");
	options.AddConfigEntry("session.inter_op.allow_spinning", "0");
	options.Add(domain);
	return Ort::Session(env, graph.data(), graph.size(), options);
}

struct Request {
	Ort::RunOptions options;
	std::vector<int64_t> ids;
	std::array<float, 256> style;
	float speed;

	void run(Ort::Session& session) {
		const auto memory = Ort::MemoryInfo::CreateCpu(OrtArenaAllocator, OrtMemTypeDefault);
		const int64_t seq[] = {1, int64_t(ids.size())}, voice[] = {1, 256}, rate[] = {1};
		Ort::Value inputs[] = {
			Ort::Value::CreateTensor<int64_t>(memory, ids.data(), ids.size(), seq, 2),
			Ort::Value::CreateTensor<float>(memory, style.data(), style.size(), voice, 2),
			Ort::Value::CreateTensor<float>(memory, &speed, 1, rate, 1)
		};
		const char* names[] = {"input_ids", "style", "speed"};
		const char* outputs[] = {"waveform"};
		auto result = session.Run(options, names, inputs, 3, outputs, 1);
		const auto shape = result.at(0).GetTensorTypeAndShapeInfo().GetShape();
		require(shape.size() == 2 && shape[0] == 1 && shape[1] > 0 && shape[1] <= 5000000);
		writeResult(shape[1], result[0].GetTensorData<float>());
	}
};
} // namespace

int main() {
	try {
		Ort::Env env(ORT_LOGGING_LEVEL_ERROR, "Kokoro");
		Operator op;
		Ort::CustomOpDomain domain("ssapp.kokoro");
		domain.Add(&op);
		auto session = load(env, domain);
		writeResult(0x53534e02); // Ready, protocol v2 with SHA-256 on each waveform.
		// stdin is ordered. A zero count interrupts only the preceding request.
		// Never reuse its run options, even if the interrupt raced with completion.
		std::unique_ptr<Request> request;
		std::thread inference;
		for (;;) {
			uint32_t count;
			readExact(&count, sizeof(count));
			if (!count) {
				if (request) request->options.SetTerminate();
				continue;
			}
			if (count > 512) std::_Exit(1);
			if (inference.joinable()) inference.join();
			request = std::make_unique<Request>();
			request->ids.resize(count);
			readExact(&request->speed, sizeof(float));
			readExact(request->style.data(), 256 * sizeof(float));
			readExact(request->ids.data(), count * sizeof(int64_t));
			inference = std::thread([&session, job = request.get()] {
				try {
					job->run(session);
				} catch (...) {
					// The parent accepts an empty result only for its own cancellation.
					writeResult(0);
				}
			});
		}
	} catch (...) {
		return 1;
	}
}
