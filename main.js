import * as THREE from 'three';
import { TrackballControls } from 'three/addons/controls/TrackballControls.js';

// === scene & camera ===
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0, 5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// === lights ===
const ambientLight = new THREE.AmbientLight(0x404040, 1.2);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xffffff, 1.5);
pointLight.position.set(5, 5, 5);
pointLight.castShadow = true;
scene.add(pointLight);

// === create two oppositely oriented tetrahedrons ===
const material1 = new THREE.MeshStandardMaterial({
  color: 0x00ffff,
  doubleSided: true,
  emissive: 0x004444,
  metalness: 0.4,
  roughness: 0.3,
  transparent: true,
  opacity: 0.5
});

const material2 = new THREE.MeshStandardMaterial({
  color: 0xff00ff,
  doubleSided: true,
  emissive: 0x440044,
  metalness: 0.4,
  roughness: 0.3,
  transparent: true,
  opacity: 0.5
});

// edge materials (same colors as faces)
const edgeMat1 = new THREE.LineBasicMaterial({ color: 0x00ffff });
const edgeMat2 = new THREE.LineBasicMaterial({ color: 0xff00ff });

// add edges after the meshes/groups have been created (run in a microtask so it executes
// after the rest of the script finishes creating tetraUp / tetraDown and applying rotations)
Promise.resolve().then(() => {
  scene.traverse((obj) => {
    if (obj.isMesh && obj.geometry && obj.geometry.type === 'TetrahedronGeometry') {
      const edgesGeo = new THREE.EdgesGeometry(obj.geometry);
      const edgeMat = (obj.material === material1) ? edgeMat1 : (obj.material === material2) ? edgeMat2 : new THREE.LineBasicMaterial({ color: 0xffffff });
      // draw on top of semi-transparent faces
      edgeMat.depthTest = false;
      const edges = new THREE.LineSegments(edgesGeo, edgeMat);
      edges.renderOrder = 999;
      obj.add(edges);
    }
  });
  animate();
});

const tetraUp = new THREE.Mesh(new THREE.TetrahedronGeometry(1), material1);
const tetraDown = new THREE.Mesh(new THREE.TetrahedronGeometry(1), material2);
tetraDown.rotation.x = Math.PI; // flip upside down
tetraDown.rotation.y = Math.PI / 2; // slight angle adjustment for symmetry

const merkaba = new THREE.Group();
merkaba.add(tetraUp);
merkaba.add(tetraDown);
merkaba.rotation.x = THREE.MathUtils.degToRad(-40); // rotate the whole merkaba for better initial view
merkaba.rotation.y = THREE.MathUtils.degToRad(45); // rotate the whole merkaba for better initial view
scene.add(merkaba);

// === interactive controls ===
const controls = new TrackballControls(camera, renderer.domElement);
controls.dynamicDampingFactor = 0.05;

// === responsive on window resize ===
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();