export interface GlassOptions {
  /** Lens rectangle in CSS px, relative to the target's border box. */
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  radius?: number;
  /** Cached map dimensions in CSS px. Zero follows the animated lens. */
  mapWidth?: number;
  mapHeight?: number;
  /** Cached map corner radius. A negative value follows the lens. */
  mapRadius?: number;
  /** Maximum bend at the rim, CSS px. */
  refraction?: number;
  /** Curved rim width as a fraction of the lens half-size; 1 = full dome. */
  bezel?: number;
  /** Rim profile exponent (>= 1): 2 = circular, 4 = squircle-like. */
  curvature?: number;
  /** Index of refraction (> 1). */
  ior?: number;
  /** true = concave lens. */
  invert?: boolean;
  /** Shoulder depth of the edge refraction profile, 0..1. Default 0. */
  depth?: number;
  /** Additional edge-weighted colour separation, 0..1. Default 0. */
  dispersion?: number;
  /** Colour fringe. Zero chroma and dispersion skip the extra passes. */
  chroma?: number;
  /** Frost, CSS px. */
  blur?: number;
  /** Rim highlight 0..1. */
  specular?: number;
  /** Opposite highlight strength relative to the primary, 0..1. Default 0.4. */
  specularSecondary?: number;
  /** Rim highlight width, CSS px. */
  specularWidth?: number;
  /** Degrees; 0 = light from the right, -90 = from the top. */
  lightAngle?: number;
  /** Map pixels per CSS px; 0 = automatic, at most 2 with a lower cap for large surfaces. */
  mapScale?: number;
}

export interface LensContour {
  x: number;
  y: number;
  width: number;
  height: number;
  radius?: number;
  /** CSS superellipse(K), clamped to 1..2. Joined shapes inherit the lens's K.
   * Cutouts default to K=2 independently of the surrounding surface. */
  cornerK?: number;
  /** CSS 2D matrix from the contour's local border box to lens coordinates, replacing x/y. */
  transform?: readonly [number, number, number, number, number, number];
}

export interface LensContours {
  /** CSS superellipse(K), clamped to 1..2. Replaces squircle when set.
   * Without a value, single lenses follow squircle and joined contours use K=2. */
  cornerK?: number;
  /** Use a fourth-power superellipse (K=2) for a single lens. */
  squircle?: boolean;
  /** Superellipse bounds in lens-local CSS pixels. Supply a new array when layout changes. */
  contours?: ReadonlyArray<LensContour>;
  /** Superellipses subtracted from the finished lens, in lens-local CSS pixels. */
  cutouts?: ReadonlyArray<LensContour>;
  /** Smooth width at a cutout's junction with an edge, in CSS pixels. Default 0. */
  cutoutSmooth?: number;
  /** Gap at which adjacent contours start to join, in CSS pixels. */
  mergeDistance?: number;
}

export interface CreateGlassOptions extends GlassOptions, LensContours {
  /** Auto lowers map resolution under sustained pressure and restores it after settling. */
  quality?: 'auto' | 'low' | 'high';
  /** Apply the decoded map's alpha to an aligned decorative layer. */
  maskTarget?: HTMLElement;
  /** 'content' bends the target's own pixels (every engine); 'backdrop' uses backdrop-filter: url() (Chromium only). */
  mode?: 'content' | 'backdrop';
  /** Lens follows the target's own size. */
  fit?: boolean;
  /** Clip the target to the lens shape. */
  clip?: boolean;
  /** Match the optical rim to a CSS frame with uniform pixel radii and
   * superellipse corners. Call flush() after changing the frame's style. */
  cornerFrame?: HTMLElement;
  /** backdrop-filter used by mode 'backdrop' outside Chromium. */
  fallback?: string;
  /** Apply updates immediately instead of on the next animation frame. */
  sync?: boolean;
  /** No lens at all; toggle with update({ hidden }). */
  hidden?: boolean;
}

export interface Glass {
  update(next?: GlassOptions & LensContours & Pick<CreateGlassOptions,'quality' | 'hidden'>): void;
  /** Re-read the box and CSS contour and apply pending changes immediately. */
  flush(): void;
  readonly params: Required<GlassOptions> & LensContours;
  readonly filterId: string;
  destroy(): void;
}

export interface Spring {
  set(next: number, options?: { immediate?: boolean }): void;
  readonly value: number;
  readonly target: number;
  stop(): void;
}

export interface LensMap {
  canvas: HTMLCanvasElement | null;
  width: number;
  height: number;
  scale: number;
}

export const DEFAULTS: Readonly<Required<GlassOptions>>;
export const engine: 'blink' | 'webkit' | 'gecko' | 'unknown';
export const reducedMotion: MediaQueryList | { matches: boolean };
export function createGlass(target: HTMLElement, options?: CreateGlassOptions): Glass;
export function renderLensMap(
  options?: GlassOptions & LensContours,
  scale?: number,
  encoding?: { opaque?: boolean; normalizedSpecular?: boolean },
): LensMap;
export function createSpring(
  initial: number,
  onUpdate: (value: number, velocity: number, acceleration: number) => void,
  options?: { stiffness?: number; damping?: number; mass?: number },
): Spring;
