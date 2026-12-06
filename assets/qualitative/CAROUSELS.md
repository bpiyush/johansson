# Website qualitative viewers

The public selections are recorded in `carousel.json`, `psychophysics-carousel.json`, `novel-stimuli-carousel.json`, `transfer-carousel.json`, and `synthetic-carousel.json`.

- Keypoints: three NTU525 examples from the user-specified LTX2-19B checkpoint, followed by eight manually annotated landscape examples.
- Psychophysics: one successful hidden-bird example and two SpookyBench examples marked as recovering the shape. The prose retains the caveat about human-like generated appearance. The user explicitly approved including the low-resolution 384×192 hidden-bird example on 27 November 2026.
- Novel stimuli: three annotated positive event-camera examples and three positive gesture examples.
- Applications: the requested woman-walking source → keypoints → generated example, plus two annotated out-of-context examples (kicking and pushing). These use all three original panels to show the original context and its transfer. Their watermarks are preserved.

## Playback and framing

Each viewer decodes a single composite video and draws its panels on a canvas. Input and output are shown side by side, sharing one video clock. Both the walking transfer and synthetic-data examples show their three panels in a horizontal row at full text-column width. Viewers pause when off-screen and load only their currently selected example.

All viewers span the text column. Side-by-side videos narrower than 16:9 are centered in a landscape canvas with plain padding; the subject is never stretched or cropped to fill it. Source pixels and timings are retained for existing prepared comparisons. Display scaling follows the responsive text-column width.

## NTU525 preparation

Source root on Athena: `/scratch/shared/beegfs/piyush/datasets/FinalJohanssonEval`.
Generated folder: `generated/ltx2_v2v_ic_lora_ntu14k_debug-s3000-19b-distilled-stage1-ntu525-framesceil/`.
Inputs: `videos_jkp/`, matched by filename. Actions were verified against `metadata/johansson_eval_combined-n=1636.csv`.

For the three selected clips, input panels are 480×832 and generated panels 256×416 at 30 fps. Inputs are scaled proportionally to 240×416 and padded by 8 pixels on each side, then horizontally stacked with the generated video. Extra tail frames in the generated stream are trimmed to the input duration. H.264, CRF 18, yuv420p, fast-start metadata, no audio. Posters are extracted at one second. Source identifiers and the preparation recipe are also included in the manifest entries.

The application triptychs and approved hidden-bird comparison are copied from the original manually annotated comparison files, using lossless stream copy with fast-start metadata.

## Targeted presentation crop

Only the kicking application example (`jkp_rgb_20260823_183101_3e7e802e`) uses tighter per-panel crops: source/keypoints `(176, 56, 384, 280)` and generated `(136, 36, 384, 280)`, relative to each original 640×352 panel. The resulting 1152×280 triptych retains the original timing. The uncropped source remains available. Every viewer includes a fullscreen icon beside its pause button.
