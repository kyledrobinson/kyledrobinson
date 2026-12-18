(function () {
const THREE = window.THREE;
const OrbitControls = THREE?.OrbitControls;

if (!THREE || !OrbitControls) {
  console.error("Knurled cylinder playground requires Three.js and OrbitControls.");
  return;
}

const controlsConfig = [
  { key: "topDiameter", label: "Top diameter", min: 18, max: 30, step: 0.1, unit: "mm" },
  { key: "bottomDiameter", label: "Bottom diameter", min: 18, max: 32, step: 0.1, unit: "mm" },
  { key: "height", label: "Body height", min: 5, max: 22, step: 0.1, unit: "mm" },
  { key: "gripHeight", label: "Grip height", min: 0.2, max: 2.4, step: 0.1, unit: "mm" },
  { key: "numRidges", label: "Wave ridges", min: 6, max: 24, step: 1, unit: "" },
  { key: "waveAmplitude", label: "Wave amplitude", min: 0, max: 2.2, step: 0.1, unit: "mm" },
  { key: "wavePeriods", label: "Wave periods", min: 1, max: 8, step: 1, unit: "" },
  { key: "ridgeWidth", label: "Ridge width", min: 0.3, max: 2.4, step: 0.1, unit: "mm" },
  { key: "ridgeGap", label: "Ridge gap", min: 0.2, max: 2.2, step: 0.1, unit: "mm" },
  { key: "knurlWidth", label: "Knurl width", min: 0.25, max: 1.4, step: 0.05, unit: "mm" },
  { key: "knurlHeight", label: "Knurl height", min: 0.25, max: 1.4, step: 0.05, unit: "mm" },
  { key: "knurlDepth", label: "Knurl depth", min: 0.02, max: 0.7, step: 0.01, unit: "mm" },
  { key: "borderInset", label: "Border inset", min: 0.2, max: 2.4, step: 0.1, unit: "mm" },
  { key: "borderThickness", label: "Border thickness", min: 0.25, max: 1.8, step: 0.05, unit: "mm" },
  { key: "borderBevel", label: "Border bevel", min: 0, max: 0.5, step: 0.05, unit: "mm" }
];

const presets = {
  reference: {
    topDiameter: 22,
    bottomDiameter: 22.6,
    height: 10,
    gripHeight: 0.8,
    numRidges: 12,
    waveAmplitude: 0.8,
    wavePeriods: 4,
    ridgeWidth: 1,
    ridgeGap: 1,
    knurlWidth: 0.6,
    knurlHeight: 0.6,
    knurlDepth: 0.25,
    borderInset: 1,
    borderThickness: 0.8,
    borderBevel: 0.1,
    materialTone: "machined"
  },
  fine: {
    topDiameter: 22,
    bottomDiameter: 22.4,
    height: 10.5,
    gripHeight: 0.65,
    numRidges: 16,
    waveAmplitude: 0.45,
    wavePeriods: 5,
    ridgeWidth: 0.72,
    ridgeGap: 0.75,
    knurlWidth: 0.38,
    knurlHeight: 0.42,
    knurlDepth: 0.16,
    borderInset: 0.9,
    borderThickness: 0.55,
    borderBevel: 0.08,
    materialTone: "black"
  },
  bold: {
    topDiameter: 21.5,
    bottomDiameter: 24,
    height: 11.5,
    gripHeight: 1.15,
    numRidges: 10,
    waveAmplitude: 1.25,
    wavePeriods: 3,
    ridgeWidth: 1.35,
    ridgeGap: 1.2,
    knurlWidth: 0.78,
    knurlHeight: 0.72,
    knurlDepth: 0.36,
    borderInset: 1.15,
    borderThickness: 1.05,
    borderBevel: 0.18,
    materialTone: "brass"
  }
};

const materialSets = {
  machined: {
    body: 0xaebbc2,
    ridge: 0xd9e5e8,
    shadow: 0x485865,
    roughness: 0.42,
    metalness: 0.72
  },
  black: {
    body: 0x252b31,
    ridge: 0x46515b,
    shadow: 0x11161c,
    roughness: 0.68,
    metalness: 0.36
  },
  brass: {
    body: 0xbd8d45,
    ridge: 0xe3bd6e,
    shadow: 0x5d4320,
    roughness: 0.48,
    metalness: 0.64
  }
};

const state = { ...presets.reference };
const scale = 0.12;
const form = document.getElementById("leveler-form");
const grid = document.getElementById("control-grid");
const canvas = document.getElementById("leveler-canvas");
const materialSelect = document.getElementById("material-tone");
const scadOutput = document.getElementById("scad-output");
const copyButton = document.getElementById("copy-scad");
const totalHeight = document.getElementById("total-height");
const taperReadout = document.getElementById("footprint");
const gripRowsReadout = document.getElementById("clearance");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let objectGroup;
let renderQueued = false;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xf7fbff, 0.018);

const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
camera.position.set(3.8, 2.4, 4.6);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const orbit = new OrbitControls(camera, canvas);
orbit.enableDamping = true;
orbit.dampingFactor = 0.08;
orbit.minDistance = 2.1;
orbit.maxDistance = 9;
orbit.target.set(0, 0.7, 0);
orbit.addEventListener("change", requestRender);

const hemi = new THREE.HemisphereLight(0xffffff, 0x98acbd, 2.3);
scene.add(hemi);

const keyLight = new THREE.DirectionalLight(0xffffff, 3.4);
keyLight.position.set(4, 6, 4);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0x8defff, 1.1);
fillLight.position.set(-4, 2.4, -4);
scene.add(fillLight);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(10, 10),
  new THREE.ShadowMaterial({ color: 0x1f5f86, opacity: 0.16 })
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.02;
floor.receiveShadow = true;
scene.add(floor);

const gridHelper = new THREE.GridHelper(6, 18, 0x7adff0, 0x9fcce8);
gridHelper.material.transparent = true;
gridHelper.material.opacity = 0.18;
scene.add(gridHelper);

function mm(value) {
  return value * scale;
}

function rounded(value) {
  const fixed = Number.parseFloat(value).toFixed(2);
  return fixed.replace(/\.?0+$/, "");
}

function makeMaterial(color, roughness, metalness) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    envMapIntensity: 0.82
  });
}

function disposeObject(object) {
  object.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      if (Array.isArray(child.material)) {
        child.material.forEach((material) => material.dispose());
      } else {
        child.material.dispose();
      }
    }
  });
}

function triangleWave(value) {
  const wrapped = value - Math.floor(value);
  return 1 - Math.abs(wrapped * 2 - 1);
}

function smoothstep(edge0, edge1, value) {
  const x = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0 || 1)));
  return x * x * (3 - 2 * x);
}

function bodyRadiusAt(y) {
  const t = y / state.height;
  return (state.bottomDiameter + (state.topDiameter - state.bottomDiameter) * t) / 2;
}

function knurlDisplacement(thetaT, yT, angularCells, verticalCells) {
  const diagonalA = triangleWave(thetaT * angularCells + yT * verticalCells * 0.5);
  const diagonalB = triangleWave(thetaT * angularCells - yT * verticalCells * 0.5);
  const diamond = Math.max(diagonalA, diagonalB);
  const centerFalloff = 0.35 + 0.65 * Math.min(1, diagonalA + diagonalB);
  const endFade = smoothstep(0.04, 0.16, yT) * (1 - smoothstep(0.84, 0.96, yT));
  return state.knurlDepth * (diamond - 0.38) * centerFalloff * endFade;
}

function createKnurledBody(material) {
  const circumference = Math.PI * (state.topDiameter + state.bottomDiameter) / 2;
  const angularCells = Math.max(24, Math.round(circumference / state.knurlWidth));
  const verticalCells = Math.max(8, Math.ceil(state.height / state.knurlHeight));
  const radialSegments = Math.max(160, angularCells * 3);
  const heightSegments = Math.max(36, verticalCells * 3);
  const positions = [];
  const normals = [];
  const indices = [];

  for (let row = 0; row <= heightSegments; row += 1) {
    const yT = row / heightSegments;
    const y = state.gripHeight + state.height * yT;

    for (let col = 0; col <= radialSegments; col += 1) {
      const thetaT = col / radialSegments;
      const theta = thetaT * Math.PI * 2;
      const radius = bodyRadiusAt(state.height * yT) + knurlDisplacement(thetaT, yT, angularCells, verticalCells);
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);
      positions.push(cos * mm(radius), mm(y), sin * mm(radius));
      normals.push(cos, 0.22, sin);
    }
  }

  const cols = radialSegments + 1;
  for (let row = 0; row < heightSegments; row += 1) {
    for (let col = 0; col < radialSegments; col += 1) {
      const a = row * cols + col;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createCap(radius, y, material, normalDirection = 1) {
  const geometry = new THREE.CircleGeometry(mm(radius), 160);
  const cap = new THREE.Mesh(geometry, material);
  cap.rotation.x = normalDirection > 0 ? -Math.PI / 2 : Math.PI / 2;
  cap.position.y = mm(y);
  cap.receiveShadow = true;
  cap.castShadow = true;
  return cap;
}

function createChamferRing(radius, y, tubeRadius, material) {
  const torus = new THREE.Mesh(
    new THREE.TorusGeometry(mm(radius), mm(tubeRadius), 8, 160),
    material
  );
  torus.rotation.x = Math.PI / 2;
  torus.position.y = mm(y);
  torus.castShadow = true;
  torus.receiveShadow = true;
  return torus;
}

function createWavyGrip(material) {
  const group = new THREE.Group();
  const radius = state.bottomDiameter / 2;
  const innerRadius = radius - state.borderInset - state.borderThickness + 0.3;
  const spacing = state.ridgeWidth + state.ridgeGap;
  const span = (state.numRidges - 1) * spacing;
  const sampleCount = 180;

  for (let ridge = 0; ridge < state.numRidges; ridge += 1) {
    const zOffset = -span / 2 + ridge * spacing;
    const points = [];

    for (let index = 0; index <= sampleCount; index += 1) {
      const t = index / sampleCount;
      const x = -radius + t * radius * 2;
      const z = zOffset + state.waveAmplitude * Math.sin(Math.PI * 2 * state.wavePeriods * t);

      if (Math.hypot(x, z) <= innerRadius) {
        points.push(new THREE.Vector3(mm(x), mm(state.gripHeight * 0.22), mm(z)));
      } else if (points.length > 2) {
        addGripTube(group, points, material);
        points.length = 0;
      } else {
        points.length = 0;
      }
    }

    if (points.length > 2) {
      addGripTube(group, points, material);
    }
  }

  group.rotation.y = Math.PI / 2;
  return group;
}

function addGripTube(group, points, material) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geometry = new THREE.TubeGeometry(curve, Math.max(12, points.length * 2), mm(Math.max(0.08, state.ridgeWidth * 0.28)), 8, false);
  const tube = new THREE.Mesh(geometry, material);
  tube.castShadow = true;
  tube.receiveShadow = true;
  group.add(tube);
}

function createBorderRing(material) {
  const outer = state.bottomDiameter / 2 - state.borderInset;
  const center = outer - state.borderThickness / 2;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(mm(center), mm(state.borderThickness / 2), 10, 180),
    material
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = mm(state.gripHeight * 0.18);
  ring.castShadow = true;
  ring.receiveShadow = true;
  return ring;
}

function createBottomFace(material) {
  const radius = state.bottomDiameter / 2 - state.borderInset - state.borderThickness;
  const face = createCap(Math.max(1, radius), state.gripHeight * 0.04, material, -1);
  face.material = material;
  return face;
}

function buildObject() {
  if (objectGroup) {
    scene.remove(objectGroup);
    disposeObject(objectGroup);
  }

  const palette = materialSets[state.materialTone] || materialSets.machined;
  const bodyMaterial = makeMaterial(palette.body, palette.roughness, palette.metalness);
  const ridgeMaterial = makeMaterial(palette.ridge, palette.roughness + 0.04, palette.metalness);
  const shadowMaterial = makeMaterial(palette.shadow, 0.72, palette.metalness * 0.55);

  objectGroup = new THREE.Group();
  objectGroup.add(createKnurledBody(bodyMaterial));
  objectGroup.add(createCap(state.topDiameter / 2, state.gripHeight + state.height, bodyMaterial, 1));
  objectGroup.add(createCap(state.bottomDiameter / 2, state.gripHeight, shadowMaterial, -1));
  objectGroup.add(createChamferRing(state.topDiameter / 2 - 0.22, state.gripHeight + state.height, 0.12, ridgeMaterial));
  objectGroup.add(createChamferRing(state.bottomDiameter / 2 - 0.24, state.gripHeight, 0.13, ridgeMaterial));
  objectGroup.add(createBottomFace(shadowMaterial));
  objectGroup.add(createWavyGrip(ridgeMaterial));
  objectGroup.add(createBorderRing(ridgeMaterial));

  objectGroup.rotation.set(0, 0, 0);
  positionObjectOnGround();

  scene.add(objectGroup);
  updateCameraTarget();
  requestRender();
}

function positionObjectOnGround() {
  if (!objectGroup) return;
  objectGroup.position.y = 0;
  const bounds = new THREE.Box3().setFromObject(objectGroup);
  objectGroup.position.y = -bounds.min.y + 0.02;
}

function updateCameraTarget() {
  orbit.target.set(0, mm((state.height + state.gripHeight) * 0.48), 0);
  orbit.update();
}

function resizeRenderer() {
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(320, Math.floor(rect.width));
  const height = Math.max(420, Math.floor(rect.height));
  const needsResize = canvas.width !== Math.floor(width * renderer.getPixelRatio())
    || canvas.height !== Math.floor(height * renderer.getPixelRatio());

  if (needsResize) {
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    requestRender();
  }
}

function renderScene() {
  renderQueued = false;
  resizeRenderer();
  orbit.update();
  renderer.render(scene, camera);
}

function requestRender() {
  if (!renderQueued) {
    renderQueued = true;
    window.requestAnimationFrame(renderScene);
  }
}

function animate() {
  if (!reducedMotion && objectGroup) {
    objectGroup.rotation.y += 0.0018;
    orbit.update();
  }

  renderer.render(scene, camera);
  window.requestAnimationFrame(animate);
}

function controlValueText(control) {
  const value = state[control.key];
  return `${rounded(value)}${control.unit ? ` ${control.unit}` : ""}`;
}

function updateReadouts() {
  totalHeight.textContent = `${rounded(state.height + state.gripHeight)} mm`;
  taperReadout.textContent = `${rounded(state.bottomDiameter - state.topDiameter)} mm`;
  gripRowsReadout.textContent = `${state.numRidges} waves`;
}

function generateScad() {
  return `// Knurled Cylinder with Wavy Grip Bottom and Border
// Generated from Kyle Robinson's portfolio customizer.
top_diameter = ${rounded(state.topDiameter)};
bottom_diameter = ${rounded(state.bottomDiameter)};
height = ${rounded(state.height)};
grip_height = ${rounded(state.gripHeight)};
num_ridges = ${rounded(state.numRidges)};
wave_amplitude = ${rounded(state.waveAmplitude)};
wave_periods = ${rounded(state.wavePeriods)};
ridge_width = ${rounded(state.ridgeWidth)};
ridge_gap = ${rounded(state.ridgeGap)};
knurl_width = ${rounded(state.knurlWidth)};
knurl_height = ${rounded(state.knurlHeight)};
knurl_depth = ${rounded(state.knurlDepth)};
bottom_smooth_end = 0.5;
top_smooth_end = 0.5;
knurl_smooth_side = 0;
border_inset = ${rounded(state.borderInset)};
border_thickness = ${rounded(state.borderThickness)};
border_height = grip_height;
border_bevel = ${rounded(state.borderBevel)};
wave_border_gap = -0.3;
resolution = 200;

// Use these values with the OpenSCAD modules from the project source.`;
}

function updateOutput() {
  controlsConfig.forEach((control) => {
    const output = document.querySelector(`[data-output="${control.key}"]`);
    if (output) {
      output.textContent = controlValueText(control);
    }
  });

  scadOutput.textContent = generateScad();
  updateReadouts();
}

function applyPreset(name) {
  const preset = presets[name] || presets.reference;
  Object.assign(state, preset);

  controlsConfig.forEach((control) => {
    const input = document.getElementById(control.key);
    if (input) {
      input.value = String(state[control.key]);
    }
  });

  materialSelect.value = state.materialTone;
  document.querySelectorAll("[data-preset]").forEach((button) => {
    const active = button.dataset.preset === name;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  });

  updateOutput();
  buildObject();
}

function setCameraView(view) {
  const positions = {
    front: [0, 1.1, 4.8],
    top: [0.02, 5.2, 0.02],
    grip: [3.8, 2.4, 4.6]
  };

  if (objectGroup) {
    if (view === "grip") {
      objectGroup.rotation.set(-0.58, 0, 0.16);
    } else {
      objectGroup.rotation.set(0, 0, 0);
    }
    positionObjectOnGround();
  }

  const [x, y, z] = positions[view] || positions.front;
  camera.position.set(x, y, z);
  orbit.update();
  requestRender();
}

function createControls() {
  const fragment = document.createDocumentFragment();

  controlsConfig.forEach((control) => {
    const label = document.createElement("label");
    label.className = "range-control";
    label.setAttribute("for", control.key);

    const heading = document.createElement("span");
    heading.className = "range-label";
    heading.innerHTML = `<span>${control.label}</span><output data-output="${control.key}">${controlValueText(control)}</output>`;

    const input = document.createElement("input");
    input.type = "range";
    input.id = control.key;
    input.name = control.key;
    input.min = String(control.min);
    input.max = String(control.max);
    input.step = String(control.step);
    input.value = String(state[control.key]);
    input.addEventListener("input", () => {
      state[control.key] = Number(input.value);
      updateOutput();
      buildObject();
      document.querySelectorAll("[data-preset]").forEach((button) => {
        button.classList.remove("is-active");
        button.setAttribute("aria-pressed", "false");
      });
    });

    label.appendChild(heading);
    label.appendChild(input);
    fragment.appendChild(label);
  });

  grid.appendChild(fragment);
}

function initializeEvents() {
  materialSelect.addEventListener("change", () => {
    state.materialTone = materialSelect.value;
    updateOutput();
    buildObject();
  });

  document.querySelectorAll("[data-preset]").forEach((button) => {
    button.setAttribute("aria-pressed", button.classList.contains("is-active") ? "true" : "false");
    button.addEventListener("click", () => applyPreset(button.dataset.preset));
  });

  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => setCameraView(button.dataset.view));
  });

  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(scadOutput.textContent);
      copyButton.textContent = "Copied";
      window.setTimeout(() => {
        copyButton.textContent = "Copy SCAD";
      }, 1600);
    } catch (error) {
      copyButton.textContent = "Select text";
      window.setTimeout(() => {
        copyButton.textContent = "Copy SCAD";
      }, 1600);
    }
  });

  window.addEventListener("resize", requestRender);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
  });
}

createControls();
initializeEvents();
updateOutput();
buildObject();
resizeRenderer();
setCameraView("front");
animate();
})();
