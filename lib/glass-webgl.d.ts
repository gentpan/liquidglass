import type { GlassOptions } from './liquid-glass.js';

export interface WebGLLens extends GlassOptions {
  squircle?: boolean;
  /** Edge with maximum blur. Omit for uniform blur. */
  blurGradient?: 'top' | 'bottom';
}

export interface GlassRenderer {
  /** Smoothly join exactly two superellipses using the first lens's optics. Zero disables. */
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
  start(): void;
  stop(): void;
  destroy(): void;
}

export function createGlassRenderer(
  canvas: HTMLCanvasElement,
  source: TexImageSource,
  options?: { pixelRatio?: number; quality?: 'high' | 'auto' | 'low'; mergeDistance?: number },
): GlassRenderer;
