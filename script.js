const input = document.querySelector('#input-video');
const generated = document.querySelector('#generated-video');
const videos = [input, generated];
const playButton = document.querySelector('#play-pair');
const status = document.querySelector('#playback-status');
const choices = document.querySelectorAll('[data-clip]');
let playRequest = 0;

document.querySelector('#demo-controls').hidden = false;

function updateButton() {
  playButton.textContent = videos.some(video => !video.paused) ? 'Pause both' : 'Play both';
}

videos.forEach(video => {
  video.addEventListener('play', updateButton);
  video.addEventListener('pause', updateButton);
});

playButton.addEventListener('click', async () => {
  const request = ++playRequest;
  if (videos.some(video => !video.paused)) {
    videos.forEach(video => video.pause());
    return;
  }
  videos.forEach(video => { video.currentTime = 0; });
  const results = await Promise.allSettled(videos.map(video => video.play()));
  if (request !== playRequest) return;
  status.textContent = results.some(result => result.status === 'rejected')
    ? 'Use the individual video controls to start playback.' : 'Playing both videos.';
  updateButton();
});

choices.forEach(button => button.addEventListener('click', () => {
  if (button.getAttribute('aria-pressed') === 'true') return;
  ++playRequest;
  const clip = button.dataset.clip;
  videos.forEach((video, index) => {
    video.pause();
    const suffix = index === 0 ? 'jkp' : 'gen';
    video.poster = `assets/${clip}_PLD_${suffix}.jpg`;
    video.querySelector('source').src = `assets/${clip}_PLD_${suffix}.mp4`;
    video.querySelector('a').href = `assets/${clip}_PLD_${suffix}.mp4`;
    video.setAttribute('aria-label', `${index === 0 ? 'Point-light input' : 'Generated appearance'}: CMU motion capture clip ${clip}`);
    video.load();
  });
  choices.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
  status.textContent = `${button.textContent} example selected. Press Play both to watch.`;
  updateButton();
}));
