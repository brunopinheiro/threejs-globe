import * as THREE from 'three';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

function cloneAndCleanUpGeometryFrom(child) {
    if(!child.isMesh) {
        return;
    }

    let geometry = child.geometry.clone().toNonIndexed();
    for(let attribute in geometry.attributes){
        if (attribute != 'position' && attribute != 'uv')
            geometry.deleteAttribute(attribute);
    }
    geometry.applyMatrix4(child.matrixWorld);
    return geometry;
};

function mergeModelMeshes(model, scale = 1){
    let gs = [];
    model.traverse(child => {
        const geometry = cloneAndCleanUpGeometryFrom(child);
        if(geometry)
            gs.push(geometry);
    })
    return mergeGeometries(gs)
        .scale(scale, scale, scale);
};

function generateBuffersFromMeshWithTexture(numberOfParticles, mesh) {
    let meshSampler = new MeshSurfaceSampler(mesh).build();
    let positions = new Float32Array(numberOfParticles * 3);
    let uvs = new Float32Array(numberOfParticles * 2);

    let sampledPos = new THREE.Vector3();
    let sampledUv = new THREE.Vector2();

    for (let i = 0; i < numberOfParticles; i++) {
        meshSampler.sample(sampledPos, undefined, undefined, sampledUv);
        sampledPos.toArray(positions, i * 3);
        sampledUv.toArray(uvs, i * 2);
    }
    return {
        positions: positions,
        uvs: uvs
    };
};

function randomSeedBufferForParticles(numberOfParticles) {
    const length = numberOfParticles * 3;
    const data = new Float32Array(length);

    for (let i = 0; i < length; i++) {
      const particleIndex = i * 3;
      data[particleIndex] = Math.random() * 3 - 1;
      data[particleIndex + 1] = Math.random() * 3 - 1;
      data[particleIndex + 2] = Math.random() * 3 - 1;
    }
    return data;
};

function generateBufferGeometryWithMorphing(firstModel, secondModel, numberOfParticles, modelScale) {
    firstModel.scene.updateMatrixWorld(true);

    const firstMesh = new THREE.Mesh(mergeModelMeshes(firstModel.scene, modelScale));
    const firstBuffers = generateBuffersFromMeshWithTexture(numberOfParticles, firstMesh);

    secondModel.scene.updateMatrixWorld(true);
    const secondMesh = new THREE.Mesh(mergeModelMeshes(secondModel.scene, modelScale));
    const secondBuffers = generateBuffersFromMeshWithTexture(numberOfParticles, secondMesh);

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(firstBuffers.positions, 3)
    );
    geometry.setAttribute(
        'aPositionStart',
        new THREE.Float32BufferAttribute(firstBuffers.positions, 3)
    );
    geometry.setAttribute(
        'aPositionEnd',
        new THREE.Float32BufferAttribute(secondBuffers.positions, 3)
    ),
    geometry.setAttribute(
        'uv',
        new THREE.Float32BufferAttribute(firstBuffers.uvs, 2)
    );
    geometry.setAttribute(
        'aSeeds',
        new THREE.Float32BufferAttribute(randomSeedBufferForParticles(numberOfParticles), 3)
    )

    return geometry;
};

function generateBufferGeometry(model, numberOfParticles, modelScale) {
    model.scene.updateMatrixWorld(true);

    const mesh = new THREE.Mesh(mergeModelMeshes(model.scene, modelScale));
    const buffers = generateBuffersFromMeshWithTexture(numberOfParticles, mesh);

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(buffers.positions, 3)
    );
    geometry.setAttribute(
        'aSeeds',
        new THREE.Float32BufferAttribute(randomSeedBufferForParticles(numberOfParticles), 3)
    )

    return geometry;
};

export { generateBufferGeometryWithMorphing, generateBufferGeometry }