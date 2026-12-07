import {
  AmbientLight, Box3, CanvasTexture, DirectionalLight, Group, MathUtils, Mesh, MeshBasicMaterial,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, Sphere,
  SRGBColorSpace, Vector3, WebGLRenderer, ACESFilmicToneMapping,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EXHIBITION_CHAPTERS } from '@engineering-story';
import { createDrawingPass } from './drawing.js';
import { families, partFamily, partSpecs } from './parts.js';
import { makeComponentStudy, studyNotes } from './component-studies.js';
import { restoreSourceMaterials } from './source-materials.js';

const authoring = new Map(EXHIBITION_CHAPTERS.map((chapter) => [chapter.id, chapter]));
const shot = (id, yaw, tilt, distance) => ({
  ...authoring.get(id), yaw, tilt, distance,
});
const powertrain = shot('powertrain', -2.3, .67, 7.35);
const shots = [
  { yaw: -.74, tilt: .61, distance: 8.0, camera: { focus: [0, .40, -.09] }, parts: {} },
  shot('front-wing', -.57, .42, 5.4),
  shot('front-corner', -.93, .34, 3.45),
  shot('floor', -1.32, -.38, 9.25),
  shot('cockpit', -.62, .92, 4.65),
  {
    ...powertrain,
    parts: { ...powertrain.parts, ENGINE_COVER_SPINE: [1.08, 1.14, .12, 0] },
  },
];
const closeups = {
  wing: { yaw: -.54, tilt: .41, distance: 3.13, focus: [0, .24, -2.02] },
  wheel: { yaw: -.91, tilt: .36, distance: 2.56, focus: [-.78, .35, -1.33] },
  cockpit: { yaw: -.57, tilt: .78, distance: 2.75, focus: [0, .63, -.39] },
  floor: { yaw: -1.37, tilt: -.54, distance: 4.05, focus: [0, .10, .38] },
};

const callouts = [[],
  [['FRONT_WING_ASSEMBLY', 'Cánh trước'], ['NOSECONE_SHELL', 'Mũi xe']],
  [['FL_BRAKE_SUSPENSION', 'Cụm phanh'], ['FL_FORGED_RIM', 'Vành trước'], ['FL_CENTERLOCK_NUT', 'Đai ốc khóa tâm']],
  [['VENTURI_FLOOR_TITANIUM', 'Sàn Venturi'], ['SIDEPOD_SHELL_RIGHT', 'Vỏ hông']],
  [['COCKPIT_HALO', 'Halo'], ['STEERING_WHEEL_LCD', 'Vô lăng']],
  [['POWERTRAIN_V6_HYBRID', 'Động cơ V6'], ['GEARBOX_DRIVETRAIN', 'Hộp số']],
];
const drawingFocus = shots.map((shot, i) => new Set([
  ...Object.keys(shot.parts), ...callouts[i].map(([part]) => part),
]));

const canvas = document.querySelector('#car');
const stage = canvas.parentElement;
const surfaceView = document.querySelector('#surface-view');
const carView = document.querySelector('#car-view');
const partPicker = document.querySelector('#part-picker');
const partChoice = document.querySelector('#part-choice');
const partInfo = document.querySelector('#part-info');
const partName = document.querySelector('#part-name');
const partSummary = document.querySelector('#part-summary');
const familyLabel = document.querySelector('#part-family');
const partBack = document.querySelector('#part-back');
const calloutRoot = document.querySelector('.part-callouts');
const status = document.querySelector('#scene-status');
const splitButton = document.querySelector('#split-car');
const resetButton = document.querySelector('#reset-view');
const sections = Array.from(document.querySelectorAll('.chapter'));
const chapterLinks = Array.from(document.querySelectorAll('.chapters a'));
const next = document.querySelector('#next-scene');
const count = document.querySelector('#scene-count');
const countLabel = document.querySelector('#scene-count-label');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const stacked = matchMedia('(max-width: 900px)');
const zero = [0, 0, 0];
const lerp = MathUtils.lerp;

let active = -1;
let manualSplit = null;
let selectedPart = '';
let schedule = () => {};
const orbit = { yaw: 0, tilt: 0 };

function notify(index) {
  chapterLinks.forEach((link, i) => {
    sections[i].classList.toggle('is-current', i === index);
    if (index === i) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  const current = chapterLinks[index];
  const rail = current.parentElement;
  if (stacked.matches && rail.scrollWidth > rail.clientWidth) {
    rail.scrollLeft = current.offsetLeft - rail.offsetLeft - 24;
  }
  const target = chapterLinks[index + 1] ?? chapterLinks[0];
  next.href = target.hash;
  next.firstChild.textContent = index + 1 < chapterLinks.length ? target.textContent + ' ' : 'Nguyên xe ';
  next.lastElementChild.textContent = index + 1 < chapterLinks.length ? '↓' : '↑';
  const total = index === 0 || manualSplit !== null;
  count.textContent = selectedPart ? '1' : total ? '47' : Object.keys(shots[index].parts).length;
  countLabel.textContent = selectedPart ? 'linh kiện đang xem' : total ? 'cụm có thể tách' : 'chi tiết được tách';
  splitButton.textContent = manualSplit ? 'Lắp lại' : 'Tách toàn bộ';
  splitButton.setAttribute('aria-pressed', String(manualSplit === true));
}

function activePosition() {
  const last = sections.length - 1;
  let i = last;
  while (i > 0 && scrollY < sections[i].offsetTop) i--;
  const distance = i === last ? 1 : sections[i + 1].offsetTop - sections[i].offsetTop;
  const t = i === last ? 0 : MathUtils.clamp((scrollY - sections[i].offsetTop) / distance, 0, 1);
  const index = Math.min(last, Math.round(i + t));
  if (index !== active) {
    active = index;
    manualSplit = null;
    selectedPart = '';
    carView.value = '';
    orbit.yaw = 0;
    orbit.tilt = 0;
    notify(active);
  }
  if (reduce.matches) return { from: index, to: index, blend: 0 };
  return { from: i, to: Math.min(i + 1, last), blend: MathUtils.smoothstep(t, .02, .96) };
}

for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.addEventListener('click', (event) => {
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    history.replaceState(null, '', link.hash);
    target.scrollIntoView({ behavior: reduce.matches ? 'instant' : 'smooth' });
  });
}

addEventListener('scroll', () => { activePosition(); schedule(); }, { passive: true });
activePosition();

function makeShadow() {
  const bitmap = document.createElement('canvas');
  bitmap.width = bitmap.height = 128;
  const context = bitmap.getContext('2d');
  const falloff = context.createRadialGradient(64, 64, 9, 64, 64, 63);
  falloff.addColorStop(0, '#000d');
  falloff.addColorStop(.47, '#0009');
  falloff.addColorStop(1, '#0000');
  context.fillStyle = falloff;
  context.fillRect(0, 0, 128, 128);
  const material = new MeshBasicMaterial({ map: new CanvasTexture(bitmap), transparent: true, depthWrite: false });
  const mesh = new Mesh(new PlaneGeometry(4.3, 7.9), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -.05;
  return mesh;
}

function studioLight(color, strength, x, y, z) {
  const light = new DirectionalLight(color, strength);
  light.position.set(x, y, z);
  return light;
}

function fullDetachment(part, i) {
  if (/^[FR][LR]_/.test(part.name)) {
    const edge = Math.sign(part.position.x) || 1;
    const spacing = part.name.endsWith('_SLICK_TIRE') ? .88 : part.name.endsWith('_FORGED_RIM') ? .65 : .34;
    return [edge * spacing, .08, Math.sign(part.position.z) * .22];
  }
  if (part.name.includes('WING')) return [0, .17, Math.sign(part.position.z) * .63];
  if (part.name.includes('FLOOR')) return [0, -.72, .12];
  if (part.name === 'MONOCOQUE_CHASSIS') return zero;
  return [part.position.x * 1.12, .28 + (i % 4) * .15, part.position.z * .16];
}

function fitSourceCar(model, engineeringBounds) {
  model.rotation.y = Math.PI;
  const sourceBounds = new Box3().setFromObject(model, true);
  const center = sourceBounds.getCenter(new Vector3());
  const target = engineeringBounds.getCenter(new Vector3());
  const scale = (engineeringBounds.max.z - engineeringBounds.min.z)
    / (sourceBounds.max.z - sourceBounds.min.z);
  model.scale.setScalar(scale);
  model.position.set(
    target.x - center.x * scale,
    engineeringBounds.min.y - sourceBounds.min.y * scale,
    target.z - center.z * scale,
  );
}

async function mountCar() {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.13;
  const scene = new Scene();
  scene.environmentIntensity = .86;
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, .065).texture;
  room.dispose();
  pmrem.dispose();
  scene.add(new AmbientLight(0xcee0ff, .54),
    studioLight(0xffeee3, 1.7, -3, 8, -5),
    studioLight(0xd9e7ff, 1.85, 4, 3, 5),
    studioLight(0xffffff, .72, 2, 1, -4));

  const camera = new PerspectiveCamera(34, 1, .06, 100);
  const focus = new Vector3();
  const shadow = makeShadow();
  const rig = new Group();
  scene.add(shadow, rig);

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene: car } = await loader.loadAsync('/fp04rb-engineering.glb');
  rig.add(car);
  const engineeringBounds = new Box3().setFromObject(car, true);
  const detailURL = '/fp04rb-detail.glb';
  const query = new URLSearchParams(location.search);
  let detail;
  let detailRequested = false;
  async function loadDetail() {
    if (detailRequested || query.get('model') === 'standard') return;
    detailRequested = true;
    try {
      const response = await fetch(detailURL, { method: 'HEAD' });
      if (response.status !== 200) return;
      const model = (await loader.loadAsync(detailURL)).scene;
      fitSourceCar(model, engineeringBounds);
      restoreSourceMaterials(model, car);
      model.visible = false;
      rig.add(model);
      detail = model;
      schedule();
    } catch (error) {
      console.warn('FP-04 RB detail model unavailable:', error);
    }
  }
  const parts = car.children.map((part, index) => ({
    part,
    rest: part.position.clone(),
    angle: part.rotation.z,
    axleAngle: part.rotation.x,
    axleTurn: part.name.endsWith('_CENTERLOCK_NUT') ? partSpecs.get(part.name)?.explodeEuler[0] ?? 0 : 0,
    split: fullDetachment(part, index),
  }));
  const byName = new Map(parts.map(({ part }) => [part.name, part]));
  const bounds = new Map();
  const inspectionTarget = new Vector3();
  let drawing;
  let activeDrawing;
  let currentStudy;
  let studyExploded = false;
  let studyPaint = true;
  let requestedPart = query.get('part');
  let technical = false;
  let showPaint = false;
  let calloutChapter = -1;
  let pickerChapter = -1;
  let pickerSelection;
  let markers = [];
  const projected = new Vector3();
  const frameShape = { top: 0, right: 0, bottom: 0, left: 0 };

  function selectPart(name) {
    const mesh = byName.get(name);
    if (mesh && !bounds.has(name)) {
      const sphere = new Box3().setFromObject(mesh).getBoundingSphere(new Sphere());
      mesh.worldToLocal(sphere.center);
      const model = makeComponentStudy(name);
      const study = model && prepareStudy(model);
      bounds.set(name, { mesh, sphere, highlight: new Set([name]), study });
    }
    selectedPart = mesh ? name : '';
    studyExploded = false;
    studyPaint = true;
    manualSplit = null;
    orbit.yaw = orbit.tilt = 0;
    notify(active);
    schedule();
  }

  function prepareStudy(model) {
    const pieces = model.children.map((part) => ({
      part, displacement: new Vector3(...part.userData.explode),
    }));
    const restBounds = new Box3().setFromObject(model);
    const openBounds = new Box3();
    for (const { part, displacement } of pieces) {
      openBounds.union(new Box3().setFromObject(part).translate(displacement));
    }
    scene.add(model);
    model.visible = false;
    return {
      model, pieces,
      rest: restBounds.getBoundingSphere(new Sphere()),
      open: openBounds.getBoundingSphere(new Sphere()),
      drawing: null,
    };
  }

  function updatePicker(visible) {
    partPicker.hidden = !visible;
    partInfo.hidden = !visible || !selectedPart;
    if (!visible) return;

    if (active !== pickerChapter) {
      pickerChapter = active;
      const options = Array.from(partSpecs.values()).filter(({ node }) => byName.has(node));
      const sceneParts = drawingFocus[active];
      const recommended = options.filter(({ node }) => sceneParts.has(node));
      const other = options.filter(({ node }) => !sceneParts.has(node));
      const group = (label, entries) => {
        const optgroup = document.createElement('optgroup');
        optgroup.label = label;
        optgroup.append(...entries.map(({ label, node }) => new Option(
          studyNotes[node] ? `${studyNotes[node].title} · Bản dựng` : label.vi, node,
        )));
        return optgroup;
      };
      partChoice.replaceChildren(new Option('Cả cụm', ''),
        group('Linh kiện trong cảnh', recommended), group('Các linh kiện khác', other));
      pickerSelection = undefined;
    }

    if (selectedPart !== pickerSelection) {
      pickerSelection = selectedPart;
      partChoice.value = selectedPart;
      const spec = partSpecs.get(selectedPart);
      if (spec) {
        const family = families[partFamily(selectedPart)];
        const study = studyNotes[selectedPart];
        partInfo.style.setProperty('--part-ink', family.ink);
        familyLabel.textContent = study ? 'Bản dựng theo tham chiếu' : family.label;
        partName.textContent = study?.title ?? spec.label.vi;
        partSummary.textContent = study?.summary ?? spec.summary.vi;
      }
    }
  }

  partChoice.addEventListener('change', () => selectPart(partChoice.value));
  partBack.addEventListener('click', () => {
    selectPart('');
    partChoice.focus({ preventScroll: true });
  });

  function updateBench(amount, mobile, study) {
    const insets = mobile ? [34, 5, 18, 5] : [13, 4.25, 14, 34];
    const edges = [frameShape.top, frameShape.right, frameShape.bottom, frameShape.left];
    const nextEdges = insets.map((inset) => inset * amount);
    if (nextEdges.some((edge, i) => Math.abs(edge - edges[i]) > .002)) {
      [frameShape.top, frameShape.right, frameShape.bottom, frameShape.left] = nextEdges;
      for (const [edge, inset] of Object.entries(frameShape)) stage.style.setProperty(`--frame-${edge}`, `${inset}%`);
      stage.style.setProperty('--frame', `${amount * 4}px`);
      stage.style.setProperty('--bench', amount);
      document.body.style.setProperty('--opening-copy', 1 - MathUtils.smoothstep(amount, .08, .42));
      document.body.style.setProperty('--technical-copy', MathUtils.smoothstep(amount, .83, .99));
    }
    const wire = amount > .68 && !(study ? studyPaint : showPaint);
    const nextDrawing = !wire ? undefined : study
      ? (study.drawing ??= createDrawingPass(renderer, study.model))
      : (drawing ??= createDrawingPass(renderer, car));
    if (nextDrawing !== activeDrawing) {
      activeDrawing?.setActive(false);
      nextDrawing?.setActive(true);
      activeDrawing = nextDrawing;
    }
    technical = Boolean(activeDrawing);
    surfaceView.hidden = amount < .96;
    updatePicker(amount >= .96);
    const label = technical ? (study ? 'Hiện vật liệu' : 'Hiện vật liệu gốc') : 'Hiện bản vẽ';
    if (surfaceView.textContent !== label) {
      surfaceView.textContent = label;
      surfaceView.setAttribute('aria-pressed', String(!technical));
    }
  }

  surfaceView.addEventListener('click', () => {
    if (bounds.get(selectedPart)?.study) studyPaint = !studyPaint;
    else showPaint = !showPaint;
    schedule();
  });

  function updateCallouts(visible, width, height) {
    const index = visible ? active : -1;
    if (index !== calloutChapter) {
      calloutChapter = index;
      markers = (callouts[index] ?? []).map(([name, label]) => {
        const element = document.createElement('button');
        element.type = 'button';
        element.className = 'callout';
        element.setAttribute('aria-label', `Soi ${label}`);
        element.style.setProperty('--part-ink', families[partFamily(name)].ink);
        element.addEventListener('click', () => {
          selectPart(name);
          partChoice.focus({ preventScroll: true });
        });
        const text = document.createElement('span');
        text.textContent = label;
        element.append(text);
        return { element, part: byName.get(name) };
      });
      calloutRoot.replaceChildren(...markers.map(({ element }) => element));
    }
    for (const { element, part } of markers) {
      part.getWorldPosition(projected).project(camera);
      const x = (projected.x + 1) * width / 2;
      const y = (1 - projected.y) * height / 2;
      const left = width * frameShape.left / 100;
      const right = width * (1 - frameShape.right / 100);
      const top = height * frameShape.top / 100;
      const bottom = height * (1 - frameShape.bottom / 100);
      element.hidden = x < left + 20 || x > right - 20 || y < top + 60 || y > bottom - 60;
      element.classList.toggle('from-left', x > (left + right) / 2);
      element.style.left = `${x}px`;
      element.style.top = `${y}px`;
    }
  }

  let pointer;
  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || pointer) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (pointer?.id !== event.pointerId) return;
    orbit.yaw -= (event.clientX - pointer.x) * .008;
    orbit.tilt = MathUtils.clamp(orbit.tilt + (event.clientY - pointer.y) * .004, -.9, .9);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    schedule();
  });
  canvas.addEventListener('lostpointercapture', () => { pointer = undefined; });
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', (event) => {
    const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!direction) return;
    event.preventDefault();
    orbit.yaw += direction * .22;
    schedule();
  });

  resetButton.disabled = splitButton.disabled = false;
  resetButton.addEventListener('click', () => {
    orbit.yaw = orbit.tilt = 0;
    schedule();
  });
  carView.addEventListener('change', () => {
    orbit.yaw = orbit.tilt = 0;
    schedule();
  });
  splitButton.addEventListener('click', () => {
    if (bounds.get(selectedPart)?.study) {
      studyExploded = !studyExploded;
      schedule();
      return;
    }
    selectedPart = '';
    manualSplit = !manualSplit;
    notify(active);
    schedule();
  });

  let frame = 0;
  let settleUntil = 0;
  let previousFrame = 0;
  const dimensions = { width: 1, height: 1 };
  const first = shots[active];
  const view = { yaw: first.yaw - (reduce.matches ? 0 : .17), tilt: first.tilt, distance: first.distance };
  focus.fromArray(first.camera.focus);

  function render(now) {
    const { from, to, blend } = activePosition();
    const a = shots[from];
    const b = shots[to];
    const mobile = stacked.matches;
    const { width, height } = dimensions;
    const aspect = width / height;
    const elapsed = previousFrame ? now - previousFrame : 1000 / 60;
    const soften = reduce.matches || now >= settleUntil ? 1 : 1 - Math.exp(-elapsed / 92);
    previousFrame = now;
    const bench = from === 0 ? MathUtils.smootherstep(blend, .08, .88) : 1;
    const opening = 1 - bench;
    const assembled = from === 0 && bench === 0 && !manualSplit;
    const closeup = assembled ? closeups[carView.value] : undefined;
    carView.hidden = !assembled;
    document.body.classList.toggle('car-closeup', Boolean(closeup));
    if (assembled && (!mobile || closeup)) void loadDetail();
    const showDetail = Boolean(detail && assembled && (!mobile || closeup));
    if (detail) detail.visible = showDetail;
    car.visible = !showDetail;
    const modelDetail = showDetail ? 'source' : 'engineering';
    if (canvas.dataset.model !== modelDetail) canvas.dataset.model = modelDetail;
    if (requestedPart && bench >= .96) {
      const name = requestedPart;
      requestedPart = null;
      if (studyNotes[name]?.chapter === sections[active].id) selectPart(name);
    }
    const inspection = bounds.get(selectedPart);
    const study = inspection?.study;
    if (currentStudy !== study) {
      if (currentStudy) currentStudy.model.visible = false;
      if (study) study.model.visible = true;
      currentStudy = study;
      rig.visible = !study;
    }
    updateBench(bench, mobile, study);
    if (study) {
      const buttonText = studyExploded ? 'Lắp linh kiện' : 'Tách linh kiện';
      if (splitButton.textContent !== buttonText) {
        count.textContent = study.pieces.length;
        countLabel.textContent = 'cụm trong bản dựng';
        splitButton.textContent = buttonText;
        splitButton.setAttribute('aria-pressed', String(studyExploded));
      }
      const spread = studyExploded ? 1 : 0;
      for (const { part, displacement } of study.pieces) {
        part.position.lerp(inspectionTarget.copy(displacement).multiplyScalar(spread), soften);
        if (part.name === 'STUDY_BRAKE_CENTERLOCK') part.rotation.z = lerp(part.rotation.z, Math.PI * 4 * spread, soften);
      }
    }
    for (const { part, rest, angle, axleAngle, axleTurn, split } of parts) {
      const start = a.parts[part.name] ?? zero;
      const end = b.parts[part.name] ?? zero;
      const localProgress = MathUtils.smoothstep(blend, end[3] ?? 0, 1);
      const before = manualSplit ? split : manualSplit === false ? zero : start;
      const after = manualSplit ? split : manualSplit === false ? zero : end;
      part.position.x = lerp(part.position.x, rest.x + lerp(before[0], after[0], localProgress), soften);
      part.position.y = lerp(part.position.y, rest.y + lerp(before[1], after[1], localProgress), soften);
      part.position.z = lerp(part.position.z, rest.z + lerp(before[2], after[2], localProgress), soften);
      part.rotation.z = lerp(part.rotation.z, angle + lerp(before[4] ?? 0, after[4] ?? 0, localProgress), soften);
      if (axleTurn) {
        const turns = manualSplit === null ? lerp(Number(start !== zero), Number(end !== zero), localProgress) : Number(manualSplit);
        part.rotation.x = lerp(part.rotation.x, axleAngle + axleTurn * turns, soften);
      }
      part.visible = !inspection || part === inspection.mesh;
    }

    const desiredDistance = closeup?.distance ?? (manualSplit ? 11.25 : lerp(a.distance, b.distance, blend));
    const arenaWidth = 1 - (frameShape.left + frameShape.right) / 100;
    const aperture = Math.min(mobile ? .30 : .65, arenaWidth * aspect * .86) * Math.tan(MathUtils.degToRad(camera.fov / 2));
    const fitSphere = study ? (studyExploded ? study.open : study.rest) : inspection?.sphere;
    const studyPadding = studyExploded ? 1.02 : .9;
    const shotDistance = fitSphere
      ? Math.max(camera.near * 3, fitSphere.radius * (study ? studyPadding : 1.1) / aperture)
      : desiredDistance * (mobile ? Math.max(1.02, lerp(1.19, 1.0, opening) / aspect) : Math.max(1, 1.5 / aspect));
    const yaw = (closeup?.yaw ?? (study ? (selectedPart === 'FL_BRAKE_SUSPENSION' ? -2.40 : -2.16) : lerp(a.yaw, b.yaw, blend))) + orbit.yaw + (mobile ? opening * .12 : 0);
    const tilt = (closeup?.tilt ?? (study ? .39 : lerp(a.tilt, b.tilt, blend))) + orbit.tilt;
    const focusAt = (axis) => manualSplit ? shots[0].camera.focus[axis] : lerp(a.camera.focus[axis], b.camera.focus[axis], blend);
    view.yaw = lerp(view.yaw, yaw, soften);
    view.tilt = lerp(view.tilt, MathUtils.clamp(tilt, -1.18, 1.33), soften);
    view.distance = lerp(view.distance, shotDistance, soften);
    if (study) {
      inspectionTarget.copy(fitSphere.center);
    } else if (inspection) {
      inspectionTarget.copy(inspection.sphere.center);
      inspection.mesh.localToWorld(inspectionTarget);
    } else if (closeup) {
      inspectionTarget.fromArray(closeup.focus);
    } else {
      inspectionTarget.set(focusAt(0), focusAt(1), focusAt(2));
    }
    focus.lerp(inspectionTarget, soften);
    const horizontal = Math.cos(view.tilt) * view.distance;
    camera.position.set(
      focus.x + Math.sin(view.yaw) * horizontal,
      focus.y + Math.sin(view.tilt) * view.distance,
      focus.z - Math.cos(view.yaw) * horizontal,
    );
    const centerX = mobile ? .5 : closeup ? .61 : lerp(.568, .649, bench);
    const centerY = closeup ? (mobile ? .58 : .51)
      : inspection ? (mobile ? .511 : .475) : mobile ? lerp(.543, .575, bench) : lerp(.467, .507, bench);
    camera.setViewOffset(width, height, (.5 - centerX) * width, (.5 - centerY) * height, width, height);
    camera.lookAt(focus);
    if (!closeup) camera.rotateZ(-.19 * opening);
    shadow.material.opacity = MathUtils.smoothstep(view.tilt, -.03, .18) * lerp(.71, .26, bench);

    if (technical) {
      activeDrawing.render(scene, camera, shadow, study || manualSplit ? null : inspection?.highlight ?? drawingFocus[active]);
    } else {
      shadow.visible = !inspection;
      renderer.render(scene, camera);
    }
    updateCallouts(technical && !mobile && !manualSplit && !inspection && (blend < .08 || blend > .93), width, height);
    frame = !reduce.matches && now < settleUntil ? requestAnimationFrame(render) : 0;
  }

  schedule = () => {
    settleUntil = performance.now() + 690;
    if (!frame) {
      previousFrame = 0;
      frame = requestAnimationFrame(render);
    }
  };
  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    dimensions.width = width;
    dimensions.height = height;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    renderer.setSize(width, height, false);
    schedule();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();
  status.textContent = '';
  document.body.classList.add('scene-ready');
}

mountCar().catch((error) => {
  status.textContent = 'Trình duyệt chưa thể hiển thị mô hình 3D FP-04 RB.';
  console.error(error);
});
