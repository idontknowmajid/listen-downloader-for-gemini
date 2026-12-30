# Listen Downloader for Gemini

Gemini can read its replies aloud, but there's no download button. This Claude Code plugin adds a skill that saves that audio as an MP3.

**Hear a sample: [listen-downloader.pages.dev](https://listen-downloader.pages.dev)**

- **Original audio:** it saves the exact file Gemini sends to its player, with no re-recording or converting.
- **Silent:** playback is muted while it works and stops after saving.
- **Faster than listening:** it saves as soon as the audio has loaded, not when playback ends.

## Install

In a terminal:

```
claude plugin marketplace add idontknowmajid/listen-downloader-for-gemini
claude plugin install listen-downloader@listen-downloader
```

### You need

- Claude in Chrome connected to Claude Code, and Chrome signed in to Gemini

## Use

Paste a chat link and say what you want:

> Download the Listen audio of the last reply: https://gemini.google.com/app/...

Or run `/listen-downloader:download-listen-audio` followed by the link. The file is saved to your Downloads folder.

## Use it without Claude

1. Open your Gemini chat in Chrome, then open the console (Cmd+Option+J on a Mac, Ctrl+Shift+J on Windows).
2. Read [`capture.js`](skills/download-listen-audio/capture.js), paste it in and press Enter. Only paste code you trust into a console.
3. Under the reply, open the three dots and choose **Listen**. It plays silently.
4. Run `await geminiListen.wait(120); geminiListen.save('my-audio.mp3')`.

## How it works

Gemini streams the audio to the page in small MP3 pieces. `capture.js` keeps a copy of each piece as it arrives, then joins them into one file. The script sends your audio nowhere. If you use the plugin, Claude does see the chat page while it finds the right reply.

## Limits

- This is an unofficial project, not made or supported by Google or Anthropic. It relies on how Gemini works today and may break if the site changes.
- It works only on chats you can open in your own account. Google's terms still apply.
- Gemini makes new speech each time you press Listen, so two downloads of the same reply can differ slightly.

## License

MIT
