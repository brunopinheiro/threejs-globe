import { vertexFunctions, fragFunctions } from 'src/shaders_common_functions.js';

const globeVertexShader = `
// custom functions
vec3 position_from_morph(float morphRatio, float morphRadius, vec3 initialPos, vec3 finalPos) {
    float distRatio = sin(morphRatio * 3.1416) * morphRadius;
    vec3 currentPos = mix(initialPos, finalPos, morphRatio);
    currentPos = currentPos + normalize(currentPos) * distRatio;
    return currentPos;
}

vec3 animate_pos(vec3 pos, float radius, float time, vec3 seed){
    pos.x += sin(time * seed.x) * radius;
    pos.y += cos(time * seed.y) * radius;
    pos.z += sin(time * seed.z) * radius;
    return pos;
}

${vertexFunctions}

// attributes
attribute vec3  aSeeds;
attribute vec3  aPositionStart;
attribute vec3  aPositionEnd;

// uniforms
uniform float   uTime;
uniform float   uCameraZoom;
uniform float   uPointSize;
uniform float   uParticleMovRadius;
uniform float   uMorphRatio;
uniform float   uMorphRadius;
uniform float   uDispersionRadius;
uniform float   uDispersionRatio;
uniform vec3    uDispersionPosition;
uniform vec3    uLampPosition;

// varying
varying vec2    vUv;
varying float   vCameraDistance;
varying float   vLampDistance;

void main() {
    vUv = uv;

    vec3 animatedPos = animate_pos(
        position_from_morph(
            clamp(uMorphRatio, 0., 1.), 
            uMorphRadius, 
            aPositionStart, 
            aPositionEnd
        ), 
        uParticleMovRadius, 
        uTime, 
        aSeeds
    );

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

const globeFragShader = `
// custom functions
${fragFunctions}

// uniforms
uniform bool        uGlowEnabled;
uniform float       uGlowIntensity;
uniform float       uHighlightMultiplier;
uniform float       uSaturationMultiplier;
uniform float       uVibranceMultiplier;
uniform float       uOpacity;
uniform sampler2D   uTexture;

// varying
varying vec2    vUv;
varying float   vCameraDistance;
varying float   vLampDistance;

void main() {
    vec3 texColor = texture2D(uTexture, vUv).rgb;
    vec3 hsvColor = rgb2hsv(texColor);
    hsvColor.x *= uHighlightMultiplier;
    hsvColor.y *= uSaturationMultiplier;
    hsvColor.z *= uVibranceMultiplier;
    texColor = hsv2rgb(hsvColor);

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
        adjust_alpha_from_lamp(
            adjust_alpha(
                alpha,
                vCameraDistance
            ),
            vLampDistance
        )
    );

    gl_FragColor = vec4 (
        texColor.rgb,
        alpha
    );
}
`;

export { globeFragShader, globeVertexShader };