// Repeat the five inputs as a continuous, left-moving strip.
const strip = document.querySelector('#motion-strip');
const track = strip.querySelector('.motion-track');
const originalGroup = track.querySelector('.motion-group');
const motionStatus = document.querySelector('#motion-status');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let stripHovered = false;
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

function playStimuli() {
  track.querySelectorAll('video').forEach(video => {
    video.play().catch(error => {
      if (error.name === 'NotAllowedError') {
        motionStatus.textContent = 'Your browser blocked autoplay. Tap the strip to start the videos.';
      }
    });
  });
}

function updateMotion() {
  // Hover stops only the film's travel; video playback is independent.
  const running = !stripHovered && !reducedMotion.matches && stripVisible && !document.hidden;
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
  playStimuli();
  offset %= groupWidth;
  track.style.transform = `translateX(${-offset}px)`;
  updateMotion();
}

originalGroup.querySelectorAll('video').forEach(video => { video.controls = false; });
strip.classList.add('is-looping');
strip.addEventListener('pointerenter', event => {
  if (event.pointerType === 'touch') return;
  stripHovered = true;
  updateMotion();
});
strip.addEventListener('pointerleave', () => {
  stripHovered = false;
  updateMotion();
});
// A gesture can recover playback if the browser initially blocked autoplay.
strip.addEventListener('pointerdown', () => {
  motionStatus.textContent = '';
  playStimuli();
});
reducedMotion.addEventListener('change', updateMotion);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) playStimuli();
  updateMotion();
});
new IntersectionObserver(entries => {
  stripVisible = entries[0].isIntersecting;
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
  const comparisonWipe = browser.querySelector('.comparison-wipe');
  const comparisonPlay = browser.querySelector('.comparison-play');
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
    const panelWidth = item.width, panelHeight = item.height;
    comparisonContext.fillStyle = '#111';
    comparisonContext.fillRect(0, 0, width, height);
    if (item.layout === 'triptych') {
      const totalWidth = panelWidth * 3;
      comparisonContext.drawImage(source, 0, 0, totalWidth, panelHeight, (width - totalWidth) / 2, 0, totalWidth, height);
      return;
    }
    const left = (width - panelWidth) / 2;
    comparisonContext.drawImage(source, panelWidth, 0, panelWidth, panelHeight, left, 0, panelWidth, height);
    comparisonContext.save();
    comparisonContext.beginPath();
    comparisonContext.rect(0, 0, width * Number(comparisonWipe.value) / 100, height);
    comparisonContext.clip();
    comparisonContext.fillStyle = '#000';
    comparisonContext.fillRect(0, 0, width, height);
    comparisonContext.drawImage(source, 0, 0, panelWidth, panelHeight, left, 0, panelWidth, height);
    comparisonContext.restore();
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
    comparisonCanvas.width = Math.max(item.width * (item.layout === 'triptych' ? 3 : 1), Math.round(item.height * 16 / 9));
    comparisonCanvas.height = item.height;
    comparisonStage.style.setProperty('--comparison-ratio', comparisonCanvas.width / item.height);
    comparisonStage.classList.toggle('is-triptych', item.layout === 'triptych');
    const labels = browser.querySelector('.comparison-labels');
    labels.classList.toggle('is-triptych', item.layout === 'triptych');
    labels.replaceChildren();
    const names = item.layout === 'triptych' ? ['Source', 'Keypoints', 'Generated'] : [item.leftLabel || 'Input JKP', 'Generated'];
    names.forEach(name => { const label = document.createElement('span'); label.textContent = name; labels.append(label); });
    browser.querySelector('.comparison-navigation').classList.toggle('is-single', comparisons.length === 1);
    comparisonWipe.value = 50;
    comparisonStage.style.setProperty('--split', '50%');
    comparisonWipe.setAttribute('aria-label', `Comparison divider: ${item.leftLabel || 'input keypoints'} on the left, generated video on the right`);
    comparisonWipe.setAttribute('aria-valuetext', '50% input, 50% generated video');
    comparisonCanvas.setAttribute('aria-label', `${item.group}: ${item.title}. ${item.layout === 'triptych' ? 'Source video, keypoints, and generated video.' : `${item.leftLabel || 'Input keypoints'} on the left, generated video on the right.`}`);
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
  comparisonWipe.addEventListener('input', () => {
    comparisonStage.style.setProperty('--split', `${comparisonWipe.value}%`);
    comparisonWipe.setAttribute('aria-valuetext', `${comparisonWipe.value}% input, ${100 - comparisonWipe.value}% generated video`);
    drawComparison();
  });
  comparisonPlay.addEventListener('click', () => {
    comparisonPaused = !comparisonPaused;
    comparisonStatus.textContent = '';
    updateComparisonPlayback();
  });
  browser.querySelector('.comparison-previous').addEventListener('click', () => showComparison(comparisonIndex - 1));
  browser.querySelector('.comparison-next').addEventListener('click', () => showComparison(comparisonIndex + 1));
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
  }).then(items => { comparisons = items; showComparison(0); }).catch(() => {
    comparisonStatus.textContent = 'The examples could not load. Please reload the page.';
  });
}
document.querySelectorAll('.comparison-browser').forEach(initializeComparison);
