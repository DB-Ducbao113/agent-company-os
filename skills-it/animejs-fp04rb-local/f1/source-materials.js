import { RepeatWrapping } from 'three';

function projectCarbon(reference, weave) {
  const material = reference.clone();
  material.map = null;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.carbonWeave = { value: weave };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 carbonPoint;')
      .replace('#include <project_vertex>', `
        #include <project_vertex>
        carbonPoint = (modelMatrix * vec4(transformed, 1.0)).xyz;
      `);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `
        #include <common>
        varying vec3 carbonPoint;
        uniform sampler2D carbonWeave;
      `)
      .replace('#include <map_fragment>', `
        vec3 axes = abs(normalize(cross(dFdx(carbonPoint), dFdy(carbonPoint))));
        vec3 weight = pow(axes, vec3(5.0));
        weight /= dot(weight, vec3(1.0));
        vec3 tile = carbonPoint * 3.0;
        vec3 carbon = texture2D(carbonWeave, tile.yz).rgb * weight.x
          + texture2D(carbonWeave, tile.xz).rgb * weight.y
          + texture2D(carbonWeave, tile.xy).rgb * weight.z;
        diffuseColor.rgb *= carbon;
      `);
  };
  return material;
}

export function restoreSourceMaterials(model, engineeringCar) {
  const reference = new Map();
  engineeringCar.traverse((mesh) => {
    if (!mesh.isMesh) return;
    for (const material of [mesh.material].flat()) {
      reference.set(material.name, material);
    }
  });

  const carbonMap = reference.get('Carbon Fiber (no UV)')?.map;
  const weave = carbonMap?.clone();
  if (weave) {
    weave.wrapS = weave.wrapT = RepeatWrapping;
    weave.needsUpdate = true;
  }
  const projected = new Map();
  const livery = new Map();
  function match(material, hasUV) {
    const finish = reference.get(material.name);
    if (!finish) return material;
    if (material.map?.name.startsWith('textures_audi_')) {
      if (!livery.has(material)) {
        const paint = material.clone();
        paint.roughness = finish.roughness;
        paint.metalness = finish.metalness;
        livery.set(material, paint);
      }
      return livery.get(material);
    }
    if (weave && finish.map?.source === carbonMap.source) {
      if (!projected.has(finish)) projected.set(finish, projectCarbon(finish, weave));
      return projected.get(finish);
    }
    return !finish.map || hasUV ? finish : material;
  }
  model.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const hasUV = mesh.geometry.hasAttribute('uv');
    const apply = (material) => match(material, hasUV);
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(apply) : apply(mesh.material);
  });
}
