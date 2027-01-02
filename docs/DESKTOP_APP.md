# SSApp Desktop App Guide

SSApp is the native desktop runtime for Social Stream Ninja. It runs the familiar Social Stream Ninja interface inside Electron while managing the browser windows, browser sessions, local files, native integrations, and background services needed for reliable capture.

![SSApp sources and settings](images/ssapp-overview.png)

## What belongs to SSApp

The boundary is useful when troubleshooting:

| SSApp desktop runtime | Social Stream Ninja core |
| --- | --- |
| Electron windows and browser sessions | Chat normalization and filtering |
| Source window lifecycle and hidden capture | Overlays, docks, and browser pages |
| Native sign-in callback handlers | Session routing and remote commands |
| Direct platform connectors shipped with the app | Platform capture scripts loaded by source windows |
| Local media, TTS, speech recognition, tray, and backups | Event Flow rules, bots, and overlay configuration |
| Local control API and MCP adapter | WebRTC/WebSocket remote-control protocol |

If a source page parses the wrong message, the relevant code is normally in `social_stream`. If a source window will not open, remain active while hidden, preserve its sign-in, or respond to native controls, the relevant code is normally in `ssapp`.

## Main areas

The top navigation provides the app's normal working areas:

- **Sources and Settings** adds sources and controls their connection mode, browser session, activation, visibility, and audio.
- **Status and Logs** shows runtime status and diagnostic information.
- **Event Flow Editor** creates actions triggered by chat and platform events.
- **Remote Camera Feed** opens the camera-oriented workflow supported by the desktop runtime.
- **Music** plays songs, DJ mixes and your own files. [Set up a playlist](#music-and-playlists).
- **Stream Deck Setup** configures the companion plugin and source controls.
- **Sessions** manages named Social Stream Ninja and browser-session profiles.

The right-side panel is the embedded Social Stream Ninja settings interface. It contains links for OBS docks and overlays, chat behavior, Event Flow, bots, TTS, styling, and the wider Social Stream Ninja feature set.

Open **Help > Resource Usage** to see CPU and memory by Electron process. Click **CPU %** or **Memory (MiB)** to sort. Click **Refresh** to take another measurement.

In desktop text-entry prompts, press Enter in the text field to submit or Escape from any control to cancel. While composing text with an input method editor (IME), these keys remain available to the composition picker. Prompts with long instructions can be scrolled to reach all controls.

## Heart rate overlay

Wear a Bluetooth Low Energy strap that supports the Heart Rate Service. Open **File > Heart rate overlay**, click **Connect strap** and choose your monitor. If the strap does not appear, turn on Bluetooth and disconnect the strap from other apps.

Choose **BPM**, **Heartbeat** or **Trend**. A Polar H10 also offers **ECG** for a live waveform. If ECG is unavailable, heart rate stays connected.

- **Over a game**, click **Open over gameplay**. Drag the overlay into place, adjust **Size** and turn on **Click-through**. Use windowed or borderless mode if the game covers the overlay.
- **In OBS on this computer**, click **Copy OBS link** and paste it into a Browser Source. Try 480 x 160. The same link works next time you open the heart rate window and connect. **Stop sharing** disables that link.

Minimize the setup window to keep reading the strap. Closing it disconnects the strap and closes the gameplay overlay. Readings stay on this computer unless you share or record the overlay.

## Sources and connection modes

Choose **Browse sites** in **Sources and Settings**. Search for a site or paste the address of the page showing your chat. Follow the setup prompt, then choose **Activate source** or **Connect WebSocket** on the new row. Open **Help** on that row for sign-in or chat instructions.

For a self-hosted service, paste the chat link and choose the software running on that domain, such as Owncast. If you already know the source script you need, **Add other source** is still available.

Each added source is a saved definition. Activating it creates either a real Electron source window or a direct connector, depending on the selected mode and platform.

### Standard mode

Standard mode loads the platform's chat page and injects the appropriate Social Stream Ninja capture script. It is the compatibility choice when a direct connector is unavailable or a platform has changed its API.

Because it is a real browser page, Standard mode can use cookies, platform sign-in, navigation, and page-specific rendering. Some platforms require the user to sign in or navigate to an active live chat before capture begins.

### WebSocket and platform connectors

Supported platforms offer direct-connection modes. These avoid depending on a visible chat DOM and can reduce rendering work, but they depend on the platform's current API and authentication requirements.

The exact choices are platform-specific. For example, TikTok can expose WebSocket Auto and polling compatibility modes. Use the labels and help available on the source card instead of assuming that every platform accepts the same mode.

For YouTube sources, stop capture before switching between **YouTube** and **YouTube Shorts** in the source's additional settings. The switch keeps the same video ID and preserves unrelated URL parameters.

#### X Live API

Add **X.com** with the broadcaster's handle. Select **WebSocket**, activate the source, and choose **Link X account**. Approve access as the broadcaster in your browser on the same computer. SSApp connects automatically and remembers the account.

If your browser can't return to SSApp, choose **Use a code instead** and approve the new request. If SSApp asks for a code, paste the one shown in the browser within two minutes.

To remove a live message on X when you delete its dock row, enable **Sync dock deletions to X** in that source window.

SSApp uses the Social Stream Ninja relay by default. If you host your own relay, set `SSAPP_X_RELAY_URL` to its public `wss://` address ending in `/x/live` before starting SSApp.

**Hosting a relay.** In the X Developer Console, connect your app to a project with Livestream and X Activity API access. Enable OAuth 2.0 as a confidential web app and add your public HTTPS origin followed by `/x/callback` to its callback URLs. On the relay host, set `X_RELAY_PUBLIC_ORIGIN`, `X_OAUTH_CLIENT_ID`, `X_OAUTH_CLIENT_SECRET`, and the app-only `X_APP_BEARER_TOKEN`. Proxy `/x/callback` and `/x/webhook` over HTTP and `/x/live` over WebSocket to `127.0.0.1:38178`. Start `node resources/x-live-relay.js --webhook`. The relay registers or reuses its webhook with X and subscribes to each broadcaster's events when they link their account. [X live chat setup](https://docs.x.com/livestream-api/chat/accessing-live-chat)

**Local development.** To use the X Activity HTTP stream, add `http://127.0.0.1:38178/x/callback` to the app's callback URLs. Set the same X credentials on the desktop. When running from source, they can go in the checkout's gitignored `.secret` file. Public OAuth clients can omit `X_OAUTH_CLIENT_SECRET`.

### Source state

- **Inactive** means the source definition is saved but no capture window or connector is running.
- **Activating** means the app is opening or connecting it.
- **Active** means SSApp has a live source handle; it does not guarantee the remote channel is currently producing chat.
- **Error** means startup or connection failed and the source needs attention.

Stopping a source closes its active connection. Hiding a source leaves capture running.

The group's mute control applies to its currently running capture pages and saves the choice for later activation. Sources outside that group are unaffected.

If an **Audio update incomplete** warning appears, the preference was saved but one or more running pages could not be updated. Stop and reactivate the affected sources to apply it.

**Stop connecting** also cancels a pending source-page lookup. A delayed result from that attempt is discarded instead of reactivating the source.

Deleting a group removes its child sources and stops their capture connections. **Clear All Sources** removes every source and group. Bulk deletion saves the resulting configuration once, so it does not rewrite the entire settings list for each removed source.

## Browser sessions and sign-in

Named browser sessions let the same SSApp installation keep separate cookies and storage for different accounts. A source card shows the session it uses, and its settings menu can move it to another session while inactive.

Every source's session dialog includes a platform-default option, including custom website sources. Select it and save to return from a named session to the default browser session.

Groups retain their selected browser session and custom settings across restarts, even when they currently contain no discovered streams.

Removing a custom browser session resets referencing sources and groups to their platform defaults and clears remembered assignments to that session. The change applies on their next activation; already-running capture pages keep their current session until stopped.

Opening sign-in from a group uses that group's browser session and custom user agent. A user agent identifies the browser to the website; **AUTO** uses the platform's default configuration.

If a source's user agent or associated browser-identification fields differ from the local presets, **Current source setting** preserves the full configuration when you open and save User Agent Settings. Selecting a named preset applies that preset's fields. Select **AUTO** explicitly to remove the override and its associated header settings.

Previously saved Chrome 142–144 Windows/Mac presets may contain an extra space in the version number. Reselect the named preset and save to use the corrected value on the next activation or sign-in.

Removing a custom user-agent entry deletes only that named preset, even if another preset has the same value. Removing the currently selected entry selects **AUTO** in the dialog; save to apply that change to the source.

Use separate sessions when:

- two channels require different accounts on the same platform;
- a bot account should not share the broadcaster's cookies;
- a source needs a clean sign-in without disturbing other sources;
- testing needs to be isolated from a normal production profile.

Deleting a session removes the app's saved session definition and queues its Electron partition for safe cleanup. Do not treat a session name as a platform username; it is an SSApp browser-storage boundary.

Supported OAuth-style sign-ins open temporary loopback callback servers. These exist only during the sign-in flow and are separate from the permanent local control and media services.

## Pin an overlay over a game or app

Choose **Window > Pin overlay...**. Paste an overlay URL and click **Preview**, pick an SSN overlay, or choose a pre-styled chat. You can also right-click a display link in SSApp and choose **Pin overlay...**.

Drag **Move** and resize from the bottom-right corner. Click **Pin** to hide the border and pass clicks through. Press **Ctrl+Shift+F8** (**Cmd+Shift+F8** on Mac) to show or hide it. Change the shortcut in **Options**.

Use **Window > Edit pinned overlay...** to move it or choose **Change** to replace it. After restarting SSApp, choose **Window > Show pinned overlay**. **Unpin overlay** clears the saved choice.

## Hidden capture and window controls

SSApp is designed to keep capturing after source windows are moved off screen or hidden. The app disables normal background timer throttling and includes additional keepalive handling for windows that would otherwise stop receiving frames.

Useful controls include:

- hide or show an individual source window;
- mute a source without stopping it;
- pin a window always on top;
- make a window click-through;
- resize a source to common capture resolutions;
- inject custom CSS into a selected window;
- choose audio input or output devices;
- reload, navigate, inspect, or close a source window.

The **Window** menu also provides global click-through and tray behavior. **Close to Tray** keeps SSApp running when the main window is closed. On Linux desktops without a tray host, SSApp avoids leaving the application impossible to restore.

## Music and playlists

Open **Music** and select a song to start playing on your computer. To include it in your stream, capture SSApp's audio in OBS. If OBS already captures your desktop audio, check the mixer before adding another audio source.

- **Stream music** plays songs on demand. Under **DJ mixes**, preview 45 seconds or select the download size to save the full mix.
- **Downloads** lists saved music and transfers in progress. Click a percentage to cancel. Click a checkmark to show the file in its folder or remove the download. SSApp keeps downloads in the Music folder under [application data](#application-data-and-portable-mode).
- **Add music** lets you choose files or a folder, including subfolders. Removing a track from **My files** leaves the original on disk.

Click **+** beside a track to create a playlist or add to one. Use **...** beside the playlist name to download it, or **...** beside a track to move or remove it. While music is playing, use **+** to play another track next or add it to the queue. Queue edits leave the saved playlist intact.

Click the playing title to return to the queue from another tab. The repeat button cycles through the queue, one track and off. Use **Playback settings** beside the volume control for crossfade and the sleep timer. **Sound effects** opens a separate browser for short sounds.

## Local media and Event Flow

Event Flow can use local audio, image, and video files selected through SSApp. The desktop app records only files that the user explicitly approves and serves them from a loopback HTTP service.

The local media server:

- listens on `127.0.0.1:3001` by default;
- starts automatically when the Social Stream Ninja runtime is available;
- uses a random token in every public path;
- serves only registered media files and approved runtime assets;
- supports HTTP byte ranges for audio and video playback;
- rejects path traversal and arbitrary custom JavaScript in Local Flow Actions.

If port `3001` is already in use, Event Flow's local media features remain unavailable until the conflict is removed or the port is changed through the app interface that requested local media.

## Restream from OBS

To send just one upload from home, follow [Self-host your multistream server](https://socialstream.ninja/docs/self-host-multistream.html). Run SSApp on the server and expand **OBS on another computer** to copy the private SSH tunnel command and the matching OBS server URL.

1. Open **Multistream > From OBS or an encoder** and turn on **Enable RTMP input**. The default SSApp server URL is `rtmp://127.0.0.1:1935/live`. If the port is in use, choose another under **RTMP input settings**.
2. In OBS on the same computer, open **Settings > Stream** and select **Custom**. Leave **Multitrack Video** off. Copy the server URL and stream key from SSApp into the matching OBS fields. Use H.264 video and AAC audio, then click **Start Streaming**. SSApp shows **Receiving video** when the feed arrives.
3. Under **Send to destinations**, click **Add destination...** and choose a platform. For Twitch, YouTube, or Kick, use the dashboard button to get your publishing settings. Click **Save destination**. Repeat for each channel. Give destinations a name if you use several accounts on one platform.

   | Destination | What to enter |
   | --- | --- |
   | Twitch | Your Twitch stream key. SSApp fills in the server. |
   | YouTube | The stream URL and stream key from YouTube Studio's Live Control Room. |
   | Kick | The server URL and stream key from your Kick broadcaster dashboard. |
   | Chunkcast | Leave the defaults for a one-time broadcast. No account, server or key is needed. |
   | TikTok LIVE | The server URL and stream key from TikTok, or the local pair shown by your TikTok relay. |
   | Meshcast | Click **Connect Meshcast** and choose a stream in your browser. For manual RTMP, paste the server and key from [Meshcast Studio](https://app.meshcast.io/studio). |
   | Cloudflare Stream | The RTMPS key from a live input. Add your channels under **Outputs** in Cloudflare. |
   | Self-hosted SSN | The forwarded server URL and stream key from **OBS on another computer** on the other SSN. Keep the SSH tunnel open. |
   | SRT / MPEG-TS | The listener URL, such as `srt://host:9000`, and its passphrase if used. SSN connects as the caller. |
   | WHIP / WebRTC | The WHIP endpoint and its bearer token if required. |
   | Custom RTMP | A name, an RTMP or RTMPS server URL, and its key. If the service gives you a complete publishing URL, paste it into **Server URL** and leave **Stream key** empty. |

4. If SSApp asks for FFmpeg, click **Choose FFmpeg...** and select the installed executable. Click **Start** beside each destination you want live and look for **Streaming** on its row. **Incoming** shows the feed from OBS. **Outgoing** shows the combined bitrate sent to all running destinations.

Allow upload bandwidth for each destination. **Stop** ends one destination. Turning off **Enable RTMP input** disconnects OBS and stops every destination using that input.

For [one upload to several channels](https://socialstream.ninja/docs/video-restreaming.html#relays), start just the relay. Check which channels it will publish to first. For manual Meshcast and Cloudflare Stream destinations, set up **Channel controls** to show **Channels** in SSN.

### Send video from VDO.Ninja Studio

Choose **Multistream > From OBS or an encoder > WHIP** and click **Enable input**. On the same computer, paste the endpoint into [VDO.Ninja Studio](https://vdo.ninja/studio/) under **Output > Custom WHIP endpoint**. Click **Open WHIP Publisher**, paste the bearer token into **Auth Token** and share the publisher tab with audio. In SSN, click **Start** beside each destination you want live.

### Connect Meshcast

1. Choose **Add destination... > Meshcast > Connect Meshcast**. In your browser, select a stream and allow monitoring and publishing.
2. To add or edit channels, click **Manage channels**. In SSApp, click **Save destination**.
3. Click **Start**. Review the enabled channels and choose **Start broadcast**. SSApp sends one WHIP upload to Meshcast. With Passthrough it copies H.264 video and converts audio to Opus if needed.
4. **Stop** ends the local upload. If reconnect protection keeps the channels live, use **End broadcast** to close them all. To add this permission or renew access, choose **Edit > Reconnect**.

Already sending video to Meshcast from OBS or VDO.Ninja? Choose **Multistream > Monitor Meshcast > Connect Meshcast**. You can also choose **Use an API token** with a [token](https://app.meshcast.io/settings/api-tokens) restricted to your stream and `restreams:read`. **Disconnect** closes the monitor and leaves the broadcast running.

[See the illustrated Meshcast guide](https://socialstream.ninja/docs/video-restreaming.html#meshcast).

**Forwarding** means Meshcast is sending video. Check playback on the receiving platform. After disabling a channel, wait for **Off** to confirm the stop. If the status is unavailable or unconfirmed, check [Meshcast Restream](https://app.meshcast.io/restream).

### Choose video quality and hardware encoding

Choose **Edit > Video output** for each stopped destination.

- **Auto** copies compatible H.264 video. An established upload that falls behind can retry at lower quality.
- **Passthrough** keeps the original H.264 resolution and frame rate. Choose settings in OBS that the destination accepts.
- **Transcode** limits resolution, frame rate and bitrate. **Max frame rate** defaults to 30 fps. Choose 60 fps to keep a 60 fps source at its original frame rate while limiting bitrate. The default **Video encoder** is CPU (x264). Hardware options include NVIDIA NVENC, Intel Quick Sync and AMD AMF. On macOS, choose **Apple VideoToolbox** for hardware H.264 encoding with an FFmpeg build that includes `h264_videotoolbox`. Keep libx264 available for Auto and CPU fallback.

Check the encoder shown on the running destination. If the selected hardware encoder cannot start, SSApp tries the CPU once. A rejected stream key or invalid RTMPS certificate still needs attention.

For SRT, SRTLA, RTSP and UDP inputs, save destinations with matching Transcode settings before starting them to share one video encode. Each upload still uses its own connection. If FFmpeg reports that it cannot relay AV1 over MPEG-TS, choose H.264 on the sending encoder.

### Share a Chunkcast broadcast

With any Multistream input, choose **Add destination... > Chunkcast**, then **Save destination** and **Start**. Click **Copy viewer link** to share the full link or **Open viewer** to watch in your browser. Anyone with the link can watch. Reconnecting keeps the link. After **Stop**, the next **Start** creates a new one.

The card shows the audience and how many peers connect directly to you. Upload can be idle until someone joins, or exceed the video bitrate when you send to several peers.

### Go live again

By default, enable **RTMP input** after restarting SSApp. With secure storage available, **RTMP input settings > Enable on launch** reopens the receiver using its saved key. Turning off the input clears this preference. If secure storage is unavailable, copy the new key into OBS and add the destinations again after restarting.

Choose **Go live when OBS connects** in RTMP input settings to confirm individual destinations for automatic publishing. Each new connection with H.264 video and AAC audio starts the selected channels, including after a manual stop. Clear a channel to prevent its next automatic start. Use **Stop** to end the current broadcast. Replacing the destination URL or key clears its selection. One-time Chunkcast links start manually.

For other channels, wait for **Receiving video** and click **Start**. If one destination fails, use **Retry** on its row.

### Restream a live source

Open **Multistream > From a live broadcast**. Paste a YouTube, Twitch, or Kick watch link and click **Open stream**. A chat popout link also works. Under **Saved sources and channels**, you can choose a connected YouTube channel to find its live broadcasts or open a source you already use for chat. If several broadcasts or browser sessions match, choose the one to use. If the player asks you to sign in, use **Sign in** on the video input. When playback is ready, click **Start** beside each destination you want live.

To open a saved broadcast from **Sources and Settings**, choose **Open in Multistream...** in its gear menu. Watch links use the source's browser session and can keep streaming when you stop chat. **File > Multistream** returns to the input you were using.

For Meshcast, add the viewer link with **Add other source** and enable **Local video feed** in the source gear. In **Multistream > From a live broadcast**, choose the feed under **Local video feeds**. You can also use a Standard YouTube, Twitch or Kick source this way. Keep that source active while using its local feed.

If YouTube stops playback, choose **Show YouTube player** to see its message. Choose **Retry playback**, wait for **Ready to restream**, then start the destinations again. If YouTube keeps stopping during your own broadcast, use **From OBS or an encoder** to send video directly.

## Local voice features

SSApp adds native local voice workers:

- **Kokoro Text-to-Speech** runs in a worker and loads the bundled ONNX model when selected.
- **Local speech recognition** supports the co-host workflow using a locally cached Whisper-compatible model.
- **System TTS voices** are exposed where the operating system and Electron support them.

Workers are reused between requests so models do not reload for every message. Model loading can temporarily increase memory use, especially on the first request.

## Stream Deck and remote control

Choose **File > Set Up Stream Deck** or the top navigation item to open the setup workflow. Stream Deck commands use Social Stream Ninja's existing remote command path and can start, stop, reload, mute, or hide supported sources.

Remote control through a Social Stream Ninja session is different from the localhost AI API:

- Social Stream Ninja remote control uses its WebRTC or WebSocket transport and can cross machines.
- The AI control API binds only to `127.0.0.1` and is intended for software on the SSApp computer.

See [Automation, MCP, and Local APIs](AUTOMATION.md) for the complete distinction.

## Local WebSocket relay

The optional local relay connects Social Stream Ninja pages on the SSApp machine without using the normal remote transport.

Use **File > Enable Local Server** to start it. New installations default to `127.0.0.1:3003`. Installations that previously used port `3000` keep that port so existing OBS and overlay links do not silently break.

The menu also lets you change the port. When enabled, SSApp adds the matching `localserverport` value to generated Social Stream Ninja links.

**Allow Local Server Connections from the LAN** changes the bind address to `0.0.0.0`. LAN mode has no authentication or encryption. Enable it only on a trusted network. For cross-machine control over the internet, prefer Social Stream Ninja's normal WebRTC transport.

## Saved message history

Open **Message Browser** from the Social Stream Ninja settings panel to search saved chat and download JSON, TSV, or HTML exports. Search accepts names, numeric or text user IDs, message text, and source types.

Use **Username** to search by display name or handle, with or without `@`. To follow one account across name changes, open the three dots beside a message and choose **Filter by viewer**. When a user ID is available, the filter matches that ID on the same platform. **Reset Filters** shows everyone again.

Choose **Private note** from the same menu to save a reminder. If you choose **Use handle**, the note stays with the handle even if someone else claims it. Open **Private notes** (the lock button) to edit or delete notes, even after clearing chat. Anyone using the same local profile and room can read them.

Date filters and custom export dates use your computer's local calendar days, including the full ending day. **Last 24 Hours** exports the preceding 24 hours exactly. Export time ranges replace the on-screen date range; other active filters still apply.

The desktop Message Browser shows a snapshot taken when it opens. Close and reopen it to include newly saved messages. **Delete All History** clears the saved database, including messages outside the current filters.

The browser displays up to 500 messages at once. Scroll down for older messages and back up for newer ones; removing a row from the display does not delete its saved message. Keyboard users can Tab to the **Saved messages** region and use Page Up, Page Down, Home, or End to scroll.

## Backup and transfer

SSApp offers two intentionally different backup systems.

### Settings Backup

**File > Settings Backup** exports or imports normal SSApp and Social Stream Ninja configuration. It is the smaller, safer choice when only settings need to move.

Invalid source-list data is rejected before import. Before applying a valid import, SSApp
saves the previous settings as `settings-before-import.data` in the current profile folder.
The completion dialog shows its path; import that file to undo the most recent import.

### Advanced Full Session Transfer

**File > Advanced Full Session Transfer** creates an encrypted archive of the complete application profile. It can include:

- settings and saved sources;
- Electron browser sessions and sign-ins;
- downloaded local models;
- optional Chromium caches.

Automatic transfer backups store their encryption password through the operating system's secure credential storage. They wait for active sources to stop before running so browser state can be flushed consistently.

Private viewer notes stay out of chat exports, settings backups and full-session archives, even when you include caches. After a full restore, any notes from the previous profile remain in its pre-restore copy. They won't appear in the restored Message Browser.

Restoring a full-session archive closes SSApp, replaces the local profile, and restarts the application. The restore runner keeps a `pre-restore-*` copy of the previous data beside the user-data directory. Treat the archive and its password as sensitive: it can contain signed-in browser state.

## Application data and portable mode

Default profile locations are:

- Windows: `%APPDATA%\SocialStream\`
- macOS: `~/Library/Application Support/SocialStream/`
- Linux: `~/.config/SocialStream/`

Set `SSAPP_USER_DATA_DIR` before launch to choose an explicit profile directory. This is useful for server deployments, testing, multiple independent installations, and recoverable migrations. SSApp sets Electron's application paths early in startup, so Chromium's `--user-data-dir` is not a replacement.

The Windows portable executable keeps the expected portable behavior described in the app's migration code. Linux-specific profile, AppImage, and notification details are in [Linux Notes](LINUX_NOTES.md).

## Startup and stability controls

The **Preferences > Startup Flags** window exposes settings that must be applied before Chromium starts, including:

- locale override;
- preference for bundled Social Stream Ninja assets;
- forced TikTok classic mode;
- multiple-instance operation;
- platform compatibility options.

SSApp also tracks unclean startup failures. Repeated early crashes can automatically increase the GPU fallback level; stable sessions later ease that fallback. This is why a launch may report that stability mode was enabled even when the user did not manually change hardware acceleration.

If a source's capture page crashes, its status changes to an error. Use that source's
**Reload** button to reconnect; a successful Standard-mode page reload clears the crash error.

Use **Help > Command Line Arguments** to view the launch options supported by the running version.

## Loading development or custom sources

The File menu can load Social Stream Ninja from:

- a local folder;
- a ZIP archive;
- a user-selected `custom.js` file.

These features are intended for development, integration testing, and deliberate customization. SSApp validates local source paths and remembers the active override until it is cleared.

In this repository, `resources/social_stream_fallback` is generated packaging output, not the source of truth. Make normal Social Stream Ninja changes in the separate `social_stream` checkout.

## Headless servers

`--ssapp-headless-control` starts SSApp with its windows hidden. Chromium source windows still exist, and Linux still needs X11/Xvfb or another working Electron display backend.

Headless mode does not enable an HTTP control service. Add `--ssapp-control-api` or `SSAPP_CONTROL_API=1` only when a same-machine automation process needs it.

Read [Cloud and Headless Hosting](CLOUD_HOSTING.md) for AppImage, Xvfb, systemd, VNC, and long-running capture instructions.

## Troubleshooting

### A source is active but no messages arrive

1. Confirm the channel is live and its public chat is actually moving.
2. Show the source window and check for a sign-in wall, consent page, CAPTCHA, or ended stream.
3. Try the other connection mode offered on the source card.
4. Reload the source after changing modes.
5. Check **Status and Logs** for connector or page-load errors.

An active source with a quiet remote chat is not itself a capture failure.

### Hidden capture stops

Show the source and confirm the remote page is still receiving messages. If the page is active but SSApp output is not, record the platform, mode, approximate time, and whether reloading the source resumes capture. Developers can use the real Electron hidden-capture diagnostics described in [Cloud and Headless Hosting](CLOUD_HOSTING.md).

### A local server will not start

Check whether another program owns the port. The common defaults are `3001` for local media, `3003` for the local WebSocket relay, and `17777` for the opt-in control API. Existing installations may intentionally keep relay port `3000`.

### Settings or sign-ins need to move

Use Settings Backup for configuration only. Use encrypted Full Session Transfer when browser sessions, sign-ins, or downloaded models must move too.

### Reporting a problem

**Help > Report current issue to developer** creates a manual report. Automatic bug reporting is separate and opt-in. The menu explains what will be sent before it is enabled.
