import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 500);
camera.position.set(14, 10, 18);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 3, 0);
controls.minPolarAngle = 0.15;
controls.maxPolarAngle = Math.PI / 2 - 0.05;
controls.minDistance = 4;
controls.maxDistance = 90;

const texLoader = new THREE.TextureLoader();
const cubeLoader = new THREE.CubeTextureLoader();

function prepTexture(t) {
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}

const groundTex = prepTexture(texLoader.load("./assets/textures/ground.jpg"));
groundTex.repeat.set(14, 14);

const crateTex = prepTexture(texLoader.load("./assets/textures/crate.jpg"));

const skyTex = cubeLoader.load([
  "./assets/textures/px.jpg",
  "./assets/textures/nx.jpg",
  "./assets/textures/py.jpg",
  "./assets/textures/ny.jpg",
  "./assets/textures/pz.jpg",
  "./assets/textures/nz.jpg",
]);
skyTex.colorSpace = THREE.SRGBColorSpace;
scene.background = skyTex;

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(90, 90),
new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1, side: THREE.DoubleSide }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const crateMat = new THREE.MeshStandardMaterial({ map: crateTex, roughness: 0.9 });

const ambient = new THREE.AmbientLight(0xffffff, 0.35);
scene.add(ambient);

const directional = new THREE.DirectionalLight(0xffffff, 1.1);
directional.position.set(14, 18, 10);
directional.castShadow = true;
directional.shadow.mapSize.set(2048, 2048);
directional.shadow.camera.left = -45;
directional.shadow.camera.right = 45;
directional.shadow.camera.top = 45;
directional.shadow.camera.bottom = -45;
scene.add(directional);

const hemi = new THREE.HemisphereLight(0x88aaff, 0x224422, 0.45);
scene.add(hemi);

const lantern = new THREE.PointLight(0xffcc88, 1.5, 60, 2);
lantern.position.set(0, 6, 0);
lantern.castShadow = true;
scene.add(lantern);

const lanternBall = new THREE.Mesh(
  new THREE.SphereGeometry(0.18, 16, 16),
  new THREE.MeshBasicMaterial({ color: 0xffcc88 })
);
lanternBall.position.copy(lantern.position);
scene.add(lanternBall);

const primitives = [];

function addPrim(m) {
  m.castShadow = true;
  m.receiveShadow = true;
  scene.add(m);
  primitives.push(m);
}

function buildPrimitives() {
  for (let i = 0; i < 8; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), crateMat);
    b.position.set(-12 + i * 3.0, 0.6, -7);
    addPrim(b);
  }

  const bushMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 1 });
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.9, 20, 20), bushMat);
    s.position.set(-12 + i * 4.2, 0.9, 10);
    addPrim(s);
  }

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6d4c41, roughness: 1 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x1b5e20, roughness: 1 });

  for (let i = 0; i < 4; i++) {
    const z = -12 + i * 8;

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 4.2, 18), trunkMat);
    trunk.position.set(12, 2.1, z);
    addPrim(trunk);

    const canopy = new THREE.Mesh(new THREE.ConeGeometry(2.0, 3.2, 20), leafMat);
    canopy.position.set(12, 5.2, z);
    addPrim(canopy);
  }

  const metalMat = new THREE.MeshStandardMaterial({ color: 0x90a4ae, metalness: 0.85, roughness: 0.25 });
  for (let i = 0; i < 4; i++) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(2.2 - i * 0.45, 0.18, 18, 60), metalMat);
    t.position.set(0, 3.4 + i * 0.18, 0);
    t.rotation.x = Math.PI / 2;
    addPrim(t);
  }
}
buildPrimitives();

const orb = new THREE.Mesh(
  new THREE.SphereGeometry(0.6, 24, 24),
  new THREE.MeshStandardMaterial({ color: 0x66ccff, emissive: 0x113355, roughness: 0.35 })
);
orb.position.set(0, 4.9, 0);
orb.castShadow = true;
scene.add(orb);

const loader = new GLTFLoader();
loader.load(
  "./model.glb",
  (gltf) => {
    const model = gltf.scene;
    model.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        if (o.material && o.material.map) o.material.map.colorSpace = THREE.SRGBColorSpace;
      }
    });
    model.scale.set(2.2, 2.2, 2.2);
    model.position.set(-6, 2.5, 2);
    scene.add(model);
  },
  undefined,
  (err) => {
    console.warn("model.glb did not load. Put model.glb next to main.js", err);
  }
);

let night = true;

const fireflies = [];
const fireMat = new THREE.MeshBasicMaterial({ color: 0xb3ff66 });

for (let i = 0; i < 18; i++) {
  const f = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), fireMat);
  f.position.set((Math.random() - 0.5) * 26, 2 + Math.random() * 6, (Math.random() - 0.5) * 26);
  scene.add(f);
  fireflies.push({
    mesh: f,
    seed: Math.random() * 1000,
    radius: 0.8 + Math.random() * 2.2,
    speed: 0.4 + Math.random() * 0.9,
    baseY: f.position.y,
  });
}

function applyMode() {
  if (night) {
    ambient.intensity = 0.25;
    directional.intensity = 0.25;
    directional.color.set(0x88aaff);

    hemi.intensity = 0.25;

    lantern.intensity = 1.6;
    lantern.color.set(0xffcc88);
    lanternBall.visible = true;

    fireflies.forEach((f) => (f.mesh.visible = true));
    orb.material.emissiveIntensity = 1.0;
  } else {
    ambient.intensity = 0.6;
    directional.intensity = 1.25;
    directional.color.set(0xffffff);

    hemi.intensity = 0.55;

    lantern.intensity = 0.0;
    lanternBall.visible = false;

    fireflies.forEach((f) => (f.mesh.visible = false));
    orb.material.emissiveIntensity = 0.2;
  }
}
applyMode();

window.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "l") {
    night = !night;
    applyMode();
  }
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

function tick() {
  requestAnimationFrame(tick);

  const t = clock.getElapsedTime();

  for (const m of primitives) {
    if (m.geometry && m.geometry.type === "TorusGeometry") {
      m.rotation.z = t * 0.35;
      m.rotation.y = t * 0.25;
    }
    if (m.geometry && m.geometry.type === "BoxGeometry") {
      m.rotation.y += 0.005;
    }
  }

  orb.position.y = 4.9 + Math.sin(t * 1.6) * 0.45;
  orb.rotation.y = t * 0.8;

  if (night) {
    for (const f of fireflies) {
      const a = t * f.speed + f.seed;
      f.mesh.position.x += Math.cos(a) * 0.004 * f.radius;
      f.mesh.position.z += Math.sin(a) * 0.004 * f.radius;
      f.mesh.position.y = f.baseY + Math.sin(a * 2.2) * 0.25;
    }
  }

  controls.update();
  renderer.render(scene, camera);
}
tick();

/*
Checklist
20 plus primitives yes
Textured primitive yes crate and ground
Animated object yes torus rings orb boxes
3 light types yes ambient directional hemisphere point
Skybox yes cubemap
Perspective camera yes
Mouse controls yes
Model yes model.glb from same folder as main.js
Wow point press L day night and fireflies
*/