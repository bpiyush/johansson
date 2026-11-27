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

// The introductory stimuli stay still until the visitor chooses to watch.
const strip = document.querySelector('#motion-strip');
const stimulusCards = [...strip.querySelectorAll('.stimulus-card')];
const stimulusVideos = stimulusCards.map(card => card.querySelector('video'));
const motionPrevious = document.querySelector('#motion-previous');
const motionNext = document.querySelector('#motion-next');
const motionPosition = document.querySelector('#motion-position');
const motionStatus = document.querySelector('#motion-status');
let activeStimulus = null;
let requestedPosition = null;
let settleTimer;

function stopStimuli(except = null) {
  activeStimulus = except;
  stimulusVideos.forEach(video => { if (video !== except) video.pause(); });
}

async function playStimulus(video) {
  stopStimuli(video);
  try {
    await video.play();
    if (activeStimulus !== video) video.pause();
  } catch {
    if (activeStimulus === video) {
      activeStimulus = null;
      motionStatus.textContent = 'Playback could not start. Tap or click the video to try again.';
    }
  }
}

function toggleStimulus(video) {
  if (video.paused) playStimulus(video);
  else stopStimuli();
}

stimulusVideos.forEach((video, index) => {
  video.controls = false;
  video.tabIndex = 0;
  video.setAttribute('role', 'button');
  video.setAttribute('aria-pressed', 'false');
  video.setAttribute('aria-label', `Play or pause motion stimulus ${index + 1}`);
  const state = stimulusCards[index].querySelector('.stimulus-state');
  const reflectPlayback = () => {
    video.setAttribute('aria-pressed', String(!video.paused));
    state.textContent = video.paused ? 'Paused' : 'Playing';
  };
  video.addEventListener('play', reflectPlayback);
  video.addEventListener('pause', reflectPlayback);
  video.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && matchMedia('(hover: hover)').matches) playStimulus(video);
  });
  video.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && activeStimulus === video) stopStimuli();
  });
  video.addEventListener('click', () => toggleStimulus(video));
  video.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.code === 'Space') {
      event.preventDefault();
      toggleStimulus(video);
    }
  });
  video.addEventListener('blur', () => { if (activeStimulus === video) stopStimuli(); });
});

function stripGeometry() {
  const max = Math.max(0, strip.scrollWidth - strip.clientWidth);
  const origin = stimulusCards[0].offsetLeft;
  const positions = [...new Set(stimulusCards.map(card => Math.min(max, card.offsetLeft - origin)))];
  return {positions, max, origin};
}

function updateMotionNavigation(position = null) {
  const {max, origin} = stripGeometry();
  const left = Math.min(max, Math.max(0, position ?? strip.scrollLeft));
  const visible = stimulusCards.map((card, index) => ({index, left: card.offsetLeft - origin, width: card.getBoundingClientRect().width}))
    .filter(card => card.left + card.width > left + 2 && card.left < left + strip.clientWidth - 2);
  const first = visible[0].index + 1, last = visible.at(-1).index + 1;
  motionPrevious.disabled = left <= 1;
  motionNext.disabled = left >= max - 1;
  motionPosition.textContent = first === last ? `${first} of ${stimulusCards.length}` : `${first}–${last} of ${stimulusCards.length}`;
}

function moveStimuli(direction) {
  stopStimuli();
  const {positions, max} = stripGeometry();
  const current = requestedPosition ?? strip.scrollLeft;
  requestedPosition = direction > 0 ? (positions.find(position => position > current + 2) ?? max)
    : ([...positions].reverse().find(position => position < current - 2) ?? 0);
  strip.scrollTo({left: requestedPosition, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  updateMotionNavigation(requestedPosition);
}

motionPrevious.addEventListener('click', () => moveStimuli(-1));
motionNext.addEventListener('click', () => moveStimuli(1));
strip.addEventListener('scroll', () => {
  stopStimuli();
  clearTimeout(settleTimer);
  settleTimer = setTimeout(() => {
    requestedPosition = null;
    updateMotionNavigation();
    // A focused or partially visible card can scroll into view as it is hovered.
    if (matchMedia('(hover: hover)').matches) {
      const hovered = stimulusVideos.find(video => video.matches(':hover'));
      if (hovered) playStimulus(hovered);
    }
  }, 150);
}, {passive: true});
strip.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    moveStimuli(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
window.addEventListener('resize', () => { requestedPosition = null; updateMotionNavigation(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) stopStimuli(); });
new IntersectionObserver(entries => {
  if (!entries[0].isIntersecting) stopStimuli();
}).observe(strip);
document.querySelector('#motion-navigation').hidden = false;
updateMotionNavigation();
