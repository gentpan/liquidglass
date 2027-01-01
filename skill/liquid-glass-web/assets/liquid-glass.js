/**
 * liquid-glass.js v1.0.1 - refractive "liquid glass" for the web that renders the same in Chromium,
 * WebKit (Safari, every iOS browser) and Gecko (Firefox).
 * https://github.com/gentpan/liquidglass | MIT
 *
 * The glass bends the element's OWN rendered pixels with an SVG feDisplacementMap referenced from
 * CSS `filter: url(#lens)`. `backdrop-filter: url(#lens)` would be simpler but only Chromium renders it,
 * so it is offered only as an opt-in enhancement (mode: 'backdrop').
 *
 * The displacement map is a small PNG generated at runtime from the lens shape: red/green hold the
 * horizontal/vertical bend, blue holds the rim highlight, alpha is the lens coverage. Outside the lens
 * the source passes through untouched, so text stays crisp, selectable and clickable.
 *
 * No dependencies. ES module.
 */

const NS = 'http://www.w3.org/2000/svg';
const XLINK = 'http://www.w3.org/1999/xlink';
const NEUTRAL = 128;
const MAX_RIM = 1.3;
const MAP_CACHE_SIZE = 48;

export const DEFAULTS = Object.freeze({
  // Lens rectangle in CSS px, relative to the filtered element's border box.
  x: 0,
  y: 0,
  width: 120,
  height: 64,
  radius: 32,
  // Optional overrides for the cached displacement map dimensions (0 / -1 = match lens geometry).
  // Allows stretch/press animations to scale a cached map via feImage preserveAspectRatio="none"
  // instead of re-encoding a new PNG every frame.
  mapWidth: 0,
  mapHeight: 0,
  mapRadius: -1,
  // Optics.
  refraction: 18, // maximum bend at the rim, CSS px
  bezel: 0.6, // curved rim width as a fraction of the lens half-size (min side); 1 = full dome
  curvature: 4, // rim profile exponent: 2 = circular, 4 = squircle-like, higher = steeper rim
  ior: 1.5, // index of refraction; shapes how quickly the bend fades from the rim inward
  invert: false, // false = convex lens (magnifies), true = concave (content pushed outward)
  depth: 0, // thicken the shoulder of the rim without moving its edge or the flat centre
  dispersion: 0, // added colour separation weighted by the local bend at the rim
  chroma: 0.12, // colour fringe; blue bends (1 + chroma)x as far as red. 0 skips the extra passes
  blur: 0, // frost, CSS px
  specular: 0.45, // rim highlight 0..1. 0 skips the pass
  specularSecondary: .4, // relative strength of the opposing highlight
  specularWidth: 2, // rim highlight width, CSS px
  lightAngle: -120, // degrees; 0 = light from the right, -90 = from the top. The lit rim is brightest, the far rim reflects dimly
  mapScale: 0, // map pixels per CSS px; 0 = devicePixelRatio capped at 2 (auto-capped on wide surfaces)
});

// Keys that change the displacement map itself. Everything else (position, refraction, specular)
// is a cheap attribute update on an existing filter.
const MAP_KEYS = ['bezel', 'curvature', 'ior', 'invert', 'specularWidth', 'depth'];
const unit = n => Math.min(1, Math.max(0, Number(n) || 0));

// CSS superellipse(K) has exponent 2^K. This is the outline in the
// image plane, independent of the cross-section of the rim (curvature).
const cornerK = (value, fallback) => Number.isFinite(value) ? Math.min(2, Math.max(1, value)) : fallback;
const lensK = p => cornerK(p.cornerK, p.squircle || p.contours ? 2 : 1);

export const engine = detectEngine();

function detectEngine() {
  if (typeof navigator === 'undefined') return 'unknown';
  const brands = navigator.userAgentData?.brands;
  if (brands?.some((b) => /Chromium/.test(b.brand))) return 'blink';
  const ua = navigator.userAgent;
  if (/Firefox\//.test(ua)) return 'gecko';
  // Every iOS browser is WebKit; their UAs carry CriOS/FxiOS rather than Chrome/Firefox.
  if (/AppleWebKit\//.test(ua) && !/Chrome\/|Chromium\/|Edg\/|EdgA\/|OPR\//.test(ua)) return 'webkit';
  return /Chrome\/|Chromium\/|Edg\/|EdgA\/|OPR\//.test(ua) ? 'blink' : 'unknown';
}

/* ------------------------------------------------------------------------------------------------ */
/* Displacement map                                                                                   */
/* ------------------------------------------------------------------------------------------------ */

const profileCache = new Map();

// Normalised bend m(s) for s = (distance from rim) / bezel in [0, 1], tabulated once per optics.
// The glass surface height is h(s) = (1 - (1 - s)^k)^(1/k). A vertical ray hitting a surface tilted
// by theta refracts to asin(sin(theta) / ior); the lateral offset grows with tan(theta - refracted).
function profileTable(curvature, ior, depth) {
  // Below 1 the profile has no finite slope and an ior below 1 has no refraction (NaN bends).
  curvature = Math.max(1, Number(curvature) || 1);
  ior = Math.max(1.0001, Number(ior) || 1.5);
  depth = unit(depth);
  const key = `${curvature}|${ior}|${depth}`;
  let table = profileCache.get(key);
  if (table) return table;
  const N = 512;
  table = new Float32Array(N + 1);
  let max = 0;
  for (let i = 0; i <= N; i++) {
    const s = Math.min(i / N, 1 - 1e-6);
    const a = Math.pow(1 - s, curvature);
    const slope = Math.pow(1 - s, curvature - 1) * Math.pow(Math.max(1 - a, 1e-9), 1 / curvature - 1);
    const theta = Math.atan(slope);
    const refracted = Math.asin(Math.sin(theta) / ior);
    const bend = Math.tan(theta - refracted);
    table[i] = bend;
    if (bend > max) max = bend;
  }
  for (let i = 0; i <= N; i++) {
    const bend = table[i] / (max || 1);
    table[i] = bend + depth * bend * (1 - bend);
  }
  table[N] = 0;
  // Continuous curvature/IOR controls can produce thousands of distinct keys.
  if (profileCache.size >= MAP_CACHE_SIZE) profileCache.delete(profileCache.keys().next().value);
  profileCache.set(key, table);
  return table;
}

// For a transformed contour the matrix includes the child's layout offset.
// Keep its true local dimensions for the distance calculation and use the
// enclosing rectangle only to reject cells outside the drawing region.
function contourBox(box, radius, defaultK) {
  const { width, height, transform } = box;
  if (!(width > 0 && height > 0)) return null;
  const a = width / 2, b = height / 2;
  const r = Math.max(0, Math.min(box.radius ?? radius, a, b));
  const power = 2 ** cornerK(box.cornerK, defaultK);
  if (!transform) return { ...box, a, b, r, power, half:Math.min(a,b), cx:box.x+a, cy:box.y+b, key:'' };
  const [u,v,w,h,x,y] = transform;
  const det = u*h - v*w;
  if (!Number.isFinite(det) || Math.abs(det) < 1e-8 || !Number.isFinite(x+y)) return null;
  const cx = x + u*a + w*b, cy = y + v*a + h*b;
  const dx = Math.abs(u)*a + Math.abs(w)*b, dy = Math.abs(v)*a + Math.abs(h)*b;
  const half = Math.min(Math.hypot(u,v)*a, Math.hypot(w,h)*b);
  return { x:cx-dx, y:cy-dy, width:dx*2, height:dy*2, a, b, r, power, half, cx, cy,
    inverse:[h/det,-v/det,-w/det,u/det], key:transform.join(',') };
}

function transformedDistance(box, x, y) {
  const [a,b,c,d] = box.inverse;
  const u = a*x + c*y, v = b*x + d*y;
  const dx = Math.abs(u)-box.a+box.r, dy = Math.abs(v)-box.b+box.r;
  let dist = Math.max(dx,dy) - box.r;
  // Convert the local distance to CSS pixels along the inverse-transpose
  // normal. This also preserves rim widths under skew/non-uniform scaling.
  let gx = dx > dy ? 1 : 0, gy = 1-gx;
  if (dx > 0 && dy > 0) {
    const n = box.power;
    const xx = dx**n, yy = dy**n;
    dist = (n === 4 ? Math.sqrt(Math.sqrt(xx+yy)) : (xx+yy)**(1/n)) - box.r;
    gx = Math.sign(u) * xx/dx;
    gy = Math.sign(v) * yy/dy;
  }
  return dist * Math.hypot(gx,gy) / Math.hypot(a*gx+b*gy,c*gx+d*gy);
}

// A union has no mirror symmetry. Compose signed distances first so refraction
// and rim lighting both use the normal of the joined shape, even in a neck.
function paintContours(p, px, w, h, opaque, normalized, lighting, gradient) {
  const sx = p.width / w, sy = p.height / h;
  const stride = w + 2;
  const field = new Float32Array(stride * (h + 2)).fill(Infinity);
  const blend = Math.max(0, p.mergeDistance || 0) * 2;
  const contours = p.contours ?? [{ x:0, y:0, width:p.width, height:p.height, radius:p.radius }];
  const boxesOf = (shapes, k) => shapes.map(box => contourBox(box,p.radius,k)).filter(Boolean)
    .sort((a,b) => a.x-b.x || a.y-b.y || a.width-b.width || a.height-b.height ||
      a.r-b.r || a.power-b.power || a.key.localeCompare(b.key));
  // A cutout describes an independent object. Its outline must not change
  // when the enclosing panel switches its corner style.
  const boxes = boxesOf(contours, lensK(p));
  if (!boxes.length) return;
  const holes = boxesOf(p.cutouts ?? [], 2);
  const smooth = Number.isFinite(p.cutoutSmooth) ? Math.max(0,p.cutoutSmooth) : 0;
  // Include every cell where the inner edge can influence the normal,
  // bending profile or highlight. Beyond this margin all three are flat.
  const innerReach = holes.length ? smooth + boxes.reduce((r, b) =>
    Math.max(r, b.half*p.bezel), Math.max(.5,p.specularWidth)*5) : 0;
  const owners = blend && boxes.length > 1 ? new Uint32Array(field.length) : null;
  const gradients = gradient && new Float32Array(field.length);
  // Each cell keeps its own bezel. Interpolate it only inside smooth joins,
  // so a small lens elsewhere cannot flatten the entire group's profile.
  const half = boxes[0].half;
  const halves = boxes.some(b => b.half !== half) ? new Float32Array(field.length) : null;
  for (const [index, box] of boxes.concat(holes).entries()) {
    const subtract = index >= boxes.length;
    const last = subtract ? holes[index-boxes.length-1] : boxes[index-1];
    if (last && last.x === box.x && last.y === box.y && last.width === box.width &&
        last.height === box.height && last.r === box.r && last.power === box.power && last.key === box.key) continue;
    const support = [];
    const blendWith = other => {
      const dx = Math.min(box.x+box.width,other.x+other.width) - Math.max(box.x,other.x);
      const dy = Math.min(box.y+box.height,other.y+other.height) - Math.max(box.y,other.y);
      const buried = Math.max(0, Math.min(1, dx/Math.min(box.width,other.width), dy/Math.min(box.height,other.height)));
      return blend * (1 - buried*buried*(3-2*buried));
    };
    const {a,b,r,cx,cy,power} = box;
    const pad = (subtract ? innerReach : blend) + 2 * Math.max(sx, sy);
    const x0 = Math.max(-1, Math.floor((box.x - pad) / sx));
    const x1 = Math.min(w, Math.ceil((box.x + box.width + pad) / sx));
    const y0 = Math.max(-1, Math.floor((box.y - pad) / sy));
    const y1 = Math.min(h, Math.ceil((box.y + box.height + pad) / sy));
    for (let y = y0; y <= y1; y++) {
      const py = (y + .5) * sy - cy;
      const dy = Math.abs(py) - b + r;
      const yy = dy > 0 && !box.inverse ? dy**power : 0;
      const local = gradients && ((y+.5)*sy-box.y)/box.height;
      for (let x = x0; x <= x1; x++) {
        const ax = (x + .5) * sx - cx;
        const dx = Math.abs(ax) - a + r;
        let dist;
        if (box.inverse) dist = transformedDistance(box,ax,py);
        else if (dx <= 0 || dy <= 0) dist = Math.max(dx, dy) - r;
        else if (power === 4) dist = Math.sqrt(Math.sqrt(dx**4+yy)) - r;
        else if (power === 2) dist = Math.sqrt(dx*dx+yy) - r;
        else dist = (dx**power+yy)**(1/power) - r;
        const i = (y + 1) * stride + x + 1;
        const prev = field[i];
        if (subtract) {
          // Smooth max(union, -hole) reverses the normal on the inner rim.
          // Subtract only after joining the positive shapes so a neighbour
          // cannot fill this hole or cast an extra highlight across it.
          const t = smooth ? Math.max(0,1-Math.abs(prev+dist)/smooth) : 0;
          field[i] = Math.max(prev,-dist) + .25*smooth*t*t;
          continue;
        }
        const k = owners && Math.abs(prev-dist) < blend ?
          (support[owners[i]] ??= blendWith(boxes[owners[i]])) : 0;
        const t = k ? Math.max(0, 1 - Math.abs(prev - dist) / k) : 0;
        field[i] = Math.min(prev, dist) - .25 * k * t * t;
        if (owners && dist < prev) owners[i] = index;
        if (halves || gradients) {
          const weight = dist < prev ? 1 - t / 2 : t / 2;
          if (halves) halves[i] += (box.half-halves[i])*weight;
          if (gradients) gradients[i] += (local-gradients[i])*weight;
        }
      }
    }
  }
  const table = profileTable(p.curvature, p.ior, p.depth);
  const rim = Math.max(.5, p.specularWidth);
  const angle = p.lightAngle * Math.PI / 180;
  const lx = Math.cos(angle), ly = Math.sin(angle);
  const secondary = unit(p.specularSecondary);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y + 1) * stride + x + 1;
      if (gradients) {
        // The WebGL 1 path already occupies all eight guaranteed texture
        // units. Store the 16-bit local blur coordinate below the map.
        const g = Math.round(unit(gradients[i])*65535);
        const offset = ((h+y)*w+x)*4;
        px[offset] = g >> 8;
        px[offset+1] = g & 255;
        px[offset+3] = 255;
      }
      const d = field[i];
      const alpha = Math.min(1, .5 - d / Math.max(sx, sy));
      if (alpha <= 0) continue;
      const dx = (field[i+1] - field[i-1]) / sx;
      const dy = (field[i+stride] - field[i-stride]) / sy;
      const length = Math.max(1.5, Math.hypot(dx, dy));
      const nx = dx / length, ny = dy / length;
      const inset = Math.max(0, -d);
      const k = opaque ? alpha : 1;
      const bevel = Math.max(.5, p.bezel * (halves ? halves[i] : half));
      const bend = (p.invert ? 127 : -127) * k * table[Math.round(Math.min(1, inset / bevel) * (table.length-1))];
      const shine = Math.max(0, 1-inset/rim) ** 2 + .3 * Math.max(0, 1-inset/(5*rim)) ** 2;
      const light = shine * (normalized ? 1/MAX_RIM : p.specular);
      write(px, (y*w+x)*4, nx, ny, bend, light, lx, ly, secondary, k, opaque ? 255 : Math.round(255*alpha), lighting);
    }
  }
}

/**
 * Paint the displacement map for a lens into a canvas.
 * Returns { canvas, width, height, scale }. SVG uses the canvas as a data URL and WebGL
 * uses it as a texture, so both renderers share one optical model.
 */
export function renderLensMap(options = {}, scale = 1, { opaque = false, normalizedSpecular = false, lighting, gradient = false } = {}) {
  const p = { ...DEFAULTS, ...options };
  const w = Math.max(2, Math.round(p.width * scale));
  const h = Math.max(2, Math.round(p.height * scale));
  if (typeof document === 'undefined') return { canvas: null, width: w, height: h, scale };
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = gradient ? 2*h : h;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(w, canvas.height);
  const px = image.data;
  if (opaque || lighting === 'basis') {
    // Pre-fill outside pixels with opaque neutral grey (no displacement, zero rim) so clipped
    // filters do not need feFlood + feComposite(over) passes on every frame.
    for (let o = 0; o < px.length; o += 4) {
      px[o] = NEUTRAL;
      px[o + 1] = NEUTRAL;
      px[o + 2] = lighting === 'basis' ? 0 : NEUTRAL;
      px[o + 3] = 255;
    }
  }

  if (p.contours || p.cutouts?.length) {
    paintContours(p, px, w, h, opaque, normalizedSpecular, lighting, gradient);
    ctx.putImageData(image, 0, 0);
    return { canvas, width: w, height: h, scale };
  }

  const sx = p.width / w; // CSS px per map pixel (x); equals 1 / scale up to rounding
  const sy = p.height / h;
  const hw = p.width / 2;
  const hh = p.height / 2;
  const r = Math.max(0, Math.min(p.radius, hw, hh));
  const power = 2 ** lensK(p);
  const bezel = Math.max(0.5, p.bezel * Math.min(hw, hh));
  const table = profileTable(p.curvature, p.ior, p.depth);
  const N = table.length - 1;
  const rimWidth = Math.max(0.5, p.specularWidth);
  const aa = Math.max(sx, sy); // one map pixel of anti-aliasing at the rim
  const angle = (p.lightAngle * Math.PI) / 180;
  const lx = Math.cos(angle);
  const ly = Math.sin(angle);
  const dir = p.invert ? 127 : -127;
  const secondary = unit(p.specularSecondary);

  // The rounded rectangle is symmetric in both axes: compute the top-left quadrant only and mirror
  // it, flipping the sign of the x bend across the vertical axis and of the y bend across the
  // horizontal axis. This keeps per-frame regeneration (squish, resize) inside the frame budget.
  const qw = Math.ceil(w / 2);
  const qh = Math.ceil(h / 2);
  for (let j = 0; j < qh; j++) {
    const y = (j + 0.5) * sy - hh; // <= 0
    const qy = -y - (hh - r);
    const oy = Math.max(qy, 0);
    const yy = power !== 2 && power !== 4 && oy > 0 ? oy**power : 0;
    for (let i = 0; i < qw; i++) {
      const x = (i + 0.5) * sx - hw; // <= 0
      // Signed distance to the rounded rectangle, evaluated on |p|.
      const qx = -x - (hw - r);
      const ox = Math.max(qx, 0);
      // The normal follows the gradient (x^(n-1), y^(n-1)). Reuse the
      // expensive fractional powers and keep the original K=1,2 fast paths.
      const curved = power !== 2 && ox > 0 && oy > 0;
      const xx = curved && power !== 4 ? ox**power : 0;
      const corner = !curved ? Math.hypot(ox,oy) : power === 4
        ? Math.sqrt(Math.hypot(ox * ox, oy * oy)) : (xx+yy)**(1/power);
      const dist = corner + Math.min(Math.max(qx, qy), 0) - r; // < 0 inside
      const alpha = Math.min(1, Math.max(0, 0.5 - dist / aa));
      if (alpha <= 0) continue; // transparent: composited over neutral grey in the filter

      // Outward normal on |p| (points away from the centre).
      let nx;
      let ny;
      if (curved) {
        const gx = power === 4 ? ox * ox * ox : xx/ox;
        const gy = power === 4 ? oy * oy * oy : yy/oy;
        const length = Math.hypot(gx, gy);
        nx = gx / length;
        ny = gy / length;
      } else if (qx > 0 && qy > 0) {
        nx = ox / corner;
        ny = oy / corner;
      } else if (qx > qy) {
        nx = 1;
        ny = 0;
      } else {
        nx = 0;
        ny = 1;
      }

      const inset = Math.max(0, -dist);
      const s = inset / bezel;
      const m = s >= 1 ? 0 : table[Math.min(N, Math.round(s * N))];
      // Convex glass samples from further inside (towards the centre) near the rim.
      const k = opaque ? alpha : 1;
      const bend = dir * m * k;

      // Rim highlight: a crisp line plus a softer inner glow, brightest where the rim faces the
      // light, with a dimmer reflection on the far side. When normalizedSpecular is set (used by
      // createGlass), the unscaled rim shape is normalised by MAX_RIM so feColorMatrix can vary
      // specular dynamically without re-encoding the PNG.
      const crisp = Math.max(0, 1 - inset / rimWidth);
      const glow = Math.max(0, 1 - inset / (rimWidth * 5));
      const baseRim = crisp * crisp + 0.3 * glow * glow;
      const rim = normalizedSpecular ? baseRim / MAX_RIM : p.specular * baseRim;
      const a = opaque ? 255 : Math.round(alpha * 255);

      const i2 = w - 1 - i;
      const j2 = h - 1 - j;
      // top-left: outward normal (-nx, -ny); sample towards +x/+y (inward)
      write(px, (j*w+i)*4, -nx, -ny, bend, rim, lx, ly, secondary, k, a, lighting);
      if (i2 !== i) write(px, (j*w+i2)*4, nx, -ny, bend, rim, lx, ly, secondary, k, a, lighting);
      if (j2 !== j) write(px, (j2*w+i)*4, -nx, ny, bend, rim, lx, ly, secondary, k, a, lighting);
      if (i2 !== i && j2 !== j) write(px, (j2*w+i2)*4, nx, ny, bend, rim, lx, ly, secondary, k, a, lighting);
    }
  }
  ctx.putImageData(image, 0, 0);
  return { canvas, width: w, height: h, scale };
}

function write(px, o, nx, ny, bend, rim, lx, ly, secondary, weight, alpha, lighting) {
  if (lighting === 'basis') {
    // Direction-independent SVG light field. The filter can project these
    // weighted normals onto any light vector without regenerating a PNG.
    px[o] = NEUTRAL + Math.round(nx * rim * weight * 127);
    px[o+1] = NEUTRAL + Math.round(ny * rim * weight * 127);
    px[o+2] = Math.round(rim * weight * 255);
    px[o+3] = 255;
    return;
  }
  const facing = nx * lx + ny * ly;
  const shade = lighting === 'omni' ? 1 : .12 + .88 * Math.max(facing, -secondary * facing);
  px[o] = NEUTRAL + Math.round(bend * nx);
  px[o+1] = NEUTRAL + Math.round(bend * ny);
  px[o+2] = NEUTRAL + Math.round(127 * Math.min(1, rim * shade) * weight);
  px[o+3] = alpha;
}

const mapCache = new Map();
let mapBytes = 0;
const MAP_BUDGET = 16 * 1024 * 1024;

function mapKeyOf(p, mapW, mapH, mapR, scale, opaque) {
  return `${mapW}|${mapH}|${mapR}|${lensK(p)}|` + MAP_KEYS.map((k) => p[k]).join('|') + `|${scale}|${opaque ? 1 : 0}` +
    (p.contours ? JSON.stringify([p.mergeDistance, p.contours]) : '') +
    (p.cutouts?.length ? '|cut' + JSON.stringify([p.cutoutSmooth,p.cutouts]) : '');
}

// Returns { key, url, decoded, ready }. The PNG is decoded through an <img> before the filter uses
// it: feImage loads data URLs asynchronously, and WebKit caches whatever the filter produced while
// the image was still missing (an empty result) until the filter id changes.
function lensMap(p, mapW, mapH, mapR, scale, opaque, key, lighting) {
  let entry = mapCache.get(key);
  if (entry) {
    mapCache.delete(key); // refresh LRU position
  } else {
    const url = renderLensMap({ ...p, width: mapW, height: mapH, radius: mapR,
      lightAngle: DEFAULTS.lightAngle, specularSecondary: DEFAULTS.specularSecondary
    }, scale, { opaque, normalizedSpecular: true, lighting }).canvas.toDataURL('image/png');
    entry = { key, url, decoded: false, ready: null };
    const img = new Image();
    img.src = url;
    entry.ready = img
      .decode()
      .catch(() => {})
      .then(() => {
        entry.decoded = true;
      });
    entry.bytes = Math.ceil(mapW*scale) * Math.ceil(mapH*scale) * 4 + url.length;
    if (entry.bytes > MAP_BUDGET) return entry;
    while (mapCache.size >= MAP_CACHE_SIZE || mapBytes + entry.bytes > MAP_BUDGET) {
      const oldest = mapCache.keys().next().value;
      mapBytes -= mapCache.get(oldest).bytes;
      mapCache.delete(oldest);
    }
    mapBytes += entry.bytes;
  }
  mapCache.set(key, entry);
  return entry;
}

/* ------------------------------------------------------------------------------------------------ */
/* SVG filter                                                                                         */
/* ------------------------------------------------------------------------------------------------ */

let svgRoot = null;

function defsNode() {
  if (svgRoot?.isConnected) return svgRoot.firstChild;
  svgRoot = document.createElementNS(NS, 'svg');
  svgRoot.setAttribute('aria-hidden', 'true');
  svgRoot.setAttribute('width', '0');
  svgRoot.setAttribute('height', '0');
  // Some engines stop resolving filters inside an <svg> with display:none.
  svgRoot.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  svgRoot.appendChild(document.createElementNS(NS, 'defs'));
  document.body.appendChild(svgRoot);
  return svgRoot.firstChild;
}

function node(name, attrs) {
  const n = document.createElementNS(NS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  return n;
}

const CHANNELS = [
  '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0',
  '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0',
  '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0',
];

// Filter graph (all coordinates are fractions of the element box, see bendScale):
//   map        = lens PNG over neutral grey (128 = no bend), only inside the lens rect
//   bend       = map with R/G squeezed towards 128 where the engine scales x and y differently
//   refracted  = feDisplacementMap(source, bend)           (x3 with per-channel scale when chroma > 0)
//   lit        = refracted + white * (2 * map.b - 1)        (rim highlight from the blue channel)
//   result     = (lit IN lensShape) + (source OUT lensShape)
function buildGraph(filter, p, { clipped = false, dynamic = false } = {}) {
  filter.replaceChildren();
  const lensRect = [];
  const add = (name, attrs, inLens) => {
    const n = node(name, attrs);
    filter.appendChild(n);
    if (inLens) lensRect.push(n);
    return n;
  };

  let image;
  if (clipped) {
    // These lenses already clip outside the rounded rect via CSS clip-path or border-radius,
    // and bake the neutral grey backing into the PNG: skip feFlood + feComposite(over) and the three
    // trailing in/out/add composites (9-10 passes -> 4-5 passes, pixel-equivalent inside the lens).
    image = add('feImage', { preserveAspectRatio: 'none', result: 'map' }, true);
  } else {
    add('feFlood', { 'flood-color': 'rgb(128,128,128)', 'flood-opacity': '1', result: 'neutral' }, true);
    image = add('feImage', { preserveAspectRatio: 'none', result: 'lensShape' }, true);
    add('feComposite', { in: 'lensShape', in2: 'neutral', operator: 'over', result: 'map' }, true);
  }
  const aspect = engine === 'webkit' ? add('feColorMatrix', { in: 'map', type: 'matrix', result: 'bend' }, true) : null;
  const bendMap = aspect ? 'bend' : 'map';

  let source = 'SourceGraphic';
  let blur = null;
  if (p.blur > 0) {
    blur = add('feGaussianBlur', { in: 'SourceGraphic', result: 'frosted' });
    source = 'frosted';
  }

  const displace = [], spread = [];
  if (p.chroma > 0 || p.dispersion > 0) {
    CHANNELS.forEach((values, i) => {
      let map = bendMap;
      if (p.dispersion > 0 && i !== 1) {
        map = 'edge' + i;
        const transfer = add('feComponentTransfer', { in: 'map', result: map }, true);
        const channels = ['feFuncR','feFuncG'].map(tag => node(tag, { type:'table' }));
        transfer.append(...channels);
        spread.push({ channels, sign:i-1 });
      }
      displace.push(add('feDisplacementMap', { in: source, in2: map, xChannelSelector: 'R', yChannelSelector: 'G' }, true));
      add('feColorMatrix', { type: 'matrix', values, result: `ch${i}` }, true);
    });
    // Premultiplied sum: exact for opaque content, which is why the glass surface needs a background.
    add('feComposite', { in: 'ch0', in2: 'ch1', operator: 'arithmetic', k1: 0, k2: 1, k3: 1, k4: 0, result: 'rg' }, true);
    add('feComposite', { in: 'rg', in2: 'ch2', operator: 'arithmetic', k1: 0, k2: 1, k3: 1, k4: 0, result: 'refracted' }, true);
  } else {
    displace.push(
      add('feDisplacementMap', { in: source, in2: bendMap, xChannelSelector: 'R', yChannelSelector: 'G', result: 'refracted' }, true),
    );
  }

  let lit = 'refracted';
  let rim = null, basis = null, direction = null;
  if (p.specular > 0) {
    if (dynamic) {
      basis = add('feImage', { preserveAspectRatio:'none', result:'normals' }, true);
      direction = add('feColorMatrix', { in:'normals', type:'matrix', result:'lighting' }, true);
    }
    rim = add('feColorMatrix', { in: dynamic ? 'lighting' : 'map', type: 'matrix', result: 'rim' }, true);
    add('feComposite', { in: 'rim', in2: 'refracted', operator: 'arithmetic', k1: 0, k2: 1, k3: 1, k4: 0, result: 'lit' }, true);
    lit = 'lit';
  }

  if (!clipped) {
    add('feComposite', { in: lit, in2: 'lensShape', operator: 'in', result: 'lens' }, true);
    add('feComposite', { in: 'SourceGraphic', in2: 'lensShape', operator: 'out', result: 'outside' });
    // These premultiplied contributions already have complementary
    // coverage. Applying "over" again leaves a dark antialiased seam.
    add('feComposite', { in: 'lens', in2: 'outside', operator: 'arithmetic', k2: 1, k3: 1 });
  }
  return { image, aspect, blur, displace, spread, basis, direction, rim, lensRect };
}

// Opposite cubic curves separate red and blue only near strong bends. Keep
// the centre neutral and compensate for WebKit's horizontal/vertical scales.
function dispersionTables(graph, amount, kx, ky) {
  const key = `${amount}|${kx}|${ky}`;
  if (!graph.spread.length || key === graph.spreadKey) return;
  graph.spreadKey = key;
  for (const {channels, sign} of graph.spread) {
    const d = sign * amount / 2;
    channels.forEach((channel, axis) => {
      const scale = (axis ? ky : kx) / (1 + Math.max(0,d));
      const table = Array.from({length:33}, (_,i) => {
        const x = i/16 - 2*NEUTRAL/255;
        return (.5 + .5*scale*x*(1+d*x*x)).toFixed(6);
      });
      channel.setAttribute('tableValues', table.join(' '));
    });
  }
}

// WebKit renders a blank element with userSpaceOnUse. With primitiveUnits="objectBoundingBox",
// feDisplacementMap's `scale` is a fraction of the box. Each engine converts it to pixels differently:
//   Blink:  x and y both use width
//   WebKit: x uses width, y uses height
//   Gecko:  x and y both use sqrt((w^2 + h^2) / 2)
// Returns the `scale` that bends `px` pixels on both axes, plus per-axis factors (<= 1) that squeeze
// the map's R/G channels where the engine would otherwise over-bend one axis.
function bendScale(px, w, h) {
  if (engine === 'webkit') {
    const m = Math.min(w, h);
    return { scale: (2 * px) / m, kx: m / w, ky: m / h };
  }
  if (engine === 'gecko') return { scale: (2 * px) / Math.sqrt((w * w + h * h) / 2), kx: 1, ky: 1 };
  return { scale: (2 * px) / w, kx: 1, ky: 1 };
}

function setRect(n, x, y, w, h) {
  n.setAttribute('x', x);
  n.setAttribute('y', y);
  n.setAttribute('width', w);
  n.setAttribute('height', h);
}

/* ------------------------------------------------------------------------------------------------ */
/* Controller                                                                                         */
/* ------------------------------------------------------------------------------------------------ */

// The standalone bundle and the separately imported engine share the same SVG id space.
const filterCounter = Symbol.for('liquidglass.dev.filterCounter');

// Computed border radii can retain percentages. Resolve against the local
// frame (not its transformed screen bounds or the larger backdrop copy).
// A lens uses a single radius, so use the smaller of the two CSS axes.
function frameRadius(frame, value) {
  if (!value.includes('%')) return parseFloat(value);
  const [x, y = x] = value.trim().split(/\s+/);
  const rx = parseFloat(x), ry = parseFloat(y);
  return Math.min(x.endsWith('%') ? frame.offsetWidth * rx / 100 : rx,
    y.endsWith('%') ? frame.offsetHeight * ry / 100 : ry);
}

function readCorners(frame) {
  const css = getComputedStyle(frame);
  const shape = css.cornerTopLeftShape;
  // In browsers without corner-shape the component's clip path can still
  // describe a curved outline. Ignore inherited hints on unclipped frames.
  if (!shape && css.clipPath && css.clipPath !== 'none') {
    const k = parseFloat(css.getPropertyValue('--_lg-k'));
    const r = frameRadius(frame, css.getPropertyValue('--_lg-r'));
    if (Number.isFinite(k) && Number.isFinite(r)) return { radius: Math.max(0,r), cornerK: cornerK(k,1) };
  }
  const k = shape === 'squircle' ? 2 : parseFloat(shape?.match(/^superellipse\(([^)]+)\)$/)?.[1]);
  return { radius: frameRadius(frame, css.borderTopLeftRadius) || 0, cornerK: cornerK(k,1) };
}

// CSS inset() cannot express a superellipse. Match the endpoint tangents
// and diagonal intercept 2^(-1/n) with a cubic at each corner. This also
// works for moving, non-fitted clips on engines without corner-shape.
function lensClip(p, W, H, x, y, w, h) {
  const r = Math.max(0, Math.min(p.radius, w/2, h/2));
  const k = lensK(p);
  if (!r || k === 1) return `inset(${y}px ${W-x-w}px ${H-y-h}px ${x}px round ${r}px)`;
  const u = r * (2 ** (-1 / (2 ** k)) - .5) * 8/3;
  const right = x+w, bottom = y+h;
  const a = x+r, b = right-r, c = y+r, d = bottom-r;
  return `path("M${a} ${y} H${b} C${b+u} ${y} ${right} ${c-u} ${right} ${c} ` +
    `V${d} C${right} ${d+u} ${b+u} ${bottom} ${b} ${bottom} ` +
    `H${a} C${a-u} ${bottom} ${x} ${d+u} ${x} ${d} ` +
    `V${c} C${x} ${c-u} ${a-u} ${y} ${a} ${y} Z")`;
}

/**
 * Put a glass lens on `target`.
 *
 * mode 'content' (default): bends target's own pixels. Works everywhere. Put the thing to refract
 *   INSIDE target (or a decorative copy of it). See references/patterns.md.
 * mode 'backdrop': bends what is behind target via `backdrop-filter: url()`. Chromium only; other
 *   engines get `fallback` (a plain CSS backdrop-filter) instead.
 *
 * Options: everything in DEFAULTS, plus
 *   cornerK: 1..2   match CSS superellipse(K). Overrides the legacy squircle flag.
 *   fit: true       lens follows target's own size (x = y = 0, width/height = border box)
 *   clip: true      clip target to the lens shape (overlay-copy pattern)
 *   fallback: str   backdrop-filter used by mode 'backdrop' outside Chromium
 *   sync: true      apply updates immediately instead of on the next animation frame
 *   hidden: true    no lens at all (filter removed; with clip, the element is clipped away).
 *                   Use update({ hidden }) to hide a magnifier when the pointer leaves.
 *
 * Lens coordinates are CSS px relative to target's border box; they are converted to fractions of
 * that box internally, and the filter output is clipped to it.
 */
export function createGlass(target, options = {}) {
  document[filterCounter] ??= 0;
  const base = `lg${++document[filterCounter]}`;
  const mode = options.mode ?? 'content';
  const fallback = options.fallback ?? 'blur(12px) saturate(1.6)';
  const p = { ...DEFAULTS, ...pick(options) };
  const flags = { fit: !!options.fit, clip: !!options.clip, sync: !!options.sync, hidden: !!options.hidden };
  const useBackdropURL = mode === 'backdrop' && engine === 'blink';
  const active = mode !== 'backdrop' || useBackdropURL;
  let quality = options.quality ?? 'high';

  // Keep the original inline declarations, including !important. If the
  // application takes a property back, leave its newer value untouched.
  const owned = new Map();
  function writeStyle(property, value, owner = target) {
    const style = owner.style;
    let record = owned.get(property);
    if (record?.requested === value) return;
    const current = style.getPropertyValue(property);
    if (!record) {
      record = { style, original:current, priority:style.getPropertyPriority(property) };
      owned.set(property,record);
    } else {
      if (current !== record.written || style.getPropertyPriority(property) !== record.importance) return;
    }
    if (current !== value) style.setProperty(property,value);
    record.requested = value;
    record.written = style.getPropertyValue(property);
    record.importance = style.getPropertyPriority(property);
  }
  function release(property) {
    const record = owned.get(property);
    if (!record) return;
    const { style, original, priority, written, importance } = record;
    if (style.getPropertyValue(property) === written && style.getPropertyPriority(property) === importance)
      style.setProperty(property,original,priority);
    owned.delete(property);
  }
  function deactivate() {
    for (const property of owned.keys()) if (property !== 'clip-path') release(property);
    if (flags.clip && flags.hidden) writeStyle('clip-path','inset(50%)');
    else release('clip-path');
  }

  function applyFallback() {
    if (flags.hidden || (!flags.fit && (p.width < 1 || p.height < 1))) return deactivate();
    if (flags.clip) {
      box ??= measure();
      const {width: W, height: H} = box;
      const optics = { ...p, ...box.corners };
      writeStyle('clip-path', flags.fit ? lensClip(optics,W,H,0,0,W,H) :
        lensClip(optics,W,H,p.x,p.y,p.width,p.height));
    }
    writeStyle('backdropFilter' in target.style ? 'backdrop-filter' : '-webkit-backdrop-filter',fallback);
  }

  const filter = node('filter', {
    filterUnits: 'objectBoundingBox',
    x: 0,
    y: 0,
    width: 1,
    height: 1,
    primitiveUnits: 'objectBoundingBox',
    // sRGB keeps 128 meaning "no bend"; the default linearRGB would shift every pixel.
    'color-interpolation-filters': 'sRGB',
  });

  let graph = null;
  // Ordinary glass uses the baked default highlight. Opting into movable
  // lighting adds one reusable normal field, regardless of angle count.
  let dynamic = options.lightAngle !== undefined || options.specularSecondary !== undefined;
  let structure = '';
  let wanted = ''; // key of the newest map requested
  let requested = 0; // request counter, so a slow decode never replaces a newer map
  let shown = { key: '', seq: -1 }; // map currently referenced by feImage
  let version = 0;
  let frame = 0;
  let settleTimers = [];
  let destroyed = false;
  // Reuse CSS measurements on animation frames. Explicit flush() and
  // resizes sample the radius and shape together.
  function measure() {
    const box = { width: target.offsetWidth, height: target.offsetHeight };
    if (options.cornerFrame) box.corners = readCorners(options.cornerFrame);
    return box;
  }
  // For asynchronous lenses the first observer callback runs after layout,
  // avoiding a forced layout between each pair of custom element upgrades.
  let box;

  // Filter coordinates are fractions of the element box, so every resize has to re-flush.
  const observer = active || flags.clip
    ? new ResizeObserver(() => {
        if (destroyed || options.suspended?.()) return;
        const first = !box;
        box = measure();
        if (first && !frame) flush();
        else schedule();
      })
    : null;
  observer?.observe(target, { box: 'border-box' });

  // Re-issue the filter id shortly after a map swap: WebKit loads its own copy of the data URL and
  // does not repaint the filter when that load lands.
  function settle() {
    settleTimers.forEach(clearTimeout);
    settleTimers = [60, 250].map((ms) => setTimeout(schedule, ms));
  }

  function show(entry, seq, basis) {
    if (seq <= shown.seq || !graph) return false;
    graph.image.setAttribute('href', entry.url);
    graph.image.setAttributeNS(XLINK, 'xlink:href', entry.url);
    if (basis) {
      graph.basis.setAttribute('href', basis.url);
      graph.basis.setAttributeNS(XLINK, 'xlink:href', basis.url);
    }
    shown = { key: entry.key, seq, url:entry.url };
    if (engine === 'webkit') settle();
    return true;
  }

  // Lower the sampling cost only during sustained, slow geometry changes.
  // Restore the full map once, after the last update. Idle lenses have no timer.
  let lastChange = 0, slow = 0, restoreTimer, lastCost = 0, queued = 0, geometry = '';
  let cheap = quality === 'low';
  function adapt(key) {
    if (geometry === key) return;
    geometry = key;
    const now = performance.now();
    const elapsed = now - lastChange;
    lastChange = now;
    // A 30 Hz producer alone is not a bottleneck. Require a costly map
    // build or scheduling delay, and count only distinct map geometries.
    const pressure = lastCost > 8 || (queued && now - queued > 24);
    slow = elapsed > 23 && elapsed < 100 && pressure ? slow + 1 : Math.max(0, slow-1);
    if (slow >= 5) cheap = true;
    if (!cheap) return;
    clearTimeout(restoreTimer);
    restoreTimer = setTimeout(() => {
      slow = 0;
      cheap = false;
      schedule();
    }, 180);
  }
  function flush() {
    frame = 0;
    if (destroyed || options.suspended?.()) return;
    if (!active) return applyFallback();
    if (flags.hidden) return deactivate();
    if (!box || box.width < 1 || box.height < 1) box = measure();
    const W = box.width;
    const H = box.height;
    if (W < 1 || H < 1) return deactivate(); // ResizeObserver reactivates on layout
    if (flags.fit) {
      p.x = 0;
      p.y = 0;
      p.width = W;
      p.height = H;
    }
    if (p.width < 1 || p.height < 1) return deactivate();
    if (!filter.parentNode) defsNode().appendChild(filter);

    // A single frame owns the outer curve. Joined shapes retain each
    // child's contour rather than inheriting the surrounding group's box.
    const corners = !p.contours && box.corners;
    const optics = corners ? { ...p, ...corners } : p;
    // Chromium's backdrop-filter can ignore curved clip paths. Use the
    // alpha mask for blurred backdrops without a matching border-radius.
    let clipped = flags.clip && !(useBackdropURL && p.blur > 0);
    if (!clipped && useBackdropURL && flags.fit) {
      const radius = Math.max(0, Math.min(optics.radius, W / 2, H / 2));
      const { borderRadius, cornerShape } = getComputedStyle(target);
      clipped = lensK(optics) === 1 && borderRadius === `${radius}px` &&
        (!cornerShape || cornerShape === 'round' || cornerShape === 'superellipse(1)');
    }
    // Joined contours always need transparent gaps, even inside a CSS frame.
    if (p.contours || p.cutouts?.length) clipped = false;
    const s = `${p.chroma > 0}|${p.dispersion > 0}|${p.blur > 0}|${p.specular > 0}|${clipped}|${dynamic}|${!!p.contours}|${!!p.cutouts?.length}`;
    if (s !== structure) {
      graph = buildGraph(filter, p, { clipped, dynamic });
      structure = s;
      // Ignore pending decodes for the previous graph (its map may use different alpha).
      shown = { key: '', seq: requested };
      wanted = '';
    }

    const dpr = window.devicePixelRatio || 1;
    const mapW = p.mapWidth > 0 ? p.mapWidth : p.width;
    const mapH = p.mapHeight > 0 ? p.mapHeight : p.height;
    const mapR = corners ? corners.radius : (p.mapRadius >= 0 ? p.mapRadius : p.radius);
    const baseScale = p.mapScale > 0 ? p.mapScale : Math.min(dpr, 2);
    // Wide floating surfaces (e.g. a 1376x64 bar at 2x DPR = 2752x128) cross GPU texture tile
    // limits (>2048px) and stall Skia/OpenGL backdrop compositing on every scroll frame. Keep small
    // buttons/controls at full 2x DPR for crisp curved rims, and step large surfaces down cleanly to
    // 1x (or <=1536px / <=131072px) to avoid fractional-scale rim moire and texture thrashing.
    const maxDim = Math.max(mapW, mapH, 1);
    const area = Math.max(mapW * mapH, 1);
    let scale = baseScale;
    if (p.mapScale <= 0 && (maxDim * baseScale > 1024 || area * baseScale * baseScale > 131072)) {
      scale = maxDim <= 1536 && area <= 131072 ? Math.min(baseScale, 1) : Math.min(baseScale, 1536 / maxDim, Math.sqrt(131072 / area));
    }
    let key = mapKeyOf(optics, mapW, mapH, mapR, scale, clipped);
    if (quality === 'auto' && p.mapScale <= 0) adapt(key);
    queued = 0;
    if (cheap && p.mapScale <= 0 && scale > .75) {
      scale = .75;
      key = mapKeyOf(optics, mapW, mapH, mapR, scale, clipped);
    }
    // Snap the lens to device pixels: fractional sub-regions shimmer while the lens moves.
    const snap = (v) => Math.round(v * dpr) / dpr;
    const x = snap(p.x);
    const y = snap(p.y);
    const w = snap(p.width);
    const h = snap(p.height);

    if (wanted !== key) {
      wanted = key;
      const start = quality === 'auto' ? performance.now() : 0;
      const entry = lensMap(optics, mapW, mapH, mapR, scale, clipped, key);
      const basis = graph.basis && lensMap(optics, mapW, mapH, mapR, scale, clipped, key+'|basis', 'basis');
      if (quality === 'auto') lastCost = performance.now() - start;
      const seq = ++requested;
      if (entry.decoded && (!basis || basis.decoded)) show(entry, seq, basis);
      // While a squish animation requests a new map every frame, show the newest map that has
      // finished decoding (stretched to the current rect) instead of waiting for the latest one.
      else (basis ? Promise.all([entry.ready, basis.ready]) : entry.ready)
        .then(() => !destroyed && show(entry, seq, basis) && schedule());
    }
    if (flags.clip) writeStyle('clip-path',lensClip(optics,W,H,x,y,w,h));
    if (!shown.key) return; // first map not ready yet: leave the element unfiltered
    if (options.maskTarget) {
      const mask = 'maskImage' in options.maskTarget.style ? 'mask-image' : '-webkit-mask-image';
      writeStyle(mask,'url("' + shown.url + '")',options.maskTarget);
    }

    for (const n of graph.lensRect) setRect(n, x / W, y / H, w / W, h / H);
    const { scale: k, kx, ky } = bendScale(p.refraction, W, H);
    const dispersion = unit(p.dispersion);
    dispersionTables(graph, dispersion, kx, ky);
    const scales = graph.displace.length === 3 ?
      [k, k * (1 + p.chroma / 2), k * (1 + p.chroma) * (1 + dispersion/2)] : [k];
    graph.displace.forEach((n, i) => n.setAttribute('scale', scales[i]));
    if (graph.direction) {
      const a = p.lightAngle * Math.PI / 180;
      const x = Math.cos(a)*255/127, y = Math.sin(a)*255/127;
      const bias = -(x+y)*NEUTRAL/255;
      // R and G hold the positive parts of opposing light projections.
      // B carries the ambient weight and the second matrix tints white.
      graph.direction.setAttribute('values', `${x} ${y} 0 0 ${bias}  ${-x} ${-y} 0 0 ${-bias}  0 0 1 0 0  0 0 0 0 1`);
      const g = p.specular * MAX_RIM;
      graph.rim.setAttribute('values', `0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  ${g*.88} ${g*.88*unit(p.specularSecondary)} ${g*.12} 0 0`);
    } else if (graph.rim) {
      const gain = 2 * MAX_RIM * p.specular;
      const bias = (-(2 * NEUTRAL) / 255) * MAX_RIM * p.specular;
      graph.rim.setAttribute('values', `0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 ${gain} 0 ${bias}`);
    }
    if (graph.aspect) {
      graph.aspect.setAttribute('values', `${kx} 0 0 0 ${(1 - kx) / 2}  0 ${ky} 0 0 ${(1 - ky) / 2}  0 0 1 0 0  0 0 0 1 0`);
    }
    if (graph.blur) {
      graph.blur.setAttribute('stdDeviation', `${p.blur / W} ${p.blur / H}`);
      const pad = Math.ceil(p.refraction * (1 + p.chroma) * (1 + dispersion/2) + 3 * p.blur);
      setRect(graph.blur, (x - pad) / W, (y - pad) / H, (w + 2 * pad) / W, (h + 2 * pad) / H);
    }

    // WebKit caches filter output per filter id and keeps serving it after the graph changes;
    // a fresh id on every update forces it to re-read. Blink/Gecko repaint on attribute mutations,
    // so keeping the id stable avoids destroying and recreating the compositor filter every frame.
    if (!filter.id || engine === 'webkit') filter.id = `${base}-v${++version}`;
    const ref = `url("#${filter.id}")`;
    writeStyle(useBackdropURL ? 'backdrop-filter' : 'filter',ref);
  }

  function schedule() {
    if (destroyed || options.suspended?.()) return;
    if (!active || flags.sync) flush();
    else if (!frame && (box || flags.hidden)) {
      if (quality === 'auto') queued = performance.now();
      frame = requestAnimationFrame(flush);
    }
  }

  schedule();

  return {
    /** Merge new lens geometry / optics. Moving the lens never regenerates the map. */
    update(next = {}) {
      const changes = pick(next);
      const hidden = next.hidden === undefined ? flags.hidden : !!next.hidden;
      // Skip no-op updates to avoid repainting the glass.
      if (next.quality !== undefined && next.quality !== quality) {
        quality = next.quality;
        clearTimeout(restoreTimer);
        cheap = quality === 'low';
        slow = lastCost = lastChange = queued = 0;
        geometry = '';
      } else if (hidden === flags.hidden && Object.keys(changes).every((k) => changes[k] === p[k])) return;
      if (changes.lightAngle !== undefined || changes.specularSecondary !== undefined) dynamic = true;
      Object.assign(p, changes);
      flags.hidden = hidden;
      schedule();
    },
    /** Apply pending changes now (e.g. before measuring or taking a screenshot). */
    flush() {
      if (frame) cancelAnimationFrame(frame);
      // A caller can change the CSS contour without resizing the element.
      // Re-measure on explicit flush only; animation ticks retain the cache.
      if (!destroyed && observer && !options.suspended?.()) box = measure();
      flush();
    },
    get params() {
      return { ...p, ...(!p.contours && box?.corners) };
    },
    get filterId() {
      return filter.id;
    },
    destroy() {
      destroyed = true;
      if (frame) cancelAnimationFrame(frame);
      settleTimers.forEach(clearTimeout);
      clearTimeout(restoreTimer);
      observer?.disconnect();
      for (const property of owned.keys()) release(property);
      filter.remove();
    },
  };
}

function pick(o) {
  const out = {};
  if ('cornerK' in o) out.cornerK = cornerK(o.cornerK, undefined);
  for (const k of ['squircle','contours','mergeDistance','cutouts','cutoutSmooth']) if (o[k] !== undefined) out[k] = o[k];
  for (const k in DEFAULTS) if (o[k] !== undefined) out[k] = o[k];
  return out;
}

/* ------------------------------------------------------------------------------------------------ */
/* Motion                                                                                             */
/* ------------------------------------------------------------------------------------------------ */

export const reducedMotion =
  typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

// Advance the whole batch before dispatch. A callback may stop another
// spring, change a target or start a fresh batch without mixing timestamps.
const springs = new Set();
let springFrame = null;
function springTick(now) {
  springFrame = null;
  const batch = [...springs];
  for (const motion of batch) motion.advance(now);
  if (springs.size) springFrame = requestAnimationFrame(springTick);
  for (const motion of batch) {
    try { motion.notify(); }
    catch (error) { queueMicrotask(() => { throw error; }); }
  }
}

/** Damped spring in CSS units. Positive finite parameters override the preset. */
export function createSpring(initial, onUpdate, { stiffness = 520, damping = 38, mass = 1 } = {}) {
  const positive = (n, fallback) => Number.isFinite(n) && n > 0 ? n : fallback;
  mass = positive(mass,1);
  const omega2 = positive(positive(stiffness,520) / mass,520);
  const half = positive(positive(damping,38) / (2*mass),19);
  const delta = half*half - omega2;
  const critical = Math.abs(delta) <= 1e-7 * omega2;
  const rate = Math.sqrt(Math.abs(delta));
  let value = initial, target = initial;
  let velocity = 0, acceleration = 0, last = 0, pending = false;

  const motion = {
    advance(now) {
      const dt = Math.max(0,now-last)/1000;
      const x = value-target, v = velocity;
      last = now;
      // Exact solution of x'' + 2*half*x' + omega2*x = 0. The two real
      // roots are evaluated separately to avoid exp(+rate*t) overflow
      // and cancellation of the slow root at small masses.
      if (critical) {
        const decay = Math.exp(-half*dt);
        const shift = (v+half*x)*dt;
        value = target + decay*(x+shift);
        velocity = decay*(v-half*shift);
      } else if (delta > 0) {
        const fast = -half-rate, slow = omega2/fast;
        const b = (v-slow*x)/(fast-slow);
        const u = (x-b)*Math.exp(slow*dt), w = b*Math.exp(fast*dt);
        value = target+u+w;
        velocity = slow*u+fast*w;
      } else {
        const decay = Math.exp(-half*dt);
        const c = Math.cos(rate*dt), s = Math.sin(rate*dt)/rate;
        value = target+decay*(x*c+(v+half*x)*s);
        velocity = decay*(v*c-(half*v+omega2*x)*s);
      }
      if (reducedMotion.matches || !Number.isFinite(value+velocity) ||
          (Math.abs(velocity)<.01 && Math.abs(value-target)<.01)) {
        value = target;
        velocity = acceleration = 0;
        springs.delete(motion);
      } else acceleration = dt ? (velocity-v)/dt : 0;
      pending = true;
    },
    notify() {
      if (!pending) return;
      pending = false;
      onUpdate(value,velocity,acceleration);
    },
  };
  function stop() {
    springs.delete(motion);
    pending = false;
    velocity = 0;
    if (!springs.size && springFrame !== null) {
      cancelAnimationFrame(springFrame);
      springFrame = null;
    }
  }
  return {
    set(next, { immediate = false } = {}) {
      if (!Number.isFinite(next)) return;
      target = next;
      if (immediate || reducedMotion.matches) {
        stop();
        value = next;
        onUpdate(value,0,0);
      } else if (!springs.has(motion)) {
        last = performance.now();
        springs.add(motion);
        if (springFrame === null) springFrame = requestAnimationFrame(springTick);
      }
    },
    get value() { return value; },
    get target() { return target; },
    stop,
  };
}
