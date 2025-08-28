const coreVertexShader = `
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
    vNormal = normalize( normalMatrix * normal );
    gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
    vPosition = gl_Position.xyz;
}
`;

const coreFragShader = `
varying vec2    vertexUV;
varying vec3    vNormal;
uniform vec3    uColor;
uniform float   uOpacity;
uniform vec3    uAtmosphereColor;

void main() {
    float intensity = 1.5 - dot(vNormal, vec3(0.0, 0.0, 1.5));
    vec3 atmosphere = vec3(uAtmosphereColor) * pow(intensity, 2.5);
    gl_FragColor = vec4(atmosphere + uColor, uOpacity);
}
`;


export { coreVertexShader, coreFragShader  }


