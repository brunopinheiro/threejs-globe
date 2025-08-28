import * as THREE from 'three';

class BackgroundParticles {
  constructor(sphereRadius, particleSize, particleSpacing, particleCount, colors) {
    this.sphereRadius = sphereRadius;
    this.particleSpacing = particleSpacing;
    this.particleCount = particleCount;
    this.colors = colors;
    this.particleSize = particleSize;
    this.rotationSpeed = .0001;
    this.horParallaxSpeed = .01;
    this.verParallaxSpeed = .01;
    this.pulseSpeed = 0.0015

    this.geometry = new THREE.BufferGeometry();
    this.positions = new Float32Array(particleCount * 3);
    this.colorsAttribute = new Float32Array(particleCount * 3);
    this.alphas = new Float32Array( particleCount * 1 );
    this.directions = new Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      this.directions[i] = Math.random() < 0.5 ? -1 : 1;
      this.alphas[i] = Math.random() * 0.7 + 0.3;
    }

    this.startTimes = new Array(particleCount);
    this.buildParticles();
  }

  randomSphere(samples, variationAmount) {
    const points = [];
    const phi = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < samples; i++) {
      const y = 1 - (i / (samples - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);

      const theta = phi * i;

      const x = Math.cos(theta) * radius;
      const z = Math.sin(theta) * radius;

      const xVariation = (Math.random() - 0.5) * variationAmount;
      const yVariation = (Math.random() - 0.5) * variationAmount;

      const newX = x + xVariation;
      const newY = y + yVariation;

      points.push([newX, newY, z]);
    }

    return points;
  }

  buildParticles() {
    const points = this.randomSphere(this.particleCount, this.particleSpacing);

    this.positions = new Float32Array(this.particleCount * 3);
    this.colorsAttribute = new Float32Array(this.particleCount * 3);
    this.alphas = new Float32Array(this.particleCount * 1);

    for (let i = 0; i < this.particleCount; i++) {
      const [x, y, z] = points[i];

      const scaledX = x * this.sphereRadius;
      const scaledY = y * this.sphereRadius;
      const scaledZ = z * this.sphereRadius;

      this.positions[i * 3] = scaledX;
      this.positions[i * 3 + 1] = scaledY;
      this.positions[i * 3 + 2] = scaledZ;

      const color = this.colors[Math.floor(Math.random() * this.colors.length)];
      this.colorsAttribute[i * 3] = ((color >> 16) & 255) / 255; // Red
      this.colorsAttribute[i * 3 + 1] = ((color >> 8) & 255) / 255; // Green
      this.colorsAttribute[i * 3 + 2] = (color & 255) / 255; // Blue

      this.alphas[i] = Math.random() * 0.7 + 0.3;

    }

    // Create the geometry and material for the particles
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(this.colorsAttribute, 3));
    this.geometry.setAttribute('alpha', new THREE.BufferAttribute(this.alphas, 1));

    this.material = new THREE.PointsMaterial({
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      sizeAttenuation: true,
      alphaMap: new THREE.TextureLoader().load('assets/circle2.png'),
      map: new THREE.TextureLoader().load('assets/circle2.png'),
      size: this.particleSize,
      onBeforeCompile: (shader) => {
        shader.vertexShader = `
          attribute float alpha;
          varying float vAlpha;
          ${shader.vertexShader}
        `;

        shader.vertexShader = shader.vertexShader.replace(
          `gl_PointSize = size;`,
          `gl_PointSize = size;
          vAlpha = alpha;
          `
        );

        shader.fragmentShader = `
        varying float vAlpha;
          ${shader.fragmentShader}
        `;

        shader.fragmentShader = shader.fragmentShader.replace(
          `vec4 diffuseColor = vec4( diffuse, opacity );`,
          `vec4 diffuseColor = vec4( diffuse, vAlpha );
          `
        );

        //console.log(shader.vertexShader);
        //console.log(shader.fragmentShader);
      },
    });

    // Create the particles object
    if (this.particles === undefined)
      this.particles = new THREE.Points(this.geometry, this.material);
    else {
      this.particles.geometry = this.geometry;
      this.particles.material = this.material;
    }
    return this.particles;

  }

  setParticleCount(count) {
    this.particleCount = count;
    this.buildParticles();
  }

  setHorizontalParallax(speed) {
    this.horParallaxSpeed = speed;
  }

  setVerticalParallax(speed) {
    this.verParallaxSpeed = speed;
  }

  setColors = (colors) => {
    this.colors = colors;
    this.buildParticles();
  };

  setRotationSpeed = (speed) => {
    this.rotationSpeed = speed;
  };

  setPulseSpeed(speed) {
    this.pulseSpeed = speed;
  }

  updateMousePosition(mousePos) {
    if(this.previousMousePos) {
      const deltaX = mousePos.x - this.previousMousePos.x;
      const deltaY = mousePos.y - this.previousMousePos.y;

      this.particles.rotation.y -= deltaX * this.horParallaxSpeed;
      this.particles.rotation.z -= deltaY * this.verParallaxSpeed;
    }

    this.previousMousePos = mousePos;
  }

  animate() {
    this.alphas = this.geometry.attributes.alpha;

    const pulsateRate = this.pulseSpeed;
    const minAlpha = 0.05;
    const maxAlpha = 1.0;
    const transitionSpeed = .5;

    for (var i = 0; i < this.particleCount; i++) {

      const pulsationFactor = Math.sin(Date.now() * pulsateRate + i) * 0.5 + 0.5;

      this.alphas.array[i] += transitionSpeed * (pulsationFactor - this.alphas.array[i]);
      this.alphas.array[i] = Math.max(minAlpha, Math.min(maxAlpha, this.alphas.array[i]));
    }

    this.alphas.needsUpdate = true;

    this.particles.rotation.y += this.rotationSpeed;
  }
}


export { BackgroundParticles };