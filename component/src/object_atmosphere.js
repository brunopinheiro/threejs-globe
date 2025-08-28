import * as THREE from 'three';
import { vertexShader, fragmentShader } from 'src/shaders_atmosphere.js';

class Atmosphere {
  constructor(radius, widthSegments, heightSegments, params) {
    this.material = new THREE.ShaderMaterial({
      uniforms: {
          vertical: { value: params.vertical },
          horizontal: { value: params.horizontal },
          atmosphereIntensity: { value: params.atmosphereIntensity },
          uAtmosphereColor: { value: new THREE.Color(
            params.color[0],
            params.color[1],
            params.color[2],
          )}
      },
      vertexShader: vertexShader,
      fragmentShader: fragmentShader,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true
    });

    this.mesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius, widthSegments, heightSegments),
      this.material
    );

    this.scale = params.scale;
    this.mesh.scale.set(params.scale, params.scale, params.scale);
  }

  setVisible(visibility) {
    this.mesh.visible = visibility;
  }

  updateVertical(pos) {
    this.material.uniforms.vertical.value = pos;
  }

  updateHorizontal(pos) {
    this.material.uniforms.horizontal.value = pos;
  }

  setIntensity(value) {
    this.material.uniforms.atmosphereIntensity.value = value;
  }

  setSphereSize(value) {
    this.scale = value;
    this.mesh.scale.set(value, value, value);
  }
}

export { Atmosphere };
