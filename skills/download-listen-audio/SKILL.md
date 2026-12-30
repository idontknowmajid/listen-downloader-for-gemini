---
name: download-listen-audio
description: Download the original "Listen" (read aloud) audio of a Gemini reply as an MP3. Use when the user gives a gemini.google.com/app/... link or an open Gemini chat and wants to download, save or export its Listen audio, voice or speech.
---

# Download Gemini's Listen audio

Gemini has no download button for Listen, but it streams the audio to the page as MP3 pieces through a MediaSource. `capture.js`, next to this file, collects those pieces so they can be saved unchanged. Do not record system audio, re-encode, or generate the speech with another voice: the user wants the original.

You need a browser tool that is signed in to the user's Gemini account and can run JavaScript in the page, such as Claude in Chrome. If the user has said which browser to use, use that one. If there is none, give them the manual steps in the last section.

## Steps

1. Open the chat link in a **new tab** and wait for the replies to load. If a sign-in page appears, ask the user to sign in.
2. Pick the reply. Each has its own audio. If the user did not say which one, use the last reply and say so at the end.
3. Run the whole of `capture.js` in the page. It must run **before** Listen is pressed, and again after any reload. It returns `installed`.
4. On that reply, open **Show more options** (the three dots under it) and click **Listen**. Take a screenshot to find the item. Playback is muted. Never click the thumbs, Regenerate, Export or Report items.
5. Run `await geminiListen.wait(30)`. Repeat until `complete` is `true`; long replies take longer. If `started` is still `false`, Listen was not pressed or the script ran too late: reload and go back to step 3.
6. Run `geminiListen.save('<short-name>.mp3')`. It goes to the browser's download folder. Saving also stops the playback. Use a different name for each reply.
7. Check the file: its size must equal the `bytes` that `save` returned, and it must open as audio (`afinfo` on macOS, `ffprobe` elsewhere). If `mime` is not `audio/mpeg`, use the matching extension instead of `.mp3`.
8. Close the tab you opened. Tell the user where the file is, which reply it is, its length and its format.

For several replies, repeat steps 4 to 7 in the same tab. Only the most recent Listen is saved each time, so save one before starting the next. After a save, `started` goes back to `false` until the next Listen begins. Chrome may ask the user to allow multiple downloads.

Gemini generates new speech on every Listen, so two downloads of one reply can differ slightly in length and size. Compare a file only with the `bytes` of its own save.

## If it stops working

Gemini may change its player. If Listen plays but `started` stays `false`, look at how the audio arrives now (an `<audio>` source, a `blob:` URL, `decodeAudioData`, or a network response) and save those original bytes. Tell the user that `capture.js` needs an update.

## Manual steps, with no browser tool

1. Open the chat in Chrome, then open DevTools > Console.
2. Paste the contents of `capture.js` and press Enter.
3. Under the reply, choose the three dots > Listen.
4. Run `await geminiListen.wait(120)`. When it shows `complete: true`, run `geminiListen.save('gemini-listen.mp3')`.
