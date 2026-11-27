# Form-from-motion introduction

The opening strip uses three manually labeled **input** videos and two original high-resolution SpookyBench inputs, with no generated outputs or answer labels. `selection.json` records their source IDs, selection rationale, native dimensions, duration, and input-file checksums.

The examples are a single person walking, two people walking, the hidden-bird illusion, and two native 960×540 SpookyBench stimuli (a heart shape and a butterfly). The bird input is the 768×384 version retained by the preprocessing resolution threshold. Its generated result is irrelevant to this input-only interaction.

The first three MP4s and midpoint posters are referenced directly from their respective `assets/qualitative/<category>/<id>/` folders. The two original SpookyBench examples and lossless midpoint PNG posters live in `assets/intro/spookybench/`. They replace the earlier 480×256 processed examples in the strip. Each video keeps its natural aspect ratio at a shared display height; the strip spans the viewport with 16-pixel side margins and adds no letterboxing.

Videos start paused. Mouse hover plays one video; leaving it freezes the current frame. Touch users tap to toggle playback, and keyboard users focus a video and press Enter or Space. Previous/Next move one video at a time; the strip also supports horizontal swipe and keyboard Left/Right. Scrolling the strip or leaving it pauses playback. Native video controls and horizontal scrolling remain available without JavaScript. Reduced-motion preferences disable smooth strip transitions.

## SpookyBench attribution

Source: [timeblindness/spooky-bench](https://huggingface.co/datasets/timeblindness/spooky-bench), by the authors of *Time Blindness: Why Video-Language Models Can't See What Humans Can?* (Ujjwal Upadhyay, Mukul Ranjan, Zhiqiang Shen, Mohamed Elhoseiny). The dataset card declares the MIT license.

Downloaded directly from `spooky_bench.zip` in that repository using HTTP byte ranges to retrieve these two entries:

- `spooky_bench/shapes/08ab8fdbbe48.mp4`
- `spooky_bench/images/62853851c599.mp4`

Only MP4 container metadata was rewritten for fast-start playback. Compressed video stream hashes match the downloaded originals; the noise pattern, dimensions, frame count, and timing are unchanged. Archive paths, source hashes, published hashes, and video metadata are recorded in `selection.json`.
