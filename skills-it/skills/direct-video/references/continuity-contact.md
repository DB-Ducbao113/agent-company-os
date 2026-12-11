# Frame continuity and prop contact

## Identify what must continue

| Layer | Track throughout |
| --- | --- |
| Character | Identity, proportions, hair, costume, silhouette, gaze, supporting foot, weight, pose, and movement direction. Inspect body parts that disappear behind props and reappear. |
| Dialogue | Correct speaker, consistent voice/pronunciation, exact approved line, initial/final sounds, breaths, speech rhythm, and reactions. Where mouths are visible, compare recognizable phonemes with waveforms and normal-speed listening. Track loudness, acoustic space, clothing/prop sounds, and ambience across joins. |
| Props | Count, world position, orientation, holding hand, contact points, and lifting/placing/releasing phases. Once released onto a support, preserve position until the next action. |
| Camera/environment | Screen axis, approved focal length/framing, horizon, scenery positions, and light direction. Compare windmill rotation, wind/cloud phases by layer, camera-consistent parallax, color/sharpness, and shadows throughout. |

For requested continuous action, retain the entire action in one shot with sufficient wide framing to read it. If tool limits require multiple generated segments, joins pass only when pose, motion direction/speed, camera, background layers, and audio continue naturally in the export. Preserve approved full framing. Crops, zooms, freezes, dissolves, and interpolation can conceal defects in some frames; inspect original action and full frames before approval.

## Backpack wearing/removal example

Choose the shoulder side from scene blocking. This example brings the bag around the character's side.

| Milestone | Required visible evidence |
| --- | --- |
| Grip/lift | The hand touches strap/body before the bag leaves its support. Straps tension and body weight shifts as load transfers to the hand. |
| Move behind/wear | The same bag follows an arc outside the hip. Arms enter straps in sequence. The bag passes behind the silhouette; straps cross shoulders in order and maintain contact near shoulder bones when worn. |
| Remove strap | Hands support weight before the bag slips off the shoulder. The character leans/turns enough to free straps. Preserve supporting foot and action-consistent gaze. |
| Bring forward | Guide the bag around the hip, revealing it progressively at the correct body edge. Hands, elbows, hair, and straps maintain plausible depth order even while occluded. |
| Place/release | The bag base touches its support, slows, and settles. Hands release after contact. Subsequent movement preserves the placed position. |

EP01 book/backpack blocking required placing the book flat first, then lowering the bag, releasing each after ground contact. The front foot remains planted while weight shifts to stand and reach the lever. Use these milestones only for the matching scene/script version.

## Construction and repair

- **3D rigs.** Use hand IK during grip. Define waypoints outside shoulder/hip for the bag body and inspect straps separately. When changing support from shoulder to hand or hand to floor, preserve world transforms at constraint changes and inspect direction/speed on both sides. In Blender use `Child Of` with offsets or bake approved motion. Inspect actual poses between keyframes and substeps for fast movement. Bounds only locate suspicious regions; confirm with side views, collision proxies, or hand/shoulder/strap/bag meshes.
- **2D/compositing.** Use explicit mattes for body, hands, straps, and bag as occlusion order changes. Inspect mask edges, alpha, color, and contact shadows in consecutive frames. Behind the body, only genuinely hidden bag regions disappear. Body regions vanishing with a bag layer, doubled layers, or straps emerging from the torso require repair.
- **Generated video.** Include sufficient poses, trajectories, contact, and occlusion instructions. For missing hands, doubled bags, shoulder penetration, or jumps around the hip, correct blocking with rigs/keyframes or regenerate a sufficiently wide segment. Judge visible exported evidence and identify occluded geometry as unverified.

## Review criteria

Extract **every frame** from contact preparation through final release or the next movement. Also watch at normal speed with sound. For suspicious intervals record first/last frame/timecode, failing layer, preserved conditions, and final-source repair evidence. Check position jumps, unexpected stops, missing character regions, penetration, incorrect occlusion, missing dialogue sounds, and background/shadow phase jumps. Inspect playback statistics and PTS for suspected playback/codec errors, then compare actual frames to distinguish playback faults from take defects. Continuous extraction is described in [review and handoff](edit-review.md#extracting-frames-from-local-files).

Reference: [Blender Child Of](https://docs.blender.org/manual/en/latest/animation/constraints/relationship/child_of.html).
