import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const project = resolve(process.argv[2] ?? 'E:/Formula 1/Podium-Effet-De-Sol');
const requireFromProject = createRequire(resolve(project, 'package.json'));
const fromProject = (name) => import(pathToFileURL(requireFromProject.resolve(name)));
const sharp = requireFromProject('sharp');
const [THREE, { GLTFLoader }, { GLTFExporter }, { MeshoptDecoder }, { MeshoptSimplifier }] =
  await Promise.all([
    import(pathToFileURL(requireFromProject.resolve('three').replace(/three\.cjs$/, 'three.module.js'))),
    fromProject('three/addons/loaders/GLTFLoader.js'),
    fromProject('three/addons/exporters/GLTFExporter.js'),
    fromProject('three/addons/libs/meshopt_decoder.module.js'),
    fromProject('meshoptimizer'),
  ]);

const source = await readFile(resolve(project, 'apps/web/public/models/fp04rb-engineering-v1.glb'));
const sourceJsonLength = source.readUInt32LE(12);
const document = JSON.parse(source.toString('utf8', 20, 20 + sourceJsonLength));
const materials = document.materials;
const primitiveMaterials = document.meshes.map((mesh) => mesh.primitives.map((primitive) => primitive.material ?? 0));
const binaryChunk = source.subarray(20 + sourceJsonLength);
const columns = 8;
const tile = 512;
const atlasSize = columns * tile;

if (materials.length > columns ** 2) throw new Error('Increase the number of tiles in the car material atlas.');

const atlasLayers = await Promise.all(materials.map(async (material, index) => {
  const surface = material.pbrMetallicRoughness ?? {};
  const factor = surface.baseColorFactor ?? [1, 1, 1, 1];
  const srgb = factor.slice(0, 3).map((value) => Math.round(new THREE.Color(value, value, value).convertLinearToSRGB().r * 255));
  const textureInfo = surface.baseColorTexture;
  let bitmap;
  if (textureInfo) {
    const texture = document.textures[textureInfo.index];
    const image = document.images[texture.extensions?.EXT_texture_webp?.source ?? texture.source];
    const view = document.bufferViews[image.bufferView];
    const offset = 8 + (view.byteOffset ?? 0);
    bitmap = sharp(binaryChunk.subarray(offset, offset + view.byteLength)).resize(tile, tile, { fit: 'fill' });
    if (!material.alphaMode || material.alphaMode === 'OPAQUE') bitmap = bitmap.removeAlpha();
  } else {
    bitmap = sharp({ create: { width: tile, height: tile, channels: 4, background: {
      r: srgb[0], g: srgb[1], b: srgb[2], alpha: factor[3],
    } } });
  }
  return { input: await bitmap.png().toBuffer(), left: (index % columns) * tile, top: Math.floor(index / columns) * tile };
}));
const paintAtlas = await sharp({ create: { width: atlasSize, height: atlasSize, channels: 4, background: '#0000' } })
  .composite(atlasLayers).png().toBuffer();

// Load geometry in Node with the source UVs. Material images are packed into
// one atlas so the original Anime.js renderer can keep batching the car parts.
delete document.materials;
delete document.images;
delete document.textures;
delete document.samplers;
document.extensionsUsed = ['EXT_meshopt_compression'];
document.extensionsRequired = document.extensionsUsed;
for (const mesh of document.meshes) {
  for (const primitive of mesh.primitives) {
    delete primitive.material;
    for (const semantic of Object.keys(primitive.attributes)) {
      if (!['POSITION', 'NORMAL', 'TEXCOORD_0'].includes(semantic)) delete primitive.attributes[semantic];
    }
  }
}

const json = Buffer.from(JSON.stringify(document));
const jsonLength = Math.ceil(json.length / 4) * 4;
const input = Buffer.alloc(20 + jsonLength + binaryChunk.length, 0x20);
source.copy(input, 0, 0, 20);
input.writeUInt32LE(input.length, 8);
input.writeUInt32LE(jsonLength, 12);
json.copy(input, 20);
binaryChunk.copy(input, 20 + jsonLength);

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const { scene: car, parser } = await loader.parseAsync(input.buffer.slice(input.byteOffset, input.byteOffset + input.length), '');
await MeshoptSimplifier.ready;
car.updateMatrixWorld(true);
const bounds = new THREE.Box3().setFromObject(car);
const center = bounds.getCenter(new THREE.Vector3());
const size = bounds.getSize(new THREE.Vector3());
const stageScale = 2.46 / Math.max(size.x, size.y, size.z);
const stageFrame = new THREE.Matrix4().makeRotationZ(-0.55)
  .multiply(new THREE.Matrix4().makeRotationX(0.99))
  .multiply(new THREE.Matrix4().makeScale(stageScale, stageScale, stageScale))
  .multiply(new THREE.Matrix4().makeTranslation(-center.x, -center.y, -center.z));
const stage = new THREE.Scene();

let triangles = 0;
for (const definition of document.nodes) {
  const node = car.getObjectByName(definition.name);
  if (!node) throw new Error(`Missing source node ${definition.name}`);
  const positions = [];
  const normals = [];
  const colors = [];
  const texcoords = [];
  const indices = [];
  node.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const matrix = stageFrame.clone().multiply(mesh.matrixWorld);
    const geometry = mesh.geometry.clone().applyMatrix4(matrix);
    if (!geometry.hasAttribute('normal')) geometry.computeVertexNormals();
    const position = geometry.getAttribute('position');
    const normal = geometry.getAttribute('normal');
    const uv = geometry.getAttribute('uv');
    const sourceIndices = geometry.index?.array ?? Uint32Array.from({ length: position.count }, (_, i) => i);
    const target = Math.max(360, Math.floor(sourceIndices.length * 0.66 / 3) * 3);
    let partIndices = sourceIndices;
    if (sourceIndices.length > target) {
      [partIndices] = MeshoptSimplifier.simplify(Uint32Array.from(sourceIndices), position.array, 3, target, 0.0012);
    }
    const primitiveIndex = parser.associations.get(mesh)?.primitives ?? 0;
    const material = primitiveMaterials[definition.mesh][primitiveIndex];
    // Half-tile values avoid rounding into the neighboring tile in the shader.
    const color = [(material % columns + 0.5) / columns, (Math.floor(material / columns) + 0.5) / columns, 0.92];
    const remap = new Map();
    for (const originalIndex of partIndices) {
      if (!remap.has(originalIndex)) {
        remap.set(originalIndex, positions.length / 3);
        positions.push(position.getX(originalIndex), position.getY(originalIndex), position.getZ(originalIndex));
        normals.push(normal.getX(originalIndex), normal.getY(originalIndex), normal.getZ(originalIndex));
        colors.push(...color);
        texcoords.push(uv.getX(originalIndex), uv.getY(originalIndex));
      }
      indices.push(remap.get(originalIndex));
    }
    geometry.dispose();
  });
  if (!indices.length) throw new Error(`Empty geometry for ${definition.name}`);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(texcoords, 2));
  geometry.setIndex(indices);
  const part = new THREE.Mesh(geometry);
  part.name = definition.name;
  stage.add(part);
  triangles += indices.length / 3;
}

globalThis.FileReader ??= class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};

const geometryGlb = Buffer.from(await new GLTFExporter().parseAsync(stage, { binary: true }));
const geometryJsonLength = geometryGlb.readUInt32LE(12);
const result = JSON.parse(geometryGlb.toString('utf8', 20, 20 + geometryJsonLength));
const geometryBytes = geometryGlb.subarray(28 + geometryJsonLength);
const imageOffset = geometryBytes.length;
const dataSize = Math.ceil((imageOffset + paintAtlas.length) / 4) * 4;

result.bufferViews.push({ buffer: 0, byteOffset: imageOffset, byteLength: paintAtlas.length });
result.buffers[0].byteLength = dataSize;
result.images = [{ name: 'FP-04 RB base colors', mimeType: 'image/png', bufferView: result.bufferViews.length - 1 }];
result.textures = [{ source: 0, sampler: 0 }];
result.samplers = [{ wrapS: 33071, wrapT: 33071, magFilter: 9729, minFilter: 9987 }];
result.materials = [{ pbrMetallicRoughness: { baseColorTexture: { index: 0 } } }];
for (const mesh of result.meshes) mesh.primitives[0].material = 0;

const resultJson = Buffer.from(JSON.stringify(result));
const resultJsonLength = Math.ceil(resultJson.length / 4) * 4;
const converted = Buffer.alloc(28 + resultJsonLength + dataSize);
geometryGlb.copy(converted, 0, 0, 20);
converted.writeUInt32LE(converted.length, 8);
converted.writeUInt32LE(resultJsonLength, 12);
converted.fill(0x20, 20, 20 + resultJsonLength);
resultJson.copy(converted, 20);
converted.writeUInt32LE(dataSize, 20 + resultJsonLength);
converted.write('BIN\0', 24 + resultJsonLength, 'ascii');
geometryBytes.copy(converted, 28 + resultJsonLength);
paintAtlas.copy(converted, 28 + resultJsonLength + imageOffset);
const output = fileURLToPath(new URL('./fp04rb.glb', import.meta.url));
await writeFile(output, converted);
console.log(`Wrote ${stage.children.length} parts and ${triangles.toLocaleString('en-US')} triangles to ${output}`);
