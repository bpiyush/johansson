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

// Repeat the five inputs as a continuous, left-moving strip.
const strip = document.querySelector('#motion-strip');
const track = strip.querySelector('.motion-track');
const originalGroup = track.querySelector('.motion-group');
const motionToggle = document.querySelector('#motion-toggle');
const motionStatus = document.querySelector('#motion-status');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let motionPaused = reducedMotion.matches;
let stripVisible = true;
let groupWidth = 0;
let offset = 0;
let frame = null;
let previousTime = null;

function animateStrip(time) {
  if (previousTime !== null) offset = (offset + Math.min(time - previousTime, 100) * 0.032) % groupWidth;
  track.style.transform = `translateX(${-offset}px)`;
  previousTime = time;
  frame = requestAnimationFrame(animateStrip);
}

function updateMotion() {
  const running = !motionPaused && stripVisible && !document.hidden;
  motionToggle.textContent = motionPaused ? 'Play motion' : 'Pause motion';
  track.querySelectorAll('video').forEach(video => {
    if (running) video.play().catch(error => {
      if (error.name === 'AbortError' || motionPaused || !stripVisible || document.hidden) return;
      motionStatus.textContent = 'If playback is blocked, press Play motion to start the videos.';
      motionPaused = true;
      updateMotion();
    });
    else video.pause();
  });
  if (running && frame === null) frame = requestAnimationFrame(animateStrip);
  if (!running && frame !== null) {
    cancelAnimationFrame(frame);
    frame = null;
    previousTime = null;
  }
}

function fillStrip() {
  groupWidth = originalGroup.getBoundingClientRect().width;
  // Cover even very wide displays, plus one complete repeat for the wrap.
  const copies = Math.max(2, Math.ceil(strip.clientWidth / groupWidth) + 1);
  while (track.children.length > copies) track.lastElementChild.remove();
  while (track.children.length < copies) {
    const copy = originalGroup.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.inert = true;
    copy.querySelectorAll('video').forEach((video, index) => {
      video.addEventListener('loadedmetadata', () => {
        video.currentTime = originalGroup.querySelectorAll('video')[index].currentTime;
      }, {once: true});
    });
    track.append(copy);
  }
  offset %= groupWidth;
  track.style.transform = `translateX(${-offset}px)`;
  updateMotion();
}

originalGroup.querySelectorAll('video').forEach(video => { video.controls = false; });
strip.classList.add('is-looping');
document.querySelector('.motion-controls').hidden = false;
motionToggle.addEventListener('click', () => {
  motionPaused = !motionPaused;
  motionStatus.textContent = '';
  updateMotion();
});
reducedMotion.addEventListener('change', event => {
  motionPaused = event.matches;
  updateMotion();
});
document.addEventListener('visibilitychange', updateMotion);
new IntersectionObserver(entries => {
  stripVisible = entries[0].isIntersecting;
  updateMotion();
}).observe(strip);
new ResizeObserver(fillStrip).observe(strip);
fillStrip();
