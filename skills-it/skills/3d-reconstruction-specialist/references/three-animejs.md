# Building and checking WebGL scenes with Three.js and Anime.js

Three.js owns the scene graph, cameras, geometry, materials, lights, and renderer. `GLTFLoader` loads models/clips with the required decoders. `AnimationMixer` plays embedded rig/morph clips. Anime.js can coordinate cameras, groups, pivots, materials, DOM labels, and scrubbing. Check repository versions before selecting APIs; adapters and declarations vary by version.

## Transform ownership and time

1. Inventory hierarchy, axes, scale, pivots, camera targets, and animation channels. Keep assembly/explosion offsets on separate ancestor/child nodes when AnimationMixer controls bones or original transforms. With orbit controls, scrolling, timelines, and clips, allow one writer per property at a time. Define camera ownership during drag, release, and reset.
2. Choose a master playback clock/progress for scrubbing. Convert units at boundaries: Anime.js milliseconds become `ms / 1000` for `AnimationMixer.setTime`. For playback, use seconds delta with `mixer.update`. Seeking must apply the pose and render even when the timeline is paused. Check timeScale, loops, clamping, destination action state, and reverse scrubbing after clip completion.
3. If the installed Anime.js exports its Three.js adapter, import `animejs/adapters/three` for direct `Object3D` control. Adapter `rotateY` uses degrees; Three.js `mesh.rotation.y`/`Euler` uses radians. Without that adapter, animate `mesh.position` or a progress object and explicitly convert units. Consider quaternions for multi-axis orientation changes or interpolated rig poses.
4. Update input, timeline/clip, camera/controls, then render. For world-space labels, update world matrices and project labels through the updated camera in the same frame. On-demand scenes must draw on seek, resize, and reset. On unmount stop callbacks, remove listeners, and dispose owned scene resources. Optimize from frame traces.

## Motion checks

- Compare start, middle, end, and points around direction changes. Seek to matching times from both directions to expose ordering dependencies. Render each checkpoint and record timestamp, world position/quaternion, FOV, focus, distance, and canvas rect. Test applicable drag, rotation, scroll, resize, pause/resume, and reduced-motion flows.
- For mechanical components, record each axis, pivot, axial travel, and angle. For threaded motion relate axial travel to rotation using modeled thread pitch. Parts that rotate or remain fixed must be visible from at least one informative angle.
- For objects moving through other model regions, inspect pose alignment, trajectories, and collisions from multiple views and between keyframes. AnimationMixer and timelines provide motion values; use constraints, simulation, or obstacle-avoiding paths where contact/clearance must be preserved.
- For heavy scenes, compare frame times, draw calls, triangles, and textures with matching camera/DPR. Results apply to the tested machine. A timeline-correct pose may still stutter due to mesh updates, texture loading, or rendering.

References: [Three.js GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html), [AnimationMixer](https://threejs.org/docs/pages/AnimationMixer.html), [Anime.js seek](https://animejs.com/documentation/timeline/timeline-methods/seek/), and [Three.js adapter](https://animejs.com/documentation/adapters/threejs-adapter).
