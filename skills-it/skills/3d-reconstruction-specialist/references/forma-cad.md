# Mechanical modeling with Forma and Three.js export

When an installed, authorized Forma capability is available, use `forma` for dimensioned parts with explicit geometric relationships, such as brackets, pins, holes, threads, fillets, cavities, or assemblies. For existing vehicles with livery, rigs, or hand-edited surfaces, prefer the GLB/Blend source and established scene workflow. Forma can supply new components assembled using measured units and pivots.

If Forma is unavailable, use an appropriate available CAD workflow and verify the same geometry, export and tolerances; record any blocked operation. Do not install tools without applicable authorization. The commands below are examples for the indicated host, not mandatory platform commands.

1. Establish units, axes, dimensions, clearances, and parts that must remain separate on the web. Read `forma` and run `spec` for the actual CLI version to confirm syntax. Give parts stable names and retain `.forma` source for dimension changes.
2. Export in strict mode to detect non-watertight geometry. Inspect `WT`, `NM`, bounds, dimensions, `clearance`/sections, and relevant lint results. For required contact, check positions, contacting faces, and tolerances. Sample multiple poses for motion, especially likely collision angles/travel. Assembly-pose clearance applies only to the measured pose.
3. Preserve separate parts and export `--scene`. Reopen the GLB in Three.js and verify scale, axes, separability, materials, normals, and close views. Check explosion/reassembly using the [Three.js timeline workflow](three-animejs.md). For STEP delivery, confirm the recipient accepts the faceted export supported by the installed version.

## Reference commands

For a Codex session using the local Rebuild Lens runtime, run Node on `tools/rebuild-lens/forma-0.4.5/node_modules/forma-3d/bin/forma.mjs` from the active Codex account root. Use `forma` when a CLI is already available. The verified Windows npm version was `forma-3d@0.4.5`.

```powershell
npx.cmd --yes forma-3d@0.4.5 eval --strict --scene --out assembly.glb --render preview.png assembly.forma
npx.cmd --yes forma-3d@0.4.5 lint --json assembly.forma
```

The checked example used a bracket with a 4 mm radius hole, a 3.5 mm radius pin, and two separate parts. Clearance between exported polygonal surfaces was approximately 0.4994 mm. Actual hardware measurements depend on project geometry and tolerances.

Source: [Forma by wrong-nebula](https://github.com/wrong-nebula/forma).
