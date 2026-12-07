const wheelModules = {
  FL: 'draggable',
  FR: 'scroll',
  RL: 'timeline',
  RR: 'svg',
};

const moduleParts = {
  animate: ['MONOCOQUE_CHASSIS', 'COCKPIT_HALO', 'ROLL_HOOP_TCAM', 'AERO_MIRRORS_PAIR'],
  renderer: ['VENTURI_FLOOR_TITANIUM'],
  waapi: ['FRONT_WING_ASSEMBLY', 'FRONT_WHEEL_DEFLECTORS', 'NOSE_CANARDS_PITOT'],
  scope: ['REAR_WING_MAINPLANE', 'REAR_DRS_FLAP_ACTUATOR', 'REAR_EXHAUST_RAIN_LED'],
  engine: ['POWERTRAIN_V6_HYBRID', 'GEARBOX_DRIVETRAIN'],
  spring: ['COOLING_RADIATOR_LEFT', 'COOLING_RADIATOR_RIGHT'],
  stagger: ['NOSE_CRASH_BULKHEAD'],
  timer: [
    'COCKPIT_HARNESS_BELTS', 'COCKPIT_SEAT_CARBON', 'COCKPIT_SURVIVAL_LINER',
    'STEERING_COLUMN_QR', 'STEERING_ENCODERS_LEDS', 'STEERING_SHIFT_PADDLES', 'STEERING_WHEEL_LCD',
  ],
};

const bodyPanels = {
  SIDEPOD_SHELL_LEFT: ['case02', 'case02FrontObjects', 0],
  SIDEPOD_SHELL_RIGHT: ['case02', 'case02FrontObjects', 1],
  ENGINE_COVER_SPINE: ['case02Back', 'case02BackObjects', 0],
  NOSECONE_SHELL: ['case02', 'case02FrontObjects', 2],
};

const labelParts = {
  waapi: ['REAR_WING_MAINPLANE', 'Rear wing'],
  timeline: ['RR_FORGED_RIM', 'Right rear rim'],
  stagger: ['RL_FORGED_RIM', 'Left rear rim'],
  svg: ['COOLING_RADIATOR_RIGHT', 'Radiator'],
  spring: ['MONOCOQUE_CHASSIS', 'Monocoque'],
  animation: ['COCKPIT_HALO', 'Halo'],
  timer: ['STEERING_WHEEL_LCD', 'Steering display'],
  easings: ['NOSE_CRASH_BULKHEAD', 'Nose bulkhead'],
  draggable: ['FR_FORGED_RIM', 'Right front rim'],
  scroll: ['FL_FORGED_RIM', 'Left front rim'],
  scope: ['FRONT_WING_ASSEMBLY', 'Front wing'],
};

export function carLabel(key) {
  return labelParts[key]?.[1] ?? key;
}

const axle = [Math.cos(-0.55), Math.sin(-0.55), 0];
const length = [Math.sin(-0.55) * Math.sin(0.99), -Math.cos(-0.55) * Math.sin(0.99), Math.cos(0.99)];
const center = (box, axis) => (box.min[axis] + box.max[axis]) / 2;

function travelFor(name, geometry) {
  if (name.startsWith('FRONT_WING')) return length.map((value) => -value * 0.24);
  if (name.startsWith('REAR_WING') || name.startsWith('REAR_DRS')) return length.map((value) => value * 0.22);
  if (name === 'VENTURI_FLOOR_TITANIUM') return [-0.09, -0.13, -0.19];
  if (!wheelModules[name.slice(0, 2)]) return [0, 0, 0];

  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  const side = Math.sign(center(box, 'x') * axle[0] + center(box, 'y') * axle[1]);
  const distance = name.endsWith('_SLICK_TIRE') ? 0.28 : name.endsWith('_BRAKE_SUSPENSION') ? 0.09 : 0.19;
  return axle.map((value) => value * side * distance);
}

export function initCarMotion(scene) {
  const movable = [];
  let amount = 0;
  scene.carMotion = {
    movable,
    anchors: new Map(),
    get spread() { return amount; },
    set spread(value) {
      amount = value;
      for (const { part, distance, z } of movable) {
        part.position.set(distance[0] * value, distance[1] * value, z + distance[2] * value);
      }
    },
  };
}

export function bindCar(scene, restTransforms) {
  const groups = new Map();
  const anchors = new Map(Object.entries(labelParts).map(([label, [part]]) => [part, scene.carMotion.anchors.get(label)]));
  for (const [module, parts] of Object.entries(moduleParts)) {
    for (const name of parts) groups.set(name, module);
  }

  for (const name of Object.keys(scene.geometries)) {
    const panel = bodyPanels[name];
    const group = panel?.[0] ?? groups.get(name) ?? wheelModules[name.slice(0, 2)];
    if (!group) throw new Error(`No Anime.js motion group for FP-04 RB part ${name}`);

    // Cancel the original cylinder's rest offsets so all car parts meet at
    // the authored coordinates before the native timeline starts moving them.
    const [, { z, scale = 1 }] = restTransforms[group];
    const parent = panel ? scene[panel[1]][panel[2]] : scene.modulesObjects[group];
    const neutralZ = -z / scale;
    const part = scene.createPart(parent, name, { z: neutralZ, scale: 1 / scale }, name);
    const geometry = scene.geometries[name];
    scene.carMotion.movable.push({
      part,
      distance: travelFor(name, geometry).map((value) => value / scale),
      z: neutralZ,
    });
    const anchor = anchors.get(name);
    if (anchor) {
      if (!geometry.boundingBox) geometry.computeBoundingBox();
      geometry.boundingBox.getCenter(anchor.position);
      part.add(anchor);
    }
  }
  scene.carMotion.spread = scene.carMotion.spread;
}
