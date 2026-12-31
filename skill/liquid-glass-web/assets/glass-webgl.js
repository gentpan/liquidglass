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
 *   r.start();                   // redraw on changes (use r.render() for one-off frames)
 *
 * The source is stretched over the whole output canvas, so give the canvas the source's aspect
 * ratio. A cross-origin <video>/<img> needs crossorigin="anonymous" and CORS headers, or WebGL
 * refuses to read it.
 */
import { DEFAULTS, renderLensMap } from './liquid-glass.js?v=contours-17';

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
uniform vec4 uProfile; // curvature, ior, sign, gradient atlas present
uniform vec4 uSurface; // depth, dispersion, opposing light, reflection
uniform vec4 uZone; // map step, second bezel width, two contour exponents (2^K)
uniform vec2 uBlur; // top and bottom blur
uniform bool uOpaque;
uniform vec2 uStep;
uniform sampler2D uB1, uB2, uB3, uB4, uB5, uB6;
varying vec2 vPos;
vec4 src(vec2 p) { return texture2D(uSource, clamp(p / uCanvas, 0.0, 1.0)); }
vec4 frost(vec2 p, float radius) {
  vec2 uv = p / uCanvas;
  if (radius < 0.05) return src(p);
  if (radius <= 1.0) return mix(src(p),texture2D(uB1,uv),radius);
  if (radius <= 2.0) return mix(texture2D(uB1,uv),texture2D(uB2,uv),radius-1.0);
  if (radius <= 4.0) return mix(texture2D(uB2,uv),texture2D(uB3,uv),radius*.5-1.0);
  if (radius <= 8.0) return mix(texture2D(uB3,uv),texture2D(uB4,uv),radius*.25-1.0);
  if (radius <= 16.0) return mix(texture2D(uB4,uv),texture2D(uB5,uv),radius*.125-1.0);
  return mix(texture2D(uB5,uv),texture2D(uB6,uv),min(1.0,radius*.0625-1.0));
}

// Normalize the smaller axis before pow() to avoid overflowing mediump
// on large, widely separated corners. Keep both common fast paths.
float cornerLength(vec2 o, float exponent) {
  float hi = max(o.x,o.y), lo = min(o.x,o.y);
  if (lo == 0.0) return hi;
#ifdef GL_FRAGMENT_PRECISION_HIGH
  if (exponent == 4.0) return sqrt(length(o*o));
  if (exponent == 2.0) return length(o);
#endif
  return hi * pow(1.0 + pow(lo/hi,exponent),1.0/exponent);
}
float shape(vec2 p, vec4 box, float radius, float exponent) {
  vec2 halfSize = box.zw * 0.5;
  float r = clamp(radius, 0.0, min(halfSize.x,halfSize.y));
  vec2 q = abs(p-box.xy-halfSize)-halfSize+r;
  vec2 o = max(q, vec2(0.0));
  return cornerLength(o,exponent) + min(max(q.x,q.y),0.0) - r;
}
// Differentiate the merged distance, even when its two members have
// different outlines, so the bend and highlight meet without a seam.
float field(vec2 p, out float delta) {
  float a = shape(p,uLens,uShape.x,uZone.z);
  float b = shape(p,uOther,uShape.y,uZone.w);
  delta = a-b;
  float h = max(0.0, 1.0-abs(delta)/uShape.z);
  return min(a,b) - 0.25*uShape.z*h*h;
}
float field(vec2 p) {
  float delta;
  return field(p,delta);
}
vec4 joined(vec2 p, out vec2 normal, inout float gradient) {
  float delta;
  float d = field(p,delta);
  if (d > 0.5) discard;
  vec2 dx = vec2(uZone.x,0.0);
  vec2 n = vec2(field(p+dx)-field(p-dx),field(p+dx.yx)-field(p-dx.yx));
  // At the saddle, opposing normals cancel. Normalizing that near-zero
  // gradient would flip the full bend across a single pixel.
  n /= max(length(n),1.5*uZone.x);
  normal = n;
  // Match paintContours' local-height weights on both sides of a
  // pair <-> group transition. A distant new member must not shift frost.
  float weight = clamp(.5+.5*delta/uShape.z,0.0,1.0);
  float bezel = mix(uShape.w,uZone.y,weight);
  gradient = mix(gradient,(p.y-uOther.y)/uOther.w,weight);
  float t = clamp(1.0+d/max(.5,bezel),0.0,1.0);
  t = floor(t*512.0+.5)/512.0;
  float curve = uProfile.x;
  float slope = pow(max(t,0.00001),curve-1.0) * pow(max(1.0-pow(t,curve),0.000001),1.0/curve-1.0);
  float angle = atan(slope);
  float bend = t <= 0.0 ? 0.0 : tan(angle-asin(sin(angle)/uProfile.y))*sqrt(uProfile.y*uProfile.y-1.0);
  if (curve == 1.0 && t > 0.0) bend = 1.0;
  bend += uSurface.x * bend * (1.0-bend);
  float shine = max(0.0,1.0+min(d,0.0)/uLight.w);
  float glow = max(0.0,1.0+min(d,0.0)/(5.0*uLight.w));
  return vec4(-.4980392*n*bend*uProfile.z,shine*shine+.3*glow*glow,clamp(.5-d/uZone.x,0.0,1.0));
}
void main() {
  if (uStep.x > 0.0) {
    vec2 uv = vec2(vPos.x/uCanvas.x,1.0-vPos.y/uCanvas.y);
    vec2 d = uStep * vec2(1.0,-1.0);
    gl_FragColor = (texture2D(uSource,uv+uStep)+texture2D(uSource,uv-uStep)
                  + texture2D(uSource,uv+d)+texture2D(uSource,uv-d)) * .25;
    return;
  }
  if (uLens.z <= 0.0) { gl_FragColor = src(vPos); return; }
  vec2 uv = (vPos - uLens.xy) / uLens.zw;
  vec4 map;
  vec2 normal;
  float gradient = uv.y;
  if (uShape.z > 0.0) {
    map = joined(vPos,normal,gradient);
  } else {
    vec2 stepUV=vec2(uZone.x)/uLens.zw;
    if (uProfile.w > 0.0) {
      uv.y = .5*clamp(uv.y,.5*stepUV.y,1.0-.5*stepUV.y);
      stepUV.y *= .5;
      vec2 g = texture2D(uMap,uv+vec2(0.0,.5)).rg;
      gradient = (g.r*256.0 + g.g)/257.0;
    }
    map = texture2D(uMap, uv);
    map.rg -= vec2(0.5019608);
    map.b = max(0.0,map.b-.5019608)*2.610236;
    // Recover the outward normal independently of the animated light.
    // A nearly flat bezel can have a visible halo beyond its bend.
    normal = -map.rg*uProfile.z;
    if (map.b>0.0 && dot(normal,normal)<.000001) {
      vec2 x=vec2(stepUV.x,0.0), y=vec2(0.0,stepUV.y);
      normal=vec2(texture2D(uMap,uv+x).b-texture2D(uMap,uv-x).b,
                  texture2D(uMap,uv+y).b-texture2D(uMap,uv-y).b);
    }
    normal /= max(.0001,length(normal));
  }
  if (map.a <= 0.0) discard;
  float radius = mix(uBlur.x,uBlur.y,smoothstep(0.0,1.0,gradient));
  vec4 color = frost(vPos + map.rg * uScale.g, radius);
  if ((uScale.r != uScale.b || uSurface.y>0.0) && dot(map.rg,map.rg) > 0.000001) {
    vec2 spread = 2.0*uSurface.y*map.rg*map.rg;
    color.r = frost(vPos + map.rg * uScale.r * (1.0-spread), radius).r;
    color.b = frost(vPos + map.rg * uScale.b * (1.0+spread), radius).b;
  }
  if (uOpaque) color = vec4(color.rgb / max(color.a, 0.00001), 1.0);
  if (uSurface.w>0.0 && map.b>0.0 && color.a>0.0) {
    vec4 reflected = src(vPos + normal*(3.0*uLight.w+2.0));
    vec3 luma=vec3(.2126,.7152,.0722);
    float inside=dot(luma,color.rgb)/color.a;
    float outside=dot(luma,reflected.rgb);
    float weight=smoothstep(.02,.6,outside-inside)*(1.0-smoothstep(.35,.9,inside));
    color.rgb=mix(color.rgb,reflected.rgb*color.a,uSurface.w*min(1.0,map.b)*weight);
  }
  float facing=dot(normal,uLight.xy);
  float rim=uLight.z*map.b*(.12+.88*max(facing,-facing*uSurface.z));
  color.rgb = min(vec3(color.a),color.rgb + rim * color.a);
  gl_FragColor = mix(src(vPos),color,map.a);
}`;

const unit = n => Math.min(1, Math.max(0, Number(n) || 0));
const smooth = t => t*t*(3-2*t);
// A merged contour keeps its own geometry, independent of the material
// shared by the group. The original joined outline is superellipse(2).
const cornerK = (box, fallback = 2) => Number.isFinite(box.cornerK) ? Math.max(1,Math.min(2,box.cornerK)) : fallback;

// Partition before choosing a rendering path. The smooth-min kernel has
// support out to twice the bridge distance. A disjoint lens must not resize
// another component's gradient, change its shader, or evict its map.
function fusedDraws(list, distance) {
  const live = list.filter(l => l.width > 0 && l.height > 0);
  if (live.length < 2) return live;
  const material = live[0];
  const order = (a,b) => a.x-b.x || a.y-b.y || a.width-b.width || a.height-b.height ||
    a.radius-b.radius || cornerK(a)-cornerK(b);
  live.sort(order);
  const roots = live.map((_,i) => i);
  const root = i => {
    while (roots[i] !== i) i = roots[i] = roots[roots[i]];
    return i;
  };
  const support = 2*distance;
  for (let i=0;i<live.length;i++) {
    const a=live[i];
    for (let j=i+1;j<live.length;j++) {
      const b=live[j];
      if (b.x-a.x-a.width > support) break;
      if (Math.max(b.y-a.y-a.height,a.y-b.y-b.height) <= support) roots[root(j)] = root(i);
    }
  }
  const groups = new Map();
  live.forEach((lens,i) => {
    if (i && !order(live[i-1],lens)) return;
    const k = root(i);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(lens);
  });
  return Array.from(groups.values(),group => {
    const [a,b]=group;
    const lens={...material,x:a.x,y:a.y,width:a.width,height:a.height,radius:a.radius,squircle:true,
      cornerK:cornerK(a),cutouts:a.cutouts,cutoutSmooth:a.cutoutSmooth};
    if (!b) return lens;
    const top = Math.min(...group.map(l => l.y));
    const right = Math.max(...group.map(l => l.x+l.width));
    const bottom = Math.max(...group.map(l => l.y+l.height));
    const cut = group.some(l=>l.cutouts?.length);
    const pair = group.length === 2 && !cut;
    const pad = Math.ceil((pair ? .5 : 2)*distance) + 2;
    const x = a.x-pad, y = top-pad, width = right+pad-x, height = bottom+pad-y;
    if (pair) {
      // Fade the bridge as one shape is swallowed, just like paintContours.
      const dx = Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x);
      const dy = Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y);
      const buried = unit(Math.min(dx/Math.min(a.width,b.width),dy/Math.min(a.height,b.height)));
      const blend = Math.max(.0001,support*(1-smooth(buried)));
      return { ...lens, other:b, bounds:[x,y,width,height], blend };
    }
    if (cut) {
      lens.cutouts = group.flatMap(l=>(l.cutouts || []).map(hole=>{
        const dx = l.x-x, dy = l.y-y;
        if (!hole.transform) return { ...hole,x:dx+hole.x,y:dy+hole.y };
        const [a,b,c,d,e,f] = hole.transform;
        return { ...hole,transform:[a,b,c,d,e+dx,f+dy] };
      }));
      lens.cutoutSmooth = material.cutoutSmooth;
    }
    const contours = group.map(l => ({ x:l.x-x, y:l.y-y, width:l.width, height:l.height, radius:l.radius, cornerK:cornerK(l) }));
    return { ...lens, x, y, width, height, mapWidth:width, mapHeight:height, contours, mergeDistance:distance };
  });
}

export function createGlassRenderer(canvas, source, { pixelRatio, quality = 'high', mergeDistance = 0, continuous = false } = {}) {
  const gl =
    canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, alpha: true }) ||
    canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) throw new Error('WebGL is not available');

  // Keep CPU descriptions across context loss. Everything in init belongs
  // to one GL generation, including uniform locations and cached textures.
  let program, buffer, loc, sourceTexture, fbo;
  const maps = new Map();
  let mapBytes = 0;
  const levels = [];
  let built = 0, dirty = true, running = false, lost = false, dead = false;
  let visible = true, videoFrame = null, watch, visibility;
  let currentSource = source;
  let sourceDirty = true;
  let lastVideoTime = -1, lastVideoFrame = 0;
  let lenses = [];
  let frame = 0;
  let cssWidth = 0, cssHeight = 0;
  let cheap = quality === 'low';
  let previous = 0, pressure = 0, requestedAt = 0, lastCost = 0, cooldown = 0, settleTimer;

  function init() {
    program = link(gl, VERT, FRAG);
    gl.useProgram(program);
    loc = {};
    for (const name of ['uResolution','uCanvas','uLens','uScale','uOther','uShape','uLight',
      'uProfile','uBlur','uStep','uSurface','uZone','uOpaque']) loc[name] = gl.getUniformLocation(program, name);
    ['uSource','uMap','uB1','uB2','uB3','uB4','uB5','uB6'].forEach((name, unit) =>
      gl.uniform1i(gl.getUniformLocation(program, name), unit));
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    const attr = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
    gl.disable(gl.BLEND);
    sourceTexture = createTexture(gl);
    fbo = null;
    sourceDirty = dirty = true;
    built = 0;
  }
  // A lost WebGL canvas cannot switch to a 2D context. If the compositor
  // takes a while to recover, keep a still of the source behind its pixels.
  let previewId = 0, previewTimer, preview;
  function clearPreview() {
    previewId++;
    clearTimeout(previewTimer);
    if (!preview) return;
    const { url, image, size } = preview;
    if (canvas.style.backgroundImage.includes(url)) {
      canvas.style.backgroundImage = image;
      canvas.style.backgroundSize = size;
    }
    URL.revokeObjectURL(url);
    preview = null;
  }
  function previewSource() {
    clearPreview();
    const id = previewId;
    previewTimer = setTimeout(() => {
      if (!canvas.width || !canvas.height || !lost || dead) return;
      const copy = document.createElement('canvas');
      const scale = Math.min(1, 2048 / Math.max(canvas.width, canvas.height));
      copy.width = Math.max(1, Math.round(canvas.width * scale));
      copy.height = Math.max(1, Math.round(canvas.height * scale));
      try {
        const ctx = copy.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(currentSource, 0, 0, copy.width, copy.height);
        copy.toBlob(blob => {
          if (!blob || dead || !lost || previewId !== id) return;
          const url = URL.createObjectURL(blob);
          preview = { url, image: canvas.style.backgroundImage, size: canvas.style.backgroundSize };
          canvas.style.backgroundImage = 'url("' + url + '")';
          canvas.style.backgroundSize = '100% 100%';
        });
      } catch {
        // An undecoded or cross-origin frame may be unavailable to 2D canvas.
      }
    }, 250);
  }

  function lose(e) {
    e.preventDefault();
    lost = true;
    previewSource();
    cancelAnimationFrame(frame);
    frame = 0;
    cancelVideo();
    resetQuality();
    maps.clear();
    mapBytes = 0;
    levels.length = 0;
  }
  function restore() {
    if (dead) return;
    try {
      init();
      lost = false;
      render();
      clearPreview();
      schedule();
    } catch (error) {
      lost = true;
      canvas.dispatchEvent(new CustomEvent('webglrestoreerror', { detail: { error } }));
    }
  }
  init();
  canvas.addEventListener('webglcontextlost', lose);
  canvas.addEventListener('webglcontextrestored', restore);

  function ratio() {
    const ratio = pixelRatio ?? Math.min(window.devicePixelRatio || 1, 2);
    return cheap ? Math.min(1, ratio) : ratio;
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
    if (running) sourceChanged();
    else render();
  }

  function updateSourceTexture() {
    if (typeof HTMLVideoElement !== 'undefined' && currentSource instanceof HTMLVideoElement) {
      if (currentSource.readyState < 2) return false;
      // A playing video clock advances even when the decoded frame does
      // not. A manual render also needs a one-shot frame notification.
      watchVideo();
      if (videoFrame == null) {
        const count = currentSource.getVideoPlaybackQuality?.().totalVideoFrames;
        if (count ? count !== lastVideoFrame : currentSource.currentTime !== lastVideoTime) sourceDirty = true;
        lastVideoFrame = count;
      }
      if (currentSource.paused && currentSource.currentTime !== lastVideoTime) sourceDirty = true;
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
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    try {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, currentSource);
    } finally {
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    }
    built = 0;
    sourceDirty = false;
    return true;
  }

  function lensTexture(lens,gradient) {
    const width = lens.mapWidth > 0 ? lens.mapWidth : lens.width;
    const height = lens.mapHeight > 0 ? lens.mapHeight : lens.height;
    const radius = lens.mapRadius >= 0 ? lens.mapRadius : lens.radius;
    const scale = lens.mapScale > 0 ? lens.mapScale :
      Math.min(ratio(), 2048 / Math.max(width,gradient ? height*2 : height), Math.sqrt(524288 / (width*height)));
    const key = [width, height, radius, scale, lens.bezel, lens.curvature, lens.ior,
      lens.invert, lens.specularWidth, lens.depth, lens.squircle, cornerK(lens,''), lens.mergeDistance, JSON.stringify(lens.contours),
      gradient, lens.cutoutSmooth, JSON.stringify(lens.cutouts)].join('|');
    let entry = maps.get(key);
    if (entry) {
      maps.delete(key);
      gl.bindTexture(gl.TEXTURE_2D, entry.texture);
    } else {
      const { canvas: map } = renderLensMap({ ...lens, width, height, radius }, scale,
        { normalizedSpecular: true, lighting:'omni', gradient });
      const texture = createTexture(gl);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, map);
      entry = { texture, bytes: map.width * map.height * 4 };
      mapBytes += entry.bytes;
      while (maps.size && (maps.size >= 32 || mapBytes > 16 * 1024 * 1024)) {
        const oldest = maps.keys().next().value;
        mapBytes -= maps.get(oldest).bytes;
        gl.deleteTexture(maps.get(oldest).texture);
        maps.delete(oldest);
      }
    }
    maps.set(key, entry);
    return 1/scale;
  }

  function bind(unit, texture) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
  }

  // Reuse a spatial pyramid for all lenses and gradient radii. Each level
  // combines four bilinear reads of the preceding one (separable 4x4 tent).
  function pyramid() {
    const radius = lenses.reduce((max, lens) => Math.max(max, lens.blur || 0), 0);
    const count = radius > 0 ? clampLevel(cheap ? Math.min(radius, 8) : radius) : 0;
    bind(0, sourceTexture);
    for (let i = 1; i < 8; i++) bind(i, sourceTexture);
    if (count > built) {
      fbo ??= gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      let w = Math.max(1, Math.round(cssWidth / 2 ** built));
      let h = Math.max(1, Math.round(cssHeight / 2 ** built));
      for (let i = built; i < count; i++) {
        const step = cheap ? .5 : .85;
        gl.uniform2f(loc.uStep, step / w, step / h);
        w = Math.max(1, Math.round(cssWidth / 2 ** (i + 1)));
        h = Math.max(1, Math.round(cssHeight / 2 ** (i + 1)));
        bind(0, null);
        const level = levels[i] ??= { texture: createTexture(gl) };
        const { texture } = level;
        gl.bindTexture(gl.TEXTURE_2D, texture);
        if (level.width !== w || level.height !== h) {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          level.width = w;
          level.height = h;
        }
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
        bind(0, i ? levels[i-1].texture : sourceTexture);
        gl.viewport(0, 0, w, h);
        rect(0, 0, cssWidth, cssHeight);
      }
      built = count;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.uniform2f(loc.uStep, 0, 0);
      bind(0, sourceTexture);
    }
    for (let i = 0; i < count; i++) bind(2 + i, levels[i].texture);
  }

  function clampLevel(radius) {
    return Math.min(6, Math.max(1, 1 + Math.ceil(Math.log2(radius))));
  }

  function rect(x, y, w, h) {
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([x, y, x + w, y, x, y + h, x, y + h, x + w, y, x + w, y + h]), gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  function render() {
    if (dead || lost || gl.isContextLost()) return;
    dirty = false;
    const r = ratio();
    if (cssWidth !== canvas.clientWidth || cssHeight !== canvas.clientHeight) built = 0;
    cssWidth = canvas.clientWidth;
    cssHeight = canvas.clientHeight;
    const bw = Math.round(cssWidth * r);
    const bh = Math.round(cssHeight * r);
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    if (!bw || !bh || !updateSourceTexture()) return;

    gl.uniform2f(loc.uResolution, cssWidth, cssHeight);
    gl.uniform2f(loc.uCanvas, cssWidth, cssHeight);
    pyramid();
    gl.viewport(0, 0, bw, bh);
    gl.uniform4f(loc.uLens, 0, 0, 0, 0);
    rect(0, 0, cssWidth, cssHeight);

    gl.activeTexture(gl.TEXTURE1);

    const draws = Number.isFinite(mergeDistance) && mergeDistance > 0 && lenses.length > 1 ?
      fusedDraws(lenses,mergeDistance) : lenses;
    const half = box => Math.min(box.width, box.height)/2;
    for (const lens of draws) {
      if (lens.width <= 0 || lens.height <= 0) continue;
      gl.uniform1i(loc.uOpaque, lens.opaque ? 1 : 0);
      const blur = Math.min(cheap ? 8 : 32, Math.max(0, lens.blur));
      gl.uniform2f(loc.uBlur, lens.blurGradient === 'bottom' ? 0 : blur, lens.blurGradient === 'top' ? 0 : blur);
      const bend = 2 * lens.refraction;
      gl.uniform3f(loc.uScale, bend, bend * (1 + lens.chroma / 2), bend * (1 + lens.chroma));
      gl.uniform4f(loc.uLens, lens.x, lens.y, lens.width, lens.height);
      const angle = lens.lightAngle * Math.PI / 180;
      gl.uniform4f(loc.uLight, Math.cos(angle), Math.sin(angle), lens.specular, Math.max(.5,lens.specularWidth));
      const gradient = !!(lens.contours && lens.blurGradient && blur > 0);
      gl.uniform4f(loc.uProfile, Math.max(1, lens.curvature), Math.max(1.0001, lens.ior),
        lens.invert ? -1 : 1, gradient ? 1 : 0);
      gl.uniform4f(loc.uSurface, unit(lens.depth), unit(lens.dispersion), unit(lens.specularSecondary),
        cheap ? 0 : unit(lens.reflection));
      const other = lens.other;
      if (other) {
        // Keep the unused map sampler complete on WebGL 1 as well.
        gl.bindTexture(gl.TEXTURE_2D, sourceTexture);
        gl.uniform4f(loc.uOther, other.x, other.y, other.width, other.height);
        gl.uniform4f(loc.uShape, lens.radius, other.radius, lens.blend, half(lens)*lens.bezel);
        const step = 1/(lens.mapScale > 0 ? lens.mapScale : r);
        gl.uniform4f(loc.uZone, step, half(other)*lens.bezel, 2**lens.cornerK, 2**cornerK(other));
        rect(...lens.bounds);
      } else {
        gl.uniform4f(loc.uShape, 0, 0, 0, 0);
        gl.uniform4f(loc.uZone, lensTexture(lens,gradient), 0, 0, 0);
        rect(lens.x, lens.y, lens.width, lens.height);
      }
    }
  }

  function watchVideo() {
    if (videoFrame || !currentSource.requestVideoFrameCallback) return;
    const pending = videoFrame = {};
    pending.id = currentSource.requestVideoFrameCallback(() => {
      // Ignore callbacks queued before a stop, source swap or context loss.
      if (pending !== videoFrame || dead) return;
      videoFrame = null;
      sourceChanged();
    });
  }
  function cancelVideo() {
    if (!videoFrame) return;
    currentSource.cancelVideoFrameCallback?.(videoFrame.id);
    videoFrame = null;
    sourceDirty = true;
  }
  function invalidate() {
    dirty = true;
    schedule();
  }
  function sourceChanged() {
    sourceDirty = true;
    invalidate();
  }
  function schedule() {
    if (dead || lost || !running || !visible || document.hidden) return;
    const video = currentSource instanceof HTMLVideoElement;
    if (video) watchVideo();
    if (!frame && (dirty || continuous || (video && !currentSource.paused && videoFrame == null))) {
      if (quality === 'auto') requestedAt = performance.now();
      frame = requestAnimationFrame(loop);
    }
  }
  function resetQuality() {
    clearTimeout(settleTimer);
    previous = pressure = cooldown = lastCost = 0;
    if (quality === 'auto' && cheap) {
      cheap = false;
      built = 0;
      dirty = true;
    }
  }
  function adapt(now, start) {
    const elapsed = now - previous;
    if (elapsed >= 150) resetQuality();
    if (previous && now >= cooldown) {
      // A low-rate producer (for example 30 Hz media) can be perfectly
      // smooth. Require actual time in the queue or in the previous draw.
      const busy = start - requestedAt > 24 || lastCost > 24;
      const stressed = elapsed > 24 && elapsed < 100 && busy;
      pressure = (cheap ? elapsed <= 20 && !busy : stressed) ? pressure+1 : 0;
      if (pressure >= (cheap ? 120 : 12)) {
        cheap = !cheap;
        cooldown = now+1000;
        pressure = built = 0;
      }
    }
    previous = now;
    clearTimeout(settleTimer);
    if (cheap) settleTimer = setTimeout(() => {
      resetQuality();
      schedule();
    }, 180);
  }
  function loop(now) {
    frame = 0;
    if (!visible || document.hidden || lost || dead || !running) return;
    const start = quality === 'auto' ? performance.now() : 0;
    if (quality === 'auto') adapt(now,start);
    render();
    if (quality === 'auto') lastCost = performance.now()-start;
    schedule();
  }
  function resize() {
    if (cssWidth !== canvas.clientWidth || cssHeight !== canvas.clientHeight ||
      canvas.width !== Math.round(canvas.clientWidth * ratio())) invalidate();
  }
  function visibilityChanged() {
    if (document.hidden || !visible) {
      cancelAnimationFrame(frame);
      frame = 0;
      resetQuality();
      cancelVideo();
    } else if (currentSource instanceof HTMLVideoElement) sourceChanged();
    else schedule();
  }
  function observeMedia(source, add) {
    if (source instanceof HTMLVideoElement || source instanceof HTMLImageElement) {
      const events = source instanceof HTMLVideoElement ? ['play', 'seeked', 'loadeddata'] : ['load'];
      for (const event of events) {
        if (add) source.addEventListener(event, sourceChanged);
        else source.removeEventListener(event, sourceChanged);
      }
    }
  }
  function stop() {
    cancelVideo();
    if (!running) return;
    running = false;
    resetQuality();
    cancelAnimationFrame(frame);
    frame = 0;
    observeMedia(currentSource, false);
    watch?.disconnect();
    visibility?.disconnect();
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', visibilityChanged);
  }

  return {
    setMergeDistance(px) {
      mergeDistance = Math.max(0, px);
      invalidate();
    },
    setLenses(list) {
      lenses = list.map(input => ({ ...DEFAULTS, ...input }));
      invalidate();
    },
    updateLens(index, next) {
      Object.assign(lenses[index], next);
      invalidate();
    },
    markSourceDirty: sourceChanged,
    setSource(newSource) {
      clearPendingImage();
      cancelVideo();
      if (running) observeMedia(currentSource, false);
      currentSource = newSource;
      if (lost) previewSource();
      if (running) observeMedia(currentSource, true);
      lastVideoTime = -1;
      lastVideoFrame = 0;
      sourceChanged();
    },
    render,
    start() {
      if (dead || running) return;
      visible = running = true;
      // The source can change while media listeners are detached. Refresh
      // once on resume, then keep reusing this upload for lens-only frames.
      sourceDirty = dirty = true;
      watch ??= new ResizeObserver(resize);
      watch.observe(canvas);
      if (typeof IntersectionObserver !== 'undefined') {
        visibility ??= new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          visibilityChanged();
        });
        visibility.observe(canvas);
      }
      observeMedia(currentSource, true);
      window.addEventListener('resize', resize);
      document.addEventListener('visibilitychange', visibilityChanged);
      resize();
      schedule();
    },
    stop,
    destroy() {
      if (dead) return;
      dead = true;
      clearPreview();
      stop();
      clearPendingImage();
      canvas.removeEventListener('webglcontextlost', lose);
      canvas.removeEventListener('webglcontextrestored', restore);
      for (const t of [...Array.from(maps.values(), entry => entry.texture), ...levels.map(level => level.texture), sourceTexture]) gl.deleteTexture(t);
      maps.clear();
      mapBytes = 0;
      levels.length = 0;
      if (fbo) gl.deleteFramebuffer(fbo);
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
