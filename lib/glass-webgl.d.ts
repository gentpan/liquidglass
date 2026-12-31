import type { GlassOptions, LensContours } from './liquid-glass.js';

export interface WebGLLens extends GlassOptions, Pick<LensContours,'cornerK' | 'squircle' | 'cutouts' | 'cutoutSmooth'> {
  /** Force opaque lens interiors. By default the source alpha is preserved. */
  opaque?: boolean;
  /** Edge with maximum blur. Omit for uniform blur. */
  blurGradient?: 'top' | 'bottom';
  /** Bright surroundings reflected into dark rims, 0..1. Default 0. Disabled in low quality. */
  reflection?: number;
}

export interface GlassRenderer {
  /** Share the first lens's optics while preserving each outline's cornerK (default 2 when joined). Zero disables. */
  setMergeDistance(px: number): void;
  /** Replace all lenses. */
  setLenses(list: WebGLLens[]): void;
  /** Move or reshape one lens. */
  updateLens(index: number, next: WebGLLens): void;
  /** Mark the source image or canvas as modified so the texture is re-uploaded. */
  markSourceDirty(): void;
  /** Swap the rendering source. */
  setSource(newSource: TexImageSource): void;
  render(): void;
  /** Schedule updates on demand. Pass continuous: true at creation to redraw every visible frame. */
  start(): void;
  stop(): void;
  destroy(): void;
}

export function createGlassRenderer(
  canvas: HTMLCanvasElement,
  source: TexImageSource,
  options?: { pixelRatio?: number; quality?: 'high' | 'auto' | 'low'; mergeDistance?: number; continuous?: boolean },
): GlassRenderer;
