import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import { getUvTextureUrl } from 'src/utils_weather_api.js';

import { BackgroundParticles }  from 'src/object_background.js';
import { Globe } from 'src/object_globe.js';
import { Atmosphere }  from 'src/object_atmosphere.js';

import { createGui } from 'src/gui_controls.js';

const cameraParams = {
  fov: 70.0,
  aspect: 2.0,
  near: 0.1,
  far: 10.0
};

const orbitControlsParams = {
  minDistance: 2.2,
  maxDistance: 3.0,
  rotationSpeed: 0.4
};

const globeParams = {
  speed: 0.4,
  oceanColor: [0.03, 0.17, 0.65],
  bordersColor: [0.6392156862745098, 0.4470588235294118, 0.12156862745098039],
  coreColor: [0.00, 0.02, 0.09],
  coreOpacity: 1.0,
  dispersionRadius: 0.11,
  morphRadius: 0.47,
  oceanSizePercentage: 0.4,
  waveLength: 0.1,
  waveAmplitude: 1
};

const particlesParams = {
  size: 0.4,
  movRadius: 0.022,
  glowEnabled: false,
  glowIntensity: 0.37,
  hsv_highlight: 1.0,
  hsv_saturation: 1.4,
  hsv_vibrance: 1.0
};

const lampSimParams = {
  x: -0.4,
  y: -0.1,
  z: -1.0,
  visible: false,
};

const backgroundParams = {
  sphereRadius: 7.0,
  rotationSpeed: 0.0001,
  horParallaxSpeed: 0.01,
  verParallaxSpeed: 0.01,
  particleSize: 0.15,
  particleSpacing: 0.85,
  particleCount: 600,
  colors: [0xb4b8f4, 0xfafbff, 0xffffff],
  pulseSpeed: 0.001,
};

const atmosphereParams = {
  visibility: true,
  vertical: -0.35,
  horizontal: 0.35,
  atmosphereIntensity: 5.5,
  color: [0.03, 0.37, 0.65],
  scale: 1,
};

function resizeRendererToDisplaySize(renderer) {
  const canvas = renderer.domElement;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const needResize = canvas.width !== width || canvas.height !== height;
  if (needResize) {
    renderer.setSize(width, height, false);
  }
  return needResize;
}

function main() {
  createjs.Ticker.framerate = 60;
  const canvas = document.getElementById('container-canvas');

  // GL Renderer
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.toneMapping = THREE.ReinhardToneMapping;
  renderer.setClearColor(new THREE.Color(0x000000));

  // Camera
  const camera = new THREE.PerspectiveCamera(
    cameraParams.fov,
    cameraParams.aspect,
    cameraParams.near,
    cameraParams.far
  );
  camera.position.set(4, 0, 0);
  camera.updateMatrixWorld();

  // Orbit Controls
  const controls = new OrbitControls(camera, canvas);
  controls.enableRotate = true;
  controls.enableDamping = true;
  controls.enablePan = true;
  controls.enabled = true;
  controls.minDistance = orbitControlsParams.minDistance;
  controls.maxDistance = orbitControlsParams.maxDistance;
  controls.update();

  // Scene
  const scene = new THREE.Scene();

  // Background Particles
  const backgroundParticles = new BackgroundParticles(
    backgroundParams.sphereRadius,
    backgroundParams.particleSize,
    backgroundParams.particleSpacing,
    backgroundParams.particleCount,
    backgroundParams.colors,
  );
  backgroundParticles.particles.dampingFactor = 0.03;
  backgroundParticles.particles.invertRotation = false;
  scene.add(backgroundParticles.particles);

  // Atmosphere
  const atmosphere = new Atmosphere(1.6, 32, 16, atmosphereParams);
  scene.add(atmosphere.mesh);

  const lampSim = new THREE.Mesh(
    new THREE.SphereGeometry(.1, 32, 32),
    new THREE.MeshBasicMaterial({ color: 'white' })
  );
  scene.add(lampSim);
  lampSim.visible = lampSimParams.visible;
  lampSim.position.x = lampSimParams.x;
  lampSim.position.y = lampSimParams.y;
  lampSim.position.z = lampSimParams.z;

  // Globe
  const globe = new Globe();
  globe.init({
    continentsModelUrl: 'assets/earth_uv_model.glb',
    uvCloudModelUrl: 'assets/mobius_strip.glb',
    uvMapTextureUrl: getUvTextureUrl(),
    oceanModelUrl: 'assets/earth_sea.glb',
    rotationSpeed: globeParams.speed,
    dispersionRadius: globeParams.dispersionRadius,
    morphRadius: globeParams.morphRadius,
    oceanColor: globeParams.oceanColor,
    oceanParticlesSizePercentage: globeParams.oceanSizePercentage,
    coreColor: new THREE.Color(
      globeParams.coreColor[0],
      globeParams.coreColor[1],
      globeParams.coreColor[2],
    ),
    coreOpacity: globeParams.coreOpacity,
    waveLength: globeParams.waveLength,
    waveAmplitude: globeParams.waveAmplitude,
    atmosphereColor: atmosphereParams.color,
    particleSize: particlesParams.size,
    particleMovRadius: particlesParams.movRadius,
    glowEnabled: particlesParams.glowEnabled,
    glowIntensity: particlesParams.glowIntensity,
    hsv_highlight: particlesParams.hsv_highlight,
    hsv_saturation: particlesParams.hsv_saturation,
    hsv_vibrance: particlesParams.hsv_vibrance,
    onLoaded: () => {
      scene.add(globe.group);
      globe.setLampSimulationPosition(lampSim.position);
      globe.group.rotation.x = 0.0833333333 * Math.PI;
      globe.group.rotation.z = -0.0833333333 * Math.PI;
      update();
    }
  });

  document.onmousemove = (e) => {
      let mousePos = new THREE.Vector3();
      mousePos.set(
          (e.clientX / window.innerWidth) * 2 - 1,
          - (e.clientY / window.innerHeight) * 2 + 1,
          0
          );
      backgroundParticles.updateMousePosition(mousePos);
  };

  createGui(
    // globe
    globe,
    globeParams,
    particlesParams,

    // background
    backgroundParticles,
    backgroundParams,

    // atmosphere
    atmosphere,
    atmosphereParams,

    // lamp
    lampSim,
    lampSimParams
  );

  function render() {
    if (resizeRendererToDisplaySize(renderer)) {
      const canvas = renderer.domElement;
      camera.aspect = canvas.clientWidth / canvas.clientHeight;
      camera.updateProjectionMatrix();
    }
    renderer.render(scene, camera);
  }

  function update() {
    requestAnimationFrame(update);
    globe.update();
    controls.update();
    backgroundParticles.animate();

    render();
  }
}

main();
