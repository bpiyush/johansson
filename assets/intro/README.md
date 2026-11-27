# Form-from-motion introduction

The opening strip uses five manually labeled **input** videos, with no generated outputs or answer labels. `selection.json` records their source IDs, selection rationale, native dimensions, duration, and input-file checksums.

The examples are a single person walking, two people walking, the hidden-bird illusion, and two SpookyBench stimuli (a shape and an animal). The bird input is the 768×384 version retained by the preprocessing resolution threshold. Its generated result is irrelevant to this input-only interaction.

The MP4s and midpoint posters are referenced directly from their respective `assets/qualitative/<category>/<id>/` folders. These ten files are the published subset of the larger local preprocessing collection.

Videos start paused. Mouse hover plays one video; leaving it freezes the current frame. Touch users tap to toggle playback, and keyboard users focus a video and press Enter or Space. Previous/Next move one video at a time; the strip also supports horizontal swipe and keyboard Left/Right. Scrolling the strip or leaving it pauses playback. Native video controls and horizontal scrolling remain available without JavaScript. Reduced-motion preferences disable smooth strip transitions.
