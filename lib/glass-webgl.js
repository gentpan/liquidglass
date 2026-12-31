/**
 * glass-webgl.js — the same lens, rendered in WebGL for surfaces an SVG filter cannot bend:
 * a live <video> in Safari (WebKit composites video on the GPU and never hands it to the filter
 * pipeline), or pixels that only exist in a <canvas>.
 * https://github.com/gentpan/liquidglass | MIT
 *
 * It reuses renderLensMap() from liquid-glass.js, so a lens looks identical on both renderers.
 *
 *   const r = createGlassRenderer(outputCanvas, videoElement);
 *   r.setLenses([{ x: 24, y: 200, width: 56, height: 56, radius: 28 }, …]);
 *   r.start();                   // redraw every frame (use r.render() for one-off frames)
 *
 * The source is stretched over the whole output canvas, so give the canvas the source's aspect
 * ratio. A cross-origin <video>/<img> needs crossorigin="anonymous" and CORS headers, or WebGL
 * refuses to read it.
 */
import { DEFAULTS, renderLensMap } from './liquid-glass.js';

const VERT = `
attribute vec2 aPos;
uniform vec2 uResolution;
varying vec2 vPos;
void main() {
  vPos = aPos;
  vec2 clip = aPos / uResolution * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}`;

// Positions are in CSS px; mediump cannot address a wide canvas to the pixel, so ask for highp.
const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uSource;
uniform sampler2D uMap;
uniform vec2 uCanvas;
uniform vec4 uLens;
uniform vec3 uScale;
uniform vec4 uOther;
uniform vec4 uShape; // radii, blend distance, bezel width
uniform vec4 uLight; // direction, strength, rim width
uniform vec3 uProfile; // curvature, ior, sign
uniform vec2 uBlur; // top and bottom blur
uniform float uCheap;
varying vec2 vPos;
vec4 src(vec2 p) { return texture2D(uSource, clamp(p / uCanvas, 0.0, 1.0)); }
// A centre sample plus two rotated rings. Keep the sharp path at one lookup.
vec4 frost(vec2 p, float radius) {
  if (radius < 0.05) return src(p);
  vec2 d = vec2(radius, 0.0);
  vec4 crossSum = src(p+d) + src(p-d) + src(p+d.yx) + src(p-d.yx);
  if (uCheap > 0.5) return (crossSum + src(p)*2.0)/6.0;
  vec2 a = vec2(0.66, 0.66)*radius;
  vec2 b = vec2(a.x, -a.y);
  vec4 diagonals = src(p+a) + src(p-a) + src(p+b) + src(p-b);
  vec2 c = radius*vec2(1.55, 0.57);
  vec2 e = vec2(-c.y,c.x);
  return (src(p)*4.0 + crossSum*2.0 + diagonals*2.0 + src(p+c) + src(p-c) + src(p+e) + src(p-e))/24.0;
}

// A pair shares one fourth-power contour. Differentiate the *merged* distance
// so neither the refraction nor the highlight has a seam at the junction.
float shape(vec2 p, vec4 box, float radius) {
  vec2 halfSize = box.zw * 0.5;
  float r = clamp(radius, 0.0, min(halfSize.x,halfSize.y));
  vec2 q = abs(p-box.xy-halfSize)-halfSize+r;
  vec2 o = max(q, vec2(0.0));
  return sqrt(length(o*o)) + min(max(q.x,q.y),0.0) - r;
}
float field(vec2 p) {
  float a = shape(p,uLens,uShape.x);
  float b = shape(p,uOther,uShape.y);
  float h = max(0.0, 1.0-abs(a-b)/uShape.z);
  return min(a,b) - 0.25*uShape.z*h*h;
}
vec4 joined(vec2 p) {
  float d = field(p);
  if (d > 0.5) discard;
  vec2 dx = vec2(0.5,0.0);
  vec2 n = vec2(field(p+dx)-field(p-dx),field(p+dx.yx)-field(p-dx.yx));
  // At the saddle, opposing normals cancel. Normalizing that near-zero
  // gradient would flip the full bend across a single pixel.
  n /= max(length(n),0.75);
  float t = clamp(1.0+d/uShape.w,0.0,1.0);
  float curve = uProfile.x;
  float slope = pow(max(t,0.00001),curve-1.0) * pow(max(1.0-pow(t,curve),0.000001),1.0/curve-1.0);
  float angle = atan(slope);
  float bend = t <= 0.0 ? 0.0 : tan(angle-asin(sin(angle)/uProfile.y))*sqrt(uProfile.y*uProfile.y-1.0);
  float light = dot(n,uLight.xy);
  float shine = max(0.0,1.0+min(d,0.0)/uLight.w);
  float rim = shine*shine*uLight.z*(0.15+max(light,-light*0.45));
  return vec4(-0.5*n*bend*uProfile.z,rim,clamp(0.5-d,0.0,1.0));
}
void main() {
  if (uLens.z <= 0.0) { gl_FragColor = src(vPos); return; }
  vec2 uv = (vPos - uLens.xy) / uLens.zw;
  vec4 map;
  if (uShape.z > 0.0) {
    map = joined(vPos);
  } else {
    map = texture2D(uMap, uv);
    map.rg -= vec2(0.5019608);
    map.b = max(0.0,map.b*2.0-1.0039216);
  }
  if (map.a <= 0.0) discard;
  float radius = mix(uBlur.x,uBlur.y,smoothstep(0.0,1.0,uv.y));
  vec3 color = frost(vPos + map.rg * uScale.g, radius).rgb;
  if (uScale.r != uScale.b && dot(map.rg,map.rg) > 0.000001) {
    color.r = frost(vPos + map.rg * uScale.r, radius).r;
    color.b = frost(vPos + map.rg * uScale.b, radius).b;
  }
  gl_FragColor = vec4(min(vec3(1.0),color+map.b)*map.a,map.a);
}`;

export function createGlassRenderer(canvas, source, { pixelRatio, quality = 'high', mergeDistance = 0 } = {}) {
  const gl =
    canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, alpha: true }) ||
    canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) throw new Error('WebGL is not available');

  const program = link(gl, VERT, FRAG);
  gl.useProgram(program);
  const loc = {
    aPos: gl.getAttribLocation(program, 'aPos'),
    uResolution: gl.getUniformLocation(program, 'uResolution'),
    uCanvas: gl.getUniformLocation(program, 'uCanvas'),
    uLens: gl.getUniformLocation(program, 'uLens'),
    uScale: gl.getUniformLocation(program, 'uScale'),
    uSource: gl.getUniformLocation(program, 'uSource'),
    uMap: gl.getUniformLocation(program, 'uMap'),
  };
  for (const name of ['uOther','uShape','uLight','uProfile','uBlur','uCheap']) {
    loc[name] = gl.getUniformLocation(program, name);
  }
  gl.uniform1i(loc.uSource, 0);
  gl.uniform1i(loc.uMap, 1);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(loc.aPos);
  gl.vertexAttribPointer(loc.aPos, 2, gl.FLOAT, false, 0, 0);

  const sourceTexture = createTexture(gl);
  let currentSource = source;
  let sourceDirty = true;
  let lastVideoTime = -1;
  let lenses = [];
  let frame = 0;
  let cssWidth = 0;
  let cssHeight = 0;

  let cheap = quality === 'low';
  let previous = 0;
  let pressure = 0;

  function ratio() {
    return pixelRatio ?? Math.min(window.devicePixelRatio || 1, 2);
  }

  // A pending image may span hundreds of render frames. Only subscribe once, and
  // don't let a late load draw over a replacement or use a deleted GL texture.
  let pendingImage = null;
  function clearPendingImage() {
    pendingImage?.removeEventListener('load', onImageLoad);
    pendingImage = null;
  }

  function onImageLoad() {
    clearPendingImage();
    if (!frame) render();
  }

  function updateSourceTexture() {
    if (typeof HTMLVideoElement !== 'undefined' && currentSource instanceof HTMLVideoElement) {
      if (currentSource.readyState < 2) return false;
      if (currentSource.currentTime !== lastVideoTime || !currentSource.paused) sourceDirty = true;
      lastVideoTime = currentSource.currentTime;
    }
    if (!sourceDirty) return true;
    if (typeof HTMLImageElement !== 'undefined' && currentSource instanceof HTMLImageElement) {
      if (!currentSource.complete) {
        if (!pendingImage) {
          pendingImage = currentSource;
          pendingImage.addEventListener('load', onImageLoad);
        }
        return false;
      }
      clearPendingImage();
      if (!currentSource.naturalWidth) return false;
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sourceTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, currentSource);
    sourceDirty = false;
    return true;
  }

  function lensTexture(lens) {
    const width = lens.mapWidth > 0 ? lens.mapWidth : lens.width;
    const height = lens.mapHeight > 0 ? lens.mapHeight : lens.height;
    const radius = lens.mapRadius >= 0 ? lens.mapRadius : lens.radius;
    const key = [width, height, radius, lens.bezel, lens.curvature, lens.ior, lens.invert,
      lens.specular, lens.specularWidth, lens.lightAngle, lens.squircle].join('|');
    const scale = lens.mapScale > 0 ? lens.mapScale : ratio();
    if (lens.texture && lens.key === key && lens.scale === scale) return;
    const { canvas: map } = renderLensMap({ ...lens, width, height, radius }, scale);
    lens.texture ??= createTexture(gl);
    gl.bindTexture(gl.TEXTURE_2D, lens.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, map);
    lens.key = key;
    lens.scale = scale;
  }

  function rect(x, y, w, h) {
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([x, y, x + w, y, x, y + h, x, y + h, x + w, y, x + w, y + h]), gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  function render() {
    const r = cheap ? Math.min(1, ratio()) : ratio();
    cssWidth = canvas.clientWidth;
    cssHeight = canvas.clientHeight;
    const bw = Math.round(cssWidth * r);
    const bh = Math.round(cssHeight * r);
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    if (!bw || !bh || !updateSourceTexture()) return;

    gl.viewport(0, 0, bw, bh);
    gl.uniform2f(loc.uResolution, cssWidth, cssHeight);
    gl.uniform2f(loc.uCanvas, cssWidth, cssHeight);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sourceTexture);

    gl.disable(gl.BLEND);
    gl.uniform4f(loc.uLens, 0, 0, 0, 0);
    rect(0, 0, cssWidth, cssHeight);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.activeTexture(gl.TEXTURE1);
    gl.uniform1f(loc.uCheap, cheap ? 1 : 0);
    gl.uniform4f(loc.uShape, 0, 0, 0, 0);
    const pair = lenses.length === 2 && Number.isFinite(mergeDistance) && mergeDistance > 0;
    for (const lens of lenses) {
      if (lens.width <= 0 || lens.height <= 0) continue;
      const blur = Math.max(0, lens.blur);
      gl.uniform2f(loc.uBlur, lens.blurGradient === 'bottom' ? 0 : blur, lens.blurGradient === 'top' ? 0 : blur);
      const bend = 2 * lens.refraction;
      gl.uniform3f(loc.uScale, bend, bend * (1 + lens.chroma / 2), bend * (1 + lens.chroma));
      gl.uniform4f(loc.uLens, lens.x, lens.y, lens.width, lens.height);
      if (pair && lens === lenses[0] && lenses[1].width > 0 && lenses[1].height > 0) {
        // Keep the unused map sampler complete on WebGL 1 as well.
        gl.bindTexture(gl.TEXTURE_2D, sourceTexture);
        const other = lenses[1];
        const bevel = Math.min(lens.width, lens.height, other.width, other.height) * lens.bezel / 2;
        const angle = lens.lightAngle * Math.PI / 180;
        gl.uniform4f(loc.uOther, other.x, other.y, other.width, other.height);
        gl.uniform4f(loc.uShape, lens.radius, other.radius, mergeDistance, Math.max(0.5, bevel));
        gl.uniform4f(loc.uLight, Math.cos(angle), Math.sin(angle), lens.specular, Math.max(0.5, lens.specularWidth));
        gl.uniform3f(loc.uProfile, Math.max(1.01, lens.curvature), Math.max(1.001, lens.ior), lens.invert ? -1 : 1);
        const pad = Math.ceil(mergeDistance / 4 + 1);
        const x = Math.min(lens.x, other.x) - pad;
        const y = Math.min(lens.y, other.y) - pad;
        rect(x, y, Math.max(lens.x + lens.width, other.x + other.width) + pad - x,
          Math.max(lens.y + lens.height, other.y + other.height) + pad - y);
        break;
      }
      lensTexture(lens);
      gl.bindTexture(gl.TEXTURE_2D, lens.texture);
      rect(lens.x, lens.y, lens.width, lens.height);
    }
  }

  function loop(now) {
    // Hysteresis keeps a single upload or a background tab from switching tiers.
    if (quality === 'auto' && previous && now - previous < 150) {
      const stressed = now - previous > 24;
      pressure = (cheap ? !stressed : stressed) ? pressure + 1 : 0;
      if (pressure >= (cheap ? 120 : 12)) {
        cheap = !cheap;
        pressure = 0;
      }
    }
    previous = now;
    render();
    frame = requestAnimationFrame(loop);
  }

  return {
    setMergeDistance(px) {
      mergeDistance = Math.max(0, px);
    },
    /** Replace all lenses. Each lens takes the same options as createGlass (DEFAULTS). */
    setLenses(list) {
      // Each slot owns a texture. Two copies of the same options object
      // must stay independent when updateLens() reshapes just one of them.
      const next = list.map((input, index) => {
        const prev = lenses[index];
        return { ...DEFAULTS, ...input, texture: prev?.texture, key: prev?.key, scale: prev?.scale };
      });
      for (let i = next.length; i < lenses.length; i++) {
        if (lenses[i].texture) gl.deleteTexture(lenses[i].texture);
      }
      lenses = next;
    },
    /** Move or reshape one lens; the map is regenerated only when its shape or optics change. */
    updateLens(index, next) {
      Object.assign(lenses[index], next);
    },
    /** Mark the source image or canvas as modified so the texture is re-uploaded. */
    markSourceDirty() {
      sourceDirty = true;
    },
    /** Swap the rendering source (e.g. change video or image). */
    setSource(newSource) {
      clearPendingImage();
      currentSource = newSource;
      sourceDirty = true;
      lastVideoTime = -1;
    },
    render,
    start() {
      if (!frame) frame = requestAnimationFrame(loop);
    },
    stop() {
      previous = pressure = 0;
      cancelAnimationFrame(frame);
      frame = 0;
    },
    destroy() {
      this.stop();
      clearPendingImage();
      for (const lens of lenses) if (lens.texture) gl.deleteTexture(lens.texture);
      gl.deleteTexture(sourceTexture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

function createTexture(gl) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return t;
}

function link(gl, vs, fs) {
  const program = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  return program;
}
