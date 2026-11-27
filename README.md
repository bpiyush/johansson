# Recognition-by-Imagination

Project page for **Recognition-by-Imagination: A Generative Approach to Form-from-Motion**, by Piyush Bagad, Makarand Tapaswi, and Andrew Zisserman.

Website: https://bpiyush.github.io/johansson/

## Edit and preview

This is a static site with no dependencies or build step. Edit `index.html`, `style.css`, and `script.js` directly.

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. The native video controls work without JavaScript; JavaScript adds example selection and paired playback. Videos do not autoplay.

## Publish

GitHub Pages publishes the root of the `main` branch. Commit and push to update the website. All asset paths are relative so the page works under `/johansson/`.

## Content and asset provenance

The initial draft uses the supplied paper title, authors, affiliations, and abstract. Assets were copied from the local JohanssonBench checkout:

- `paper_results/cmu_mocap_pld_caption_compare/videos/`: two paired CMU motion-capture point-light/generated examples, each showing the first ten seconds. Generated clips use the LTX2 NTU14K LoRA, step 3000, native setting, as recorded in the accompanying comparison page. Labels describe the motion; they are not presented as measured classifier predictions. Posters are extracted at one second using FFmpeg.
- `paper/figures/qualitative_v2v_bullying10k_kicking.png`: qualitative event-camera input/generated-output figure, copied without alteration.
- Evaluation split counts: `PROJECT_CONTEXT.md`, checked 14 November 2026; also listed in `paper/tables/eval_actions.tex`.
- `assets/rbi-teaser.mp4`: web-encoded copy of the supplied `rbi-teaser-v2-music.mp4` (204.7 seconds). Full 1920×1080 video and music retained; H.264 CRF 23, AAC 128 kb/s, with MP4 fast-start metadata. Original local source: `/Users/oxfd2046/research/johansson/rbi-teaser-v2-music.mp4`. The poster is extracted from the source at one second. The overview loads on demand and does not autoplay.

Only selected presentation assets are included. No remote cluster access is needed to preview or publish this page. The research checkout remains a separate repository.

## Follow-up content

Add the paper URL, public research code/data links, and the final citation when available. The draft intentionally has no invented publication venue, release links, citation, or quantitative performance table.

### Benchmark assets on Athena

Verified on 27 November 2026. Root: `/scratch/shared/beegfs/piyush/datasets/FinalJohanssonEval`.

- Inputs: `videos_jkp/`.
- Split manifest: `metadata/johansson_eval_ntu525.csv`, with `id` and `action` columns.
- Selected NTU525 generation run: `generated/ltx2_v2v_ic_lora_ntu14k_debug-s3000-19b-distilled-stage1-ntu525-framesceil/`.
- The selected run contains 525 MP4 files, all with identically named inputs in `videos_jkp/`. Example naming: `NTU__val_525__S001C001P003R001A006.mp4`.
- User-specified checkpoint: LTX2-19B, NTU14K LoRA at step 3000; inference uses the distilled checkpoint, stage 1 only. These are available for a future benchmark gallery; the existing paired demo still uses the CMU examples documented above.

Other illusion results, including the flying bird, will be added later.
