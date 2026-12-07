import {
  Color, DepthTexture, Mesh, NearestFilter, OrthographicCamera, PlaneGeometry, Scene,
  ShaderMaterial, UnsignedIntType, Vector2, WebGLRenderTarget,
} from 'three';
import { families, partFamily } from './parts.js';

const surfaceVertex = /* glsl */`
  varying vec3 surfaceNormal;
  void main() {
    surfaceNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const surfaceFragment = /* glsl */`
  uniform float surfaceId;
  uniform float focus;
  uniform float family;
  varying vec3 surfaceNormal;
  void main() {
    vec3 normal = normalize(surfaceNormal) * (gl_FrontFacing ? 1.0 : -1.0);
    // Pack both sides of the normal sphere into two channels, leaving room for
    // the part boundary ID and the contrast of the current assembly.
    normal /= abs(normal.x) + abs(normal.y) + abs(normal.z);
    vec2 packedNormal = normal.xy;
    if (normal.z < 0.) packedNormal = (1. - abs(packedNormal.yx)) * (2. * step(0., packedNormal) - 1.);
    float classification = (32. + 16. * family + 8. * focus) / 255.;
    gl_FragColor = vec4(packedNormal * .5 + .5, surfaceId, classification);
  }
`;

const contourFragment = /* glsl */`
  uniform sampler2D surfaces;
  uniform sampler2D depths;
  uniform vec2 texel;
  uniform vec2 sampleSpread;
  uniform vec3 palette[5];
  uniform float cameraNear;
  uniform float cameraFar;
  varying vec2 point;

  float familyCode(float packedClass) {
    return floor(packedClass * 255. + .5) - 32.;
  }

  float selected(float code) {
    return step(8., mod(code, 16.));
  }

  vec3 familyInk(float code) {
    float family = floor(code / 16.);
    if (family < .5) return palette[0];
    if (family < 1.5) return palette[1];
    if (family < 2.5) return palette[2];
    if (family < 3.5) return palette[3];
    return palette[4];
  }

  float distanceToCamera(vec2 at) {
    float depth = texture2D(depths, at).x;
    return cameraNear * cameraFar / (cameraFar - depth * (cameraFar - cameraNear));
  }

  vec3 unpackNormal(vec2 packedNormal) {
    vec2 uv = packedNormal * 2. - 1.;
    vec3 normal = vec3(uv, 1. - abs(uv.x) - abs(uv.y));
    normal.xy += clamp(-normal.z, 0., 1.) * (1. - 2. * step(0., normal.xy));
    return normalize(normal);
  }

  float edge(vec4 a, vec3 nearNormal, float nearDepth, vec2 to, float focus) {
    vec4 b = texture2D(surfaces, to);
    if (b.a < .10) return .94;

    // Draw one side of a boundary and only keep hard changes in depth or normal.
    float seam = step(.003, a.b - b.b) * .82;
    vec3 normalDelta = nearNormal - unpackNormal(b.rg);
    float creaseSide = step(0., dot(normalDelta, vec3(.7, 1., .4)));
    float crease = smoothstep(mix(.25, .14, focus), mix(.43, .31, focus), length(normalDelta)) * creaseSide * .64;
    float gap = (distanceToCamera(to) - nearDepth) / max(1., nearDepth);
    float cut = smoothstep(mix(.033, .022, focus), .078, gap) * .76;
    return max(seam, max(crease, cut));
  }

  float strokeAt(vec2 at) {
    vec4 surface = texture2D(surfaces, at);
    if (surface.a < .10) return 0.;
    float focus = selected(familyCode(surface.a));
    vec3 normal = unpackNormal(surface.rg);
    float z = distanceToCamera(at);
    vec2 horizontal = vec2(texel.x, 0.);
    vec2 vertical = vec2(0., texel.y);
    float strength = max(
      max(edge(surface, normal, z, at - horizontal, focus), edge(surface, normal, z, at + horizontal, focus)),
      max(edge(surface, normal, z, at - vertical, focus), edge(surface, normal, z, at + vertical, focus))
    );
    return strength * mix(.61, 1., focus);
  }

  void main() {
    vec2 cross = vec2(sampleSpread.x, -sampleSpread.y);
    float coverage = .25 * (strokeAt(point - sampleSpread) + strokeAt(point + sampleSpread)
      + strokeAt(point - cross) + strokeAt(point + cross));
    vec4 center = texture2D(surfaces, point);
    float code = familyCode(center.a);
    float present = step(.10, center.a);
    float tint = present * mix(.025, .16, selected(code));
    // Flat color distinguishes systems while preserving the ink drawing.
    float opacity = tint + (1. - tint) * pow(coverage, .79);
    vec3 pigment = mix(palette[0], familyInk(code), present);
    gl_FragColor = vec4(pigment, opacity);
    #include <colorspace_fragment>
    gl_FragColor.rgb *= gl_FragColor.a;
  }
`;

export function createDrawingPass(renderer, car) {
  const codes = new Map();
  const surfaces = [];
  for (const part of car.children) {
    part.traverse((mesh) => {
      if (!mesh.isMesh) return;
      const original = mesh.material;
      const key = `${part.name}:${original.uuid}`;
      if (!codes.has(key)) {
        const material = new ShaderMaterial({
          side: original.side,
          uniforms: {
            surfaceId: { value: (codes.size + 1) / 255 }, focus: { value: 1 },
            family: { value: partFamily(part.name) },
          },
          vertexShader: surfaceVertex,
          fragmentShader: surfaceFragment,
          toneMapped: false,
        });
        codes.set(key, { material, partName: part.name });
      }
      surfaces.push({
        mesh, original, visible: mesh.visible,
        drawing: codes.get(key).material,
        decal: original.transparent && Boolean(original.map),
      });
    });
  }

  const framebuffer = new WebGLRenderTarget(1, 1, {
    minFilter: NearestFilter,
    magFilter: NearestFilter,
    depthTexture: new DepthTexture(1, 1, UnsignedIntType),
  });
  const screen = new Scene();
  const screenCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const contours = new ShaderMaterial({
    uniforms: {
      surfaces: { value: framebuffer.texture },
      depths: { value: framebuffer.depthTexture },
      texel: { value: new Vector2() },
      sampleSpread: { value: new Vector2() },
      palette: { value: families.map(({ ink }) => new Color(ink)) },
      cameraNear: { value: .06 },
      cameraFar: { value: 100 },
    },
    vertexShader: /* glsl */`
      varying vec2 point;
      void main() { point = uv; gl_Position = vec4(position.xy, 0., 1.); }
    `,
    fragmentShader: contourFragment,
    depthWrite: false,
    depthTest: false,
    toneMapped: false,
  });
  const quad = new Mesh(new PlaneGeometry(2, 2), contours);
  quad.frustumCulled = false;
  screen.add(quad);
  const drawingSize = new Vector2();
  let highlightedParts;

  return {
    setActive(active) {
      for (const { mesh, original, drawing, decal, visible } of surfaces) {
        mesh.material = active ? drawing : original;
        mesh.visible = visible && !(active && decal);
      }
    },
    render(scene, camera, shadow, focusParts) {
      if (focusParts !== highlightedParts) {
        highlightedParts = focusParts;
        for (const { material, partName } of codes.values()) {
          material.uniforms.focus.value = Number(!focusParts || focusParts.has(partName));
        }
      }

      renderer.getDrawingBufferSize(drawingSize);
      const pixelRatio = renderer.getPixelRatio();
      const density = Math.min(Math.max(1, 2 / pixelRatio), Math.sqrt((3840 * 2160) / (drawingSize.x * drawingSize.y)));
      const width = Math.max(1, Math.round(drawingSize.x * density));
      const height = Math.max(1, Math.round(drawingSize.y * density));
      framebuffer.setSize(width, height);
      // Supersample the geometry at up to two samples per CSS pixel, then resolve
      // stroke coverage back to the visible canvas without widening small seams.
      const strokeWidth = Math.max(1, pixelRatio * density * (focusParts?.size === 1 ? .81 : .66));
      contours.uniforms.texel.value.set(strokeWidth / width, strokeWidth / height);
      contours.uniforms.sampleSpread.value.set(.25 / drawingSize.x, .25 / drawingSize.y);
      contours.uniforms.cameraNear.value = camera.near;
      contours.uniforms.cameraFar.value = camera.far;

      shadow.visible = false;
      renderer.setRenderTarget(framebuffer);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      shadow.visible = true;
      renderer.render(screen, screenCamera);
    },
  };
}
