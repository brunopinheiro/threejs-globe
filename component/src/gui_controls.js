import { GUI } from 'three/examples/jsm/libs/lil-gui.module.min.js';

function createGui(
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
){
    const gui = new GUI();

    const globeGuiFolder = gui.addFolder('globe');
    globeGuiFolder.add(globeParams, 'speed', 0.1, 10, 0.01).onChange((value) => {
        globe.setRotationSpeed(Number(value));
    });
    globeGuiFolder.addColor(globeParams, 'coreColor').onChange((value) => {
        globe.setCoreColor(value);
    });

    const oceanGuiFolder = gui.addFolder('ocean');
    oceanGuiFolder.addColor(globeParams, 'oceanColor').name('color').onChange((value) => {
        globe.setOceanColor(value);
    });
    oceanGuiFolder.add(globeParams, 'oceanSizePercentage', 0.1, 2, 0.1).name('sizePercentage').onChange((value) => {
        globe.setOceanParticleSizePercentage(Number(value));
    });

    const particlesGuiFolder = gui.addFolder('particles');
    particlesGuiFolder.add(particlesParams, 'size', 0.1, 50, 0.1).onChange((value) => {
        globe.setParticleSize(Number(value));
    }).listen();
    particlesGuiFolder.add(particlesParams, 'glowEnabled').onChange((value) => {
        const enabled = Boolean(value);
        globe.setGlowEnabled(enabled);

        const pointSize = enabled ? 10. : 1.;
        particlesParams.size = pointSize;
        particlesParams.bordersSize = pointSize;
        globe.setParticleSize(pointSize);
    });
    particlesGuiFolder.add(particlesParams, 'movRadius', 0.001, 0.1, 0.001).onChange((value) => {
        globe.setParticleMovRadius(Number(value));
    });
    particlesGuiFolder.add(particlesParams, 'glowIntensity', 0, 2, 0.01).onChange((value) => {
        globe.setGlowIntensity(Number(value));
    });
    particlesGuiFolder.add(particlesParams, 'hsv_highlight', 0, 10, 0.1).name("hsv_h").onChange((value) => {
        globe.setHSVHighlight(Number(value));
    });
    particlesGuiFolder.add(particlesParams, 'hsv_saturation', 0, 10, 0.1).name("hsv_s").onChange((value) => {
        globe.setHSVSaturation(Number(value));
    });
    particlesGuiFolder.add(particlesParams, 'hsv_vibrance', 0, 10, 0.1).name("hsv_v").onChange((value) => {
        globe.setHSVVibrance(Number(value));
    });

    const lampSimFolder = gui.addFolder('lamp simulation');
    lampSimFolder.add(lampSimParams, 'x', -2., 2., .1).onChange((value) => {
        lampSim.position.x = Number(value);
        globe.setLampSimulationPosition(lampSim.position);
    });
    lampSimFolder.add(lampSimParams, 'y', -2., 2., .1).onChange((value) => {
        lampSim.position.y = Number(value);
        globe.setLampSimulationPosition(lampSim.position);
    });

    const backgroundGuiFolder = gui.addFolder('background');
    backgroundGuiFolder.add(backgroundParams, 'particleCount', 1, 2000, 1).onChange((value) => {
        backgroundParticles.setParticleCount(Number(value));
    });
    backgroundGuiFolder.add(backgroundParams, 'rotationSpeed', .0001, .01, .0001).onChange((value) => {
        backgroundParticles.setRotationSpeed(Number(value));
    });
    backgroundGuiFolder.add(backgroundParams, 'horParallaxSpeed', .01, 1, .01).onChange((value) => {
        backgroundParticles.setHorizontalParallax(Number(value));
    });
    backgroundGuiFolder.add(backgroundParams, 'verParallaxSpeed', .01, 1, .01).onChange((value) => {
        backgroundParticles.setVerticalParallax(Number(value));
    });
    backgroundGuiFolder.add(backgroundParams, 'pulseSpeed', .0005, .005, .0005).onChange((value) => {
        backgroundParticles.setPulseSpeed(Number(value));
    });

    const colorControllers = [];
    for (let i = 0; i < backgroundParams.colors.length; i++) {
        const colorController = backgroundGuiFolder.addColor(backgroundParams.colors, i);
        colorControllers.push(colorController);
    }
    const applyButton = {
        applyColors: () => {
            backgroundParticles.setColors(backgroundParams.colors);
        }
    };
    gui.add(applyButton, 'applyColors').name('Apply Colors');

    const atmosphereFolder = gui.addFolder('Atmosphere');
    atmosphereFolder.add(atmosphereParams, 'visibility').onChange((value) => {
        atmosphere.setVisible(Boolean(value));
    });
    atmosphereFolder.add(atmosphereParams, 'vertical', -5, 5).onChange((value) => {
        atmosphere.updateVertical(Number(value));
    });
    atmosphereFolder.add(atmosphereParams, 'horizontal', -5, 5).onChange((value) => {
        atmosphere.updateHorizontal(Number(value))
    });
    atmosphereFolder.add(atmosphereParams, 'atmosphereIntensity', 1, 10, 0.5).name('Intensity').onChange((value) => {
        atmosphere.setIntensity(Number(value))
    });
    atmosphereFolder.add(atmosphereParams, 'scale', 0.5, 2, 0.01).name('Sphere Size').onChange((value) => {
        atmosphere.setSphereSize(value);
    });
    atmosphereFolder.addColor(atmosphereParams, 'color').name('Color').onChange((value) => {
        atmosphere.material.uniforms.uAtmosphereColor.value.setRGB(value[0], value[1], value[2]);
        atmosphere.material.uniforms.uAtmosphereColor.value.needsUpdate = true;
        globe.setAtmosphereColor(value);
    });

    gui.close();
};

export { createGui };