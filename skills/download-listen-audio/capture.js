// Collects the audio Gemini streams to its Listen player, byte for byte.
// Run in the page BEFORE pressing Listen. Adds window.geminiListen:
//   status()        progress of the most recent Listen not saved yet
//   wait(seconds)   resolves with status() when complete, or when time is up
//   save(filename)  downloads the most recent Listen and stops playback;
//                   refuses if incomplete
(() => {
  if (window.geminiListen) return 'already installed';
  const captures = []; // one per Listen: { ms, mime, chunks, done, saved }
  const owner = new WeakMap(); // SourceBuffer -> capture
  const latest = () => captures[captures.length - 1];

  const addSourceBuffer = MediaSource.prototype.addSourceBuffer;
  MediaSource.prototype.addSourceBuffer = function (mime) {
    const sb = addSourceBuffer.call(this, mime);
    if (/^audio\//i.test(mime)) {
      const cap = { ms: this, mime, chunks: [], done: false, saved: false };
      captures.push(cap);
      owner.set(sb, cap);
    }
    return sb;
  };

  const appendBuffer = SourceBuffer.prototype.appendBuffer;
  SourceBuffer.prototype.appendBuffer = function (data) {
    const result = appendBuffer.call(this, data); // throws if the append is refused
    const view = ArrayBuffer.isView(data)
      ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength)
      : new Uint8Array(data);
    owner.get(this)?.chunks.push(view.slice());
    return result;
  };

  // Remember completion here: once playback stops, readyState becomes 'closed'.
  const endOfStream = MediaSource.prototype.endOfStream;
  MediaSource.prototype.endOfStream = function (...error) {
    const result = endOfStream.apply(this, error);
    for (const c of captures) if (c.ms === this) c.done = !error[0];
    return result;
  };

  // Play silently: the audio is being saved, not listened to.
  let player;
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    this.muted = true;
    player = this;
    return play.call(this);
  };

  const describe = (c) => ({
    started: true,
    complete: c.done && c.chunks.length > 0,
    mime: c.mime,
    bytes: c.chunks.reduce((n, x) => n + x.length, 0),
  });
  const status = () => {
    const c = latest();
    return c && !c.saved ? describe(c) : { started: false, complete: false };
  };

  window.geminiListen = {
    status,
    async wait(seconds = 30) {
      const end = Date.now() + seconds * 1000;
      while (!status().complete && Date.now() < end) {
        await new Promise((r) => setTimeout(r, 500));
      }
      return status();
    },
    save(filename = 'gemini-listen.mp3') {
      const c = latest();
      if (!c) throw new Error('Nothing captured: press Listen first');
      const s = describe(c);
      if (!s.complete) throw new Error('Not complete yet: ' + JSON.stringify(s));
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(c.chunks, { type: s.mime }));
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      c.saved = true;
      player?.pause();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      return { filename, ...s };
    },
  };
  return 'installed';
})();
