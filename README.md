<p align="center"><img src="app/src/main/assets/wolf.svg" alt="" width="78"></p>
<h1 align="center">WolfCode</h1>
<p align="center"><b>WOLF STUDIO &nbsp; · &nbsp; Android &amp; desktop &nbsp; · &nbsp; Alpha 0.2</b></p>

Write code on your phone or computer, see it run, and review changes from an AI agent you choose. WolfCode keeps projects on your device. You can try the editor without an account or API key.

## Try WolfCode

| Platform | Get started |
| --- | --- |
| Android | [Download the signed APK](downloads/WolfCode-v0.2.apk?raw=true) for Android 8+ with an up-to-date System WebView. |
| Desktop | [Download the portable HTML](downloads/WolfCode-v0.2.html?raw=true) and open the saved file in a recent Chromium browser. |
| Desktop with a local launcher | Download the repository, extract it and run `python3 wolfcode.py` with Python 3.10+. Windows users can open `Start WolfCode.cmd`. |

[Check file hashes](downloads/SHA256SUMS.txt) · [Setup and agent guide](GUIDE.md) · [Third-party notices](app/src/main/assets/notices.txt)

## What’s new in 0.2

WolfCode now recognises **50 languages and file formats**. Start a Godot script, a C# class or a Lua game mechanic from the project menu. For a quick offline experiment, try **New project → Python playground** and change the value of a legendary sword. Try **SQLite playground** to rank the loot by price.

<p align="center">
  <img src="docs/web.png" alt="Lunar Ridge web preview on a narrow screen" width="31%">
  <img src="docs/languages.png" alt="Language picker with offline and edit-only labels" width="31%">
  <img src="docs/sql.png" alt="SQLite script with a loot table in the console" width="31%">
</p>

Tap the language next to any file path to override detection. Choose **Automatic** to reset it. On desktop, use **Ctrl Shift L** for the picker. See [all 50 examples and runtime support](LANGUAGES.md).

### Your first edit

1. Open **Lunar Ridge** and tap the night sky to move the moon.
2. Open **Agent → Toggle the meteor shower**. This built-in example runs locally.
3. Choose **Review changes**. Check the highlighted line and tap **Apply selected**.
4. Watch the sky change. Use **Undo last edit** to restore it or tap the project name to export your own ZIP.

## Connect your own agent

- **Clipboard** lets you carry a prompt to a chat app and paste the response back for review.
- **Chat Completions** supports compatible endpoints that return a single assistant message. The [connection guide](GUIDE.md#connect-an-agent) covers setup and the expected format.
- **Custom JSON** lets you wire in your own service. Your agent can propose full replacements for selected files or add new files.

You choose the files, inspect additions and removals, and decide which edits to apply. WolfCode stops a proposal from overwriting a file that changed while the agent was working. After an agent edit, tap **Run** when you are ready to execute the project.

## Before testing

- Back up your work with **Export ZIP**. Browser and Android workspaces are separate. Clearing app data can erase projects.
- Run local web projects, small Python programs (Skulpt) and SQL scripts (in-memory SQLite). You can also preview SVG and validate JSON. Other languages require external tools to run. This alpha has no package installer, shell or native compiler. Run only code you trust.
- Direct agent requests share your prompt, chosen files and up to three earlier exchanges with your endpoint. Check for secrets. Use a scoped key with a provider you trust. Provider fees may apply.
- Browser checks cover the 50 starter files, offline examples, project upgrades, ZIP transfers, test agents and a simulated Android message channel. The APK signature has been verified. Physical Android devices and live AI providers still need testing.

## Help test the alpha

Try one edit on a real project and tell us what happened. Include your device, browser or Android version and the steps to reproduce the problem. Keep API keys, private code and personal details out of issues.

If WolfCode helped you build something, a star helps other developers find the project.

## Licence

Original code and documentation are [source-available under the WolfCode Non-Commercial Licence 1.0](LICENSE). Free personal and educational use, modification and sharing are permitted for non-commercial purposes with attribution. Commercial use, including resale and internal business use, requires prior written permission. Third-party terms and earlier grants remain in force. [Previous licence](https://github.com/Black7i77/WolfCode/blob/07dc74435d4b0ab993d24f3ecf149c4d459d1e07/LICENSE). See [licensing details](LICENSING.md).
