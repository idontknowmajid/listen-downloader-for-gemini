// Loudness of sample.mp3 in 96 equal slices.
const peaks = [4,4,8,98,79,21,4,5,4,4,4,71,53,51,75,77,82,28,56,79,69,59,54,60,62,37,54,63,56,60,44,8,40,50,21,15,4,4,4,4,4,43,79,81,68,48,18,45,8,73,66,33,82,47,15,6,5,4,45,59,75,76,31,36,58,57,43,15,5,4,4,4,4,20,100,30,65,43,21,4,4,38,79,69,51,54,71,10,9,12,65,35,4,5,4,4];
const $ = (id) => document.getElementById(id);
const audio = $('audio'), wave = $('wave'), play = $('play');
const box = document.querySelector('.player');
const words = [...document.querySelectorAll('#words span')];
const length = () => audio.duration || 9.552;

const bars = peaks.map((p) => {
  const bar = document.createElement('i');
  bar.style.height = p + '%';
  wave.append(bar);
  return bar;
});

function draw() {
  const t = audio.currentTime;
  bars.forEach((b, i) => b.classList.toggle('past', t > 0 && i / bars.length < t / length()));
  words.forEach((w) => w.classList.toggle('on', t >= +w.dataset.from));
  wave.setAttribute('aria-valuenow', t.toFixed(1));
  wave.setAttribute('aria-valuetext', `${t.toFixed(1)} of ${length().toFixed(1)} seconds`);
  if (!audio.paused) requestAnimationFrame(draw);
}
function seek(t) {
  audio.currentTime = Math.min(Math.max(t, 0), length());
  box.classList.add('playing');
  draw();
}

play.addEventListener('click', () => (audio.paused ? audio.play() : audio.pause()));
audio.addEventListener('play', () => {
  box.classList.add('playing', 'running');
  play.setAttribute('aria-label', 'Pause sample');
  draw();
});
audio.addEventListener('pause', () => {
  box.classList.remove('running');
  play.setAttribute('aria-label', 'Play sample');
});
audio.addEventListener('seeked', draw);
audio.addEventListener('ended', () => {
  audio.currentTime = 0;
  box.classList.remove('playing');
});
wave.addEventListener('click', (e) => {
  const r = wave.getBoundingClientRect();
  seek(((e.clientX - r.left) / r.width) * length());
});
wave.addEventListener('keydown', (e) => {
  const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
  if (step) { e.preventDefault(); seek(audio.currentTime + step); }
});

for (const button of document.querySelectorAll('.copy')) {
  button.addEventListener('click', async () => {
    const code = button.parentElement.querySelector('code');
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = 'Copied';
    } catch {
      getSelection().selectAllChildren(code);
      button.textContent = 'Selected';
    }
    setTimeout(() => (button.textContent = 'Copy'), 1800);
  });
}
