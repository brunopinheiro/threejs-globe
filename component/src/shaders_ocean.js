import { vertexFunctions, fragFunctions } from 'src/shaders_common_functions.js';

const oceanVertexShader = `
// custom functions

${vertexFunctions}

float get_pos_scalar(float time, float seed) {
    float period = time * 0.05 * seed;
    return 1.0 + mix(0.0, 0.2, (period - floor(period)));
}

vec3 animate_pos(vec3 pos, float radius, float time, vec3 seed){
    pos.x += abs(sin(time * seed.x) * radius);
    pos.y += abs(cos(time * seed.y) * radius);
    pos.z += abs(sin(time * seed.z) * radius);
    return pos;
}

// attributes
attribute vec3  aSeeds;

// uniforms
uniform float   uTime;
uniform float   uCameraZoom;
uniform float   uPointSize;
uniform float   uWaveLength;
uniform float   uWaveAmplitude;
uniform float   uDispersionRadius;
uniform float   uDispersionRatio;
uniform vec3    uDispersionPosition;
uniform vec3    uLampPosition;

// varying
varying float   vCameraDistance;
varying float   vLampDistance;
varying float   vPosScalar;

void main() {
    vec3 animatedPos = animate_pos(
        position,
        0.1,
        uTime,
        aSeeds
    );
    vPosScalar = get_pos_scalar(uTime, aSeeds.x);
    animatedPos *= vPosScalar;

    vec4 modelViewPos = adjust_position_from_dispersion(
        modelViewMatrix * vec4( uDispersionPosition, 1.0 ),
        modelViewMatrix * vec4( animatedPos, 1.0 ),
        uDispersionRadius,
        uDispersionRatio
    );
    gl_Position = projectionMatrix * modelViewPos;

    vLampDistance = lamp_distance(vec4(uLampPosition, 1.0), modelViewPos);
    vCameraDistance = length(modelViewPos.xyz);

    gl_PointSize = adjust_size_from_lamp(
        vLampDistance,
        adjust_size_from_observer(vCameraDistance, 10., uPointSize, uCameraZoom)
    );
}
`;

const oceanFragShader = `
// custom functions
${fragFunctions}

// uniforms
uniform bool        uGlowEnabled;
uniform float       uGlowIntensity;
uniform float       uOpacity;
uniform vec3        uColor;

// varying
varying vec2    vUv;
varying float   vCameraDistance;
varying float   vLampDistance;
varying float   vPosScalar;

void main() {
    float glowIntensity = adjust_glow_intensity_from_lamp(
        uGlowIntensity,
        vLampDistance
    );

    float alpha = apply_alpha_circ(gl_PointCoord, uOpacity);
    if(uGlowEnabled) {
        alpha = apply_glow(gl_PointCoord, alpha, glowIntensity);
    }

    alpha = min(
        uOpacity,
        adjust_alpha_from_scalar(
            adjust_alpha_from_lamp(
                uOpacity,
                vLampDistance
            ),
            vPosScalar
        )
    );

    gl_FragColor = vec4 (
        uColor.xyz,
        alpha
    );
}
`;

export { oceanVertexShader, oceanFragShader };