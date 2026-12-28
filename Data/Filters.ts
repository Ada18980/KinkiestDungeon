// This is based on DisplacementFilter


let erasefragment = `

varying vec2 vFilterCoord;
varying vec2 vTextureCoord;

uniform mat2 rotation;
uniform sampler2D uSampler;
uniform sampler2D mapSampler;

uniform highp vec4 inputSize;
uniform vec4 inputClamp;

void main(void)
{
  vec4 map = texture2D(mapSampler, vFilterCoord);
  vec4 color = texture2D(uSampler, vTextureCoord);

  // If map.a == 0 then it will always be 100% alpha
  // If map.a == 1 then it will be map.r alpha
  color.rgba *= clamp(map.r + 1. - map.a, 0., 1.);

  gl_FragColor = color;
}
`;

let erasevertex = `
attribute vec2 aVertexPosition;

uniform mat3 projectionMatrix;
uniform mat3 filterMatrix;

varying vec2 vTextureCoord;
varying vec2 vFilterCoord;

uniform vec4 inputSize;
uniform vec4 outputFrame;

vec4 filterVertexPosition( void )
{
    vec2 position = aVertexPosition * max(outputFrame.zw, vec2(0.)) + outputFrame.xy;

    return vec4((projectionMatrix * vec3(position, 1.0)).xy, 0.0, 1.0);
}

vec2 filterTextureCoord( void )
{
    return aVertexPosition * (outputFrame.zw * inputSize.zw);
}

void main(void)
{
	gl_Position = filterVertexPosition();
	vTextureCoord = filterTextureCoord();
	vFilterCoord = ( filterMatrix * vec3( vTextureCoord, 1.0)  ).xy;
}
`;




let displacefragment = `
varying vec2 vFilterCoord;
varying vec2 vTextureCoord;

uniform vec2 scale;
uniform mat2 rotation;
uniform sampler2D uSampler;
uniform sampler2D mapSampler;

uniform highp vec4 inputSize;
uniform vec4 inputClamp;

void main(void)
{
  vec4 map =  texture2D(mapSampler, vFilterCoord);

map.xy -= 0.5*map.a;
map.xy = scale * inputSize.zw * (rotation * map.xy);

  gl_FragColor = texture2D(uSampler,
    clamp(vec2(vTextureCoord.x + (map.x), vTextureCoord.y + (map.y)),
        inputClamp.xy,
        inputClamp.zw));
}
`;

let displacevertex = `
attribute vec2 aVertexPosition;

uniform mat3 projectionMatrix;
uniform mat3 filterMatrix;

varying vec2 vTextureCoord;
varying vec2 vFilterCoord;

uniform vec4 inputSize;
uniform vec4 outputFrame;

vec4 filterVertexPosition( void )
{
    vec2 position = aVertexPosition * max(outputFrame.zw, vec2(0.)) + outputFrame.xy;

    return vec4((projectionMatrix * vec3(position, 1.0)).xy, 0.0, 1.0);
}

vec2 filterTextureCoord( void )
{
    return aVertexPosition * (outputFrame.zw * inputSize.zw);
}

void main(void)
{
	gl_Position = filterVertexPosition();
	vTextureCoord = filterTextureCoord();
	vFilterCoord = ( filterMatrix * vec3( vTextureCoord, 1.0)  ).xy;
}
`;



let hslfragment = `
precision mediump float;

varying vec2 vTextureCoord;
uniform sampler2D uSampler;
uniform float uHue;
uniform float uAlpha;
uniform bool uColorize;
uniform float uSaturation;
uniform float uLightness;
uniform float contrast;

// https://en.wikipedia.org/wiki/Luma_(video)
const vec3 weight = vec3(0.299, 0.587, 0.114);

float getWeightedAverage(vec3 rgb) {
    return rgb.r * weight.r + rgb.g * weight.g + rgb.b * weight.b;
}

// https://gist.github.com/mairod/a75e7b44f68110e1576d77419d608786?permalink_comment_id=3195243#gistcomment-3195243
const vec3 k = vec3(0.57735, 0.57735, 0.57735);

vec3 hueShift(vec3 color, float angle) {
    float cosAngle = cos(angle);
    return vec3(
    color * cosAngle +
    cross(k, color) * sin(angle) +
    k * dot(k, color) * (1.0 - cosAngle)
    );
}

void main()
{
    vec4 color = texture2D(uSampler, vTextureCoord);
    vec4 result = color;

    // colorize
    if (result.a > 0.0) {


        if (uColorize) {
            result.rgb = vec3(getWeightedAverage(result.rgb), 0., 0.);
        }

        // hue
        result.rgb = hueShift(result.rgb, uHue);

        // saturation
        // https://github.com/evanw/glfx.js/blob/master/src/filters/adjust/huesaturation.js
        float average = (result.r + result.g + result.b) / 3.0;

        if (uSaturation > 0.) {
            result.rgb += (average - result.rgb) * (1. - 1. / (1.001 - uSaturation));
        } else {
            result.rgb -= (average - result.rgb) * uSaturation;
        }

        // lightness
        result.rgb /= result.a;
        result.rgb = mix(vec3(.5), result.rgb, contrast);
        result.rgb *= uLightness; //mix(result.rgb, vec3(ceil(uLightness)) * color.a, abs(uLightness));
        result.rgb *= result.a;
    }
    

    // alpha
    gl_FragColor = result * uAlpha;
    
}
`;

let defaultvert = `
attribute vec2 aVertexPosition;
attribute vec2 aTextureCoord;

uniform mat3 projectionMatrix;

varying vec2 vTextureCoord;

void main(void)
{
    gl_Position = vec4((projectionMatrix * vec3(aVertexPosition, 1.0)).xy, 0.0, 1.0);
    vTextureCoord = aTextureCoord;
}`

interface HslAdjustmentFilterOptions
{
    hue: number;
    saturation: number;
    lightness: number;
    contrast: number;
    colorize: boolean;
    auto: boolean;
    alpha: number;
}

/**
 * https://github.com/pixijs/filters/blob/v5.x/filters/hsl-adjustment/src/HslAdjustmentFilter.ts
 */
class HSLFilter extends PIXI.Filter
{
    private _hue = 0;

    /** Default values for options. */
    static readonly defaults: HslAdjustmentFilterOptions = {
        /** Hue */
        hue: 0,
        /** Saturation */
        saturation: 0,
        /** Lightness */
        lightness: 0,
        /** Lightness */
        contrast: 1,
        /** Colorize */
        colorize: false,
        /** Auto-hueshift */
        auto: false,
        /** Alpha */
        alpha: 1,
    };

    /**
     * @param options - The optional parameters of the filter.
     * @param {number} [options.hue=0] - The amount of hue in degrees (-180 to 180)
     * @param {number} [options.saturation=0] - The amount of color saturation (-1 to 1)
     * @param {number} [options.lightness=0] - The amount of lightness (-1 to 1)
     * @param {number} [options.contrast=0]
     * @param {boolean} [options.colorize=false] - Whether to colorize the image
     * @param {number} [options.alpha=1] - The amount of alpha (0 to 1)
     */
    constructor(options?: Partial<HslAdjustmentFilterOptions>)
    {
        super(defaultvert, hslfragment);
        const options_: HslAdjustmentFilterOptions = Object.assign({}, HSLFilter.defaults, options);

        Object.assign(this, options_);
    }

    /**
     * Hue (-180 to 180)
     * @default 0
     */
    get hue(): number
    {
        return this._hue;
    }

    set hue(value: number)
    {
        this._hue = value;
        if (this.originalHue == -999) this.originalHue = value;
        this.uniforms.uHue = this._hue * (Math.PI / 180); // convert degrees to radians
    }

    private lastCalcedHue = 0;
    private originalHue = -999;

    /**
     * Applies the filter.
     * @param filterManager - The manager.
     * @param input - The input target.
     * @param output - The output target.
     * @param clearMode - clearMode.
     * @override
     */
    public apply(
        filterManager: PIXIFilterSystem,
        input: PIXIRenderTexture,
        output: PIXIRenderTexture,
        clearMode: PIXICLEAR_MODES,
        state: any
    ): void
    {
        if (!this.uniformGroup?.uniforms || !this.uniforms) {
            KDFilterCacheToDestroy.push(this);
            return;
        }

        //@ts-ignore
        if (this.auto) {
            let ids = state.target?.texture?.textureCacheIds;
            let index = ids ? ids[0] : state.target?.texture;
            let calculated = KDGetDominantColor(state.target?.texture, index);

            if (this.lastCalcedHue != calculated) {
                this.hue = this.originalHue - calculated;
                this.lastCalcedHue = calculated;
            }
        }

        // draw the filter...
        filterManager.applyFilter(this, input, output, clearMode);
    }

    /**
     * Alpha (0-1)
     * @default 1
     */
    get alpha(): number
    {
        return this.uniforms.uAlpha;
    }

    set alpha(value: number)
    {
        this.uniforms.uAlpha = value;
    }
    /**
     * Alpha (0-1)
     * @default 1
     */
    get contrast(): number
    {
        return this.uniforms.contrast;
    }

    set contrast(value: number)
    {
        this.uniforms.contrast = value;
    }

    /**
     * Colorize (render as a single color)
     * @default false
     */
    get colorize(): boolean
    {
        return this.uniforms.uColorize;
    }

    set colorize(value: boolean)
    {
        this.uniforms.uColorize = value;
    }

    /**
     * Lightness (-1 to 1)
     * @default 0
     */
    get lightness(): number
    {
        return this.uniforms.uLightness;
    }

    set lightness(value: number)
    {
        this.uniforms.uLightness = value;
    }

    /**
     * Saturation (-1 to 1)
     * @default 0
     */
    get saturation(): number
    {
        return this.uniforms.uSaturation;
    }

    set saturation(value: number)
    {
        this.uniforms.uSaturation = value;
    }
    
    
}


class EraseFilter extends PIXI.Filter
{
    public maskSprite: ISpriteMaskTarget;
    public maskMatrix: PIXIMatrix;

    /**
     * @param {PIXI.Sprite} sprite - The sprite used for the displacement map. (make sure its added to the scene!)
     * @param scale - The scale of the displacement
     */
    constructor(sprite: ISpriteMaskTarget)
    {
        const maskMatrix = new PIXI.Matrix();

        sprite.renderable = false;

        super(erasevertex, erasefragment, {
            mapSampler: sprite._texture,
            filterMatrix: maskMatrix,
            scale: { x: 1, y: 1 },
            rotation: new Float32Array([1, 0, 0, 1]),
        });

        this.maskSprite = sprite;
        this.maskMatrix = maskMatrix;
    }

    /**
     * Applies the filter.
     * @param filterManager - The manager.
     * @param input - The input target.
     * @param output - The output target.
     * @param clearMode - clearMode.
     */
    public apply(
        filterManager: PIXIFilterSystem,
        input: PIXIRenderTexture,
        output: PIXIRenderTexture,
        clearMode: PIXICLEAR_MODES
    ): void
    {
        if (!this.uniformGroup?.uniforms || !this.uniforms) {
            KDFilterCacheToDestroy.push(this);
            return;
        }
        // fill maskMatrix with _normalized sprite texture coords_
        this.uniforms.filterMatrix = filterManager.calculateSpriteMatrix(this.maskMatrix, this.maskSprite);

        // Extract rotation from world transform
        const wt = this.maskSprite.worldTransform;
        const lenX = Math.sqrt((wt.a * wt.a) + (wt.b * wt.b));
        const lenY = Math.sqrt((wt.c * wt.c) + (wt.d * wt.d));

        if (lenX !== 0 && lenY !== 0)
        {
            this.uniforms.rotation[0] = wt.a / lenX;
            this.uniforms.rotation[1] = wt.b / lenX;
            this.uniforms.rotation[2] = wt.c / lenY;
            this.uniforms.rotation[3] = wt.d / lenY;
        }

        // draw the filter...
        filterManager.applyFilter(this, input, output, clearMode);
    }

    /** The texture used for the displacement map. Must be power of 2 sized texture. */
    get map(): PIXITexture
    {
        return this.uniforms.mapSampler;
    }

    set map(value: PIXITexture)
    {
        this.uniforms.mapSampler = value;
    }
}


class DisplaceFilter extends PIXI.Filter
{
    public maskSprite: ISpriteMaskTarget;
    public maskMatrix: PIXIMatrix;
    public scale: PIXIPoint;

    /**
     * @param {PIXI.Sprite} sprite - The sprite used for the displacement map. (make sure its added to the scene!)
     * @param scale - The scale of the displacement
     */
    constructor(sprite: ISpriteMaskTarget, scale?: number)
    {
        const maskMatrix = new PIXI.Matrix();

        sprite.renderable = false;

        super(displacevertex, displacefragment, {
            mapSampler: sprite._texture,
            filterMatrix: maskMatrix,
            scale: { x: 1, y: 1 },
            rotation: new Float32Array([1, 0, 0, 1]),
        });

        this.maskSprite = sprite;
        this.maskMatrix = maskMatrix;

        if (scale === null || scale === undefined)
        {
            scale = 20;
        }

        /**
         * scaleX, scaleY for displacements
         * @member {PIXI.Point}
         */
        this.scale = new PIXI.Point(scale, scale);
    }

    /**
     * Applies the filter.
     * @param filterManager - The manager.
     * @param input - The input target.
     * @param output - The output target.
     * @param clearMode - clearMode.
     */
    public apply(
        filterManager: PIXIFilterSystem,
        input: PIXIRenderTexture,
        output: PIXIRenderTexture,
        clearMode: PIXICLEAR_MODES
    ): void
    {
        if (!this.uniformGroup?.uniforms || !this.uniforms) {
            KDFilterCacheToDestroy.push(this);
            return;
        }
        // fill maskMatrix with _normalized sprite texture coords_
        this.uniforms.filterMatrix =
            filterManager.calculateSpriteMatrix(this.maskMatrix, this.maskSprite);
        this.uniforms.scale.x = this.scale.x;
        this.uniforms.scale.y = this.scale.y;

        // Extract rotation from world transform
        const wt = this.maskSprite.worldTransform;
        const lenX = Math.sqrt((wt.a * wt.a) + (wt.b * wt.b));
        const lenY = Math.sqrt((wt.c * wt.c) + (wt.d * wt.d));

        if (lenX !== 0 && lenY !== 0)
        {
            this.uniforms.rotation[0] = wt.a / lenX;
            this.uniforms.rotation[1] = wt.b / lenX;
            this.uniforms.rotation[2] = wt.c / lenY;
            this.uniforms.rotation[3] = wt.d / lenY;
        }

        // draw the filter...
        filterManager.applyFilter(this, input, output, clearMode);
    }

    /** The texture used for the displacement map. Must be power of 2 sized texture. */
    get map(): PIXITexture
    {
        return this.uniforms.mapSampler;
    }

    set map(value: PIXITexture)
    {
        this.uniforms.mapSampler = value;
    }
}



let autosquishmapvertex = `
precision highp float;
attribute vec2 aVertexPosition;
attribute vec2 aUV;
uniform mat3 projectionMatrix;
uniform mat3 translationMatrix;
varying vec2 vUV;

void main(void)
{
    vUV = aUV;
    gl_Position = vec4((projectionMatrix * translationMatrix * vec3(aVertexPosition, 1.0)).xy, 0.0, 1.0);
}
`;

let autosquishbakefragment = `
precision highp float;
varying vec2 vUV;

uniform sampler2D bodySampler;
uniform sampler2D bodyBlurSampler;
uniform sampler2D ropeSampler;
uniform sampler2D clothSampler;
// uv per pixel
uniform vec2 texel;
uniform float innerRadius;
uniform float outerRadius;
uniform float baggyReach;
uniform float baggySigma;
uniform float baggyStrength;
uniform float baggyUp;
uniform float baggyDown;
uniform vec2 bodyRot;
uniform vec2 squishScale;
uniform float baggyFalloff;
uniform float encScale;
uniform float encBias;

const float PI_2 = 6.28318530718;
const float HALFRING = 5.0273;

float sampleIn(sampler2D tex, vec2 uv) {
    if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return 0.0;
    return texture2D(tex, uv).a;
}

// use the body silhouette
float bodyAlpha(vec2 uv) { return sampleIn(bodySampler, uv); }
float bodyBlurAlpha(vec2 uv) { return sampleIn(bodyBlurSampler, uv); }

// preblur sprite
float ropeAlpha(vec2 uv) { return sampleIn(ropeSampler, uv); }

// target to squish
float clothAlpha(vec2 uv) { return sampleIn(clothSampler, uv); }

float ropeAtEdge(vec2 uv, vec2 inward) {
    return max(ropeAlpha(uv), max(ropeAlpha(uv + inward * 0.5), ropeAlpha(uv + inward)));
}

// Distance along dir to the body outline, or -1 if it isnt within maxT
float bodyEdge(vec2 p, vec2 dir, float maxT) {
    float prevT = 0.0;
    for (int k = 1; k <= 24; k++) {
        float t = maxT * float(k) / 24.0;
        if (bodyAlpha(p + dir * t * texel) >= 0.5) {
            float lo = prevT;
            float hi = t;
            for (int j = 0; j < 6; j++) {
                float mid = 0.5 * (lo + hi);
                if (bodyAlpha(p + dir * mid * texel) >= 0.5) hi = mid;
                else lo = mid;
            }
            return 0.5 * (lo + hi);
        }
        prevT = t;
    }
    return -1.0;
}

float clothEndDistance(vec2 p, vec2 dir, float maxT) {
    float stepT = maxT / 48.0;
    float gapMax = maxT * 0.3;
    float endT = 0.0;
    bool found = false;
    float run = 0.0;
    for (int k = 0; k <= 48; k++) {
        float t = stepT * float(k);
        if (clothAlpha(p + dir * t * texel) >= 0.5) {
            run += 1.0;
            float start = t - (run - 1.0) * stepT;
            if (t - endT <= stepT * 1.01 || (run >= 3.0 && start - endT <= gapMax)) {
                endT = t;
                found = true;
            }
        } else {
            run = 0.0;
        }
        if (t - endT > gapMax + 3.0 * stepT) break;
    }
    if (!found) return 0.0;
    float lo = endT;
    float hi = min(maxT, endT + stepT);
    for (int j = 0; j < 6; j++) {
        float mid = 0.5 * (lo + hi);
        if (clothAlpha(p + dir * mid * texel) >= 0.5) lo = mid;
        else hi = mid;
    }
    return 0.5 * (lo + hi);
}

vec2 bodyOutlineSlope(vec2 p, float h, float spread) {
    vec2 g = vec2(0.0);
    for (int i = 0; i < 3; i++) {
        for (int j = 0; j < 3; j++) {
            vec2 q = p + vec2(float(i) - 1.0, float(j) - 1.0) * spread * texel;
            g += vec2(
                bodyBlurAlpha(q + vec2(h, 0.0) * texel) - bodyBlurAlpha(q - vec2(h, 0.0) * texel),
                bodyBlurAlpha(q + vec2(0.0, h) * texel) - bodyBlurAlpha(q - vec2(0.0, h) * texel));
        }
    }
    return g;
}

void main(void)
{
    vec2 p = vUV;
    vec2 offset = vec2(0.0);
    float squish = 0.0;
    float cinch = 0.0;

    float near = clamp(4.0 * ropeAlpha(p), 0.0, 1.0);
    if (near > 0.001) {
        // compute gradient at point
        vec2 body = vec2(0.0);
        float fill = 0.0;
        for (int j = 0; j < 3; j++) {
            float r = outerRadius * (0.5 + 0.25 * float(j));
            for (int k = 0; k < 16; k++) {
                float ang = PI_2 * (float(k) + float(j) / 3.0) / 16.0;
                vec2 dir = vec2(cos(ang), sin(ang));
                float a = bodyAlpha(p + dir * r * texel);
                body += dir * a;
                fill += a;
            }
        }

        float len = length(body);

        if (len >= 0.001) {
            fill /= 48.0;
            float edge = clamp(len / (3.0 * HALFRING), 0.0, 1.0) * clamp(2.0 * (1.0 - fill), 0.0, 1.0);
            edge = smoothstep(0.0, 1.0, edge);
            squish = near * edge;
            
            // pull inward
            offset -= (body / len) * innerRadius * squish;
        }
    }

    // baggy parts
    vec2 q = p + offset * texel;
    float vb = bodyBlurAlpha(q);
    float a0 = bodyAlpha(q);

    if (baggyStrength > 0.0 && vb > 0.002 && a0 < 0.5) {
        vec2 g = bodyOutlineSlope(q, baggySigma * 0.4, baggyReach * 0.025);
        float glen = length(g);
        if (glen > 0.00001) {
            vec2 toBody = g / glen;

            // blur field gives direction
            float dist = bodyEdge(q, toBody, baggyReach);
            if (dist > 0.0) {
                vec2 edgePt = q + toBody * dist * texel;

                float stepLen = baggyReach * 0.025;
                vec2 bodyY = vec2(-bodyRot.y, bodyRot.x);
                vec2 inward = toBody * baggyReach * 0.08 * texel;
                float ropePeak = 0.0;
                for (int k = -4; k <= 20; k++) {
                    ropePeak = max(ropePeak, ropeAtEdge(edgePt - bodyY * float(k) * stepLen * texel, inward));
                }

                float ropeDist = baggyReach;
                float prevA = 0.0;
                for (int k = -4; k <= 20; k++) {
                    float a = ropeAtEdge(edgePt - bodyY * float(k) * stepLen * texel, inward) / max(ropePeak, 0.0001);
                    float d = abs(float(k)) * stepLen;
                    if (a >= 0.7) {
                        // interpolate
                        float frac = clamp((0.7 - prevA) / max(a - prevA, 0.0001), 0.0, 1.0);
                        ropeDist = min(ropeDist, k > 0 ? max(0.0, d - (1.0 - frac) * stepLen) : d);
                    }
                    prevA = a;
                }
                    
                float nearEdge = exp(-ropeDist / baggyFalloff) * smoothstep(0.0, 0.08, ropePeak);
                cinch = nearEdge * smoothstep(0.002, 0.03, vb) * (1.0 - smoothstep(0.7, 1.0, dist / baggyReach));
                
                // 1 = cloth hits body
                float frac = min(1.0, baggyStrength * cinch);
                float overhang = clothEndDistance(edgePt, -toBody, baggyReach);
                
                float ramp = max(baggyReach * 0.01, overhang * 0.05);
                float x = clamp(dist / ramp, 0.0, 1.0);
                float pull = frac * overhang * x * x * (3.0 - 2.0 * x);

                // different vertical due to gravity
                vec2 bodyDir = vec2(bodyRot.x * toBody.x + bodyRot.y * toBody.y, bodyRot.x * toBody.y - bodyRot.y * toBody.x);
                bodyDir *= vec2(1.0, bodyDir.y < 0.0 ? baggyUp : baggyDown);
                offset -= vec2(bodyRot.x * bodyDir.x - bodyRot.y * bodyDir.y, bodyRot.y * bodyDir.x + bodyRot.x * bodyDir.y) * pull;
            }
        }
    }

    // scale sideways and vertical
    vec2 local = vec2(bodyRot.x * offset.x + bodyRot.y * offset.y, bodyRot.x * offset.y - bodyRot.y * offset.x) * squishScale;
    offset = vec2(bodyRot.x * local.x - bodyRot.y * local.y, bodyRot.y * local.x + bodyRot.x * local.y);

    gl_FragColor = vec4(offset / encScale + encBias, clamp(max(squish, cinch), 0.0, 1.0), 1.0);
}
`;

/** Separable blur for the baked map, the raw bake is per pixel and has to be smoothed */
let autosquishblurfragment = `
precision highp float;
varying vec2 vUV;
uniform sampler2D src;
// uv between taps
uniform vec2 dir;

void main(void)
{
    vec4 sum = texture2D(src, vUV) * 0.2270270270;
    sum += (texture2D(src, vUV + dir) + texture2D(src, vUV - dir)) * 0.1945945946;
    sum += (texture2D(src, vUV + dir * 2.0) + texture2D(src, vUV - dir * 2.0)) * 0.1216216216;
    sum += (texture2D(src, vUV + dir * 3.0) + texture2D(src, vUV - dir * 3.0)) * 0.0540540541;
    sum += (texture2D(src, vUV + dir * 4.0) + texture2D(src, vUV - dir * 4.0)) * 0.0162162162;
    gl_FragColor = vec4(sum.rgb, 1.0);
}
`;

/** Reads the baked map. r and g are the offset, b is the squish strength for debug */
let autosquishmapfragment = `
varying vec2 vFilterCoord;
varying vec2 vTextureCoord;

uniform sampler2D uSampler;
uniform sampler2D mapSampler;
uniform highp vec4 inputSize;
uniform vec4 inputClamp;
uniform float encScale;
uniform float encBias;
uniform float enabled;
uniform float debug;

void main(void)
{
    vec4 color = texture2D(uSampler, vTextureCoord);
    if (enabled < 0.5 || vFilterCoord.x < 0.0 || vFilterCoord.y < 0.0 || vFilterCoord.x > 1.0 || vFilterCoord.y > 1.0) {
        gl_FragColor = color;
        return;
    }
    vec4 m = texture2D(mapSampler, vFilterCoord);
    vec2 off = (m.xy - encBias) * encScale;
    gl_FragColor = texture2D(uSampler, clamp(vTextureCoord + off * inputSize.zw, inputClamp.xy, inputClamp.zw));
    if (debug > 0.5) {
        // red = squish strength
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(gl_FragColor.a, 0.0, 0.0), 0.75 * clamp(m.z, 0.0, 1.0));
    }
}
`;

let KDAutoSquishDebug = false;
let KDAutoSquishDebugLast = false;

let KDAutoSquishOuterRatio = 2;

let KDAutoSquishBaggyMax = 230;
/** pulls in baggy clothes so that they can get thigh squished too */
let KDAutoSquishBaggyStrength = 1;

// baggy is weaker vertically to avoid pulling the neck in
let KDAutoSquishBaggyUp = 0.15;
let KDAutoSquishBaggyDown = 0.4;

let KDAutoSquishBaggyFalloff = 19; // pixels

let KDAutoSquishMapResolution = 0.25;
let KDAutoSquishMapBlur = 6;
let KDAutoSquishMapCullTime = 300000;
let KDAutoSquishMapMax = 48;
let KDAutoSquishRopeBlur = 0.5;

let KDAutoSquishBlurCache: Map<number, PIXIFilter> = new Map();

function KDGetAutoSquishBlur(radius: number): PIXIFilter {
    let strength = Math.max(1, radius * KDAutoSquishRopeBlur);
    if (!KDAutoSquishBlurCache.has(strength)) {
        let blur = new PIXI.filters.BlurFilter(strength, 4, 1, 9);
        blur.multisample = 0;
        KDAutoSquishBlurCache.set(strength, blur);
    }
    return KDAutoSquishBlurCache.get(strength);
}

/** Displaces a layer by a baked auto squish map */
class AutoSquishMapFilter extends PIXI.Filter
{
    public maskSprite: ISpriteMaskTarget;
    public maskMatrix: PIXIMatrix;
    public slot: KDAutoSquishSlot;

    /**
     * @param sprite
     * @param slot
     */
    constructor(sprite: ISpriteMaskTarget, slot: KDAutoSquishSlot)
    {
        const maskMatrix = new PIXI.Matrix();

        sprite.renderable = false;

        super(displacevertex, autosquishmapfragment, {
            mapSampler: sprite._texture,
            filterMatrix: maskMatrix,
            encScale: 1,
            encBias: 0,
            enabled: 0,
            debug: 0,
        });

        this.maskSprite = sprite;
        this.maskMatrix = maskMatrix;
        this.slot = slot;
    }

    public apply(
        filterManager: PIXIFilterSystem,
        input: PIXIRenderTexture,
        output: PIXIRenderTexture,
        clearMode: PIXICLEAR_MODES
    ): void
    {
        if (!this.uniformGroup?.uniforms || !this.uniforms) {
            KDFilterCacheToDestroy.push(this);
            return;
        }
        let map = this.slot?.map;
        // passthrough until loading done
        if (map && !map.destroyed && this.maskSprite && !(this.maskSprite as any).destroyed && this.maskSprite._texture == map) {
            this.uniforms.filterMatrix =
                filterManager.calculateSpriteMatrix(this.maskMatrix, this.maskSprite);
            this.uniforms.mapSampler = map;
            this.uniforms.encScale = this.slot.encScale;
            this.uniforms.encBias = this.slot.encBias;
            this.uniforms.enabled = 1;
        } else {
            this.uniforms.enabled = 0;
        }
        this.uniforms.debug = KDAutoSquishDebug ? 1 : 0;

        filterManager.applyFilter(this, input, output, clearMode);
    }
}

function KDGetDominantColor(input: PIXIRenderTexture, index: any): number {
    if (!index || index.destroyed) return 0;
    if (KDDominantColorCache.get(index)) {
        KDDominantColorCache.get(index).updated = CommonTime();
        return KDDominantColorCache.get(index).hue;
    }
    let hue = 0;
    let total = 0;

    //@ts-ignore
    if (!input.destroyed && input.baseTexture) {
        //@ts-ignore
        let extracted = PIXIapp.renderer.extract.pixels(input.texture);
        if (extracted) {
            for (let x = input.frame.left; x < input.frame.right; x++) {
                for (let y = input.frame.top; y < input.frame.bottom; y++) {
                    let r = extracted[x + y * input.frame.width];
                    let g = extracted[x + y * input.frame.width] + 1;
                    let b = extracted[x + y * input.frame.width] + 2;
                    let a = extracted[x + y * input.frame.width] + 3;
                    if (a > 0) {
                        let hsl = rgbToHsl(r/255, g/255, b/255);
                        hue += 360 * hsl[2] * Math.max(Math.min(hsl[1], 1), 0);
                        total += a/255 * Math.max(Math.min(hsl[1], 1), 0);
                    }
                    
                }
            }
            if (total > 0)
                hue /= total;
        }
        
    }

    KDDominantColorCache.set(index, {
        hue: hue,
        updated: CommonTime(),
    })
    return KDDominantColorCache.get(index).hue;
}

let KDDominantColorCache: Map<any, {updated: number, hue: number}> = new Map();
let KDDominantColorCacheTime = 10000 * 60;

function KDCullDominantColors() {
    for (let entry of KDDominantColorCache.entries()) {
        if (CommonTime() > KDDominantColorCacheTime + entry[1].updated) {
            KDDominantColorCache.delete(entry[0]);
        }
    }
}