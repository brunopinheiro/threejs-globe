import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

import { globeFragShader, globeVertexShader } from 'src/shaders_globe.js';
import { globeDustFragShader, globeDustVertexShader } from 'src/shaders_globe_dust.js';
import { coreVertexShader, coreFragShader } from 'src/shaders_core.js';
import { oceanFragShader, oceanVertexShader } from 'src/shaders_ocean.js';
import { generateBufferGeometryWithMorphing, generateBufferGeometry } from 'src/utils_model.js';

const continentsNumberOfParticles = 100000;
const particlesSpeed = 0.006;

const oceanModelNumberOfParticles = 100000;

const globeModelRadius = 1.35;
const modelScale = 1;

class Globe {
    constructor() {
        this.showingFirstModel = false;
        this.rotationStep = .001;
        this.group = new THREE.Group();
    }

    setRotationSpeed(speed) {
        this.rotationSpeed = speed;
    }

    setParticleSize(size) {
        this.continentsPoints.material.uniforms.uPointSize.value = size;
        this.oceanPoints.material.uniforms.uPointSize.value = size * this.oceanParticlesSizePercentage;
    }

    setParticleMovRadius(movRadius) {
        this.continentsPoints.material.uniforms.uParticleMovRadius.value = movRadius;
    }

    setOceanParticleSizePercentage(percentage) {
        this.oceanParticlesSizePercentage = percentage;
        const size = this.continentsPoints.material.uniforms.uPointSize.value;
        this.oceanPoints.material.uniforms.uPointSize.value = size * this.oceanParticlesSizePercentage;
    }

    setGlowIntensity(intensity) {
        this.continentsPoints.material.uniforms.uGlowIntensity.value = intensity;
        this.oceanPoints.material.uniforms.uGlowIntensity.value = intensity;
    }

    setHSVHighlight(multiplier) {
        this.continentsPoints.material.uniforms.uHighlightMultiplier.value = multiplier;
        this.continentsDustPoints.material.uniforms.uHighlightMultiplier.value = multiplier;
    }

    setHSVSaturation(multiplier) {
        this.continentsPoints.material.uniforms.uSaturationMultiplier.value = multiplier;
        this.continentsDustPoints.material.uniforms.uSaturationMultiplier.value = multiplier;
    }

    setHSVVibrance(multiplier) {
        this.continentsPoints.material.uniforms.uVibranceMultiplier.value = multiplier;
        this.continentsDustPoints.material.uniforms.uVibranceMultiplier.value = multiplier;
    }

    setOceanColor(color) {
        this.oceanPoints.material.uniforms.uColor.value.setRGB(color[0], color[1], color[2]);
        this.oceanPoints.material.uniforms.uColor.value.needsUpdate = true;
    }

    setCoreColor(color) {
        this.globeCore.material.uniforms.uColor.value.setRGB(color[0], color[1], color[2]);
        this.globeCore.material.uniforms.uColor.value.needsUpdate = true;
    }

    setCoreOpacity(alpha) {
        this.globeCore.material.uniforms.uOpacity.value = alpha;
    }

    setAtmosphereColor(color) {
        this.globeCore.material.uniforms.uAtmosphereColor.value.setRGB(color[0], color[1], color[2]);
        this.globeCore.material.uniforms.uAtmosphereColor.value.needsUpdate = true;
    }

    setWaveLength(length) {
        this.oceanPoints.material.uniforms.uWaveLength.value = length;
    }

    setWaveAmplitude(amplitude) {
        this.oceanPoints.material.uniforms.uWaveAmplitude.value = amplitude;
    }

    setGlowEnabled(enabled) {
        this.continentsPoints.material.uniforms.uGlowEnabled.value = enabled;
        this.oceanPoints.material.uniforms.uGlowEnabled.value = enabled;
    }

    updateCameraZoom(zoom) {
        this.continentsPoints.material.uniforms.uCameraZoom.value = zoom;
        this.oceanPoints.material.uniforms.uCameraZoom.value = zoom;
    }

    changeModel(animationTime, rotate = true) {
        this.showingFirstModel = !this.showingFirstModel;

        const destination = this.showingFirstModel ? 0. : 1.;
        createjs.Tween
            .get(this.continentsPoints.material.uniforms.uMorphRatio)
            .to({ value: destination }, animationTime);


        if(rotate) {
            const rotationDestination = this.showingFirstModel ? 0. : Math.PI * .5;
            createjs.Tween
                .get(this.group.rotation)
                .to({ y: rotationDestination }, animationTime);
        }

        this.setGlobeCoreVisibility(this.showingFirstModel ? true : false);
        this.oceanPoints.visible = this.showingFirstModel;
    }

    setLampSimulationPosition(position) {
        this.continentsPoints.material.uniforms.uLampPosition = new THREE.Uniform(position);
        this.continentsDustPoints.material.uniforms.uLampPosition = new THREE.Uniform(position);
        this.oceanPoints.material.uniforms.uLampPosition = new THREE.Uniform(position);
    }

    setGlobeCoreVisibility(visible) {
        this.globeCore.visible = visible;
    }

    createGlobeCore(params) {
        this.globeCore = new THREE.Mesh(
            new THREE.SphereGeometry(globeModelRadius - .01, 64, 32),
            new THREE.ShaderMaterial({
                uniforms: {
                    uColor: { value: params.coreColor },
                    uOpacity: { value: params.coreOpacity },
                    uAtmosphereColor: { value: new THREE.Color(
                        params.atmosphereColor[0], 
                        params.atmosphereColor[1], 
                        params.atmosphereColor[2]
                    )}
                },
                vertexShader: coreVertexShader,
                fragmentShader: coreFragShader,
            })
        );
        this.group.add(this.globeCore);
    }

    async loadContinents(modelLoader, params) {
        const continentsModel = await modelLoader.loadAsync(params.continentsModelUrl);

        const dracoLoader = new DRACOLoader();
        dracoLoader.setDecoderPath( 'https://threejs.org/examples/jsm/libs/draco/gltf/' );
        modelLoader.setDRACOLoader(dracoLoader);
        const uvCloudModel = await modelLoader.loadAsync(params.uvCloudModelUrl);

        modelLoader.setDRACOLoader(null);

        const continentsGeometry = generateBufferGeometryWithMorphing(
            continentsModel,
            uvCloudModel,
            continentsNumberOfParticles,
            modelScale
        );

        const textureLoader = new THREE.TextureLoader();
        const texture = await textureLoader.loadAsync(params.uvMapTextureUrl);

        this.continentsPoints = new THREE.Points(
            continentsGeometry,
            new THREE.ShaderMaterial({
                uniforms: {
                    uTime: { value: .0 },
                    uCameraZoom: { value: 1. },
                    uLampPosition: { value: new THREE.Vector3(0., 0., 0.) },
                    uParticleMovRadius: { value: params.particleMovRadius },
                    uOpacity: { value: 0. },
                    uMorphRatio: { value: 1. },
                    uMorphRadius: { value: params.morphRadius },
                    uDispersionPosition: { value: new THREE.Vector3(0., 0., 9999.) },
                    uDispersionRatio: { value: 0. },
                    uDispersionRadius: { value: params.dispersionRadius },
                    uPointSize: { value: params.particleSize },
                    uGlowEnabled: { value: params.glowEnabled },
                    uGlowIntensity: { value: params.glowIntensity },
                    uHighlightMultiplier: { value: params.hsv_highlight },
                    uSaturationMultiplier: { value: params.hsv_saturation },
                    uVibranceMultiplier: { value: params.hsv_vibrance },
                    uTexture: {
                        type: 't',
                        value: texture
                    }
                },
                blending: THREE.AdditiveBlending,
                depthWrite: false,
                transparent: true,
                vertexShader: globeVertexShader,
                fragmentShader: globeFragShader
            })
        );
        this.group.add(this.continentsPoints);

        const continentsDustGeometry = generateBufferGeometryWithMorphing(
            continentsModel,
            uvCloudModel,
            10000,
            modelScale
        );

        this.continentsDustPoints = new THREE.Points(
            continentsDustGeometry,
            new THREE.ShaderMaterial({
                uniforms: {
                    uTime: { value: 0.0 },
                    uLampPosition: { value: new THREE.Vector3(0., 0., 0.) },
                    uOpacity: { value: 0.0 },
                    uPointSize: { value: 2.0 },
                    uHighlightMultiplier: { value: params.hsv_highlight },
                    uSaturationMultiplier: { value: params.hsv_saturation },
                    uVibranceMultiplier: { value: params.hsv_vibrance },
                    uTexture: {
                        type: 't',
                        value: texture
                    }
                },
                blending: THREE.AdditiveBlending,
                depthWrite: false,
                transparent: true,
                vertexShader: globeDustVertexShader,
                fragmentShader: globeDustFragShader
            })
        );
        this.group.add(this.continentsDustPoints);
    };

    async loadOcean(modelLoader, params) {
        const oceanModel = await modelLoader.loadAsync(params.oceanModelUrl);
        const geometry = generateBufferGeometry(
            oceanModel,
            oceanModelNumberOfParticles,
            modelScale
        );

        this.oceanParticlesSizePercentage = params.oceanParticlesSizePercentage;

        this.oceanPoints = new THREE.Points(
            geometry,
            new THREE.ShaderMaterial({
                uniforms: {
                    uTime: { value: .0 },
                    uCameraZoom: { value: 1. },
                    uLampPosition: { value: new THREE.Vector3(0., 0., 0.) },
                    uOpacity: { value: 0. },
                    uColor: { value: new THREE.Color(
                        params.oceanColor[0],
                        params.oceanColor[1],
                        params.oceanColor[2]
                    )},
                    uWaveLength: { value: params.waveLength, },
                    uWaveAmplitude: { value: params.waveAmplitude },
                    uDispersionPosition: { value: new THREE.Vector3(0., 0., 9999.) },
                    uDispersionRatio: { value: 0. },
                    uDispersionRadius: { value: params.dispersionRadius },
                    uPointSize: { value: params.particleSize * this.oceanParticlesSizePercentage },
                    uGlowEnabled: { value: params.glowEnabled },
                    uGlowIntensity: { value: params.glowIntensity },
                },
                blending: THREE.AdditiveBlending,
                depthWrite: false,
                transparent: true,
                vertexShader: oceanVertexShader,
                fragmentShader: oceanFragShader
            })
        );

        this.group.add(this.oceanPoints);
    }

    async init(params) {
        this.rotationSpeed = params.rotationSpeed;

        const loader = new GLTFLoader();

        this.createGlobeCore(params);
        await this.loadContinents(loader, params);
        await this.loadOcean(loader, params);

        this.changeModel(5000, false);
        createjs.Tween
            .get(this.continentsPoints.material.uniforms.uOpacity)
            .to({value: 1.}, 4000, createjs.Ease.cubicInOut);

        createjs.Tween
            .get(this.continentsDustPoints.material.uniforms.uOpacity)
            .to({value: 1.}, 12000, createjs.Ease.cubicInOut);

        createjs.Tween
            .get(this.oceanPoints.material.uniforms.uOpacity)
            .to({value: 1.}, 10000, createjs.Ease.cubicInOut);

        params.onLoaded();
    }

    resetRotation(animationTime) {
        const destination = this.group.rotation.y > Math.PI ? 2 * Math.PI : 0;
        createjs.Tween
            .get(this.group.rotation)
            .to({ y: destination }, animationTime, createjs.Ease.sineInOut);
    }

    resumeRotation() {
        this.rotationStep = .001;
    }

    stopRotation() {
        this.rotationStep = .0;
    }

    update() {
        if(!this.group) {
            return;
        }

        const newYRotation = this.group.rotation.y + this.rotationStep * this.rotationSpeed;
        this.group.rotation.y = newYRotation > Math.PI * 2 ?
            newYRotation - Math.PI * 2 :
            newYRotation;

        this.continentsPoints.material.uniforms.uTime.value += particlesSpeed;
        this.continentsDustPoints.material.uniforms.uTime.value += particlesSpeed;
        this.oceanPoints.material.uniforms.uTime.value += particlesSpeed;
    }
}

export { Globe };