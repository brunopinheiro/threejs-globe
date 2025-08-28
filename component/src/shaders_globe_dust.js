import { vertexFunctions, fragFunctions } from 'src/shaders_common_functions.js';

const globeDustVertexShader = `
// custom functions
float get_pos_scalar(float time, float seed) {
    float period = time * 0.05 * seed;
    return 1.0 + mix(0.0, 0.2, (period - floor(period)));
}

vec3 animate_pos(vec3 pos, float radius, float time, vec3 seed){
    float step = pos.x * pos.y;
    pos.x += abs(sin(time * step) * radius);
    pos.y += abs(cos(time * step) * radius);
    pos.z += abs(sin(time * step) * radius);
    return pos;
}

${vertexFunctions}

// attributes
attribute vec3  aSeeds;

// uniforms
uniform float   uTime;
uniform float   uPointSize;
uniform vec3    uLampPosition;

// varying
varying vec2    vUv;
varying float   vPosScalar;
varying float   vLampDistance;

void main() {
    vUv = uv;

    vec3 animatedPos = animate_pos(
        position,
        0.1,
        uTime,
        aSeeds
    );
    vPosScalar = get_pos_scalar(uTime, aSeeds.x);
    animatedPos *= vPosScalar;

    vec4 modelViewPos = modelViewMatrix * vec4( animatedPos, 1.0 );

    vLampDistance = lamp_distance(vec4(uLampPosition, 1.0), modelViewPos);

    gl_Position = projectionMatrix * modelViewPos;
    gl_PointSize = uPointSize;
}
`;

const globeDustFragShader = `
${fragFunctions}

// uniforms
uniform float       uHighlightMultiplier;
uniform float       uSaturationMultiplier;
uniform float       uVibranceMultiplier;
uniform float       uOpacity;
uniform sampler2D   uTexture;

// varying
varying vec2    vUv;
varying float   vPosScalar;
varying float   vLampDistance;

void main() {
    vec3 texColor = texture2D(uTexture, vUv).rgb;
    vec3 hsvColor = rgb2hsv(texColor);
    hsvColor.x *= uHighlightMultiplier;
    hsvColor.y *= uSaturationMultiplier;
    hsvColor.z *= uVibranceMultiplier;
    texColor = hsv2rgb(hsvColor);

    float alpha = min(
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
        texColor.rgb,
        alpha
    );
}
`;

export { globeDustFragShader, globeDustVertexShader };