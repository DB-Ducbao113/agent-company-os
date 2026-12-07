import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const podium = resolve(process.argv[2] ?? 'E:/Formula 1/Podium-Effet-De-Sol');
const requireFromPodium = createRequire(resolve(podium, 'package.json'));
const { build } = requireFromPodium('esbuild');
const threeEntry = requireFromPodium.resolve('three');
const engineeringStory = resolve(podium, 'apps/web/src/components/engineering/engineeringExhibitionStory.ts');
const engineeringParts = resolve(podium, 'apps/web/src/components/engineering/engineeringDisassemblyData.ts');

await build({
  entryPoints: [fileURLToPath(new URL('./scene.js', import.meta.url))],
  outfile: fileURLToPath(new URL('./.generated/f1.js', import.meta.url)),
  absWorkingDir: podium,
  nodePaths: [resolve(podium, 'node_modules')],
  alias: { '@engineering-story': engineeringStory, '@engineering-parts': engineeringParts },
  plugins: [{
    name: 'resolve-podium-three',
    setup(builder) {
      builder.onResolve({ filter: /^three$/ }, () => ({ path: threeEntry.replace(/three\.cjs$/, 'three.module.js') }));
      builder.onResolve({ filter: /^three\/addons\// }, (request) => ({ path: requireFromPodium.resolve(request.path) }));
    },
  }],
  platform: 'browser',
  target: 'es2022',
  bundle: true,
  minify: true,
  format: 'esm',
  logLevel: 'info',
});
