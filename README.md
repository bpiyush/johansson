# Recognition-by-Imagination

Project page for **Recognition-by-Imagination: A Generative Approach to Form-from-Motion**, by Piyush Bagad, Makarand Tapaswi, and Andrew Zisserman.

Website: https://bpiyush.github.io/johansson/

## Edit and preview

This is a static site with no dependencies or build step. Edit `index.html`, `style.css`, and `script.js` directly.

```sh
python3 scripts/serve.py
```

Open http://localhost:8000. This preview server supports byte-range requests, so the overview can seek before the entire video has downloaded. The introduction defaults to five tabs labeled A–E with muted video playback and automatic switching every eight seconds. The fixed bottom-left Display settings button switches between tabs and the original filmstrip, enables or pauses automatic tab switching, and selects a 5-, 8-, or 12-second interval. Preferences are saved in the visitor’s browser. Playback and tab switching pause off-screen or in a hidden browser tab; reduced-motion visitors start with playback and automatic switching disabled. In filmstrip mode, hover stops the strip and plays the selected clip; previous/next buttons move one example at a time and wrap around. The overview has icon controls, and qualitative viewers use synchronized side-by-side videos. The application examples show source, keypoints, and generated views in a horizontal row.

## Publish

GitHub Pages publishes the root of the `main` branch. Run `python3 scripts/version_assets.py` before committing to refresh content-hashed CSS/JS URLs, then commit and push to update the website. All asset paths are relative so the page works under `/johansson/`.

## Content and asset provenance

The initial draft uses the supplied paper title, authors, affiliations, and abstract. Assets were copied from the local JohanssonBench checkout:

- `paper_results/cmu_mocap_pld_caption_compare/videos/`: two paired CMU motion-capture point-light/generated examples, each showing the first ten seconds. Generated clips use the LTX2 NTU14K LoRA, step 3000, native setting, as recorded in the accompanying comparison page. Labels describe the motion; they are not presented as measured classifier predictions. Posters are extracted at one second using FFmpeg.
- `paper/figures/qualitative_v2v_bullying10k_kicking.png`: qualitative event-camera input/generated-output figure, copied without alteration.
- Evaluation split counts: `PROJECT_CONTEXT.md`, checked 14 November 2026; also listed in `paper/tables/eval_actions.tex`.
- `assets/rbi-teaser.mp4`: web-encoded excerpt of the supplied `rbi-teaser-v2-music.mp4`, trimmed from 0:02 to 3:18 (196 seconds). 1920×1080 video and music retained; H.264 CRF 23, AAC 128 kb/s, with MP4 fast-start metadata. Original local source: `/Users/oxfd2046/research/johansson/rbi-teaser-v2-music.mp4`. The poster is extracted one second into the trimmed video. The overview loads on demand and does not autoplay.

Only selected presentation assets are included. No remote cluster access is needed to preview or publish this page. The research checkout remains a separate repository.

## Follow-up content

Add the paper URL, public research code/data links, and the final citation when available. The page does not invent a publication venue or release links. The JohanssonBench chart is cropped from the supplied overview video.

### Benchmark assets on Athena

Verified on 27 November 2026. Root: `/scratch/shared/beegfs/piyush/datasets/FinalJohanssonEval`.

- Inputs: `videos_jkp/`.
- Split manifest: `metadata/johansson_eval_ntu525.csv`, with `id` and `action` columns.
- Selected NTU525 generation run: `generated/ltx2_v2v_ic_lora_ntu14k_debug-s3000-19b-distilled-stage1-ntu525-framesceil/`.
- The selected run contains 525 MP4 files, all with identically named inputs in `videos_jkp/`. Example naming: `NTU__val_525__S001C001P003R001A006.mp4`.
- User-specified checkpoint: LTX2-19B, NTU14K LoRA at step 3000; inference uses the distilled checkpoint, stage 1 only. Three examples from this run now open the keypoint results carousel. Their original portrait proportions are retained inside a full-width landscape comparison frame.

The psychophysics section includes the annotated successful hidden-bird result and two SpookyBench examples.

## Prepared qualitative assets

Manually selected Civo examples are staged locally in [`assets/qualitative/`](assets/qualitative/CAROUSELS.md). The collection contains separate input/generated videos and standardized two-panel comparisons, grouped by manual category. Its manifest preserves labels, comments, source paths, crop geometry, and checksums. See `assets/qualitative/CAROUSELS.md` for the website selections, framing, provenance, and the approved hidden-bird resolution exception. Three prepared input videos and two original high-resolution SpookyBench inputs now appear in the introductory tabbed viewer and optional filmstrip; [`assets/intro/selection.json`](assets/intro/selection.json) records that published subset. The five `*-carousel.json` / `carousel.json` manifests select 23 examples for the keypoint, psychophysics, novel-stimuli, transfer, and synthetic-data viewers. Only the referenced media are needed for publication; the remaining prepared assets stay local.
