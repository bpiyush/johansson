# Form-from-motion introduction

The opening strip uses three manually labeled **input** videos and two original high-resolution SpookyBench inputs, with no generated outputs or answer labels. `selection.json` records their source IDs, selection rationale, native dimensions, duration, and input-file checksums.

The examples are a single person kicking in a landscape frame, two people walking, the hidden-bird illusion, and two native 960×540 SpookyBench stimuli (a heart shape and a butterfly). The bird input is the 768×384 version retained by the preprocessing resolution threshold. Its generated result is irrelevant to this input-only interaction.

The first three MP4s and midpoint posters are referenced directly from their respective `assets/qualitative/<category>/<id>/` folders. The two original SpookyBench examples and lossless midpoint PNG posters live in `assets/intro/spookybench/`. They replace the earlier 480×256 processed examples in the strip. Each video keeps its natural aspect ratio at a shared display height; the strip spans the viewport with 16-pixel side margins and adds no letterboxing.

Videos autoplay muted and loop together in a continuous leftward strip (32 pixels per second). Repeated groups cover the viewport and wrap without a gap; all five examples share a compact display height (up to 240 pixels on desktop, 160 on mobile). Hovering anywhere over the gray filmstrip pauses its horizontal travel; leaving resumes it from the same position. Videos keep playing, including while hovered, and there is no pause button. Strip travel also pauses while off-screen or in a hidden tab, and is disabled for reduced-motion preferences. Without JavaScript, native video controls and horizontal scrolling remain available.

## SpookyBench attribution

Source: [timeblindness/spooky-bench](https://huggingface.co/datasets/timeblindness/spooky-bench), by the authors of *Time Blindness: Why Video-Language Models Can't See What Humans Can?* (Ujjwal Upadhyay, Mukul Ranjan, Zhiqiang Shen, Mohamed Elhoseiny). The dataset card declares the MIT license.

Downloaded directly from `spooky_bench.zip` in that repository using HTTP byte ranges to retrieve these two entries:

- `spooky_bench/shapes/08ab8fdbbe48.mp4`
- `spooky_bench/images/62853851c599.mp4`

Only MP4 container metadata was rewritten for fast-start playback. Compressed video stream hashes match the downloaded originals; the noise pattern, dimensions, frame count, and timing are unchanged. Archive paths, source hashes, published hashes, and video metadata are recorded in `selection.json`.
