'use strict';

const fs = require('fs');
const path = require('path');
const { createHash } = require('crypto');
const { execFile } = require('child_process');
const { promisify } = require('util');
const { signedMessage, verifySignature, policyFields, policyMessage, formatPolicy } =
	require('./resources/desktop-update-signature');

const execFileAsync = promisify(execFile);
const DEFAULT_TIMEOUT_MS = 10 * 60 * 1000;
const ENV_FILES = ['build-config.env', 'electron-builder.env'];

function loadLocalEnvFiles() {
	for (const envFile of ENV_FILES) {
		const envPath = path.join(__dirname, envFile);
		if (!fs.existsSync(envPath)) continue;

		const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
		for (const line of lines) {
			const trimmed = line.trim();
			if (!trimmed || trimmed.startsWith('#')) continue;

			const match = /^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(trimmed);
			if (!match) continue;

			const name = match[1];
			let value = match[2].trim();
			if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
				value = value.slice(1, -1);
			}

			if (!process.env[name]) {
				process.env[name] = value;
			}
		}
	}
}

function resolveCertificateFile(certificateFile) {
	if (!certificateFile || typeof certificateFile !== 'string') return null;
	if (path.isAbsolute(certificateFile) && fs.existsSync(certificateFile)) return certificateFile;

	const projectRelativePath = path.resolve(__dirname, certificateFile);
	if (fs.existsSync(projectRelativePath)) return projectRelativePath;

	const cwdRelativePath = path.resolve(process.cwd(), certificateFile);
	if (fs.existsSync(cwdRelativePath)) return cwdRelativePath;

	return null;
}

function getPassword(configuration) {
	return configuration?.cscInfo?.password || process.env.WIN_CSC_KEY_PASSWORD || process.env.CSC_KEY_PASSWORD || '';
}

function sanitizeOutput(value, password) {
	let sanitized = String(value || '');
	if (password) {
		sanitized = sanitized.split(password).join('***');
	}
	return sanitized.trim();
}

async function runSignTool(toolPath, args, toolEnv, password) {
	const timeout = Number.parseInt(process.env.SIGNTOOL_TIMEOUT, 10) || DEFAULT_TIMEOUT_MS;

	try {
		await execFileAsync(toolPath, args, {
			cwd: __dirname,
			env: { ...process.env, ...(toolEnv || {}) },
			timeout,
			windowsHide: true,
			maxBuffer: 1024 * 1024 * 10,
		});
	} catch (error) {
		const stdout = sanitizeOutput(error.stdout, password);
		const stderr = sanitizeOutput(error.stderr, password);
		const details = [stdout, stderr].filter(Boolean).join('\n');
		throw new Error(`signtool failed for ${path.basename(args[args.length - 1])}${details ? `\n${details}` : ''}`);
	}
}

// Sign the final, timestamped NSIS bytes using the same Windows signing key.
// The detached signature binds the release version as well as the file digest.
async function signUpdate(installer, version, certificateFile, password) {
	const hash = createHash('sha256');
	for await (const chunk of fs.createReadStream(installer)) hash.update(chunk);
	const digest = 'sha256:' + hash.digest('hex');
	return { digest, signature: await signMessage(signedMessage(version, digest), certificateFile, password) };
}

async function signMessage(message, certificateFile, password) {
	const script = [
		"$ErrorActionPreference = 'Stop'",
		'$flags = [Security.Cryptography.X509Certificates.X509KeyStorageFlags]::EphemeralKeySet',
		'$cert = [Security.Cryptography.X509Certificates.X509Certificate2]::new($env:SSAPP_PFX, $env:SSAPP_PASSWORD, $flags)',
		'$rsa = [Security.Cryptography.X509Certificates.RSACertificateExtensions]::GetRSAPrivateKey($cert)',
		'$data = [Convert]::FromBase64String($env:SSAPP_UPDATE_MESSAGE)',
		'$signature = $rsa.SignData($data, [Security.Cryptography.HashAlgorithmName]::SHA256, [Security.Cryptography.RSASignaturePadding]::Pkcs1)',
		'[Convert]::ToBase64String($signature)',
	].join('\n');
	const powershell = path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
	const { stdout } = await execFileAsync(powershell, ['-NoProfile', '-NonInteractive', '-Command', script], {
		windowsHide: true, timeout: 30000,
		env: { ...process.env, SSAPP_PFX: certificateFile, SSAPP_PASSWORD: password,
			SSAPP_UPDATE_MESSAGE: message.toString('base64') },
	});
	return Buffer.from(stdout.trim(), 'base64');
}

exports.signUpdate = signUpdate;
exports.signPolicy = async function(details, certificateFile, password) {
	loadLocalEnvFiles();
	const file = certificateFile || resolveCertificateFile(process.env.SSAPP_SIGNING_CERT || 'certs/socialstream.pfx');
	const secret = password || getPassword();
	if (!file || !secret) throw Error('Windows signing certificate and password required');
	const fields = policyFields(details);
	return formatPolicy(fields, await signMessage(policyMessage(fields, details.macArch), file, secret), details.macArch);
};

exports.default = async function(configuration, packager) {
	loadLocalEnvFiles();

	const setup = /^socialstreamninja-setup-(\d+\.\d+\.\d+)\.exe$/i.exec(path.basename(configuration?.path || ''));
	if (setup) await fs.promises.rm(configuration.path + '.sig', { force: true });

	const certificateFile = resolveCertificateFile(configuration?.cscInfo?.file || 'certs/socialstream.pfx');
	if (!certificateFile) {
		console.log('  * skipping signing  reason=certificate not found at certs/socialstream.pfx');
		return false;
	}

	const password = getPassword(configuration);
	if (!password) {
		console.log('  * skipping signing  reason=WIN_CSC_KEY_PASSWORD not set');
		return false;
	}

	if (!configuration?.path || typeof configuration.computeSignToolArgs !== 'function') {
		throw new Error('Invalid signing configuration from electron-builder');
	}

	configuration.cscInfo = {
		...(configuration.cscInfo || {}),
		file: certificateFile,
		password,
	};

	const isWin = process.platform === 'win32';
	const { getSignToolPath } = require('app-builder-lib/out/toolsets/windows');
	const winCodeSign = packager?.config?.toolsets?.winCodeSign;
	const toolInfo = await getSignToolPath(winCodeSign, isWin);
	const args = configuration.computeSignToolArgs(isWin);

	console.log(`  * signing         file=${configuration.path} certificateFile=${path.relative(__dirname, certificateFile)}`);
	await runSignTool(toolInfo.path, args, toolInfo.env, password);
	if (isWin && setup) {
		const { signature, digest } = await signUpdate(configuration.path, setup[1], certificateFile, password);
		if (verifySignature(setup[1], digest, signature)) {
			await fs.promises.writeFile(configuration.path + '.sig', signature);
		} else {
			console.warn('Windows build uses a different signing key. Automatic updates will be unavailable.');
		}
	}
	return true;
};
