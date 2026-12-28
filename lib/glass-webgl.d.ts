import type { GlassOptions } from './liquid-glass.js';

export interface GlassRenderer {
  /** Replace all lenses. */
  setLenses(list: GlassOptions[]): void;
  /** Move or reshape one lens. */
  updateLens(index: number, next: GlassOptions): void;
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
  options?: { pixelRatio?: number },
): GlassRenderer;
