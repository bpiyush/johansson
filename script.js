// Still frames reveal their motion only when a visitor explores a card.
const strip = document.querySelector('#motion-strip');
const track = strip.querySelector('.motion-track');
const originalGroup = track.querySelector('.motion-group');
const motionStatus = document.querySelector('#motion-status');
const motionNavigation = document.querySelector('#motion-navigation');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let stripHovered = false;
let stripFocused = false;
let navigationHovered = false;
let navigationFocused = false;
let stripVisible = true;
let activeStimulus = null;
let stimulusRequest = 0;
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
  const running = groupWidth > 0 && !stripHovered && !stripFocused && !navigationHovered && !navigationFocused && !activeStimulus && !reducedMotion.matches && stripVisible && !document.hidden;
  if (running && frame === null) frame = requestAnimationFrame(animateStrip);
  if (!running && frame !== null) {
    cancelAnimationFrame(frame);
    frame = null;
    previousTime = null;
  }
}

function pauseStimulus() {
  stimulusRequest += 1;
  if (activeStimulus) {
    activeStimulus.pause();
    const card = activeStimulus.closest('.stimulus-card');
    card.classList.remove('is-playing');
    card.setAttribute('aria-pressed', 'false');
    activeStimulus = null;
  }
  updateMotion();
}

function playStimulus(card) {
  const video = card.querySelector('video');
  if (activeStimulus === video) return;
  pauseStimulus();
  activeStimulus = video;
  const request = ++stimulusRequest;
  motionStatus.textContent = '';
  card.classList.add('is-playing');
  card.setAttribute('aria-pressed', 'true');
  updateMotion();
  video.play().then(() => {
    // A pointer can leave before the browser finishes starting playback.
    if (request !== stimulusRequest) return;
    if (activeStimulus !== video || document.hidden || !stripVisible) video.pause();
  }).catch(error => {
    if (request !== stimulusRequest || activeStimulus !== video) return;
    pauseStimulus();
    if (error.name !== 'AbortError') motionStatus.textContent = 'Tap or click the example to play it.';
  });
}

function prepareStimulus(card, duplicate = false) {
  const video = card.querySelector('video');
  video.autoplay = false;
  video.controls = false;
  video.pause();
  card.classList.remove('is-playing');
  card.tabIndex = duplicate ? -1 : 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-pressed', 'false');
  card.setAttribute('aria-label', `${video.getAttribute('aria-label')}. Hover to play; Enter, Space, or tap to toggle playback.`);
  if (!card.querySelector('.stimulus-hint')) {
    const hint = document.createElement('span');
    hint.className = 'stimulus-hint';
    hint.setAttribute('aria-hidden', 'true');
    card.append(hint);
  }
  card.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') playStimulus(card);
  });
  card.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && activeStimulus === video) pauseStimulus();
  });
  card.addEventListener('click', event => {
    // Mouse hover already plays; touch toggles without relying on synthetic hover.
    if (event.pointerType === 'mouse' && activeStimulus === video) return;
    if (activeStimulus === video) pauseStimulus();
    else playStimulus(card);
  });
  card.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.code !== 'Space') return;
    event.preventDefault();
    if (activeStimulus === video) pauseStimulus();
    else playStimulus(card);
  });
}

function fillStrip() {
  groupWidth = originalGroup.getBoundingClientRect().width;
  if (!groupWidth) return;
  const copies = reducedMotion.matches ? 1 : Math.max(2, Math.ceil(strip.clientWidth / groupWidth) + 1);
  while (track.children.length > copies) {
    if (activeStimulus && track.lastElementChild.contains(activeStimulus)) pauseStimulus();
    track.lastElementChild.remove();
  }
  while (track.children.length < copies) {
    const copy = originalGroup.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    // Repeated cards remain pointer-interactive, but are excluded from keyboard/AT navigation.
    copy.querySelectorAll('.stimulus-card').forEach(card => prepareStimulus(card, true));
    track.append(copy);
  }
  strip.classList.toggle('is-looping', !reducedMotion.matches);
  // Leave enough room to align the final card when using native scrolling.
  const lastCardWidth = originalGroup.lastElementChild.getBoundingClientRect().width;
  track.style.paddingRight = reducedMotion.matches ? `${Math.max(0, strip.clientWidth - lastCardWidth)}px` : '0px';
  if (!reducedMotion.matches) strip.scrollLeft = 0;
  offset = reducedMotion.matches ? 0 : offset % groupWidth;
  track.style.transform = `translateX(${-offset}px)`;
  updateMotion();
}

function stepStimulus(direction) {
  if (!groupWidth) return;
  pauseStimulus();
  const cards = [...originalGroup.querySelectorAll('.stimulus-card')];
  const groupLeft = originalGroup.getBoundingClientRect().left;
  const positions = cards.map(card => card.getBoundingClientRect().left - groupLeft);
  const current = reducedMotion.matches ? strip.scrollLeft : offset;
  let index;
  if (direction > 0) {
    index = positions.findIndex(position => position > current + 2);
    if (index === -1) index = 0;
  } else {
    index = positions.findLastIndex(position => position < current - 2);
    if (index === -1) index = cards.length - 1;
  }
  if (reducedMotion.matches) strip.scrollLeft = positions[index];
  else {
    offset = positions[index];
    track.style.transform = `translateX(${-offset}px)`;
  }
  motionStatus.textContent = `Example ${index + 1} of ${cards.length}`;
}

document.querySelector('#motion-previous').addEventListener('click', () => stepStimulus(-1));
document.querySelector('#motion-next').addEventListener('click', () => stepStimulus(1));
motionNavigation.hidden = false;
motionNavigation.addEventListener('pointerenter', event => {
  if (event.pointerType !== 'mouse') return;
  navigationHovered = true;
  updateMotion();
});
motionNavigation.addEventListener('pointerleave', () => {
  navigationHovered = false;
  updateMotion();
});
motionNavigation.addEventListener('focusin', () => {
  navigationFocused = true;
  updateMotion();
});
motionNavigation.addEventListener('focusout', event => {
  navigationFocused = motionNavigation.contains(event.relatedTarget);
  updateMotion();
});

originalGroup.querySelectorAll('.stimulus-card').forEach(card => prepareStimulus(card));
strip.addEventListener('pointerenter', event => {
  if (event.pointerType !== 'mouse') return;
  stripHovered = true;
  updateMotion();
});
strip.addEventListener('pointerleave', event => {
  if (event.pointerType !== 'mouse') return;
  stripHovered = false;
  pauseStimulus();
});
strip.addEventListener('focusin', event => {
  const card = event.target.closest('.stimulus-card');
  stripFocused = Boolean(card && card.matches(':focus-visible'));
  if (stripFocused && !reducedMotion.matches) {
    offset = (offset + card.getBoundingClientRect().left - strip.getBoundingClientRect().left + groupWidth) % groupWidth;
    track.style.transform = `translateX(${-offset}px)`;
  }
  updateMotion();
});
strip.addEventListener('focusout', event => {
  stripFocused = strip.contains(event.relatedTarget);
  pauseStimulus();
});
// Tapping outside a playing card restores the still-frame strip on touchscreens.
document.addEventListener('pointerdown', event => {
  if (activeStimulus && !activeStimulus.closest('.stimulus-card').contains(event.target)) pauseStimulus();
});
reducedMotion.addEventListener('change', fillStrip);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseStimulus();
  updateMotion();
});
new IntersectionObserver(entries => {
  stripVisible = entries[0].isIntersecting;
  if (!stripVisible) pauseStimulus();
  updateMotion();
}).observe(strip);
new ResizeObserver(fillStrip).observe(strip);
fillStrip();

// Compact overlay controls for the overview video.
const overview = document.querySelector('#overview-video');
const overviewPlayer = document.querySelector('#overview-player');
const overviewPlay = document.querySelector('#overview-play');
const overviewSeek = document.querySelector('#overview-seek');
const overviewTime = document.querySelector('#overview-time');
const overviewSpeed = document.querySelector('#overview-speed');
const overviewMute = document.querySelector('#overview-mute');
const overviewVolume = document.querySelector('#overview-volume');
const overviewFullscreen = document.querySelector('#overview-fullscreen');
const overviewStatus = document.querySelector('#overview-status');

function formatTime(seconds) {
  const time = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}`;
}
function updateOverview() {
  const duration = Number.isFinite(overview.duration) ? overview.duration : 0;
  overviewSeek.max = duration;
  overviewSeek.disabled = !duration;
  overviewSeek.value = overview.currentTime;
  overviewSeek.setAttribute('aria-valuetext', `${formatTime(overview.currentTime)} of ${formatTime(duration)}`);
  overviewTime.textContent = `${formatTime(overview.currentTime)} / ${formatTime(duration)}`;
  overviewPlayer.classList.toggle('is-paused', overview.paused);
  overviewPlayer.classList.toggle('is-muted', overview.muted || overview.volume === 0);
  overviewPlay.setAttribute('aria-label', overview.paused ? 'Play' : 'Pause');
  overviewPlay.title = overviewPlay.getAttribute('aria-label');
  overviewMute.setAttribute('aria-label', overview.muted || overview.volume === 0 ? 'Unmute' : 'Mute');
  overviewMute.title = overviewMute.getAttribute('aria-label');
  overviewSeek.style.setProperty('--progress', `${duration ? overview.currentTime / duration * 100 : 0}%`);
  overviewVolume.value = overview.muted ? 0 : overview.volume;
}
function seekOverview(time) {
  if (!Number.isFinite(overview.duration)) return;
  overview.currentTime = Math.max(0, Math.min(overview.duration, time));
  updateOverview();
}
async function toggleOverview() {
  if (!overview.paused) overview.pause();
  else {
    try { await overview.play(); overviewStatus.textContent = ''; }
    catch { overviewStatus.textContent = 'Playback could not start. Please try again.'; }
  }
}
['loadedmetadata', 'durationchange', 'timeupdate', 'play', 'pause', 'ended', 'volumechange'].forEach(event => overview.addEventListener(event, updateOverview));
overviewPlay.addEventListener('click', toggleOverview);
overview.addEventListener('click', toggleOverview);
overviewSeek.addEventListener('input', () => seekOverview(Number(overviewSeek.value)));
overviewSpeed.addEventListener('change', () => { overview.playbackRate = Number(overviewSpeed.value); });
overviewMute.addEventListener('click', () => {
  if (overview.muted || overview.volume === 0) { overview.muted = false; if (!overview.volume) overview.volume = 1; }
  else overview.muted = true;
});
overviewVolume.addEventListener('input', () => { overview.muted = false; overview.volume = Number(overviewVolume.value); });
overviewFullscreen.hidden = !document.fullscreenEnabled && !overview.webkitEnterFullscreen;
overviewFullscreen.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.fullscreenEnabled) await overviewPlayer.requestFullscreen();
    else overview.webkitEnterFullscreen();
  } catch { overviewStatus.textContent = 'Fullscreen is unavailable in this browser.'; }
});
document.addEventListener('fullscreenchange', () => {
  overviewFullscreen.setAttribute('aria-label', document.fullscreenElement === overviewPlayer ? 'Exit fullscreen' : 'Fullscreen');
  overviewFullscreen.title = overviewFullscreen.getAttribute('aria-label');
});
overviewPlayer.addEventListener('keydown', event => {
  if (event.target.matches('input, select, button')) return;
  if (event.code === 'Space') { event.preventDefault(); toggleOverview(); }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault(); seekOverview(overview.currentTime + (event.key === 'ArrowLeft' ? -10 : 10));
  }
});
overviewPlayer.tabIndex = 0;
overviewPlayer.setAttribute('aria-label', 'Overview video player. Space to play or pause; left and right arrows to skip ten seconds.');
overview.controls = false;
document.querySelector('#overview-controls').hidden = false;
updateOverview();

// Each viewer uses one video for both halves, keeping every frame synchronized.
function initializeComparison(browser) {
  const comparisonStage = browser.querySelector('.comparison-stage');
  const comparisonSource = browser.querySelector('.comparison-source');
  const comparisonCanvas = browser.querySelector('.comparison-canvas');
  const comparisonContext = comparisonCanvas.getContext('2d');
  const comparisonPlay = browser.querySelector('.comparison-play');
  const comparisonFullscreen = browser.querySelector('.comparison-fullscreen');
  const comparisonStatus = browser.querySelector('.comparison-status');
  let comparisons = [];
  let comparisonIndex = 0;
  let comparisonVisible = false;
  let comparisonPaused = false;
  let comparisonFrame = null;
  let comparisonPoster = null;
  let comparisonRequest = 0;

  function drawComparison() {
    const source = comparisonSource.readyState >= 2 ? comparisonSource : comparisonPoster;
    if (!source || (source instanceof HTMLImageElement && !source.complete)) return;
    const item = comparisons[comparisonIndex];
    if (!item) return;
    const width = comparisonCanvas.width, height = comparisonCanvas.height;
    const panels = item.layout === 'triptych' ? 3 : 2;
    comparisonContext.fillStyle = '#111';
    comparisonContext.fillRect(0, 0, width, height);
    const totalWidth = item.width * panels;
    comparisonContext.drawImage(source, 0, 0, totalWidth, item.height,
      (width - totalWidth) / 2, 0, totalWidth, height);
  }
  function animateComparison() {
    drawComparison();
    comparisonFrame = requestAnimationFrame(animateComparison);
  }
  function reflectComparisonPlayback() {
    comparisonPlay.classList.toggle('is-paused', comparisonSource.paused);
    const label = comparisonSource.paused ? 'Play comparison' : 'Pause comparison';
    comparisonPlay.setAttribute('aria-label', label);
    comparisonPlay.title = label;
  }
  function updateComparisonPlayback() {
    const running = comparisons.length && comparisonVisible && !comparisonPaused && !document.hidden;
    if (running) {
      const request = comparisonRequest;
      comparisonSource.play().catch(error => {
        if (request !== comparisonRequest || error.name === 'AbortError') return;
        comparisonStatus.textContent = 'Press play to start this comparison.';
        comparisonPaused = true;
        updateComparisonPlayback();
      });
      if (comparisonFrame === null) comparisonFrame = requestAnimationFrame(animateComparison);
    } else {
      comparisonSource.pause();
      if (comparisonFrame !== null) cancelAnimationFrame(comparisonFrame);
      comparisonFrame = null;
    }
    reflectComparisonPlayback();
  }
  function showComparison(index) {
    if (!comparisons.length) return;
    comparisonIndex = (index + comparisons.length) % comparisons.length;
    const item = comparisons[comparisonIndex];
    const request = ++comparisonRequest;
    comparisonPaused = false;
    comparisonSource.pause();
    const panels = item.layout === 'triptych' ? 3 : 2;
    comparisonCanvas.width = Math.max(item.width * panels, Math.round(item.height * 16 / 9));
    comparisonCanvas.height = item.height;
    comparisonStage.style.setProperty('--panel-count', panels);
    const labels = browser.querySelector('.comparison-labels');
    labels.replaceChildren();
    const names = item.layout === 'triptych' ? ['Source', 'Keypoints', 'Generated'] : [item.leftLabel || 'Input JKP', 'Generated'];
    names.forEach(name => { const label = document.createElement('span'); label.textContent = name; labels.append(label); });
    browser.querySelector('.comparison-navigation').classList.toggle('is-single', comparisons.length === 1);
    comparisonCanvas.setAttribute('aria-label', `${item.group}: ${item.title}. ${item.layout === 'triptych' ? `Source video, keypoints, and generated video, from left to right.` : `${item.leftLabel || 'Input keypoints'} on the left, generated video on the right.`}`);
    comparisonPoster = new Image();
    comparisonPoster.onload = () => { if (request === comparisonRequest) drawComparison(); };
    comparisonPoster.src = item.poster;
    comparisonSource.src = item.video;
    comparisonSource.load();
    browser.querySelector('.comparison-position').textContent = comparisons.length === 1 ? item.group : `${comparisonIndex + 1} / ${comparisons.length} · ${item.group}`;
    browser.querySelector('.comparison-title').textContent = item.title;
    comparisonStatus.textContent = '';
    updateComparisonPlayback();
  }
  comparisonPlay.addEventListener('click', () => {
    comparisonPaused = !comparisonPaused;
    comparisonStatus.textContent = '';
    updateComparisonPlayback();
  });
  comparisonFullscreen.hidden = !document.fullscreenEnabled;
  comparisonFullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement === comparisonStage) await document.exitFullscreen();
      else await comparisonStage.requestFullscreen();
    } catch { comparisonStatus.textContent = 'Fullscreen is unavailable in this browser.'; }
  });
  document.addEventListener('fullscreenchange', () => {
    const label = document.fullscreenElement === comparisonStage ? 'Exit fullscreen' : 'Fullscreen comparison';
    comparisonFullscreen.setAttribute('aria-label', label);
    comparisonFullscreen.title = label;
  });
  browser.querySelector('.comparison-previous')?.addEventListener('click', () => showComparison(comparisonIndex - 1));
  browser.querySelector('.comparison-next')?.addEventListener('click', () => showComparison(comparisonIndex + 1));
  ['loadeddata', 'seeked'].forEach(event => comparisonSource.addEventListener(event, drawComparison));
  ['play', 'pause'].forEach(event => comparisonSource.addEventListener(event, reflectComparisonPlayback));
  comparisonSource.addEventListener('error', () => { comparisonStatus.textContent = 'This video could not load. Try another result.'; });
  document.addEventListener('visibilitychange', updateComparisonPlayback);
  new IntersectionObserver(entries => {
    comparisonVisible = entries[0].isIntersecting;
    updateComparisonPlayback();
  }).observe(comparisonStage);
  fetch(browser.dataset.manifest).then(response => {
    if (!response.ok) throw new Error('Could not load examples');
    return response.json();
  }).then(items => {
    comparisons = browser.dataset.exampleId ? items.filter(item => item.id === browser.dataset.exampleId) : items;
    if (!comparisons.length) throw new Error('Example not found');
    showComparison(0);
  }).catch(() => {
    comparisonStatus.textContent = 'The examples could not load. Please reload the page.';
  });
}
document.querySelectorAll('.comparison-browser').forEach(initializeComparison);
