import {
  CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry,
  Mesh, MeshStandardMaterial, Path, Shape, ShapeGeometry, TubeGeometry, Vector2, Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const tau = 2 * Math.PI;
const material = (color, metalness, roughness) => new MeshStandardMaterial({ color, metalness, roughness });
const metal = material('#a8b6bb', .76, .33);
const brushed = material('#6e828c', .64, .46);
const carbon = material('#22282e', .29, .73);
const friction = material('#333439', .12, .84);
const wearBand = material('#41464a', .18, .78);
const anodized = material('#3d8986', .67, .33);
const bronze = material('#bb8750', .72, .35);
const exhaust = material('#a27656', .76, .36);
const red = material('#8f272e', .59, .39);
const orange = material('#d56a25', .12, .46);

function mount(parent, geometry, surface, at = [0, 0, 0]) {
  const mesh = new Mesh(geometry, surface);
  mesh.position.fromArray(at);
  parent.add(mesh);
  return mesh;
}

function cylinder(parent, radius, length, surface, at, sides = 48, rearRadius = radius) {
  const geometry = new CylinderGeometry(rearRadius, radius, length, sides).rotateX(Math.PI / 2);
  return mount(parent, geometry, surface, at);
}

function block(parent, width, height, depth, bevel, surface, at) {
  const shape = new Shape();
  const x = width / 2 - bevel;
  const y = height / 2 - bevel;
  shape.moveTo(-x, -y);
  shape.lineTo(x, -y);
  shape.lineTo(x, y);
  shape.lineTo(-x, y);
  shape.closePath();
  const geometry = new ExtrudeGeometry(shape, {
    depth: depth - 2 * bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, steps: 1,
  }).translate(0, 0, -depth / 2 + bevel);
  return mount(parent, geometry, surface, at);
}

function ring(parent, profile, surface, at = [0, 0, 0], sides = 72) {
  const geometry = new LatheGeometry(profile.map(([radius, z]) => new Vector2(radius, z)), sides).rotateX(Math.PI / 2);
  return mount(parent, geometry, surface, at);
}

function pipe(parent, points, radius, surface, lengthSegments = 28) {
  const curve = new CatmullRomCurve3(points.map((point) => new Vector3(...point)));
  return mount(parent, new TubeGeometry(curve, lengthSegments, radius, 12, false), surface);
}

function arcBand(parent, inner, outer, from, to, width, surface, z = 0) {
  const shape = new Shape();
  shape.moveTo(outer * Math.cos(from), outer * Math.sin(from));
  shape.absarc(0, 0, outer, from, to, false);
  shape.lineTo(inner * Math.cos(to), inner * Math.sin(to));
  shape.absarc(0, 0, inner, to, from, true);
  shape.closePath();
  const geometry = new ExtrudeGeometry(shape, {
    depth: width, curveSegments: 34, bevelSize: .012, bevelThickness: .009, bevelSegments: 2,
  }).translate(0, 0, -width / 2);
  return mount(parent, geometry, surface, [0, 0, z]);
}

function bolts(parent, count, radius, z, size, surface = metal) {
  for (let i = 0; i < count; i++) {
    const a = i * tau / count;
    const x = radius * Math.cos(a);
    const y = radius * Math.sin(a);
    cylinder(parent, size * 1.27, size * .25, brushed, [x, y, z - size * .12], 18);
    cylinder(parent, size, size * .44, surface, [x, y, z], 6);
  }
}

// One curved skin with real openings cut out of the perimeter, assembled from
// an unrolled 2D strip. The strip is wrapped onto the brake axis after triangulation.
function ventilatedPerimeter(parent, radius, width, count) {
  const sectorWidth = tau * radius / count;
  const sectors = [];
  for (let i = 0; i < count; i++) {
    const strip = new Shape();
    strip.moveTo(0, -width / 2);
    strip.lineTo(sectorWidth, -width / 2);
    strip.lineTo(sectorWidth, width / 2);
    strip.lineTo(0, width / 2);
    strip.closePath();
    for (const side of [-1, 1]) {
      const hole = new Path();
      hole.absellipse((side < 0 ? .29 : .68) * sectorWidth, side * width * .24, .022, .017, 0, tau, true);
      strip.holes.push(hole);
    }
    const geometry = new ShapeGeometry(strip, 7);
    const positions = geometry.getAttribute('position');
    const normals = geometry.getAttribute('normal');
    for (let j = 0; j < positions.count; j++) {
      const a = (positions.getX(j) + i * sectorWidth) / radius;
      const z = positions.getY(j);
      positions.setXYZ(j, radius * Math.cos(a), radius * Math.sin(a), z);
      normals.setXYZ(j, Math.cos(a), Math.sin(a), 0);
    }
    sectors.push(geometry);
  }
  mount(parent, mergeGeometries(sectors), carbon);
  sectors.forEach((sector) => sector.dispose());
}

function group(name, offset) {
  const model = new Group();
  model.name = name;
  model.userData.explode = offset;
  return model;
}

function compact(model) {
  for (const assembly of model.children) {
    assembly.updateMatrixWorld(true);
    const bins = new Map();
    assembly.traverse((node) => {
      if (!node.isMesh) return;
      if (!bins.has(node.material)) bins.set(node.material, []);
      const geometry = node.geometry.index ? node.geometry.toNonIndexed() : node.geometry.clone();
      bins.get(node.material).push(geometry.applyMatrix4(node.matrixWorld));
    });
    assembly.clear();
    for (const [surface, geometry] of bins) {
      mount(assembly, mergeGeometries(geometry), surface);
      geometry.forEach((item) => item.dispose());
    }
  }
  return model;
}

function createBrake() {
  const wheel = new Group();
  const rotor = group('STUDY_BRAKE_ROTOR', [0, 0, -.83]);
  for (const side of [-1, 1]) {
    ring(rotor, [[.605, -.022], [.925, -.022], [.947, -.012], [.947, .015], [.924, .026], [.602, .026], [.587, .012], [.587, -.022], [.605, -.022]], friction, [0, 0, .094 * side], 144);
    for (let i = 0; i < 9; i++) {
      const radius = .648 + i * .030;
      ring(rotor, [[radius, .1204 * side], [radius+.0029, .1204 * side], [radius+.0029, .121 * side], [radius, .1204 * side]], wearBand, [0, 0, 0], 144);
    }
  }
  ventilatedPerimeter(rotor, .943, .15, 60);
  ring(rotor, [[.59, -.077], [.63, -.076], [.63, .077], [.59, .077], [.59, -.077]], carbon);
  for (let i = 0; i < 30; i++) {
    const angle = i * tau / 30;
    const vane = block(rotor, .28, .032, .13, .012, carbon, [.766 * Math.cos(angle), .766 * Math.sin(angle), 0]);
    vane.rotation.z = angle + .15;
  }

  const hub = group('STUDY_BRAKE_BELL', [0, 0, .69]);
  ring(hub, [[.449, -.038], [.59, -.03], [.62, .024], [.56, .08], [.447, .086], [.433, .067], [.449, -.038]], bronze);
  const bellFace = new Shape();
  bellFace.absarc(0, 0, .452, 0, tau, false);
  const hubBore = new Path();
  hubBore.absarc(0, 0, .178, 0, tau, true);
  bellFace.holes.push(hubBore);
  for (let i = 0; i < 16; i++) {
    const a = i * tau / 16;
    const hole = new Path();
    hole.absarc(.334 * Math.cos(a), .334 * Math.sin(a), .035, 0, tau, true);
    bellFace.holes.push(hole);
  }
  mount(hub, new ExtrudeGeometry(bellFace, {
    depth: .053, curveSegments: 24, bevelSize: .004, bevelThickness: .005, bevelSegments: 2,
  }), metal, [0, 0, .058]);
  ring(hub, [[.16, .07], [.25, .07], [.25, .29], [.20, .39], [.126, .39], [.126, .07], [.16, .07]], brushed);
  bolts(hub, 12, .545, .10, .032);
  for (let i = 0; i < 10; i++) {
    const angle = i * tau / 10;
    const rib = block(hub, .155, .035, .039, .012, bronze, [.414 * Math.cos(angle), .414 * Math.sin(angle), .13]);
    rib.rotation.z = angle;
  }

  const caliper = group('STUDY_BRAKE_CALIPER', [.91, .66, -.04]);
  const start = .10;
  const end = 1.32;
  arcBand(caliper, .714, .993, start, end, .133, anodized, .193);
  arcBand(caliper, .705, .988, start, end, .116, anodized, -.181);
  arcBand(caliper, .956, 1.051, start, start + .208, .535, anodized);
  arcBand(caliper, .956, 1.051, end - .208, end, .535, anodized);
  for (const side of [-1, 1]) {
    for (const [i, a] of [.34, .71, 1.07].entries()) {
      const x = .842 * Math.cos(a);
      const y = .842 * Math.sin(a);
      cylinder(caliper, .078 - i * .008, .075, metal, [x, y, .255 * side], 32);
      cylinder(caliper, .039, .013, brushed, [x, y, .299 * side], 8);
    }
  }
  for (const a of [start + .09, end - .09]) {
    const x = 1.008 * Math.cos(a);
    const y = 1.008 * Math.sin(a);
    cylinder(caliper, .026, .553, metal, [x, y, 0], 20);
    cylinder(caliper, .037, .031, bronze, [x, y, .286], 6);
  }
  pipe(caliper, [[.89,.31,-.23],[.99,.43,-.26],[1.02,.53,.04],[.95,.54,.27]], .017, bronze);

  const pads = group('STUDY_BRAKE_PADS', [-.72, .74, .18]);
  for (const side of [-1, 1]) {
    arcBand(pads, .69, .936, start + .19, end - .19, .044, friction, side * .144);
    arcBand(pads, .695, .952, start + .14, end - .14, .020, brushed, side * .174);
  }

  const nut = group('STUDY_BRAKE_CENTERLOCK', [0, -.30, 1.38]);
  const lock = new Shape();
  for (let i = 0; i < 96; i++) {
    const angle = i * tau / 96;
    const radius = i % 4 === 0 || i % 4 === 3 ? .186 : .162;
    const xy = [radius * Math.cos(angle), radius * Math.sin(angle)];
    if (i) lock.lineTo(...xy);
    else lock.moveTo(...xy);
  }
  const bore = new Path();
  bore.absarc(0, 0, .115, 0, tau, true);
  lock.holes.push(bore);
  mount(nut, new ExtrudeGeometry(lock, {
    depth: .112, bevelSize: .007, bevelThickness: .008, bevelSegments: 2,
  }), brushed, [0, 0, .405]);
  ring(nut, [[.112, .414], [.129,.414], [.129,.434], [.114,.434], [.112,.414]], metal);
  const duct = group('STUDY_BRAKE_DUCT', [-.67, -.34, -.65]);
  const inlet = new Shape();
  inlet.moveTo(-.176, -.118);
  inlet.quadraticCurveTo(-.211, -.102, -.213, -.052);
  inlet.lineTo(-.208, .071);
  inlet.quadraticCurveTo(-.202, .113, -.141, .122);
  inlet.lineTo(.17, .125);
  inlet.quadraticCurveTo(.209, .122, .209, .072);
  inlet.lineTo(.202, -.082);
  inlet.quadraticCurveTo(.2, -.11, .166, -.117);
  inlet.closePath();
  const channel = new Path();
  channel.absellipse(0, 0, .163, .086, 0, tau, true);
  inlet.holes.push(channel);
  const ductShell = new ExtrudeGeometry(inlet, {
    depth: .47, curveSegments: 20, bevelSize: .012, bevelThickness: .015, bevelSegments: 2,
  });
  const ductSkin = ductShell.getAttribute('position');
  for (let i = 0; i < ductSkin.count; i++) {
    const taper = 1 - .34 * ductSkin.getZ(i) / .47;
    ductSkin.setXY(i, ductSkin.getX(i) * taper, ductSkin.getY(i) * taper);
  }
  ductShell.computeVertexNormals();
  mount(duct, ductShell, carbon, [-.795,-.224,-.57]).rotation.y = .19;
  wheel.add(rotor, hub, caliper, pads, nut, duct);
  return compact(wheel);
}

function createPowertrain() {
  const motor = new Group();
  const blockSet = group('STUDY_V6_BLOCK', [0, -.24, -.12]);
  block(blockSet, .68, .49, 1.73, .075, brushed, [0, -.04, 0]);
  block(blockSet, .59, .16, 1.58, .043, carbon, [0, -.345, .02]);
  for (const side of [-1, 1]) {
    const bank = new Group();
    bank.position.set(side * .30, .27, -.05);
    bank.rotation.z = -side * .59;
    blockSet.add(bank);
    block(bank, .47, .56, 1.59, .051, brushed, [0, 0, 0]);
    block(bank, .494, .095, 1.64, .03, metal, [0, .288, 0]);
    block(bank, .443, .148, 1.57, .051, red, [0, .392, 0]);
    for (let i = 0; i < 7; i++) {
      block(bank, .31, .034, .031, .007, brushed, [0, .48, -.60 + i * .20]);
      block(bank, .036, .184, .043, .008, metal, [side * .228, .026, -.63 + i * .21]);
    }
    for (const z of [-.523, 0, .523]) {
      block(bank, .128, .105, .173, .022, carbon, [0, .487, z]);
      cylinder(bank, .032, .19, brushed, [side * .237, .294, z], 12).rotateY(Math.PI / 2);
      cylinder(bank, .021, .035, metal, [side * .314, .296, z], 6).rotateY(Math.PI / 2);
    }
    for (const x of [-.149, .149]) {
      for (const z of [-.678, -.33, .33, .678]) {
        cylinder(bank, .025, .014, metal, [x, .472, z], 6).rotateX(-Math.PI / 2);
      }
    }
    pipe(bank, [[side*.13,.39,-.79],[side*.14,.436,-.65],[side*.14,.436,.60],[side*.18,.385,.78]], .026, bronze);
  }
  cylinder(blockSet, .276, .12, carbon, [0,-.026,-.91], 48);
  cylinder(blockSet, .17, .17, brushed, [0,-.026,-.987], 50);
  cylinder(blockSet, .078, .15, metal, [0,-.026,-1.045], 16);
  bolts(blockSet, 9, .221, -.979, .028, bronze);

  const intake = group('STUDY_V6_INTAKE', [0, .83, -.42]);
  block(intake, .53, .253, 1.445, .11, carbon, [0,.685,-.036]);
  block(intake, .41, .109, 1.418, .04, brushed, [0,.56,-.036]);
  for (const side of [-1, 1]) {
    for (const z of [-.49, -.04, .41]) {
      pipe(intake, [[side*.18,.615,z],[side*.29,.582,z],[side*.373,.485,z]], .074, carbon, 12);
      cylinder(intake, .030, .026, metal, [side*.23,.707,z], 8);
    }
  }
  pipe(intake, [[0,.704,.57],[0,.732,.79],[0,.623,.963],[0,.532,1.08]], .111, brushed);

  const manifolds = group('STUDY_V6_EXHAUST', [-.45, .10, .38]);
  for (const side of [-1, 1]) {
    for (const [i, z] of [-.524, 0, .521].entries()) {
      const y = .29 - i * .083;
      block(manifolds, .073, .179, .176, .018, metal, [side*.557,.28,z]);
      pipe(manifolds, [[side*.55,.28,z],[side*(.695+i*.045),.21,z+.10],[side*(.741+i*.052),y,z+.31],[side*.59,-.01,.83],[side*.27,.025,.984]], .061, i === 1 ? bronze : exhaust);
    }
    pipe(manifolds, [[side*.45,.012,.906],[side*.279,.022,.993],[side*.172,.163,1.116]], .105, exhaust, 18);
  }

  const turbine = group('STUDY_V6_TURBO', [.35, .29, .77]);
  ring(turbine, [[.13,-.15],[.245,-.14],[.29,-.075],[.284,.01],[.243,.081],[.174,.096],[.145,.062],[.13,-.15]], bronze, [0,.242,1.096]);
  ring(turbine, [[.103,-.12],[.207,-.122],[.239,-.046],[.233,.018],[.189,.065],[.133,.083],[.107,.048],[.103,-.12]], metal, [0,.236,1.364]);
  const compressorFace = new Group();
  compressorFace.position.set(0, .236, 1.417);
  turbine.add(compressorFace);
  bolts(compressorFace, 8, .178, .015, .012, brushed);
  cylinder(turbine, .051, .10, brushed, [0,.236,1.419], 32);
  for (let i = 0; i < 12; i++) {
    const a = i * tau / 12;
    const vane = block(turbine, .091, .016, .033, .007, metal, [.085*Math.cos(a),.236+.085*Math.sin(a),1.434]);
    vane.rotation.z = a + .45;
  }
  pipe(turbine, [[.165,.295,1.359],[.274,.362,1.329],[.363,.446,1.240],[.43,.457,1.065]], .104, brushed);

  const recovery = group('STUDY_V6_MGUK', [0, -.46, .38]);
  cylinder(recovery, .168, .53, brushed, [-.412,-.14,-.26], 48);
  for (let i = 0; i < 6; i++) {
    ring(recovery, [[.162,-.012],[.181,-.012],[.181,.012],[.162,.012],[.162,-.012]], bronze, [-.412,-.14,-.46 + i * .08], 48);
  }
  cylinder(recovery, .073, .18, metal, [-.412,-.14,.09], 24);
  block(recovery, .35, .193, .50, .048, brushed, [.412,-.20,-.46]);
  block(recovery, .275, .055, .427, .016, carbon, [.412,-.080,-.46]);
  for (let i = 0; i < 2; i++) {
    pipe(recovery, [[-.43-i*.072,-.09,-.49],[-.57-i*.075,-.06,-.629],[-.51-i*.073,-.14,-.925],[.30,-.24,-.92+i*.06],[.404,-.175,-.61+i*.075]], .023, orange, 36);
  }
  motor.add(blockSet, intake, manifolds, turbine, recovery);
  return compact(motor);
}

const studyFactories = {
  FL_BRAKE_SUSPENSION: createBrake,
  POWERTRAIN_V6_HYBRID: createPowertrain,
};

export const studyNotes = {
  FL_BRAKE_SUSPENSION: {
    chapter: 'phanh-truoc',
    title: 'Cụm phanh carbon',
    summary: 'Đĩa thông gió, chuông khoét lỗ, cùm sáu piston, cặp má, ống dẫn gió và khóa tâm.',
  },
  POWERTRAIN_V6_HYBRID: {
    chapter: 'v6-hybrid',
    title: 'Cụm V6 hybrid',
    summary: 'Hai dãy xi-lanh, cổ xả 3 nhánh mỗi bên, turbo, buồng nạp và MGU-K. Bản dựng theo tư liệu kỹ thuật Honda và Audi.',
  },
};

export function makeComponentStudy(name) {
  return studyFactories[name]?.() ?? undefined;
}
