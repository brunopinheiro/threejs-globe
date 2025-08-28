const vertexShader = `
varying vec3 vNormal;
varying vec3 vPosition;
void main() {
    vNormal = normalize( normalMatrix * normal );
    gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
    vPosition = gl_Position.xyz;
}
`;

const fragmentShader = `
uniform float vertical;
uniform float horizontal;
uniform float atmosphereIntensity;
uniform vec3 uAtmosphereColor;
varying vec3 vNormal;

void main() {
    vec3 lightDirection = vec3(-horizontal, vertical, atmosphereIntensity);
    float intensity = max(0.0, 0.2 - dot(vNormal, lightDirection));
    gl_FragColor = vec4(uAtmosphereColor, 1.0) * intensity;
}
`;


export { vertexShader, fragmentShader  }


