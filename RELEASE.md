# Release Guide

## Critical Rules

- Do not create git tags in this repository (`ssapp` / `ssn_app`).
- Do not publish GitHub releases in `steveseguin/ssn_app`.
- This repository builds the desktop wrapper binary, but the Social Stream Ninja project home is `steveseguin/social_stream`.
- App release tags and release artifacts belong in `steveseguin/social_stream`.
- Create new GitHub releases as **pre-releases**. Steve will promote them to full releases when ready.
- New releases in `steveseguin/social_stream` are immutable, including prereleases. Keep them in draft until every intended Windows, Linux and Mac download is attached and verified. After publication you can edit the notes and prerelease flag, but you cannot add or replace files.
- If Steve says to "ship a release", confirm the target and scope before creating tags, releases, or uploading artifacts.

## Repository Roles

- `C:\Users\steve\Code\ssapp` / `steveseguin/ssn_app`: desktop Electron wrapper source and build repo.
- `C:\Users\steve\Code\social_stream` / `steveseguin/social_stream`: main Social Stream Ninja project, public release home, and release-download target.

## Manual Numbered Pre-Release Runbook

Use this checklist for a numbered Windows/Linux pre-release. Replace `0.4.12` with the requested version.

### 1. Confirm the release

- Confirm the version and the `steveseguin/social_stream` target with Steve.
- Read this entire file before changing versions, building, tagging, or publishing.
- Check that the version does not already have a release or tag:

```powershell
gh release view v0.4.12 -R steveseguin/social_stream
git ls-remote --tags https://github.com/steveseguin/social_stream.git refs/tags/v0.4.12
```

- Review recent `steveseguin/social_stream` release names, notes, and assets:

```powershell
gh release list -R steveseguin/social_stream --limit 10
gh release view v<previous-version> -R steveseguin/social_stream
```

### 2. Prepare both repositories

- The Social Stream Ninja changes being released must be committed and pushed to `social_stream/beta`.
- Follow `social_stream/AGENTS.md` exactly when pushing that repository.
- Bump the version in `ssapp/package.json`. Update the lockfile too if it is tracked.
- Commit and push the SSApp version bump directly to `ssapp/main`.
- Never create the application release tag in `ssapp`.
- Confirm both repositories have no uncommitted files before building.

### 3. Run relevant tests

- Run the tests related to the changed code before packaging.
- Every fallback update/build checks local script, stylesheet, image, and data references against the bundle allowlist. A missing dependency blocks the build before replacing the generated bundle. Run `npm run check:fallback-dependencies` against the sibling Social Stream Ninja checkout (or `SSN_SOCIALSTREAM_SOURCE`) to check early.
- Run `npm run test:fallback-dependencies` for the guard's negative cases. Literal references are checked; computed paths and optional downloaded voice/model files still require functional coverage.
- Run `npm run test:offline-assets:e2e` and `npm run test:source-mirrors:e2e`. They use isolated profiles and real SSApp windows to test offline features, reloads, mirror outages, invalid responses, timeouts, and cached-script recovery. Without `SSAPP_TEST_APP`, the asset test stages the build allowlist from the sibling Social Stream Ninja checkout.
- Run `npm run test:emotes:e2e` for both rich and text-only modes, including a blocked sanitizer request and reloads. Unicode emoji and plain-text emote names must survive. Set `SSAPP_TEST_EXECUTABLE` to a built executable and `SSAPP_TEST_BUNDLED=1` to exercise its bundled sources; omit the latter when checking an older binary against corrected source files.
- Run `npm run test:startup-outage:e2e` for normal startup with requests blocked before initialization, restored connectivity, missing/stalled sanitizer scripts, message capture without duplicates, and an offline restart preserving the session. This starts the real source app through a transport-only test bootstrap, without forcing local assets. CI can serve fixture responses through the bundled-asset bridge when no sibling source checkout exists.
- Before uploading Windows artifacts, set `SSAPP_TEST_APP` to the absolute `dist/win-unpacked/socialstream.exe` path and run the offline-assets and source-mirrors tests against the package, plus the bundled emote checks above. The Windows release workflow enforces these tests and the source startup-outage test. `npm run test:linux-package -- <AppImage>` includes the packaged offline, mirror, and emote tests for Linux.
- For TikTok replay/flood changes, run at least:

```powershell
node tests/tiktok/dedupe-replay-regression.js
node tests/tiktok/event-capture-regression.js
npm run test:tiktok-dom-replay
```

- A title saying the build is untested does not replace basic build and regression checks. It means the package has not completed broad real-world user testing.

### 4. Create a safe artifact folder

Both platform prebuilds clean `dist/`. Copy the Windows files elsewhere before starting Linux.

```powershell
$version = "0.4.12"
$socialStreamSha = git -C ..\social_stream rev-parse HEAD
if ($LASTEXITCODE -ne 0 -or $socialStreamSha -notmatch '^[a-f0-9]{40}$') { throw "Check the tested beta commit" }
$releaseRoot = Join-Path $env:TEMP ("ssapp-v{0}-release-{1}" -f $version, [DateTimeOffset]::UtcNow.ToUnixTimeSeconds())
$windowsArtifacts = Join-Path $releaseRoot "windows"
$linuxArtifacts = Join-Path $releaseRoot "linux"
New-Item -ItemType Directory -Path $windowsArtifacts, $linuxArtifacts | Out-Null
```

### 5. Build Windows from Social Stream Ninja beta

For a numbered beta-backed pre-release, these environment variables are required. Plain `npm run build:win32` defaults to `social_stream/main` and can omit unreleased fixes.

```powershell
cd C:\Users\steve\Code\ssapp
$env:SSN_SOCIALSTREAM_BRANCH = "beta"
$env:SSN_SOCIALSTREAM_OUTPUT_BRANCH = "main"
$env:SSN_SOCIALSTREAM_REVISION = $socialStreamSha
npm run build:win32
if ($LASTEXITCODE -ne 0) { throw "Windows build failed" }
npm run check:windows-update
if ($LASTEXITCODE -ne 0) { throw "Windows update verification failed" }
```

The build output must say that it cloned `social_stream.git#beta` and updated the bundled `main` source.

Expected files:

```txt
dist/socialstreamninja-setup-0.4.12.exe
dist/socialstreamninja-setup-0.4.12.exe.blockmap
dist/socialstreamninja-setup-0.4.12.exe.sig
dist/latest.yml
dist/socialstreamninja-portable.exe
dist/socialstreamninja_win_v0.4.12_installer.zip
dist/socialstreamninja_win_v0.4.12_portable.zip
```

Submit the two executables to VirusTotal:

```powershell
npm run submit:virustotal
```

Copy all seven Windows files before Linux cleans `dist/`:

```powershell
Copy-Item -LiteralPath "dist/socialstreamninja-setup-$version.exe" -Destination $windowsArtifacts
Copy-Item -LiteralPath "dist/socialstreamninja-setup-$version.exe.blockmap" -Destination $windowsArtifacts
Copy-Item -LiteralPath "dist/socialstreamninja-setup-$version.exe.sig" -Destination $windowsArtifacts
Copy-Item -LiteralPath "dist/latest.yml" -Destination $windowsArtifacts
Copy-Item -LiteralPath "dist/socialstreamninja-portable.exe" -Destination $windowsArtifacts
Copy-Item -LiteralPath "dist/socialstreamninja_win_v${version}_installer.zip" -Destination $windowsArtifacts
Copy-Item -LiteralPath "dist/socialstreamninja_win_v${version}_portable.zip" -Destination $windowsArtifacts
```

### 6. Build Linux from the same Social Stream Ninja beta

Build under WSL2 after saving the Windows files:

```powershell
wsl.exe -d Ubuntu -- bash -lc "cd /mnt/c/Users/steve/Code/ssapp && export SSN_SOCIALSTREAM_BRANCH=beta SSN_SOCIALSTREAM_OUTPUT_BRANCH=main SSN_SOCIALSTREAM_REVISION=$socialStreamSha && npm run build:linux"
```

The output must again say it cloned `social_stream.git#beta` and updated the bundled `main` source.

Copy the AppImage:

```powershell
Copy-Item -LiteralPath "dist/socialstreamninja_linux_v${version}_x86_64.AppImage" -Destination $linuxArtifacts
```

### 7. Validate the packages

- Run `npm run check:windows-update -- "$windowsArtifacts"` against the staged Windows directory. It checks the version, installer name, byte size, SHA-512, every block map checksum and the signed SHA-256 digest. The numbered Windows workflow runs the same check on `dist` before uploading artifacts. Keep the printed digest for the GitHub comparison.
- Confirm there are seven Windows files and one Linux file.
- Keep the signed installer, its `.sig`, its `.blockmap` and `latest.yml` from the same build. Rebuilding or re-signing the installer changes its digest. The block map enables differential downloads. Leave all three update files out of the user-facing downloads table.
- Confirm the Windows executables report the requested version and contain the expected signer.
- A local self-signed certificate may report an untrusted or unknown trust status; the presence and identity of the signature are the important local checks.
- Test both ZIP indexes and record SHA-256 hashes:

```powershell
Get-ChildItem -LiteralPath $windowsArtifacts -Filter "*.exe" | ForEach-Object {
    $_.VersionInfo | Select-Object FileName, ProductVersion
    Get-AuthenticodeSignature -LiteralPath $_.FullName | Select-Object Status, SignerCertificate
}

Get-ChildItem -LiteralPath $windowsArtifacts -Filter "*.zip" | ForEach-Object {
    tar -tf $_.FullName *> $null
    if ($LASTEXITCODE -ne 0) { throw "Invalid ZIP: $($_.Name)" }
}

Get-ChildItem -LiteralPath $releaseRoot -Recurse -File | Get-FileHash -Algorithm SHA256
```

- Confirm the AppImage begins with the ELF header `7F 45 4C 46`.
- Confirm the Windows build and Linux build both logged the `beta` source clone. Do not inspect or manually edit `resources/social_stream_fallback`; it is generated by the build.

### 8. Write the release notes

- Use the established format in the next section of this file.
- For an early build, use an explicit title such as `v0.4.12 PRE-RELEASE — Untested Build`.
- Put the export-settings warning first.
- State plainly that the build has not completed broad real-world testing and may contain issues.
- Summarize all important user-facing changes since the previous release.
- Include the standard screenshot and a downloads table containing only files that will actually be uploaded.
- Append the single signed Windows update approval at the end of the Markdown source. The Windows Actions artifact includes this line in `windows-rollout.txt`. Copy its contents into the notes and keep the text file out of the downloads. To generate it locally, run `npm run --silent sign:windows-update -- "$windowsArtifacts" prerelease`. The signing script checks the complete build first. Keep the line intact when editing notes.

### 9. Publish only to Social Stream Ninja

Prepare a draft in `steveseguin/social_stream`. Set `$socialStreamSha` to the tested full beta commit used for the packages. Keep the draft unpublished until the agreed platforms are ready.

```powershell
gh release create "v$version" `
    "$windowsArtifacts/socialstreamninja-setup-$version.exe" `
    "$windowsArtifacts/socialstreamninja-setup-$version.exe.blockmap" `
    "$windowsArtifacts/socialstreamninja-setup-$version.exe.sig" `
    "$windowsArtifacts/latest.yml" `
    "$windowsArtifacts/socialstreamninja-portable.exe" `
    "$windowsArtifacts/socialstreamninja_win_v${version}_installer.zip" `
    "$windowsArtifacts/socialstreamninja_win_v${version}_portable.zip" `
    "$linuxArtifacts/socialstreamninja_linux_v${version}_x86_64.AppImage" `
    -R steveseguin/social_stream `
    --target "$socialStreamSha" `
    --title "v$version PRE-RELEASE — Untested Build" `
    --notes-file RELEASE_NOTES.md `
    --prerelease --draft
if ($LASTEXITCODE -ne 0) { throw "Draft creation failed" }
```

Never run this command against `steveseguin/ssn_app`.

Attach any planned macOS files now, using the procedure below. Check the file list against the release scope, sizes and hashes of the staged packages. The draft check reads the private draft through the authorized GitHub CLI. It checks all four updater digests, expected channel and signed approval. Publish only after confirming the draft includes all intended downloads.

```powershell
gh release view "v$version" -R steveseguin/social_stream --json isDraft,isPrerelease,assets,targetCommitish
npm run check:published-update -- "$windowsArtifacts" prerelease --draft
if ($LASTEXITCODE -ne 0) { throw "Draft validation failed" }
gh release edit "v$version" -R steveseguin/social_stream --draft=false --prerelease
if ($LASTEXITCODE -ne 0) { throw "Publication failed" }
```

### 10. Verify the public release

```powershell
gh release view "v$version" -R steveseguin/social_stream --json name,tagName,isPrerelease,isDraft,targetCommitish,url,body,assets
npm run check:published-update -- "$windowsArtifacts" prerelease
if ($LASTEXITCODE -ne 0) { throw "Public Windows validation failed" }
```

Confirm all of the following:

- The title explicitly says `PRE-RELEASE` and `Untested Build` when requested.
- `isPrerelease` is `true` and `isDraft` is `false`.
- The tag points to the tested beta commit.
- Every expected file is in the `uploaded` state and its byte size matches the local file.
- The public check requires a locked release, verifies the signed approval and streams all four Windows update downloads to compare SHA-256 and size against GitHub and the local build. If verification fails, remove the rollout line while investigating. Ship a new version to correct any published file.
- The download links point to `steveseguin/social_stream/releases/download/...`.
- Important source fixes exist at the release tag, not merely on a later branch commit.
- Both local repositories are clean after the release.

### Current GitHub Actions warning

Both Linux build workflows now validate the extracted AppImage before uploading artifacts.
The gate covers headless setup/recovery, MCP discovery/control and transport failures,
navigation/localization, and packaged speech. A successful build alone is not a passing gate.

The publish job is restricted to `steveseguin/social_stream`. In `ssn_app`, even the tag and
developer lanes can only build/upload workflow artifacts; they cannot create GitHub releases
or release tags. Publishing permissions are granted only to the guarded publish job.

The manual numbered build in `release-builds.yml` packages Social Stream Ninja beta into the bundled main fallback. Pass the full tested beta commit to the manual workflow as `social_stream_sha`. Check the source commit printed by both builds against the intended release tag before publishing.

The manual commands above are the known-good process used for v0.4.12.

## Build Artifacts

Run Windows builds from `ssapp`:

```powershell
npm run build:win32
```

To package the current Social Stream Ninja `beta` branch as the app's `main` fallback for a numbered release:

```powershell
$env:SSN_SOCIALSTREAM_BRANCH = "beta"
$env:SSN_SOCIALSTREAM_OUTPUT_BRANCH = "main"
npm run build:win32
```

Expected Windows artifacts are written under `dist/`, including:

```txt
socialstreamninja-setup-<version>.exe
socialstreamninja-setup-<version>.exe.blockmap
socialstreamninja-setup-<version>.exe.sig
latest.yml
socialstreamninja-portable.exe
socialstreamninja_win_v<version>_installer.zip
socialstreamninja_win_v<version>_portable.zip
```

## Checking Windows updates

Run `npm run test:desktop-updates` on Windows with the Social Stream Ninja checkout alongside SSApp. This builds isolated NSIS fixtures and tests a local feed without changing the installed app. It checks rejection of an unknown publisher, then uses a temporary signing key in the test app. Verify the real signed installer separately before approving the update.

Run `npm run test:desktop-updates:fuzz` after changing the updater, installer, signing hook or build dependencies. Replay failures by setting `$env:SSAPP_UPDATE_SEED` to the printed seed. This also exercises release selection, invalid or incomplete artifacts, lost connections, cache faults and a stalled range request. The stall deliberately waits 45 seconds.

For the live encoder check, put FFmpeg with SRT and libx264 support on PATH and set `$env:SSAPP_TEST_UPDATE_FFMPEG = "1"` before running the test. The app should keep receiving the local stream, hide the restart option and skip installation if the user exits while streaming.

The Windows signing hook uses the same PFX to sign the version and SHA-256 digest of the finished installer. The updater checks this signature against the public key in `resources/desktop-update-signature.js`. Before rotating keys, ship support for the new key in an update signed by the existing key. Users need to install a build with the updater once, then can enable automatic downloads under **Help → Desktop updates**.

Use the same `latest.yml` filename for each numbered release. The app checks the GitHub prerelease flag, then requests metadata from the selected release tag. Promoting a release keeps its existing assets. The desktop prerelease preference is separate from the Beta toggle for web content.

### Approving and withdrawing Windows updates

Every approved update is available immediately to **all eligible installations** on its channel. Never assign groups, use percentages or stage a rollout. Automatic downloads remain opt-in. A prerelease still requires the user's desktop prerelease preference.

The signed release comment binds the version, SHA-256, SHA-512, channel, issue time and expiry. The app remembers newer instructions for that version. It requires an immutable release and rechecks the live tag before installing. A missing, expired or invalid approval stops automatic installation. Manual downloads stay available. The fixed value included for older clients is part of the signed format. Do not edit it.

1. Test an upgrade between two signed builds in a clean Windows profile. Check version, signature, launch, preserved settings, live streaming protection and uninstall.
2. For a stable release, generate the approval with `npm run --silent sign:windows-update -- "$windowsArtifacts" stable`. When promoting, replace the prerelease comment and clear the prerelease flag in the same edit. Keep the other platforms' approvals intact. Verify with `npm run check:published-update -- "$windowsArtifacts" stable`.
3. To stop new installs, remove the Windows approval comment. To resume or renew, generate a fresh signed approval for the same files and current channel, then verify again. Approvals expire after 180 days. Installed apps continue working. Publish a higher version to correct a faulty package.

In GitHub Actions use **Windows desktop updates** in `ssn_app` on main. The **sign** operation takes the published version without the v and the intended channel. It prints a replacement approval for review. Paste the single signed line into the corresponding release, then run **verify** for that version and channel. The workflow cannot edit releases. The separate **test** operation runs the Windows installer and recovery tests using disposable packages and a local feed. It needs no signing credentials or published version.

Recent up-to-date results may be reused for 15 minutes. Help → Desktop updates → Check for updates refreshes the feed, subject to GitHub's retry interval. A queued install needs a live approval. If the app starts on the old version after handing off to NSIS, it offers a retry and suppresses repeated unattended installs of that version. An app that cannot launch needs manual repair with a known good installer.

### Long-term compatibility

- Keep the `socialstream.electron` app ID, package name, installer markers and `steveseguin/social_stream` release location stable. Use increasing `vMAJOR.MINOR.PATCH` tags and the GitHub prerelease flag. Preserve old block maps and publish each build once. To correct a broken build, publish a higher version. Already installed clients skip equal versions and downgrades.
- Keep an encrypted offline backup of the Windows signing identity, with the password held separately. Test recovery on an isolated Windows machine by signing a test build and verifying it against the shipped public key. Keep private keys out of Git, release staging and build artifacts. The current format uses RSA-2048 and a 256-byte signature. Renewing with the same key preserves trust.
- Before rotating, append the next trusted public key to `publisherKeys` in `resources/desktop-update-signature.js`. Ship this transition build signed with the old identity, then test updates signed with the new identity. Retire the old pin in a later release. Clients that skipped the transition can require manual installation. If trust in a signer is lost, pause the affected releases and distribute a verified replacement through an independent trusted channel.
- Keep the full installer available. A differential download saves bandwidth but still reconstructs and verifies a complete installer. Missing or unusable block maps, missing prior installers and failed ranges can trigger a full download. A missing signature, manifest or GitHub digest leaves a manual download. A failed verification requires a retry or manual download.
- Allow free space for the previous installer, the pending installer, and extraction. Startup removes copies of already installed versions and temporary installer fragments older than 48 hours. It keeps a newer deferred update and the cached installer used for differential updates. A normal uninstall clears known updater files and preserves the user profile.
- Before promotion, upgrade from the previous signed version on a test machine. Check install-on-quit, restart, profile and voice preferences, and uninstall. Confirm the app starts and captures normally. Keep the previous installer and a settings backup available for manual recovery. Automatic rollback is not implemented.

### Linux

Continue distributing Linux downloads manually. Before enabling automatic updates, verify a signed AppImage and its `latest-linux.yml` metadata. Check executable permissions, interruption recovery and restart for a user-owned, writable AppImage. Leave package-managed installations such as AUR under the package manager's control.

## Checking macOS updates locally

On a Mac with a desktop session, install the project dependencies and put OpenSSL 3 and [rcodesign](https://gregoryszorc.com/docs/apple-codesign/stable/apple_codesign_rcodesign.html) on PATH. Use a sibling Social Stream Ninja checkout or set `SSAPP_SOURCE` to its path. Allow several GB of free temporary space. Run each test separately.

```sh
npm run test:desktop-updates:mac
npm run test:desktop-updates:mac -- --on-quit
npm run test:desktop-updates:mac -- --offline-restart
npm run test:desktop-updates:mac -- --different-signer
```

Set `SSAPP_TEST_UPDATE_FFMPEG=1` for the local streaming check with FFmpeg built with SRT and libx264. The test launches SSApp from this checkout inside two disposable Electron bundles with an isolated home, profile and release server. It generates temporary signing identities and exercises [Electron’s native Mac updater](https://www.electronjs.org/docs/latest/api/auto-updater#macos). It checks restart or install-on-quit, the signed minimum macOS version, approval withdrawal, offline quit, recovery after a dropped connection, damaged downloads, deferral, cleanup and profile restoration. The last command checks that macOS rejects a different signing identity and SSApp offers recovery without an automatic retry. It does not use Developer ID, notarize a build or publish a release.

## Staging macOS before publication

Pass the same full beta SHA as the `social_stream_sha` input to **Build Signed macOS**, or build on a Mac with the reviewed beta commit.

```bash
# Set APPLE_TEAM_ID and APPLE_KEYCHAIN_PROFILE for the intended Developer ID.
export SSN_SOCIALSTREAM_BRANCH=beta SSN_SOCIALSTREAM_OUTPUT_BRANCH=main
export SSN_SOCIALSTREAM_REVISION="$socialStreamSha"
npm run prebuild:darwin
for arch in arm64 x64; do
  ./node_modules/.bin/electron-builder --mac "--$arch" --publish never --config.mac.forceCodeSigning=true || exit 1
  bash scripts/verify-mac-release.sh "$arch" --notarize-dmg || exit 1
done
```

Use the builder’s built-in notarization for the app. The verification script checks the Developer ID, team, stapled ticket, Gatekeeper, app ID, CPU, minimum macOS, version and package contents for the built app, the extracted ZIP and the app on the read-only disk image. The flag `--notarize-dmg` submits the signed disk image separately to Apple and staples it. Omit the flag when rechecking an already stapled image. Record the SHA-256 of each final file. Compare them with the draft and again with the public downloads.

For the first Mac release with the updater, publish manual downloads without an approval. Verify a clean install from the downloaded DMG in Applications, including offline launch. Test the next higher build with opted-in prerelease users on each CPU before approving stable updates. An immutable release can still have its approval comment edited. Use a higher build to correct a published package. Leave promotion and stable approvals to Steve.

The Mac prebuild checks the exact Sharp and libvips packages for both CPUs. It installs missing packages in a temporary directory with lifecycle scripts disabled and copies only those packages into node_modules. If the installed versions disagree, reinstall the project dependencies first.

The Mac build checks the app archive and unpacked files before signing. It rejects unexpected resources, private file names, development files, missing runtime files and native binaries for the wrong CPU. The signed workflow repeats the check on each extracted update ZIP. Review the contents of any new resource before extending the allowed paths in `scripts/mac-package.js`.

Run these checks from the same checkout used to build the app. Repeat with `arch=x64` and `app=dist/mac/socialstream.app`. The app test opens an isolated profile, loads the bundled Co-Host page, transcribes a recording, generates speech and repeats both together after a reload. It can download Whisper on the first run. The dock playback check needs the sibling Social Stream Ninja checkout and a Node process matching the app CPU for the audio comparison.

```bash
arch=arm64
app=dist/mac-arm64/socialstream.app
node scripts/mac-package.js "$app" "$arch"
node tests/electron/mac-package-e2e.js "$app" "$arch"
SSAPP_TEST_APP="$PWD/$app/Contents/MacOS/socialstream" npm run test:offline-assets:e2e
# The sample comparison needs the same CPU for both ONNX runtimes, including Intel under Rosetta.
SSAPP_TEST_APP="$PWD/$app/Contents/MacOS/socialstream" ELECTRON_RUN_AS_NODE=1 \
  "$app/Contents/MacOS/socialstream" -e 'delete process.env.ELECTRON_RUN_AS_NODE; require("./tests/electron/tts-inference-e2e.js")'
```

Verify the installed signed and notarized app for each architecture. Attach the DMG and ZIP files to the `steveseguin/social_stream` draft and add the download links before publishing. If Mac builds will arrive later, keep the release in draft or plan a separate version.

### Approving Mac updates

A DMG or a ZIP alone supports manual installation. The updater looks for the exact ZIP for the installed architecture. The Mac build job extracts each ZIP, checks the app signature, team, notarization ticket, bundle ID, version and CPU, and prints its SHA-256. SSApp hands the verified ZIP to Squirrel.Mac on quit through a temporary loopback feed. There is no shared `latest-mac.yml` to merge.

1. Keep the existing Apple signing identity and `socialstream.electron` bundle ID. Install a signed build containing this updater manually in a writable `/Applications` or `~/Applications`. In **Help → Desktop updates**, enable prereleases and automatic downloads on test machines only.
2. The signing script reads `LSMinimumSystemVersion` directly from the reviewed ZIP with the system bsdtar and binds it to the Mac v2 approval. Changing it invalidates the approval. Windows keeps its existing v1 format. To approve a higher version, use the final ZIP and the corresponding SHA-256 from the trusted Mac build log. On the Windows signing machine, use the existing offline update signing key. Run the following separately for `arm64` and `x64`. Use the exact version without the leading v and the 64 lowercase hex digits of the hash. Leave untested architectures manual by omitting their approval.

```powershell
$zip = Join-Path $macArtifacts "socialstreamninja_mac_v${version}_${arch}.zip"
npm run --silent sign:mac-update -- "$zip" prerelease "$sha256"
```

3. Paste the single generated `ssapp-mac-arm64-v2` or `ssapp-mac-x64-v2` comment at the end of the **social_stream** release notes. Preserve every other platform’s comment. Run the draft check while signed into the GitHub CLI. Publish an immutable release only after the draft checks and the usual release review. Then check the published download for each approved architecture.

```powershell
npm run check:published-mac-update -- "$zip" prerelease --draft
# After publication
npm run check:published-mac-update -- "$zip" prerelease
```

4. Test the upgrade between two official signed and notarized builds on each target Mac before promoting it. Verify both quit paths, preserved profile and voice settings, streaming protection and the new signature. To promote, replace each approved platform’s comment for the stable channel in the same edit as changing the prerelease flag. Use `stable` and verify again. Every eligible installation of that architecture can receive the approved update immediately.
5. To stop new installs, remove that architecture’s comment. A new approval must have a later issue time. Renew within 180 days. The app rechecks approval immediately before native staging. An update already handed to macOS may finish. If the old version still runs after an attempted installation, SSApp offers a manual retry before trying that version again.

## VirusTotal

- Keep the local VirusTotal key in `.secret` at the repo root as `VT_API_KEY=...`.
- `.secret` must stay gitignored and must not be committed.
- After the Windows build, submit only the two Windows `.exe` files to VirusTotal:
  - `dist/socialstreamninja-setup-<version>.exe`
  - `dist/socialstreamninja-portable.exe`
- Use:

```powershell
npm run submit:virustotal
```

- The submit script reads `VT_API_KEY` from the environment first, then from `.secret`.
- The GitHub workflow also has a Windows-only VirusTotal submission step using the `VT_API_KEY` GitHub secret.
- Do not submit Linux AppImage builds to VirusTotal.

## Platform Build Order

1. Build Windows in `ssapp`.
2. Submit the Windows installer and portable `.exe` files to VirusTotal.
3. Stage the Windows files outside the build output directory.
4. Build the Linux AppImage via WSL2 after the Windows build is finished.
5. Attach all intended Windows, Linux and macOS files to the same draft. Steve handles the Mac builds.
6. Verify the draft, publish the prerelease and verify the public downloads.

## Proper Release Flow

1. Confirm the requested release version and target with Steve.
2. Make and test the `ssapp` code changes.
3. Commit and push `ssapp` code changes if Steve asked to push; include all dirty tracked changes unless Steve explicitly excludes something.
4. Build release artifacts in `ssapp`.
5. Submit the Windows installer and portable `.exe` files to VirusTotal.
6. Publish tags and artifacts to `steveseguin/social_stream`, not `steveseguin/ssn_app`; mark the GitHub release as a pre-release.
7. Verify the public release/download URLs point at `steveseguin/social_stream/releases`.

## GitHub Release Notes

Release notes must be written for normal users, not developers.

Always start with:

```md
:point_right::point_right: EXPORT AND SAVE YOUR SETTINGS BEFORE UPDATING :warning::warning:
```

Then include:

```md
### What's new in this version:
**v<version>**
- Short user-facing bullet.
- Short user-facing bullet.
- Short user-facing bullet.

<img src="https://github.com/user-attachments/assets/19585745-bee0-45e4-8719-43d8f715609d" height="200">
```

Rules for the notes:

- Follow the existing Social Stream Ninja release-note style, including the heading `### What's new in this version:`.
- The `What's new` bullets must summarize every important user-facing change included in the release package, not only the final version bump. If `v0.3.128` is being released after `v0.3.113`, include the important user-facing changes from `v0.3.114` through `v0.3.128`.
- Check recent `steveseguin/social_stream` releases before writing notes so the wording and layout match the existing style.
- Include only important changes a non-technical user would care about.
- Use plain, easy language.
- Do not include internal implementation details unless they explain a visible fix.
- Do not say "Windows, macOS, and Linux pre-release".
- Do not say "This pre-release includes Windows, macOS, and Linux builds."
- Include the screenshot image above so users see what to press.
- Include a downloads table with the uploaded files.

## Do Not

- Do not run `git tag` in `ssapp` for app releases.
- Do not run `gh release create` or `gh release upload` against `steveseguin/ssn_app`.
- Do not assume `package.json`'s GitHub publish provider means `ssn_app` is the public release target.
- Do not touch `resources/social_stream_fallback` manually as part of release cleanup; it is generated by the build/update process.

## If A Wrong ssapp Tag Or Release Is Created

Stop and report it to Steve before cleanup.

The likely cleanup target is `steveseguin/ssn_app`, not `steveseguin/social_stream`, but do not delete tags/releases without Steve's explicit approval.
