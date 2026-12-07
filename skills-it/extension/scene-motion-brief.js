export const sceneMotionBrief = [
  '## Full-viewport scene motion', '',
  '- Treat a canvas, model viewer, or 3D CSS hint as a reason to review the scene. Measure the surface and any pinned parent against the viewport. Record the visible title, other overlays, and their layer order.',
  '- Capture two idle frames, then compare the same scroll positions going down and back up. Include the pin entry and exit, the first visible turn, the first visible part separation, and a settled end state where observed.',
  '- Within the Observation Pack image budget, prioritize the initial pose, a changed orientation with the parts together, and a separated pose. Use the Playwright frame sweep to review intermediate states and narrow the interval around changes.',
  '- Track the same visible landmarks in each image. Record the projected direction or tilt of the whole object, its screen position, and the relative gaps between parts separately. A stable surface rect describes placement only.',
  '- Hold scroll position and test drag from open space near an edge. Record touch scrolling and reduced-motion behavior when available. Note which interaction or trigger remains unverified.',
  '- For a rebuild, keep title and controls in HTML. Preserve a title-only scene when the reference shows one. Give whole-object orientation and part separation separate timing. Use a camera or group rig as an implementation choice when the source is unknown.',
  '- Mark internal rotation, camera, renderer and animation driver as unverified until the relevant image or source evidence supports them. Opening one image cannot establish motion.', ''
];

export const videoBackgroundBrief = [
  '## Video scenes and background footage', '',
  '- Confirm how the source plays. Compare two idle frames with the pointer still, then observe whether scroll or another action changes playback. Record the video dimensions, visible crop, object-fit, object-position, and the layers above the video. Treat missing dimensions and source provenance as unverified.',
  '- If the rebuild needs a new clip, choose footage you have permission to use for recorded natural motion, a render for precise 3D geometry and camera timing, or Google Flow for a new AI-generated shot. Plan the subject, framing, motion, camera, duration, and loop points. Use an approved reference image or frame for authorized Flow jobs and respect the user’s credit limit when specified.',
  '- For waves and similar natural motion, check that landmarks evolve through the clip. Look for waves breaking and foam spreading across the surface. Choose an edit at a matching motion phase and review the loop seam at normal playback speed.',
  '- Record how the clip was made and measure the pixel dimensions of each file and browser rendition. Use verified source data to label native 4K. Label an upscaled output with both its input and delivery dimensions.',
  '- For a video background, keep titles, controls and menus in editable HTML. When using liquid-glass refraction, sample the same decoded frame as the background. Provide a poster, a smaller rendition where appropriate, a pause control, and a reduced-motion state. Keep the native video available when the glass renderer is unavailable.',
  '- Review playback, pause, loop continuity, and desktop and mobile crops in a browser. Compare the background and the glass at the same video times. Check title legibility over bright and dark frames.', ''
];
