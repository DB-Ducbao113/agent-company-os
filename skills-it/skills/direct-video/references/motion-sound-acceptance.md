# Meaningful animation and sound design acceptance for illustrated video

## Verified failure class: NOVA-07 Wi-Fi Short V4 (December 2026)

The user rejected a technically valid H.264/AAC Short as dull: six chibi
device panels were close to static, the character mainly bobbed slightly,
and a few original sound cues did not communicate what was happening.
The MP4 passed 1,011 decoded frames, perfect frame timestamps and AAC
sample alignment. **Those measurements do not establish motion-design
quality** or engagement. Correct the creative failure by illustrating
meaningful changes aligned to the narrative before rerunning technical QA.

## Scene motion contract

For every animated explainer scene, capture:

1. **Information beat:** the one fact/action the audience should understand.
2. **Visual action:** the actual object/character changing: signal arcs,
   traveling packets, router LEDs, equipment reaction, warning status,
   completed checklist or character gesture. Define start, impact, hold
   and exit frame so there is no extended unexplained dead stillness.
3. **Staging:** keep an anchored composition and explicitly reserve
   no-effects zones around typography, character faces and subtitles.
4. **Audio cue:** map each impact to an audible original/copyright-cleared
   effect, preferably by one shared FPS and PCM sample clock. Keep a
   level budget below narration; distinguish the old mix from new Foley.
5. **Motion character:** use restrained anticipation, eased acceleration
   and deceleration, occasional overshoot/settle and purposeful emphasis.
   Avoid random full-frame movement, repeated flashing, busy confetti
   during speech or incidental jitter that contradicts calm teaching.

Visual effects must **explain the script**, not merely decorate it. A
2D illustrated Wi-Fi wave should actually radiate; a data packet should
reach nodes in the correct order; each troubleshooting check should gain
feedback when spoken. Do not animate network elements in a technically
false order just because the screen path is more convenient.

## Required QA evidence

- Contact sheets at two or more materially different timestamps in
  each scene, plus a normal-speed **continuous playback** check.
- A scene-to-motion matrix describing visible movement and its location.
- A frame-to-sample cue sheet for at least every significant SFX, with
  actual waveform change verified near the trigger.
- Confirm every scene's animation actually appears in the **final encoded**
  video, including mid-action states and entry/exit; storyboard stills
  alone are insufficient.
- Check for text/card collisions, stale arrows, device misidentification,
  clipping, motion discontinuity, corrupted frame order, cut-off speech,
  sound clutter, and unintelligible narration over music.
- Technical verification: frame count/PTS, codec, channel/sample rate,
  stereo/mono, peak, AAC vs source alignment and sample-accurate duration.
- Report mechanical PASS separately from the user's subjective
  creative acceptance; a playable file does not prove the animation
  feels lively or that the voice sounds natural.

## Negative controls

- 1,011 unique frames showing a tiny background particle change while
  central devices stand still: **FAIL** meaningful motion.
- A glowing router card that never illustrates a Wi-Fi transmission:
  **FAIL** explanation of wireless communication.
- A network animation showing switch/server in the wrong sequence:
  **FAIL** factual fidelity.
- Warning glitch covering a Vietnamese caption or technical label:
  **FAIL** readability.
- Sound effects out of alignment with the visible impact, even if
  WAV and AAC align to zero samples overall: **FAIL** action sync.

## Production handoff

Provide the actual review MP4, the animated scene/beat map, SFX cue
sheet, multi-timecode contact sheet, independent codec/sync QA and
separate subjective motion/voice acceptance status.
