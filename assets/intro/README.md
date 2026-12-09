# Form-from-motion introduction

The introduction uses three manually labeled **input** videos and two original high-resolution SpookyBench inputs, with no generated outputs. Five neutral tabs—A, B, C, D, and E—select the examples without revealing their subjects. Captions and accessibility labels use the same neutral identifiers. `selection.json` records their source IDs, selection rationale, native dimensions, duration, and input-file checksums.

The examples are a single person kicking in a landscape frame, two people walking, the hidden-bird illusion, and two native 960×540 SpookyBench stimuli (a heart shape and a butterfly). The bird input is the 768×384 version retained by the preprocessing resolution threshold. Its generated result is irrelevant to this input-only interaction.

The first three MP4s and midpoint posters are referenced directly from their respective `assets/qualitative/<category>/<id>/` folders. The two original SpookyBench examples and lossless midpoint PNG posters live in `assets/intro/spookybench/`. They replace the earlier 480×256 processed examples in the strip. The tabbed viewer preserves each video’s aspect ratio inside a fixed landscape frame, with native playback controls. The optional filmstrip keeps each video’s natural aspect ratio at a shared display height, spans the viewport with 16-pixel side margins, and adds no letterboxing.

Tabs are the default layout. The selected video plays muted and loops; tabs advance every eight seconds, including when a video is shorter than the interval. Clicking a tab starts it from the beginning and resets the interval. Arrow keys, Home, and End select tabs. A visible button pauses automatic switching without pausing the video; native video pause also suspends switching. Playback pauses off-screen and when the browser tab is hidden, resuming only if the visitor had not paused it.

The fixed bottom-left **Display settings** button opens a panel with a layout selector (Tabs / Filmstrip), an automatic-switching checkbox, and 5-, 8-, or 12-second intervals. These choices are stored under `johansson-motion-display` in localStorage; unavailable storage does not prevent use. Reduced-motion visitors start with no automatic playback or tab switching, but can explicitly play an example or enable switching.

In filmstrip mode, still frames travel leftward at 32 pixels per second. Hovering a card pauses travel and plays that clip; leaving pauses the clip and resumes travel. Touch and keyboard activation toggle playback. Previous/next buttons jump one example and wrap around. Strip travel pauses off-screen, in a hidden browser tab, and for reduced-motion preferences. Switching layouts pauses the hidden viewer. Without JavaScript, the original strip retains native video controls and horizontal scrolling.

## SpookyBench attribution

Source: [timeblindness/spooky-bench](https://huggingface.co/datasets/timeblindness/spooky-bench), by the authors of *Time Blindness: Why Video-Language Models Can't See What Humans Can?* (Ujjwal Upadhyay, Mukul Ranjan, Zhiqiang Shen, Mohamed Elhoseiny). The dataset card declares the MIT license.

Downloaded directly from `spooky_bench.zip` in that repository using HTTP byte ranges to retrieve these two entries:

- `spooky_bench/shapes/08ab8fdbbe48.mp4`
- `spooky_bench/images/62853851c599.mp4`

Only MP4 container metadata was rewritten for fast-start playback. Compressed video stream hashes match the downloaded originals; the noise pattern, dimensions, frame count, and timing are unchanged. Archive paths, source hashes, published hashes, and video metadata are recorded in `selection.json`.
