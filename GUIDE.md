# WolfCode 0.2

A local code editor from Wolf Studio. Edit a project, run a web preview or a small Python or SQLite program, and bring your own agent to suggest changes. No account, subscription or AI model is included.

## Start

- **Android** • Use the signed APK on Android 8 or newer with an up-to-date Android System WebView. Only install APKs you trust. If you grant permission to install from your file manager, you can switch that permission off afterwards.
- **Portable desktop** • Open the separate WolfCode-v0.2.html file in a recent Chromium browser. It works offline for editing and preview. In this version the browser may block direct API calls under its cross-origin rules. Use the launcher below if that happens.
- **Desktop launcher** • Extract the full source ZIP. Install Python 3.10 or newer if needed. On Windows open Start WolfCode.cmd. On macOS or Linux run `python3 wolfcode.py` from the WolfCode folder. Leave the terminal open and use Ctrl+C to stop. The launcher listens only at http://127.0.0.1:48741/ and uses only the standard library. To prevent automatic browser launch, pass `--no-browser`. Use one copy at a time.

The launcher, portable HTML and Android app have separate local workspaces. To move projects between them, tap the project name, export a ZIP and import it in the other copy. Browser storage may be temporary in private windows or under a file URL. Export backups before moving the editor, clearing app data, reinstalling, or switching browsers.

## Upgrade from 0.1

On Android, open **the project name → Export ZIP** for each project you want to keep. Install the 0.2 APK over 0.1 without uninstalling it. Both releases share a package ID, signing certificate and workspace format. If Android reports a signing conflict, keep your old app installed until you have exported your work.

On desktop, moving or renaming an HTML file can change which browser storage it sees. Export from the old file and import the ZIP into the new one.

## Languages and examples

Choose **the project name → New project → Choose a language**. Search for a language or extension and tap a result. Confirm the project name. Each of the [50 entries](LANGUAGES.md) includes a starter file. To add one inside the current project, use **Files → New file**. Include the example or start with an empty file. A relative path such as `scripts/player.gd` creates folders.

Tap the language beside a file path to change highlighting and how **Run** handles that file. The selection is local to the workspace. **Automatic** follows the file name and recognises common script headers in extensionless files. Renaming or exporting and reimporting a file returns it to automatic detection.

Try these two playgrounds under **New project**. Each runs its own built-in example when you create the project. After that, edit the code and tap **Run**.

- **Python playground** totals the gold in a loot bag using a subset of Python 3. The first total is 885. Change 750 to 1000 and run again to get 1135. The bundled Skulpt interpreter runs the active file and some standard modules. It has no pip, interactive input or access to other project files.
- **SQLite playground** creates a loot table and ranks items by value. Add `WHERE gold >= 100` before `ORDER BY` to see just two items. Every run starts with an empty in-memory database. Save the schema and data in your SQL script. The console displays up to 150 rows total, 24 columns per result and 512 characters per cell. Runs allow up to 64 statements.

Both runners work offline, use disposable workers and have a six-second limit including startup. Python can stop earlier on long computations. Press **Stop** to interrupt a run. Web preview uses a separate frame and has no such timer.

## First five minutes

1. Open Lunar Ridge and tap the preview to move the moon. Edit the colours in src/main.js or switch the meteor setting. Live preview refreshes after a short pause.
2. Open Agent and try a local edit. These two example actions are deterministic edits to the starter project. They require no keys or network connection. Review the diff, choose files and apply. Undo the last group from the Agent pane before making further edits.
3. Use the project menu to create your own project or import a ZIP. Add a file at a path such as src/app.js to make a folder. Rename or move files through their actions menu.
4. Choose Run for the preview and use Console to inspect output. On desktop drag the preview divider vertically. On mobile use the bottom tabs.
5. To get help without an API key, select Clipboard in Agent. Write a request, attach files with the paperclip and tap the up arrow. Copy the prompt into a chat app that you trust. Paste its response back into WolfCode. Use **Load reply** and then **Review changes**. Keep the editor open during this exchange.

Desktop shortcuts include Ctrl K for files and commands, Ctrl Shift L for language selection, Ctrl / to toggle comments in supported modes, Ctrl F for find and replace, Ctrl S to save, Ctrl Enter to run, and Tab or Shift Tab for indentation. Search in the left rail looks across the project.

## Connect an agent

Open **Agent → Connect agent**. The sliders icon manages saved profiles. Choose a name and protocol. Enter a full HTTPS URL, the model ID for Chat Completions and a Bearer key if required. Never put keys in the URL or project files. Desktop also supports HTTP on localhost. Saving selects the profile. Only sending a message contacts the endpoint. To switch profiles, use the selector next to the paperclip.

- **Chat Completions** sends a non-streaming JSON POST with model, messages and stream set to false. For example, a local compatible server might use http://127.0.0.1:1234/v1/chat/completions. Use the actual path and model from your provider. WolfCode reads the first choice's assistant message. It asks the model for the reply format below.
- **Custom JSON agent** sends the request below as a JSON POST. Respond with the reply object directly, using HTTP 200. An optional token is sent as an Authorization Bearer header. Your own server can adapt this format to your agent. Streaming, MCP, CLI logins and arbitrary command execution are outside this build.

Example custom request

```json
{
  "prompt": "Make the title mint green",
  "files": [{"path":"style.css","content":"h1 { color: white; }"}],
  "model": "my-agent",
  "history": []
}
```

Expected reply

```json
{
  "message": "Updated the title colour.",
  "files": [{"path":"style.css","content":"h1 { color: #6fe6c1; }"}]
}
```

Return full text for each modified or new file. An empty files array answers a question. Edits to existing files that were not attached are rejected. New paths must be safe relative file names. There is no protocol for executing shell commands, renaming or deleting files. Plain text chat replies are displayed without file changes.

## Privacy and limits

- Direct requests share the prompt, attached files and up to three preceding exchanges from this conversation. History contains prompts and reply summaries, which can contain code. New chat clears it. The active file follows your tab unless you select specific files. Check the chips and remove secrets before sending anything. Providers may charge for requests. Cancelling stops waiting and may not prevent billing.
- Profiles persist locally, including endpoint URLs and model IDs. API keys are held in the current session's memory. They are excluded from saved profiles and ZIPs. Remove a key from the agent settings or close the editor. Clipboard mode copies the prompt and selected files to your system clipboard on request. Reloading clears chat, pending proposals and keys.
- Local autosave uses WebView or browser storage. Projects support up to 120 UTF-8 text files and 1.5 MB total uncompressed each, subject to available storage. Use ordinary stored or DEFLATE ZIPs. The direct agent prompt limit is 130 KB. Keep replies under 2 MB.
- The web preview supports index.html with local stylesheets, inline and classic JavaScript files, or standalone browser JavaScript when no HTML exists. It does not install packages, compile native projects or run a shell. It runs in a sandboxed frame with restrictive resource policies. Use the preview only with code you trust. Malicious code or infinite loops can still cause harm or freeze the editor. Inspect imports and agent changes before running them.
- This is a prototype. Keep backups and use a scoped, low-limit credential with a trusted endpoint. Only use the desktop launcher on your own computer. Do not expose it as a public server.

## Development

The shared interface is in app/src/main/assets. Android uses a WebView with an origin-targeted message channel for the document picker, ZIP writer, clipboard and HTTPS client. The desktop implementation is in wolfcode.py. Regenerate the portable HTML with `python3 portable.py`. For an Android build open this directory in Android Studio with SDK 35, JDK 17 and a compatible Gradle installation. The project uses the Android application plugin. Use your own signing key. No private keys are included.

See [bundled dependencies](DEPENDENCIES.md) for the editor modes and runtimes. The [third-party notices](app/src/main/assets/notices.txt) include licences for CodeMirror, Skulpt, sql.js, Lucide and fonts.

### Optional browser checks

With Node.js, Playwright, its Chromium browser and JSZip installed, start the Python launcher and run `node tests/test.cjs` from this directory. The test uses a local mock agent on port 48652 and disposable browser storage. A rejected test credential exercises the error path. Run `node tests/android.cjs` to simulate the message channel in a phone-sized browser. Run `node tests/languages.cjs` to check file detection, starter highlighting and sample runtimes on phone and desktop layouts. Set the URL environment variable to an absolute file URL for the portable HTML test. If you have both APKs, `node tests/upgrade.cjs OLD.apk NEW.apk` loads their web assets in the same browser context to check local storage compatibility. Set CHROMIUM to the path to your Chromium executable if needed. All checks use a browser and mock agents. Test the APK on a real phone before deploying it.
