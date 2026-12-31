/**
 * components.js v1.0.1 — Liquid Glass web components.
 * https://github.com/gentpan/liquidglass | MIT
 *
 *   <script type="module" src="https://liquidglass.dev/lib/components.js"></script>
 *   <lg-switch checked>Wi-Fi</lg-switch>
 *
 * Elements render into light DOM (no shadow root) so SVG filter references resolve against the
 * document and the page's fonts and tokens apply. Styles are injected once; theme them with the
 * --lg-* custom properties. Glass that floats over an image refracts an aligned copy of that image
 * (set `backdrop="<selector>"` or put `data-lg-backdrop` on an ancestor); with no known backdrop it
 * uses backdrop-filter: real refraction in Chromium, frosted blur elsewhere.
 *
 * Toast icons are from Lucide (ISC license).
 */
import { createGlass, createSpring, engine, reducedMotion } from './liquid-glass.js';

export { createGlass, createSpring, renderLensMap, engine, DEFAULTS } from './liquid-glass.js';

/* ------------------------------------------------------------------------------------------------ */
/* Styles                                                                                             */
/* ------------------------------------------------------------------------------------------------ */

const CSS = `
@property --lg-switch-progress { syntax: '<number>'; inherits: true; initial-value: 0; }
@property --lg-slider-progress { syntax: '<number>'; inherits: true; initial-value: 0; }
:where(:root) {
  --lg-accent: #0a84ff;
  --lg-on: #075ce5;
  --lg-surface: #ffffff;
  --lg-track: #e5e7eb;
  --lg-track-off: #d1d5db;
  --lg-text: #111827;
  --lg-text-muted: #6b7280;
  --lg-on-glass: #ffffff;
  --lg-tint: rgb(255 255 255 / 0.14);
  --lg-tint-strong: rgb(255 255 255 / 0.5);
  --lg-indicator: rgb(255 255 255 / 0.6);
  --lg-shadow-1: 0 1px 3px rgba(0, 0, 0, 0.08);
  --lg-shadow-2: 0 4px 12px rgba(0, 0, 0, 0.1);
  --lg-radius-sm: 8px;
  --lg-radius: 12px;
  --lg-radius-lg: 16px;
  --lg-radius-xl: 24px;
  --lg-fallback: blur(16px) saturate(1.6);
  --lg-focus: #0a84ff;
}
lg-switch, lg-slider, lg-segmented, lg-button, lg-panel, lg-navbar, lg-menubar, lg-menu, lg-toast, lg-dock, lg-lens { box-sizing: border-box; }
:is(lg-switch, lg-slider, lg-segmented, lg-button, lg-panel, lg-navbar, lg-menubar, lg-menu, lg-toast, lg-dock, lg-lens) *,
:is(lg-switch, lg-slider, lg-segmented, lg-button, lg-panel, lg-navbar, lg-menubar, lg-menu, lg-toast, lg-dock, lg-lens) *::before,
:is(lg-switch, lg-slider, lg-segmented, lg-button, lg-panel, lg-navbar, lg-menubar, lg-menu, lg-toast, lg-dock, lg-lens) *::after { box-sizing: border-box; }

/* glass body over a backdrop */
.lg-surface { position: absolute; inset: calc(var(--lg-edge-t, 0px) - var(--lg-bleed, 16px)) calc(var(--lg-edge-r, 0px) - var(--lg-bleed, 16px)) calc(var(--lg-edge-b, 0px) - var(--lg-bleed, 16px)) calc(var(--lg-edge-l, 0px) - var(--lg-bleed, 16px)); pointer-events: none; z-index: 0; }
.lg-surface__glass, .lg-surface__press { position: absolute; inset: calc(-1 * var(--lg-edge-t, 0px)) calc(-1 * var(--lg-edge-r, 0px)) calc(-1 * var(--lg-edge-b, 0px)) calc(-1 * var(--lg-edge-l, 0px)); }
.lg-surface__glass { overflow: hidden; }
.lg-surface__press > span { --lg-edge-t: 0px; --lg-edge-l: 0px; }
.lg-surface__glass--backdrop, .lg-surface__glass--fallback { inset: auto; left: calc(-1 * var(--lg-edge-l, 0px)); top: calc(-1 * var(--lg-edge-t, 0px)); overflow: visible; }
.lg-surface__glass--fallback { backdrop-filter: var(--lg-fallback); -webkit-backdrop-filter: var(--lg-fallback); }
.lg-surface__copy { position: absolute; left: 0; top: 0; display: block; max-width: none; max-height: none; margin: 0; }
.lg-surface__shadow, .lg-surface__tint { position: absolute; left: calc(-1 * var(--lg-edge-l, 0px)); top: calc(-1 * var(--lg-edge-t, 0px)); }
.lg-surface__shadow { box-shadow: var(--lg-shadow-2); }
.lg-surface__tint { background: var(--lg-tint); }

/* Keep the optical copy inside its own native border. Its shadow and the
   actual focusable controls remain siblings, outside this decorative layer. */
.lg-corner { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.lg-surface > .lg-corner { left: calc(-1 * var(--lg-edge-l, 0px)); top: calc(-1 * var(--lg-edge-t, 0px)); }
.lg-corner > .lg-surface__glass { inset: 0; }
.lg-switch__control .lg-corner > .lg-refract { width: auto; height: auto; }
.lg-switch__control > .lg-corner, .lg-slider__control > .lg-corner, lg-segmented > .lg-corner, .lg-menu__panel > .lg-corner { z-index: 1; }
lg-navbar > .lg-corner { z-index: 3; }
lg-segmented .lg-corner > .lg-refract, .lg-corner > .lg-menu__copy { border-radius: 0; }

/* overlay-copy controls */
.lg-refract { position: absolute; pointer-events: none; z-index: 1; background: var(--lg-surface); }
.lg-thumb { position: absolute; left: 0; top: 0; background: #ffffff; box-shadow: var(--lg-shadow-1); pointer-events: none; z-index: 3; }
.lg-lens-shadow { position: absolute; left: 0; top: 0; box-shadow: var(--lg-shadow-2); pointer-events: none; z-index: 2; opacity: 0; }

/* switch */
lg-switch { display: inline-flex; vertical-align: middle; color: var(--lg-text); }
.lg-switch__text { display: inline-flex; align-items: center; gap: 8px; }
.lg-switch__text svg { width: 16px; height: 16px; }
.lg-switch__label { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; cursor: pointer; }
.lg-switch__control { --lg-switch-progress: 0; position: relative; flex: none; width: 64px; height: 28px; }
.lg-switch__input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; z-index: 4; }
.lg-switch__track, .lg-switch__fill { border-radius: 14px; background: color-mix(in srgb, var(--lg-track-off), var(--lg-on) calc(var(--lg-switch-progress) * 100%)); }
@supports (background: color-mix(in oklch, red, blue)) {
  .lg-switch__track, .lg-switch__fill { background: color-mix(in oklch, var(--lg-track-off), var(--lg-on) calc(var(--lg-switch-progress) * 100%)); }
}
.lg-switch__track { position: absolute; inset: 0; }
.lg-switch__control .lg-refract { left: -16px; top: -16px; width: 96px; height: 60px; }
.lg-switch__fill { position: absolute; left: 16px; top: 16px; width: 64px; height: 28px; }
.lg-switch__input:focus-visible ~ .lg-thumb { outline: 2px solid var(--lg-focus); outline-offset: 2px; }
.lg-switch__input:disabled ~ * { opacity: 0.5; }
lg-switch[disabled] .lg-switch__label { cursor: default; }

/* slider */
lg-slider { display: inline-block; width: 240px; vertical-align: middle; }
/* Keep WebKit from propagating the old thumb position into page overflow on resize. */
.lg-slider__control { --lg-slider-progress: 0; position: relative; height: 36px; contain: layout; }
.lg-slider__input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; z-index: 4; }
.lg-slider__input::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 36px; height: 36px; }
.lg-slider__input::-moz-range-thumb { width: 36px; height: 36px; border: 0; }
.lg-slider__track { position: absolute; left: 0; right: 0; top: 15px; height: 6px; border-radius: 3px; background: var(--lg-track); overflow: hidden; }
.lg-slider__fill { position: absolute; left: 0; top: 0; bottom: 0; width: calc(18px + var(--lg-slider-progress) * (100% - 36px)); background: var(--lg-accent); }
.lg-slider__control .lg-refract { inset: -16px; }
.lg-slider__control .lg-refract .lg-slider__track { left: 16px; right: 16px; top: 31px; }
.lg-slider__input:focus-visible ~ .lg-thumb { outline: 2px solid var(--lg-focus); outline-offset: 2px; }

/* segmented control */
lg-segmented { position: relative; display: inline-flex; padding: 4px; gap: 4px; border-radius: var(--lg-radius); background: var(--lg-track); vertical-align: middle; }
.lg-seg__option { position: relative; z-index: 0; display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-width: 64px; height: 32px; padding: 0 12px;
  border: 0; border-radius: var(--lg-radius-sm); background: transparent; color: var(--lg-text-muted); font: inherit; font-size: 14px; font-weight: 500; line-height: 32px; white-space: nowrap; cursor: pointer; }
.lg-seg__option:focus-visible { outline: 2px solid var(--lg-focus); outline-offset: 2px; }
lg-segmented .lg-refract { inset: 0; display: flex; padding: 4px; gap: 4px; background: var(--lg-surface); }
lg-segmented .lg-refract .lg-seg__option { color: var(--lg-accent); cursor: default; }
lg-segmented .lg-lens-shadow { opacity: 1; box-shadow: var(--lg-shadow-1); }

/* button */
lg-button { display: inline-flex; vertical-align: middle; }
.lg-button__el { position: relative; isolation: isolate; display: inline-flex; text-decoration: none; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 0 20px;
  border: 0; border-radius: 22px; background: transparent; color: var(--lg-on-glass); font: inherit; font-size: 16px; font-weight: 600; white-space: nowrap; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.lg-button__el:hover { text-decoration: none; }
.lg-button__el:focus-visible { outline: 2px solid var(--lg-focus); outline-offset: 4px; }
.lg-button__el:disabled { opacity: 0.5; cursor: default; }
.lg-button__label { position: relative; z-index: 1; display: inline-flex; align-items: center; gap: 8px; }
lg-button[tone="tinted"] .lg-surface__tint { background: color-mix(in srgb, var(--lg-accent) 55%, transparent); }
lg-button[tone="light"] .lg-button__el { color: var(--lg-text); }
lg-button[tone="light"] .lg-surface__tint { background: var(--lg-tint-strong); }

/* panel */
lg-panel { position: relative; isolation: isolate; display: block; color: var(--lg-on-glass); }
.lg-panel__body { position: relative; z-index: 1; }
lg-panel[tone="light"] { color: var(--lg-text); }
lg-panel[tone="light"] .lg-surface__tint { background: var(--lg-tint-strong); }

/* navbar */
lg-navbar { position: relative; isolation: isolate; display: inline-flex; align-items: center; gap: 4px; padding: 4px; color: var(--lg-on-glass); }
lg-navbar > a, lg-navbar > button, .lg-nav__copy > span { position: relative; z-index: 2; display: inline-flex; align-items: center; gap: 8px; height: 36px; margin: 0; padding: 0 16px;
  border: 0; border-radius: 18px; background: transparent; color: inherit; font: inherit; font-size: 14px; font-weight: 500; line-height: 36px; text-decoration: none; white-space: nowrap; cursor: pointer; }
lg-navbar > a:hover { text-decoration: none; }
lg-navbar > :is(a, button):focus-visible { outline: 2px solid var(--lg-focus); outline-offset: 2px; }
.lg-nav__copy { position: absolute; inset: 0; z-index: 3; display: flex; align-items: center; gap: 4px; padding: 4px; pointer-events: none; background: var(--lg-indicator); }
.lg-nav__copy > span { color: var(--lg-text); }
lg-navbar[tone="light"] { color: var(--lg-text); }
lg-navbar[tone="light"] .lg-surface__tint { background: var(--lg-tint-strong); }
lg-navbar .lg-lens-shadow { opacity: 1; box-shadow: var(--lg-shadow-1); z-index: 1; }
lg-navbar > .lg-surface { z-index: 0; }

/* menubar and menus */
lg-menubar { position: relative; isolation: isolate; z-index: 10; display: flex; align-items: center; gap: 4px; height: 44px; padding: 0 12px; color: var(--lg-on-glass); font-size: 14px;
  text-shadow: 0 1px 3px rgb(0 0 0 / 0.35); --lg-tint: rgb(17 24 39 / 0.1); }
lg-menubar .lg-menu__panel { text-shadow: none; }
lg-menubar > :not(lg-menu):not(.lg-surface) { position: relative; z-index: 1; }
lg-menu { position: relative; z-index: 1; display: inline-flex; }
.lg-menu__trigger { height: 32px; padding: 0 12px; border: 0; border-radius: var(--lg-radius-sm); background: transparent; color: inherit; font: inherit; font-weight: 500; cursor: default; }
.lg-menu__trigger { border-radius: 16px; }
.lg-menu__trigger[aria-expanded="true"], .lg-menu__trigger:hover { background: rgb(255 255 255 / 0.2); }
.lg-menu__trigger:focus-visible { outline: 2px solid var(--lg-focus); outline-offset: 2px; }
.lg-menu__panel { position: absolute; left: 0; top: calc(100% + 10px); isolation: isolate; min-width: 220px; padding: 6px; color: var(--lg-text); }
.lg-menu__panel[hidden] { display: none; }
.lg-menu__panel .lg-surface__tint { background: rgb(255 255 255 / 0.55); }
.lg-menu__items { position: relative; z-index: 2; display: flex; flex-direction: column; }
.lg-menu__items > button, .lg-menu__copy > span { display: flex; align-items: center; justify-content: space-between; gap: 24px; height: 32px; padding: 0 12px; border: 0; border-radius: var(--lg-radius-sm);
  background: transparent; color: inherit; font: inherit; font-size: 14px; text-align: left; white-space: nowrap; cursor: default; }
.lg-menu__items > button:focus-visible { outline: none; }
.lg-menu__items > hr, .lg-menu__copy > hr { width: calc(100% - 24px); height: 1px; margin: 4px 12px; border: 0; background: rgb(0 0 0 / 0.1); }
.lg-menu__items kbd, .lg-menu__copy kbd { font: inherit; font-size: 12px; opacity: 0.6; }
.lg-menu__copy { position: absolute; inset: 6px; z-index: 1; display: flex; flex-direction: column; pointer-events: none; background: var(--lg-accent); color: #ffffff; border-radius: var(--lg-radius-sm); }
.lg-menu__copy > hr { opacity: 0; }
.lg-menu__panel .lg-lens-shadow { z-index: 1; box-shadow: none; }

/* toast */
.lg-toast-region { position: fixed; top: var(--lg-toast-top, 16px); left: 50%; z-index: 1000; display: flex; flex-direction: column; align-items: center; gap: 8px; transform: translateX(-50%); pointer-events: none; }
.lg-toast-region--local { position: absolute; }
lg-toast { position: relative; isolation: isolate; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 20px 0 14px; color: var(--lg-on-glass); font-size: 14px; font-weight: 500; pointer-events: auto; }
lg-toast[tone="light"] { color: var(--lg-text); }
lg-toast[tone="light"] .lg-surface__tint { background: var(--lg-tint-strong); }
.lg-toast__icon, .lg-toast__text { position: relative; z-index: 1; display: inline-flex; }
.lg-toast__icon svg { width: 20px; height: 20px; }

/* dock */
lg-dock { position: relative; isolation: isolate; display: inline-flex; padding: 8px; }
.lg-dock__items { position: relative; z-index: 1; display: flex; gap: 8px; padding: 4px; }
.lg-dock__items > * { flex: none; }
lg-dock .lg-lens-shadow { z-index: 2; box-shadow: var(--lg-shadow-2); }

/* Interaction feedback stays outside the displacement map cache. */
lg-segmented, lg-navbar, lg-slide-confirm { touch-action: pan-y pinch-zoom; user-select: none; -webkit-user-select: none; }
lg-navbar > a { -webkit-user-drag: none; }
.lg-press-light { position: absolute; inset: 0; border-radius: inherit; corner-shape: inherit; opacity: 0; transition: opacity .24s;
  background: radial-gradient(circle 80px at var(--lx,50%) var(--ly,50%), rgb(255 255 255 / 48%), transparent); }
:is(.lg-button__el,.lg-task):active .lg-press-light { opacity: 1; transition-duration: .04s; }
[data-lg-ink="dark"] { --lg-on-glass: #111; --lg-tint: rgb(255 255 255 / 48%); }
[data-lg-ink="light"] { --lg-on-glass: white; --lg-tint: rgb(0 0 0 / 45%); }
[data-lg-ink] > .lg-surface .lg-surface__tint { transition: background-color .22s; }

/* New controls use a native continuous corner where available, square elsewhere. */
:is(lg-action-button,lg-slide-confirm,lg-sheet,lg-popover), .lg-task, .lg-task *, .lg-overlay, .lg-overlay * { box-sizing: border-box; }
.lg-contour, lg-segmented:not(.squircle), lg-segmented:not(.squircle) .lg-seg__option,
lg-navbar:not(.squircle) > :is(button,a), .lg-button__el:not(.squircle) { border-radius: 0; }
lg-switch .lg-contour { --lg-corner: 12px; }
lg-segmented .lg-contour { --lg-corner: 14px; }
@supports (corner-shape: squircle) {
  .lg-contour, lg-segmented:not(.squircle), lg-navbar:not(.squircle) > :is(button,a), .lg-button__el:not(.squircle) { border-radius: var(--lg-corner, 20px); corner-shape: squircle; }
}
lg-action-button, lg-slide-confirm { position: relative; display: inline-flex; max-width: 100%; vertical-align: middle; --lg-action: #064fdf; }
.lg-task { display: flex; position: relative; isolation: isolate; align-items: center; padding: 0; gap: 8px; margin: 0;
  border: none; background: transparent; color: white; font: inherit; font-size: 15px; font-weight: 600; line-height: 1.3;
  cursor: pointer; direction: ltr; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
.lg-task:focus-visible, .lg-sheet__handle:focus-visible { outline: 2px solid var(--lg-focus); outline-offset: 3px; }
.lg-task[aria-disabled=true] { cursor: default; }
.lg-task:disabled { opacity: .5; }
.lg-task__status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.lg-task__body, .lg-task__drop { position: relative; display: grid; place-items: center; min-height: 48px; }
.lg-task__body { min-width: 96px; padding: 0 20px; }
.lg-task__drop { flex: 0 0 48px; }
.lg-task__bridge { position: absolute; top: 0; left: -28px; width: 48px; height: 48px; background: var(--lg-action); transform: scaleY(0);
  clip-path: path('M0 0 C20 0 16 15 24 15 S28 0 48 0 V48 C28 48 32 33 24 33 S20 48 0 48 Z'); }
.lg-task__label { position: relative; overflow-wrap: anywhere; }
.lg-task__mark { position: relative; display: grid; place-items: center; width: 24px; height: 24px; pointer-events: none; }
.lg-task__mark svg { width: 21px; height: 21px; }
.lg-task .lg-surface__tint { background: color-mix(in srgb, var(--lg-action) 84%, transparent); }
[data-state=pending] .lg-task__mark::before { content: ''; width: 18px; height: 18px; box-sizing: border-box; border: 2px solid; border-right-color: transparent; border-radius: 50%; animation: lg-turn .7s linear infinite; }
@keyframes lg-turn { to { rotate: 360deg; } }
lg-slide-confirm { width: 300px; --lg-corner: 22px; }
lg-slide-confirm .lg-task { display: block; width: 100%; height: 56px; color: #111; cursor: grab; }
lg-slide-confirm[dragging] .lg-task { cursor: grabbing; }
.lg-confirm__track, .lg-confirm__ink { position: absolute; inset: 0; display: grid; place-items: center; padding: 0 20px 0 56px; overflow: hidden; background: #eee; }
.lg-confirm__track .lg-task__label { max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lg-confirm__fill { position: absolute; inset: 0; background: var(--lg-action); transform: translateX(calc(var(--lg-travel,28px) - 100%)); }
.lg-confirm__ink { background: transparent; color: white; clip-path: inset(0 calc(100% - var(--lg-travel,28px)) 0 0); }
.lg-confirm__copy { background: #fff; }
lg-slide-confirm:is([data-state=pending],[data-state=success]) .lg-confirm__ink { display: none; }
.lg-confirm__track:not(.lg-confirm__copy) { transition: left .32s cubic-bezier(.2,.85,.25,1); left: 0; }
lg-slide-confirm[data-state=success] .lg-confirm__track:not(.lg-confirm__copy) { left: 28%; }
lg-slide-confirm .lg-confirm__fill { opacity: var(--lg-filled,0); }
lg-slide-confirm:is([data-state=pending],[data-state=success]) .lg-confirm__fill { display: none; }
lg-slide-confirm .lg-corner { z-index: 1; }
lg-slide-confirm .lg-lens-shadow { opacity: 1; background: rgb(255 255 255 / 35%); box-shadow: var(--lg-shadow-2), inset 0 0 0 1px rgb(255 255 255 / 60%); }
lg-slide-confirm .lg-task__mark { position: absolute; z-index: 3; top: 16px; left: calc(var(--lg-travel,28px) - 12px); color: #111; }
lg-slide-confirm:is([data-state=pending],[data-state=success]) .lg-confirm__track:not(.lg-confirm__copy) { color: white; padding: 0 56px 0 16px; background: var(--lg-action); }
lg-slide-confirm:is([data-state=pending],[data-state=success]) .lg-confirm__copy { color: transparent; background: var(--lg-action); }
lg-slide-confirm:is([data-state=idle],[data-state=error]) .lg-task__mark { opacity: calc(1 - var(--lg-filled,0)); }
lg-slide-confirm:is([data-state=pending],[data-state=success]) .lg-task__mark { color: white; }
lg-slide-confirm:is([data-state=pending],[data-state=success]) .lg-lens-shadow { background: rgb(0 0 0 / 12%); }

/* Floating surfaces */
lg-sheet, lg-popover { display: contents; }
.lg-overlay { position: fixed; inset: auto; margin: 0; padding: 0; border: 0; background: transparent; overflow: hidden;
  color: var(--lg-text); font: inherit; isolation: isolate; outline: none; --lg-corner: 26px; box-shadow: 0 16px 48px rgb(0 0 0 / 22%); }
.lg-overlay > .lg-surface .lg-surface__tint { background: color-mix(in srgb, var(--lg-surface) 78%, transparent); }
lg-popover > .lg-overlay { backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }
.lg-overlay__body { position: relative; overflow: auto; overscroll-behavior: contain; padding: 22px; overflow-wrap: anywhere; }
lg-popover > .lg-overlay { width: min(var(--lg-popover-width,320px),100vw - 24px); z-index: 1000; }
lg-sheet > .lg-overlay { left: 50%; translate: -50% 0; bottom: 0; width: min(var(--lg-sheet-width,560px),100%); max-height: none; max-width: none; border-bottom-left-radius: 0; border-bottom-right-radius: 0; }
lg-sheet > .lg-overlay::backdrop { background: rgb(0 0 0 / 34%); }
html:has(lg-sheet > dialog[open]) { overflow: hidden; }
lg-sheet > .lg-overlay > .lg-overlay__body { padding-top: 4px; padding-bottom: calc(24px + env(safe-area-inset-bottom)); }
.lg-sheet__handle { z-index: 1; display: grid; place-items: center; position: relative; width: 100%; height: 44px; padding: 0; border: 0; background: transparent; color: inherit; cursor: ns-resize; touch-action: none; }
.lg-sheet__handle:focus-visible { outline-offset: -4px; }
.lg-sheet__handle::after { content: ''; width: 44px; height: 4px; background: currentColor; opacity: .42; }
@media (prefers-reduced-motion: reduce) {
  .lg-task__mark::before { animation: none !important; }
  .lg-confirm__track:not(.lg-confirm__copy), .lg-press-light, [data-lg-ink] > .lg-surface .lg-surface__tint { transition: none !important; }
}
@media (prefers-reduced-transparency: reduce) {
  .lg-task .lg-surface__tint { background: var(--lg-action); }
  .lg-overlay > .lg-surface .lg-surface__tint { background: var(--lg-surface); }
}

/* lens (magnifier) */
lg-lens { position: relative; display: block; overflow: hidden; touch-action: none; }
.lg-lens__content { position: relative; background: var(--lg-surface); will-change: filter; }
lg-lens .lg-lens-shadow { z-index: 2; opacity: 1; }

@media (prefers-reduced-transparency: reduce) {
  .lg-surface__tint { background: rgb(255 255 255 / 0.85); }
  lg-button, lg-panel, lg-navbar, lg-menubar, lg-toast { color: var(--lg-text); }
}
`;

let styled = false;
function injectStyles() {
  if (styled || typeof document === 'undefined') return;
  styled = true;
  if (document.getElementById('liquid-glass-components')) return;
  const style = document.createElement('style');
  style.id = 'liquid-glass-components';
  style.textContent = CSS;
  document.head.prepend(style); // first, so page styles win at equal specificity
}

/* ------------------------------------------------------------------------------------------------ */
/* Helpers                                                                                            */
/* ------------------------------------------------------------------------------------------------ */

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function el(tag, className, attrs) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
  return n;
}

function place(node, x, y, w, h, r) {
  node.style.width = `${w}px`;
  node.style.height = `${h}px`;
  if (!node.matches('.squircle, .lg-contour')) node.style.borderRadius = `${r}px`;
  node.style.transform = `translate(${x}px, ${y}px)`;
}

// A native corner belongs to a box, while the refracted copy can be much larger.
// Keep only the decorative pixels inside that box, never the controls or shadow.
function cornerFrame(owner, copy, shadow) {
  const useDefault = owner.matches('lg-button,lg-navbar,lg-segmented,lg-switch') && !owner.matches('.squircle,[radius]');
  const shape = useDefault || owner.matches('lg-action-button,lg-slide-confirm,lg-sheet,lg-popover') ? 'lg-contour' : 'squircle';
  if (shape === 'squircle' && !owner.classList.contains(shape)) return null;
  const frame = el('span', 'lg-corner ' + shape, { 'aria-hidden': 'true' });
  shadow.classList.add(shape);
  copy.replaceWith(frame);
  frame.append(copy);
  return frame;
}

function glassShape(frame) {
  return frame ? { cornerFrame: frame } : { clip: true };
}

// Position the glass window and cancel its offset on the image or text under it.
function positionFrame(frame, x, y, w, h, width, height, padding = 0) {
  place(frame, x + padding, y + padding, w, h, 0);
  const copy = frame.firstChild;
  copy.style.inset = `${-y}px ${w + x - width}px ${h + y - height}px ${-x}px`;
}

// Optics attributes: refraction, bezel, curvature, ior, chroma, blur, specular, specular-width, light-angle.
const OPTIC_ATTRS = { refraction: 'refraction', bezel: 'bezel', curvature: 'curvature', ior: 'ior', chroma: 'chroma', blur: 'blur', specular: 'specular', 'specular-width': 'specularWidth', 'light-angle': 'lightAngle' };
function optics(host, defaults) {
  const out = { ...defaults };
  for (const [attr, key] of Object.entries(OPTIC_ATTRS)) {
    const v = host.getAttribute(attr);
    if (v !== null && v !== '' && !Number.isNaN(Number(v))) out[key] = Number(v);
  }
  return out;
}

function radiusOf(host, fallback) {
  const v = host.getAttribute('radius');
  if (v === 'capsule') return Infinity;
  return v !== null && !Number.isNaN(Number(v)) ? Number(v) : fallback;
}

// Chroma sums three channel passes in premultiplied space; on a translucent copy that over-counts
// alpha, so glass over a transparent surface drops the fringe.
function isOpaque(node) {
  const bg = getComputedStyle(node).backgroundColor;
  if (!bg || bg === 'transparent') return false;
  const m = bg.match(/rgba?\(([^)]+)\)/);
  if (!m) return true;
  const parts = m[1].split(/[\s,/]+/).filter(Boolean);
  return parts.length < 4 || parseFloat(parts[3]) >= 1;
}

const ICONS = {
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
};
function icon(name) {
  const body = ICONS[name];
  if (!body) return name ?? ''; // allow raw SVG markup
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

/* ------------------------------------------------------------------------------------------------ */
/* Surface: glass body that refracts what is behind it                                                */
/* ------------------------------------------------------------------------------------------------ */

function resolveBackdrop(host) {
  const selector = host.getAttribute('backdrop');
  if (selector === 'none') return null;
  if (selector) return document.querySelector(selector);
  const scope = host.parentElement?.closest('[data-lg-backdrop]');
  if (!scope) return null;
  const inner = scope.getAttribute('data-lg-backdrop');
  return inner ? scope.querySelector(inner) : scope;
}

// Reuse the image the browser selected, including <picture> and responsive sources.
// Cloning src/srcset before layout can start downloads even for offscreen lazy images.
function cloneBackdrop(source) {
  let copy;
  if (source instanceof HTMLImageElement) {
    copy = new Image();
    copy.alt = '';
    if (source.crossOrigin !== null) copy.crossOrigin = source.crossOrigin;
    copy.referrerPolicy = source.referrerPolicy;
    const cs = getComputedStyle(source);
    copy.style.objectFit = cs.objectFit;
    copy.style.objectPosition = cs.objectPosition;
  } else {
    copy = document.createElement('span');
    const cs = getComputedStyle(source);
    for (const k of ['backgroundColor', 'backgroundImage', 'backgroundSize', 'backgroundPosition', 'backgroundRepeat', 'backgroundOrigin', 'backgroundClip']) {
      copy.style[k] = cs[k];
    }
  }
  copy.classList.add('lg-surface__copy');
  copy.setAttribute('aria-hidden', 'true');
  return copy;
}

// Sample only the image the developer opted into. No DOM screenshots or
// network requests. Keep the last tone through the middle brightness band.
function imageInk(image, copy, box, rect, previous) {
  if (!image.naturalWidth || !rect.width || !rect.height) return null;
  const { objectFit, objectPosition } = copy.style;
  const iw = image.naturalWidth;
  const ih = image.naturalHeight;
  const sx = rect.width/iw;
  const sy = rect.height/ih;
  const scale = objectFit === 'cover' ? Math.max(sx,sy) : objectFit === 'contain' ? Math.min(sx,sy)
    : objectFit === 'none' ? 1 : objectFit === 'scale-down' ? Math.min(1,sx,sy) : null;
  const w = scale ? iw*scale : rect.width;
  const h = scale ? ih*scale : rect.height;
  const offset = (v, span) => v.endsWith('%') ? parseFloat(v)*span/100 : parseFloat(v);
  const [x, y] = objectPosition.split(' ');
  const left = rect.left + offset(x, rect.width-w);
  const top = rect.top + offset(y, rect.height-h);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 6;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(image, (box.left-left)*iw/w, (box.top-top)*ih/h, box.width*iw/w, box.height*ih/h, 0,0,6,6);
  const pixels = ctx.getImageData(0,0,6,6).data;
  let sum = 0;
  let weight = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    sum += (0.213*pixels[i] + 0.715*pixels[i+1] + 0.072*pixels[i+2]) * pixels[i+3];
    weight += pixels[i+3];
  }
  if (!weight) return null;
  return sum/weight > (previous === 'dark' ? 115 : previous === 'light' ? 145 : 130) ? 'dark' : 'light';
}

const surfaces = new Set();

// Measure every surface before writing to any: interleaved reads and writes would force one layout
// per surface instead of one for the whole batch.
function syncAll(list) {
  if (!list.length) return;
  const page = readPage();
  // Controls over the same backdrop share one measurement per batch.
  const backdrops = list.length > 1 ? new Map() : null;
  const metrics = list.map((s) => s.measure(page, backdrops));
  list.forEach((s, i) => s.apply(metrics[i]));
}

// The page's own size, without content that overflows it, and the side it scrolls towards.
function readPage() {
  const d = document.documentElement;
  return {
    viewport: d.clientWidth,
    width: Math.max(d.clientWidth, d.offsetWidth),
    height: Math.max(d.clientHeight, d.offsetHeight),
    rtl: getComputedStyle(d).direction === 'rtl',
  };
}

// Glass bleed and press transforms can extend the scrollable area at the page's right edge (left
// in RTL) or bottom. The guard covers both kinds of overhang. Near a scrollable edge
// the surface is pulled in to end at the page edge and clipped there, so only what lies outside the
// page is cut. Clipping is per axis, so on the opposite side, which never scrolls, the surface is
// pushed out by SHADOW_ROOM to keep the shadow whole. The --lg-edge-* insets move the surface box;
// its children are offset back by the same amounts and keep their place and size.
const SHADOW_ROOM = 64;
function edgeInsets(rect, bleed, guard, page) {
  const near = (room) => room >= 0 && room < guard;
  const e = { t: 0, r: 0, b: 0, l: 0, x: false, y: false };
  const side = page.rtl ? rect.left + scrollX - (page.viewport - page.width) : page.width - rect.right - scrollX;
  if (near(side)) {
    e.x = true;
    if (page.rtl) [e.l, e.r] = [bleed - side, -SHADOW_ROOM];
    else [e.l, e.r] = [-SHADOW_ROOM, bleed - side];
  }
  const bottom = page.height - rect.bottom - scrollY;
  if (near(bottom)) [e.y, e.t, e.b] = [true, -SHADOW_ROOM, bleed - bottom];
  return e;
}

let syncFrame = 0;
let syncEveryHost = false;
function requestSync(event) {
  // Initial layout, image loads and resize still have to update page-edge guards
  // everywhere, even when a scroll was already queued for this frame.
  if (event?.type !== 'scroll') syncEveryHost = true;
  if (syncFrame) return;
  syncFrame = requestAnimationFrame(() => {
    syncFrame = 0;
    const list = [...surfaces];
    const all = syncEveryHost;
    syncEveryHost = false;
    syncAll(all ? list : list.filter(s => !s.offscreen));
  });
}

// Warm up surfaces before they enter the viewport, including after a jump to
// an anchor. Until the first notification, measure them normally.
let visibility;
function trackVisibility(entries) {
  const entering = [];
  for (const entry of entries) {
    const surface = observed.get(entry.target);
    if (!surface) continue;
    if (surface.offscreen && entry.isIntersecting) entering.push(surface);
    surface.offscreen = !entry.isIntersecting;
  }
  syncAll(entering);
}

// One observer for every host, so hosts resized in the same frame are synced as one batch. It
// watches the border box, which is what offsetWidth / offsetHeight measure; its first notification
// also draws a surface attached too late for the next frame's batch (e.g. inside another
// requestAnimationFrame callback) before that frame is painted.
// Created on first use: ResizeObserver does not exist on a server.
const observed = new WeakMap(); // host -> Surface
let resizer = null;
function observeHost(surface) {
  if (!surfaces.size) {
    window.addEventListener('scroll', requestSync, { capture: true, passive: true });
    window.addEventListener('resize', requestSync);
  }
  surfaces.add(surface);
  resizer ??= new ResizeObserver((entries) => syncAll(entries.map((e) => observed.get(e.target)).filter(Boolean)));
  observed.set(surface.host, surface);
  if (typeof IntersectionObserver !== 'undefined') {
    visibility ??= new IntersectionObserver(trackVisibility, { rootMargin: '256px' });
    visibility.observe(surface.host);
  }
  resizer.observe(surface.host, { box: 'border-box' });
}
function unobserveHost(surface) {
  observed.delete(surface.host);
  visibility?.unobserve(surface.host);
  surface.offscreen = false;
  resizer?.unobserve(surface.host);
  surfaces.delete(surface);
  if (!surfaces.size) {
    window.removeEventListener('scroll', requestSync, true);
    window.removeEventListener('resize', requestSync);
  }
}

/**
 * Glass body for `host` (which must be position: relative). Modes:
 *   copy     — an aligned copy of the backdrop image, refracted with filter: url(). Every engine.
 *   backdrop — backdrop-filter: url(). Chromium only.
 *   fallback — backdrop-filter blur, for WebKit/Gecko with no known backdrop.
 */
const ZERO_DELTA = Object.freeze({ x: 0, y: 0, w: 0, h: 0 });

class Surface {
  constructor(host, { radius = 16, bleed = 16, optics: o = {}, owner = host, transformPress = false } = {}) {
    this.host = host;
    this.owner = owner; // element carrying the backdrop attribute
    this.radius = radius;
    this.baseBleed = bleed;
    this.bleed = bleed;
    this.pressTransform = !!transformPress;
    this.pressLayer = null;
    this.optics = o;
    this.delta = { x: 0, y: 0, w: 0, h: 0 };
    this.root = el('span', 'lg-surface', { 'aria-hidden': 'true' });
    this.root.style.setProperty('--lg-bleed', `${bleed}px`);
    this.edgeKey = '';
    this.transformKey = '';
    this.shadow = el('span', 'lg-surface__shadow');
    this.layer = el('span', 'lg-surface__glass');
    this.tint = el('span', 'lg-surface__tint');
    this.root.append(this.shadow, this.layer, this.tint);
    this.corner = cornerFrame(owner, this.layer, this.shadow);
    if (this.corner) this.tint.classList.add(this.corner.classList.contains('lg-contour') ? 'lg-contour' : 'squircle');
    host.prepend(this.root);
  }

  attach() {
    // WebKit can retain an inline host's initial scroll overflow after the
    // surface shrinks. Confine the bleed until the first batch measures the
    // page edges. The inverse child insets keep the optical copy aligned.
    const { bleed } = this;
    this.setEdge({ t: bleed, r: bleed, b: bleed, l: bleed, x: true, y: true });

    // Queued before createGlass() queues its first flush (frame callbacks run in order), so the glass
    // gets its geometry from this batch and never flushes with the defaults.
    requestSync();
    this.source = resolveBackdrop(this.owner);
    if (this.source) {
      this.mode = 'copy';
      this.copy = cloneBackdrop(this.source);
      this.layer.replaceChildren(this.copy);
      this.glass = createGlass(this.layer, { ...this.optics, ...glassShape(this.corner) });
      if (this.source instanceof HTMLImageElement) {
        this.syncImage = () => {
          const src = this.source.currentSrc || this.source.src;
          if (src && src !== this.copy.src) {
            this.copy.src = src;
            this.toneKey = this.unreadable = null;
          }
          requestSync();
        };
        this.source.addEventListener('load', this.syncImage);
        if (this.source.complete && this.source.naturalWidth) this.syncImage();
      }
    } else if (engine === 'blink') {
      this.mode = 'backdrop';
      if (!this.corner) this.layer.classList.add('lg-surface__glass--backdrop');
      this.glass = createGlass(this.layer, { ...this.optics, chroma: 0, mode: 'backdrop',
        ...(this.corner ? { cornerFrame: this.corner } : { fit: true }) });
    } else {
      this.mode = 'fallback';
      this.layer.classList.add('lg-surface__glass--fallback');
    }
    // Composite press deformation on a host-sized layer while the outer surface clips at the page edge.
    if (this.pressTransform && this.mode !== 'copy') {
      this.pressLayer = el('span', 'lg-surface__press');
      this.pressLayer.append(this.shadow, this.corner ?? this.layer, this.tint);
      this.root.append(this.pressLayer);
    }
    this.bleed = this.pressLayer ? 0 : this.baseBleed;
    this.root.style.setProperty('--lg-bleed', `${this.bleed}px`);
    observeHost(this);
  }

  detach() {
    this.glass?.destroy();
    this.glass = null;
    if (this.syncImage) {
      this.source.removeEventListener('load', this.syncImage);
      this.syncImage = null;
    }
    clearTimeout(this.sampleTimer);
    this.sampleTimer = this.toneKey = null;
    if (this.autoInk) this.owner.removeAttribute('data-lg-ink');
    unobserveHost(this);
    this.layer.classList.remove('lg-surface__glass--backdrop', 'lg-surface__glass--fallback');
    this.layer.removeAttribute('style');
    this.layer.replaceChildren();
    this.copy = null;
    this.mode = null;
    if (this.pressLayer) {
      this.root.replaceChildren(this.shadow, this.corner ?? this.layer, this.tint);
      this.pressLayer = null;
    }
    this.bleed = this.baseBleed;
    this.root.style.setProperty('--lg-bleed', `${this.baseBleed}px`);
    this.transformKey = '';
    this.lastKey = this.alignKey = null;
    this.setEdge(null);
  }

  /** Grow/shift the glass relative to the host box (press squish, open animations). */
  setDelta(d) {
    Object.assign(this.delta, d);
    if (this.mode) this.update();
  }

  update() {
    this.apply(this.measure());
  }

  /** Read the layout this surface depends on, without writing anything. */
  measure(page = readPage(), backdrops) {
    const W = this.host.offsetWidth;
    const H = this.host.offsetHeight;
    if (!W || !H) return null;
    const box = this.host.getBoundingClientRect();
    const m = { W, H, box, edge: edgeInsets(box, this.bleed, this.baseBleed, page) };
    // Nothing apply() writes moves the layer (place() sizes the shadow and tint; the glass sets the
    // layer's filter and clip-path; edge insets are offset on the layer), so these read the same as
    // they did after the writes.
    if (this.mode === 'copy') {
      m.layer = this.layer.getBoundingClientRect();
      m.source = backdrops?.get(this.source);
      if (!m.source) {
        m.source = this.source.getBoundingClientRect();
        backdrops?.set(this.source, m.source);
      }
    }
    return m;
  }

  // Surfaces away from the page edges keep no inline insets or clipping at all.
  setEdge(e) {
    const key = e && (e.x || e.y) ? `${e.t}|${e.r}|${e.b}|${e.l}|${e.x}|${e.y}` : '';
    if (key === this.edgeKey) return;
    this.edgeKey = key;
    const s = this.root.style;
    for (const k of ['t', 'r', 'b', 'l']) {
      if (key) s.setProperty(`--lg-edge-${k}`, `${e[k]}px`);
      else s.removeProperty(`--lg-edge-${k}`);
    }
    s.overflowX = key && e.x ? 'clip' : '';
    s.overflowY = key && e.y ? 'clip' : '';
  }

  /** Write the geometry from measure(). Unchanged values are not written. */
  apply(m) {
    if (!m) return;
    const { W, H } = m;
    this.setEdge(m.edge);
    let d = this.delta;
    if (this.pressLayer) {
      const sx = Math.max(1, W + d.w) / W;
      const sy = Math.max(1, H + d.h) / H;
      const tx = d.x + d.w / 2;
      const ty = d.y + d.h / 2;
      const nextTransform = d.x || d.y || d.w || d.h ? `translate(${tx}px, ${ty}px) scale(${sx}, ${sy})` : '';
      if (nextTransform !== this.transformKey) {
        this.transformKey = nextTransform;
        this.pressLayer.style.transform = nextTransform;
      }
      d = ZERO_DELTA;
    }
    const x = this.bleed + d.x;
    const y = this.bleed + d.y;
    const w = Math.max(1, W + d.w);
    const h = Math.max(1, H + d.h);
    const r = Math.min(this.radius, w / 2, h / 2);
    const mapR = Math.min(this.radius, W / 2, H / 2);
    const key = `${x}|${y}|${w}|${h}|${r}|${W}|${H}|${mapR}`;
    if (key !== this.lastKey) {
      this.lastKey = key;
      place(this.shadow, x, y, w, h, r);
      place(this.tint, x, y, w, h, r);
      if (this.corner) positionFrame(this.corner, x, y, w, h, W + 2 * this.bleed, H + 2 * this.bleed);
      const geometry = { width: w, height: h, radius: r, mapWidth: W, mapHeight: H, mapRadius: mapR };
      if (!this.corner && this.mode !== 'copy') {
        place(this.layer, x, y, w, h, r);
        this.glass?.update(geometry);
      } else this.glass?.update({ x, y, ...geometry });
    }
    if (this.mode === 'copy') {
      this.align(m.layer, m.source);
      if (this.owner.getAttribute('tone') === 'auto' && this.source instanceof HTMLImageElement && !this.unreadable) {
        const key = [m.box.left-m.source.left, m.box.top-m.source.top, W, H, m.source.width, m.source.height].join('|');
        this.sampleBox = m;
        if (key !== this.toneKey && !this.sampleTimer) {
          this.sampleTimer = setTimeout(() => {
            this.sampleTimer = null;
            const { box, source } = this.sampleBox;
            try {
              const ink = imageInk(this.source, this.copy, box, source, this.autoInk);
              this.autoInk = ink;
              if (ink) this.owner.dataset.lgInk = ink;
              else this.owner.removeAttribute('data-lg-ink');
              this.toneKey = key;
            } catch {
              // A tainted canvas must never make a cross-origin photo unusable.
              this.unreadable = true;
              this.owner.removeAttribute('data-lg-ink');
            }
          }, 100);
        }
      }
    }
  }

  // Keep the backdrop copy registered with the real backdrop. Scrolling usually moves both together,
  // so most calls change nothing and write nothing.
  align(lr, sr) {
    const key = `${sr.width}|${sr.height}|${sr.left - lr.left}|${sr.top - lr.top}`;
    if (key === this.alignKey) return;
    this.alignKey = key;
    this.copy.style.width = `${sr.width}px`;
    this.copy.style.height = `${sr.height}px`;
    this.copy.style.transform = `translate(${sr.left - lr.left}px, ${sr.top - lr.top}px)`;
  }
}

/* ------------------------------------------------------------------------------------------------ */
/* Base element                                                                                       */
/* ------------------------------------------------------------------------------------------------ */

// Importing on a server (SSR) must not crash: HTMLElement only exists in the browser.
const Base = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

class LgElement extends Base {
  connectedCallback() {
    injectStyles();
    if (!this._built) {
      this._built = true;
      this.build();
    }
    this.attach();
  }
  disconnectedCallback() {
    this.detach();
  }
  build() {}
  attach() {}
  detach() {}
}

// Capture only after directional intent, leaving taps, links and vertical
// scrolling native. A cancelled drag must never be followed by activation.
function dragGesture(target, axis, start) {
  let active = null;
  let suppress = false;
  target.addEventListener('click', (e) => {
    if (!suppress || !e.detail) return;
    suppress = false;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  target.addEventListener('pointerdown', (down) => {
    if (active || down.button !== 0 || !down.isPrimary) return;
    suppress = false;
    const action = start(down);
    if (!action) return;
    const controller = new AbortController();
    const options = { signal: controller.signal, capture: true };
    const id = down.pointerId;
    let moved = false;
    function finish(event, cancelled) {
      if (event && event.pointerId !== id) return;
      controller.abort();
      active = null;
      if (target.hasPointerCapture(id)) target.releasePointerCapture(id);
      suppress = moved || cancelled;
      action.end(cancelled ? null : event, moved);
    }
    active = () => finish(null, true);
    window.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      const dx = Math.abs(e.clientX - down.clientX);
      const dy = Math.abs(e.clientY - down.clientY);
      if (!moved) {
        if (Math.max(dx, dy) < 5) return;
        if (axis === 'x' ? dy > dx : dx > dy) return finish(e, true);
        moved = true;
        target.setPointerCapture(id);
      }
      action.move(e);
    }, options);
    window.addEventListener('pointerup', (e) => finish(e, false), options);
    window.addEventListener('pointercancel', (e) => finish(e, true), options);
    target.addEventListener('lostpointercapture', (e) => {
      if (moved && e.target === target) finish(e, true);
    }, options);
    window.addEventListener('blur', active, { signal: controller.signal });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') finish(null, true);
    }, options);
  });
  return () => active?.();
}

// Physical order keeps unequal label widths and right-to-left layouts aligned.
function followOptions(host, options, current, commit) {
  host.lift = createSpring(0, (p) => {
    host.raised = p;
    host.render();
  });
  host.raised = 0;
  host.addEventListener('dragstart', (e) => e.preventDefault());
  return dragGesture(host, 'x', (down) => {
    if (down.metaKey || down.ctrlKey || down.altKey || down.shiftKey) return;
    const items = options.filter((item) => !item.disabled).sort((a, b) => a.offsetLeft - b.offsetLeft);
    const hit = items.find((item) => item.contains(down.target));
    if (!hit) return;
    const box = host.getBoundingClientRect();
    const point = (e) => (e.clientX - box.left) * host.offsetWidth / box.width;
    const center = (item) => item.offsetLeft + item.offsetWidth / 2;
    const nearest = (x) => items.reduce((a, b) => Math.abs(center(a) - x) < Math.abs(center(b) - x) ? a : b);
    host.dragging = true;
    host.lift.set(1);
    return {
      move(e) {
        const x = point(e);
        const dest = nearest(x);
        host.xs.set(clamp(x - dest.offsetWidth / 2, items[0].offsetLeft, items.at(-1).offsetLeft));
      },
      end(e, moved) {
        host.dragging = false;
        host.lift.set(0);
        if (e && moved) commit(options.indexOf(nearest(point(e))));
        else host.xs.set(options[current()]?.offsetLeft ?? 0);
      },
    };
  });
}

function lensWidth(items, x) {
  const ordered = items[0].offsetLeft > items.at(-1).offsetLeft ? [...items].reverse() : items;
  const right = ordered.findIndex((el) => el.offsetLeft >= x);
  if (right <= 0) return ordered[right === 0 ? 0 : ordered.length - 1].offsetWidth;
  const a = ordered[right - 1];
  const b = ordered[right];
  return lerp(a.offsetWidth, b.offsetWidth, (x - a.offsetLeft) / (b.offsetLeft - a.offsetLeft || 1));
}

// A signed impulse on takeoff and braking. Use a fixed map during the stretch.
function movingLens(host, items) {
  const first = items[0];
  const impulse = Math.tanh(host.acceleration / 30000);
  const stretch = host.raised * 7 + Math.min(8, Math.abs(host.v) * 0.009) + impulse * 6;
  const w = lensWidth(items, host.x) + stretch;
  const h = first.offsetHeight + host.raised * 6 - stretch * 0.23;
  const left = host.x - stretch / 2 - 2.5 * impulse;
  return { w, h, left, top: first.offsetTop + (first.offsetHeight - h) / 2 };
}

function pressLight(button, tint) {
  const light = el('span', 'lg-press-light', { 'aria-hidden': 'true' });
  tint.append(light);
  const point = (e) => {
    const box = button.getBoundingClientRect();
    light.style.setProperty('--lx', (e.clientX - box.left) + 'px');
    light.style.setProperty('--ly', (e.clientY - box.top) + 'px');
  };
  button.addEventListener('pointerdown', point);
  button.addEventListener('pointermove', (e) => { if (e.buttons) point(e); });
  button.addEventListener('keydown', () => light.removeAttribute('style'));
}

// A native element that follows the pointer press: returns a spring 0..1.
function pressSpring(target, onUpdate) {
  const spring = createSpring(0, onUpdate, { stiffness: 600, damping: 36 });
  target.addEventListener('pointerdown', () => spring.set(1));
  target.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') spring.set(1);
  });
  target.addEventListener('keyup', () => spring.set(0));
  target.addEventListener('blur', () => spring.set(0));
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) target.addEventListener(type, () => spring.set(0));
  return spring;
}

/* ------------------------------------------------------------------------------------------------ */
/* <lg-switch>                                                                                        */
/* ------------------------------------------------------------------------------------------------ */

class LgSwitch extends LgElement {
  static formAssociated = true;
  static observedAttributes = ['checked', 'disabled', 'name', 'value'];

  constructor() {
    super();
    const internals = this.attachInternals?.();
    if (internals?.setFormValue) this._internals = internals;
  }

  formResetCallback() {
    this.checked = this._defaultChecked ?? this.hasAttribute('checked');
  }

  formDisabledCallback(disabled) {
    if (this.input) this.input.disabled = disabled;
  }

  _syncForm() {
    if (!this._internals) return;
    const val = this.checked ? (this.getAttribute('value') ?? 'on') : null;
    this._internals.setFormValue(val);
    this._internals.ariaChecked = String(this.checked);
  }

  build() {
    this._defaultChecked = this.hasAttribute('checked');
    const text = [...this.childNodes];
    const label = el('label', 'lg-switch__label');
    const control = el('span', 'lg-switch__control');
    this.control = control;
    this.input = el('input', 'lg-switch__input', { type: 'checkbox', role: 'switch' });
    this.input.checked = this.hasAttribute('checked');
    this.input.disabled = this.hasAttribute('disabled');
    for (const a of ['value', 'aria-label']) if (this.hasAttribute(a)) this.input.setAttribute(a, this.getAttribute(a));
    if (!this._internals && this.hasAttribute('name')) this.input.setAttribute('name', this.getAttribute('name'));
    this.refract = el('span', 'lg-refract', { 'aria-hidden': 'true' });
    this.refract.append(el('span', 'lg-switch__fill'));
    this.shadow = el('span', 'lg-lens-shadow', { 'aria-hidden': 'true' });
    this.thumb = el('span', 'lg-thumb', { 'aria-hidden': 'true' });
    control.append(this.input, el('span', 'lg-switch__track', { 'aria-hidden': 'true' }), this.refract, this.shadow, this.thumb);
    this.corner = cornerFrame(this, this.refract, this.shadow);
    if (this.corner) {
      const cls = this.corner.classList.contains('lg-contour') ? 'lg-contour' : 'squircle';
      this.thumb.classList.add(cls);
      control.querySelector('.lg-switch__track').classList.add(cls);
      this.refract.firstChild.classList.add(cls);
    }
    if (text.some((n) => n.textContent.trim())) {
      const span = el('span', 'lg-switch__text');
      span.append(...text);
      label.append(span);
    }
    label.append(control);
    this.replaceChildren(label);

    this.x = this.input.checked ? 1 : 0;
    this.v = 0;
    this.p = 0;
    this.impulse = 0;
    this.xs = createSpring(this.x, (val, vel, accel) => {
      this.impulse = Math.tanh(accel / 250);
      this.x = val;
      this.v = vel;
      this.render();
    }, { stiffness: 420, damping: 30 });
    this.press = pressSpring(this.input, (val) => {
      this.p = val;
      this.render();
    });
    this.input.addEventListener('change', () => {
      this.xs.set(this.input.checked ? 1 : 0);
      this._syncForm();
    });
    this._syncForm();
  }

  attach() {
    this.glass = createGlass(this.refract, { ...glassShape(this.corner), ...optics(this, { refraction: 10, bezel: 0.9, curvature: 3, chroma: isOpaque(this.refract) ? 0.2 : 0, specular: 0.7, specularWidth: 1.5 }) });
    this.render();
  }

  detach() {
    this.glass?.destroy();
    this.glass = null;
    this.press.set(0, { immediate: true });
    this.xs.set(this.xs.target, { immediate: true });
  }

  attributeChangedCallback(name) {
    if (!this.input) return;
    if (name === 'checked') {
      this.input.checked = this.hasAttribute('checked');
      this.xs.set(this.input.checked ? 1 : 0);
    } else if (name === 'disabled') {
      this.input.disabled = this.hasAttribute('disabled');
    } else if (name === 'value') {
      const v = this.getAttribute('value');
      if (v === null) this.input.removeAttribute('value');
      else this.input.setAttribute('value', v);
    } else if (name === 'name' && !this._internals) {
      const v = this.getAttribute('name');
      if (v === null) this.input.removeAttribute('name');
      else this.input.setAttribute('name', v);
    }
    this._syncForm();
  }

  get checked() {
    return this.input ? this.input.checked : this.hasAttribute('checked');
  }
  set checked(v) {
    // Set the input directly: after a click the attribute and the input can disagree, and
    // toggling an attribute to the state it already has fires no attributeChangedCallback.
    if (this.input) {
      this.input.checked = !!v;
      this.xs.set(this.input.checked ? 1 : 0);
    }
    this.toggleAttribute('checked', !!v);
    this._syncForm();
  }

  render() {
    if (!this.glass) return;
    const stretch = Math.min(10, Math.abs(this.v) * 1.25) + 3 * this.impulse;
    const w = lerp(36, 54, this.p) + stretch;
    const h = lerp(24, 36, this.p) - stretch * 0.2;
    const left = 20 + 24 * this.x - w / 2 - this.impulse;
    const top = 14 - h / 2;
    if (this.corner) positionFrame(this.corner, left + 16, top + 16, w, h, 96, 60, -16);
    this.control.style.setProperty('--lg-switch-progress', this.x.toFixed(3));
    const mapW = this.p > 0.5 ? 54 : 36;
    const mapH = this.p > 0.5 ? 36 : 24;
    this.glass.update({ x: left + 16, y: top + 16, width: w, height: h, radius: h / 2, mapWidth: mapW, mapHeight: mapH, mapRadius: mapH / 2 });
    place(this.thumb, left, top, w, h, h / 2);
    place(this.shadow, left, top, w, h, h / 2);
    this.thumb.style.opacity = String(1 - this.p);
    this.shadow.style.opacity = String(this.p);
  }
}

/* ------------------------------------------------------------------------------------------------ */
/* <lg-slider>                                                                                        */
/* ------------------------------------------------------------------------------------------------ */

class LgSlider extends LgElement {
  static formAssociated = true;
  static observedAttributes = ['value', 'disabled', 'min', 'max', 'step', 'name'];

  constructor() {
    super();
    const internals = this.attachInternals?.();
    if (internals?.setFormValue) this._internals = internals;
  }

  formResetCallback() {
    if (this.input) this.value = this._defaultValue;
  }

  formDisabledCallback(disabled) {
    if (this.input) this.input.disabled = disabled;
  }

  _syncForm() {
    if (!this._internals) return;
    this._internals.setFormValue(String(this.value));
    this._internals.ariaValueNow = String(this.value);
  }

  build() {
    this.control = el('div', 'lg-slider__control');
    this.input = el('input', 'lg-slider__input', { type: 'range' });
    for (const a of ['min', 'max', 'step']) if (this.hasAttribute(a)) this.input.setAttribute(a, this.getAttribute(a));
    if (!this._internals && this.hasAttribute('name')) this.input.setAttribute('name', this.getAttribute('name'));
    this.input.setAttribute('aria-label', this.getAttribute('label') ?? this.getAttribute('aria-label') ?? '');
    // Assigning an empty string asks the native range to pick its midpoint after min/max/step.
    this.input.value = this.getAttribute('value') ?? '';
    this._defaultValue = this.input.value;
    this.input.disabled = this.hasAttribute('disabled');
    const track = () => {
      const t = el('span', 'lg-slider__track');
      t.append(el('span', 'lg-slider__fill'));
      return t;
    };
    this.refract = el('span', 'lg-refract', { 'aria-hidden': 'true' });
    this.refract.append(track());
    this.shadow = el('span', 'lg-lens-shadow', { 'aria-hidden': 'true' });
    this.thumb = el('span', 'lg-thumb', { 'aria-hidden': 'true' });
    const visibleTrack = track();
    visibleTrack.setAttribute('aria-hidden', 'true');
    this.control.append(this.input, visibleTrack, this.refract, this.shadow, this.thumb);
    this.corner = cornerFrame(this, this.refract, this.shadow);
    if (this.corner) {
      this.thumb.classList.add('squircle');
      visibleTrack.classList.add('squircle');
      this.refract.firstChild.classList.add('squircle');
    }
    this.replaceChildren(this.control);

    this.t = this.fraction();
    this.v = 0;
    this.p = 0;
    this.ts = createSpring(this.t, (val, vel) => {
      this.t = val;
      this.v = vel;
      this.render();
    }, { stiffness: 900, damping: 50 });
    this.press = pressSpring(this.input, (val) => {
      this.p = val;
      this.render();
    });
    this.input.addEventListener('input', () => {
      this.ts.set(this.fraction());
      this._syncForm();
    });
    this.input.addEventListener('change', () => this._syncForm());
    this._syncForm();
  }

  fraction() {
    const min = Number(this.input.min || 0);
    const max = Number(this.input.max || 100);
    return clamp((this.input.valueAsNumber - min) / (max - min || 1), 0, 1);
  }

  attach() {
    // The control width is stable while dragging. Read it only after layout,
    // rather than between the spring's writes to the thumb and the glass.
    this.observer = new ResizeObserver(() => {
      this.controlWidth = this.control.clientWidth;
      this.render();
    });
    this.observer.observe(this.control);
    // Softer than the switch: the fill under the glass has to stay readable as a value.
    this.glass = createGlass(this.refract, { ...glassShape(this.corner), ...optics(this, { refraction: 6, bezel: 0.9, curvature: 3, chroma: isOpaque(this.refract) ? 0.15 : 0, specular: 0.7, specularWidth: 1.5 }) });
  }

  detach() {
    this.glass?.destroy();
    this.glass = null;
    this.press.set(0, { immediate: true });
    this.ts.set(this.ts.target, { immediate: true });
    this.controlWidth = 0;
    this.observer?.disconnect();
  }

  attributeChangedCallback(name) {
    if (!this.input) return;
    if (name === 'disabled') {
      this.input.disabled = this.hasAttribute('disabled');
      return;
    }
    if (name === 'name') {
      if (!this._internals) {
        const v = this.getAttribute('name');
        if (v === null) this.input.removeAttribute('name');
        else this.input.setAttribute('name', v);
      }
      return;
    }
    const v = this.getAttribute(name);
    if (name === 'value') this.input.value = v ?? '';
    else if (v === null) this.input.removeAttribute(name);
    else this.input.setAttribute(name, v);
    this.ts.set(this.fraction());
    this._syncForm();
  }

  get value() {
    return this.input ? this.input.valueAsNumber : Number(this.getAttribute('value'));
  }
  set value(v) {
    if (this.input) {
      this.input.value = String(v);
      this.ts.set(this.fraction());
    }
    this.setAttribute('value', String(v));
    this._syncForm();
  }

  render() {
    if (!this.glass) return;
    const width = this.controlWidth;
    if (!width) return;
    const stretch = Math.min(10, Math.abs(this.v) * 1.2);
    const w = lerp(36, 52, this.p) + stretch;
    const h = lerp(24, 34, this.p) - stretch * 0.2;
    const left = 18 + this.t * (width - 36) - w / 2;
    const top = 18 - h / 2;
    if (this.corner) positionFrame(this.corner, left + 16, top + 16, w, h, width + 32, 68, -16);
    this.control.style.setProperty('--lg-slider-progress', this.t.toFixed(4));
    const mapW = this.p > 0.5 ? 52 : 36;
    const mapH = this.p > 0.5 ? 34 : 24;
    this.glass.update({ x: left + 16, y: top + 16, width: w, height: h, radius: h / 2, mapWidth: mapW, mapHeight: mapH, mapRadius: mapH / 2 });
    place(this.thumb, left, top, w, h, h / 2);
    place(this.shadow, left, top, w, h, h / 2);
    this.thumb.style.opacity = String(1 - this.p);
    this.shadow.style.opacity = String(this.p);
  }
}

/* ------------------------------------------------------------------------------------------------ */
/* <lg-segmented>                                                                                     */
/* ------------------------------------------------------------------------------------------------ */

class LgSegmented extends LgElement {
  build() {
    this.setAttribute('role', 'radiogroup');
    if (this.hasAttribute('label')) this.setAttribute('aria-label', this.getAttribute('label'));
    this.buttons = [...this.querySelectorAll(':scope > button')];
    const copy = el('span', 'lg-refract', { 'aria-hidden': 'true' });
    for (const b of this.buttons) {
      b.type = 'button';
      b.classList.add('lg-seg__option');
      b.setAttribute('role', 'radio');
      b.addEventListener('click', () => this.select(this.buttons.indexOf(b), { emit: true }));
    }
    this.refract = copy;
    this.fillCopy();
    this.shadow = el('span', 'lg-lens-shadow', { 'aria-hidden': 'true' });
    this.append(copy, this.shadow);
    this.corner = cornerFrame(this, copy, this.shadow);
    this.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      this.select(this.index + step, { emit: true, focus: true });
    });
    const initial = this.getAttribute('value');
    let i = this.buttons.findIndex((b) => (initial !== null ? (b.value || b.textContent.trim()) === initial : b.getAttribute('aria-checked') === 'true'));
    this.index = Math.max(0, i);
    this.x = 0;
    this.v = 0;
    this.cancelDrag = followOptions(this, this.buttons, () => this.index, (i) => this.select(i, { emit: true, focus: true }));
    this.acceleration = 0;
    this.xs = createSpring(0, (val, vel, accel) => {
      this.acceleration = accel;
      this.x = val;
      this.v = vel;
      this.render();
    }, { stiffness: 380, damping: 28 });
  }

  attach() {
    // Thin bezel: the label under the glass must stay legible, only the rim should bend.
    this.glass = createGlass(this.refract, { ...glassShape(this.corner), ...optics(this, { refraction: 5, bezel: 0.35, curvature: 4, chroma: isOpaque(this.refract) ? 0.2 : 0, specular: 0.6, specularWidth: 1.5 }) });
    this.observer = new ResizeObserver(() => this.select(this.index, { immediate: true }));
    this.observer.observe(this);
    this.select(this.index, { immediate: true });
  }

  detach() {
    this.cancelDrag();
    this.xs.stop();
    this.lift.set(0, { immediate: true });
    this.glass?.destroy();
    this.glass = null;
    this.observer?.disconnect();
  }

  fillCopy() {
    this.refract.replaceChildren(
      ...this.buttons.map((b) => {
        const c = el('span', 'lg-seg__option');
        c.innerHTML = b.innerHTML;
        return c;
      }),
    );
  }

  /** Call after changing option labels so the glass copy matches again. */
  refresh() {
    this.fillCopy();
    this.select(this.index, { immediate: true });
  }

  get value() {
    const b = this.buttons?.[this.index];
    return b ? b.value || b.textContent.trim() : this.getAttribute('value');
  }
  set value(v) {
    if (!this.buttons) {
      this.setAttribute('value', String(v)); // not built yet: picked up on connect
      return;
    }
    const i = this.buttons.findIndex((b) => (b.value || b.textContent.trim()) === String(v));
    if (i >= 0) this.select(i);
  }

  select(i, { emit = false, focus = false, immediate = false } = {}) {
    const n = this.buttons.length;
    if (!n) return;
    const next = (i + n) % n;
    const changed = next !== this.index;
    this.index = next;
    this.buttons.forEach((b, j) => {
      b.setAttribute('aria-checked', String(j === next));
      b.tabIndex = j === next ? 0 : -1;
    });
    if (focus) this.buttons[next].focus();
    this.xs.set(this.buttons[next].offsetLeft, { immediate });
    if (emit && changed) this.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { value: this.value, index: next } }));
  }

  render() {
    if (!this.glass || !this.buttons.length) return;
    const first = this.buttons[0];
    const { w, h, left, top } = movingLens(this, this.buttons);
    const r = parseFloat(getComputedStyle(first).borderTopLeftRadius);
    if (this.corner) positionFrame(this.corner, left, top, w, h, this.clientWidth, this.clientHeight);
    const target = this.buttons[this.index] ?? first;
    this.glass.update({ x: left, y: top, width: w, height: h, radius: r, mapWidth: target.offsetWidth, mapHeight: first.offsetHeight, mapRadius: r });
    place(this.shadow, left, top, w, h, r);
  }
}

/* ------------------------------------------------------------------------------------------------ */
/* <lg-button>                                                                                        */
/* ------------------------------------------------------------------------------------------------ */

class LgButton extends LgElement {
  static observedAttributes = ['disabled'];

  build() {
    const href = this.getAttribute('href');
    this.button = href ? el('a', 'lg-button__el', { href }) : el('button', 'lg-button__el', { type: this.getAttribute('type') ?? 'button' });
    if (href && this.hasAttribute('target')) this.button.setAttribute('target', this.getAttribute('target'));
    if (!href) this.button.disabled = this.hasAttribute('disabled');
    if (this.hasAttribute('aria-label')) this.button.setAttribute('aria-label', this.getAttribute('aria-label'));
    const label = el('span', 'lg-button__label');
    label.append(...this.childNodes);
    this.button.append(label);
    if (this.classList.contains('squircle')) this.button.classList.add('squircle');
    this.replaceChildren(this.button);
    this.surface = new Surface(this.button, { owner: this, radius: radiusOf(this, Infinity), bleed: 12, transformPress: true, optics: optics(this, { refraction: 14, bezel: 0.8, curvature: 3, chroma: 0.12, specular: 0.6, specularWidth: 1.5 }) });
    pressLight(this.button, this.surface.tint);
    this.press = pressSpring(this.button, (p) => this.surface.setDelta({ x: -5 * p, y: 2 * p, w: 10 * p, h: -4 * p }));
  }
  attach() {
    this.surface.attach();
  }
  detach() {
    this.surface.detach();
    this.press.set(0, { immediate: true });
  }
  attributeChangedCallback() {
    if (this.button) this.button.disabled = this.hasAttribute('disabled');
  }
}

/* ------------------------------------------------------------------------------------------------ */
/* <lg-panel>                                                                                         */
/* ------------------------------------------------------------------------------------------------ */

class LgPanel extends LgElement {
  build() {
    const body = el('div', 'lg-panel__body');
    body.append(...this.childNodes);
    this.append(body);
    this.surface = new Surface(this, { radius: radiusOf(this, 24), bleed: 4, optics: optics(this, { refraction: 24, bezel: 0.3, curvature: 4, chroma: 0.1, blur: 2, specular: 0.5, specularWidth: 2 }) });
  }
  attach() {
    this.surface.attach();
  }
  detach() {
    this.surface.detach();
  }
}

/* ------------------------------------------------------------------------------------------------ */
/* <lg-navbar>                                                                                        */
/* ------------------------------------------------------------------------------------------------ */

class LgNavbar extends LgElement {
  build() {
    this.setAttribute('role', this.getAttribute('role') ?? 'navigation');
    this.links = [...this.querySelectorAll(':scope > a, :scope > button')];
    this.copy = el('span', 'lg-nav__copy', { 'aria-hidden': 'true' });
    this.fillCopy();
    for (const a of this.links) {
      if (a.localName === 'button' && !a.hasAttribute('type')) a.type = 'button';
      a.addEventListener('pointerenter', () => this.moveTo(this.links.indexOf(a)));
      a.addEventListener('focus', () => this.moveTo(this.links.indexOf(a)));
      a.addEventListener('click', () => this.setCurrent(this.links.indexOf(a)));
    }
    this.shadow = el('span', 'lg-lens-shadow', { 'aria-hidden': 'true' });
    this.append(this.copy, this.shadow);
    this.corner = cornerFrame(this, this.copy, this.shadow);
    this.addEventListener('pointerleave', () => this.moveTo(this.current));
    this.addEventListener('focusout', (e) => {
      if (!this.contains(e.relatedTarget)) this.moveTo(this.current);
    });
    this.current = Math.max(0, this.links.findIndex((a) => a.getAttribute('aria-current') === 'page'));
    this.surface = new Surface(this, { radius: radiusOf(this, Infinity), bleed: 8, optics: optics(this, { refraction: 16, bezel: 0.8, curvature: 3, chroma: 0.1, blur: 1, specular: 0.55, specularWidth: 1.5 }) });
    this.x = 0;
    this.v = 0;
    this.cancelDrag = followOptions(this, this.links, () => this.current, (i) => this.links[i].click());
    this.acceleration = 0;
    this.xs = createSpring(0, (val, vel, accel) => {
      this.acceleration = accel;
      this.x = val;
      this.v = vel;
      this.render();
    }, { stiffness: 380, damping: 30 });
  }

  attach() {
    this.surface.attach();
    this.glass = createGlass(this.copy, {
      ...glassShape(this.corner),
      ...optics(this, { refraction: 8, bezel: 0.6, curvature: 3, chroma: 0, specular: 0.7, specularWidth: 1.5 }),
    });
    this.observer = new ResizeObserver(() => this.moveTo(this.target ?? this.current, true));
    this.observer.observe(this);
    this.moveTo(this.current, true);
  }

  detach() {
    this.surface.detach();
    this.cancelDrag();
    this.xs.stop();
    this.lift.set(0, { immediate: true });
    this.glass?.destroy();
    this.glass = null;
    this.observer?.disconnect();
  }

  fillCopy() {
    this.copy.replaceChildren(
      ...this.links.map((a) => {
        const c = el('span');
        c.innerHTML = a.innerHTML;
        return c;
      }),
    );
  }

  /** Call after changing link text (e.g. a language switch) so the glass copy matches again. */
  refresh() {
    this.fillCopy();
    this.moveTo(this.target ?? this.current, true);
  }

  setCurrent(i) {
    this.links.forEach((a, j) => (j === i ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    this.current = i;
    this.moveTo(i);
  }

  moveTo(i, immediate = false) {
    if (this.dragging && !immediate) return;
    const a = this.links[i];
    if (!a) return;
    this.target = i;
    this.xs.set(a.offsetLeft, { immediate });
  }

  render() {
    if (!this.glass || !this.links.length) return;
    const first = this.links[0];
    const { w, h, left, top } = movingLens(this, this.links);
    if (this.corner) positionFrame(this.corner, left, top, w, h, this.clientWidth, this.clientHeight);
    const active = this.links[this.target ?? this.current] ?? first;
    const mapH = first.offsetHeight;
    this.glass.update({ x: left, y: top, width: w, height: h, radius: h / 2, mapWidth: active.offsetWidth, mapHeight: mapH, mapRadius: mapH / 2 });
    place(this.shadow, left, top, w, h, h / 2);
  }
}

/* ------------------------------------------------------------------------------------------------ */
/* <lg-menubar> and <lg-menu>                                                                         */
/* ------------------------------------------------------------------------------------------------ */

class LgMenubar extends LgElement {
  build() {
    this.setAttribute('role', 'menubar');
    // A glass rod: the bend spans the whole height, so the backdrop visibly lenses across the bar.
    this.surface = new Surface(this, { radius: radiusOf(this, Infinity), bleed: 8, optics: optics(this, { refraction: 20, bezel: 1, curvature: 2.5, chroma: 0.2, blur: 0.5, specular: 0.9, specularWidth: 2.5 }) });
    this.addEventListener('keydown', (e) => {
      const menus = [...this.querySelectorAll(':scope > lg-menu')].filter((menu) => menu.getClientRects().length);
      const i = menus.findIndex((m) => m.contains(document.activeElement));
      if (i < 0) return;
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const wasOpen = menus[i].open;
      menus[i].close();
      const next = menus[(i + step + menus.length) % menus.length];
      next.trigger.focus();
      if (wasOpen) next.show();
    });
  }
  attach() {
    this.surface.attach();
  }
  detach() {
    this.surface.detach();
  }
}

let openMenu = null;
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', (e) => {
    if (openMenu && !openMenu.contains(e.target)) openMenu.close();
  });
  // A tap or mouse click doesn't always focus a button in WebKit.
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !openMenu || e.defaultPrevented) return;
    const menu = openMenu;
    menu.close();
    menu.trigger.focus({ preventScroll: true });
  });
}

class LgMenu extends LgElement {
  build() {
    const items = [...this.childNodes];
    this.trigger = el('button', 'lg-menu__trigger', { type: 'button', role: 'menuitem', 'aria-haspopup': 'menu', 'aria-expanded': 'false' });
    this.trigger.textContent = this.getAttribute('label') ?? '';
    this.panel = el('div', 'lg-menu__panel', { role: 'menu' });
    this.panel.hidden = true;
    this.list = el('div', 'lg-menu__items');
    this.list.append(...items);
    this.items = [...this.list.querySelectorAll(':scope > button')];
    this.copy = el('div', 'lg-menu__copy', { 'aria-hidden': 'true' });
    for (const node of this.list.children) {
      if (node.tagName === 'HR') {
        this.copy.append(el('hr'));
        continue;
      }
      node.type = 'button';
      node.setAttribute('role', 'menuitem');
      node.tabIndex = -1;
      const shortcut = node.getAttribute('data-shortcut');
      if (shortcut) {
        const kbd = el('kbd');
        kbd.textContent = shortcut;
        node.append(kbd);
      }
      const c = el('span');
      c.innerHTML = node.innerHTML;
      this.copy.append(c);
    }
    this.shadow = el('span', 'lg-lens-shadow', { 'aria-hidden': 'true' });
    this.panel.append(this.list, this.copy, this.shadow);
    this.corner = cornerFrame(this, this.copy, this.shadow);
    if (this.corner) {
      this.corner.hidden = true;
      this.trigger.classList.add('squircle');
      this.panel.classList.add('squircle');
    }
    this.replaceChildren(this.trigger, this.panel);
    this.surface = new Surface(this.panel, { owner: this, radius: radiusOf(this, 18), bleed: 8, optics: optics(this, { refraction: 22, bezel: 0.35, curvature: 3, chroma: 0.15, blur: 6, specular: 0.8, specularWidth: 2.5 }) });

    this.trigger.addEventListener('click', () => (this.open ? this.close() : this.show()));
    this.trigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.show();
        this.focusItem(0);
      }
    });
    this.trigger.addEventListener('pointerenter', (e) => {
      // A tap fires pointerenter before click. Let click toggle the menu just once.
      if (e.pointerType === 'touch') return;
      if (openMenu && openMenu !== this && openMenu.parentElement === this.parentElement) this.show();
    });
    this.addEventListener('keydown', (e) => {
      if (!this.open) return;
      if (e.key === 'Tab') {
        this.close();
        return;
      }
      if (e.target === this.trigger) return;
      const i = this.items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        this.focusItem(i + (e.key === 'ArrowDown' ? 1 : -1));
      }
    });
    for (const [i, item] of this.items.entries()) {
      item.addEventListener('pointerenter', () => this.highlight(i));
      item.addEventListener('focus', () => this.highlight(i));
      item.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('select', { bubbles: true, detail: { item, value: item.value || item.textContent.trim() } }));
        this.close();
        this.trigger.focus();
      });
    }
    this.panel.addEventListener('pointerleave', () => this.highlight(-1));

    this.row = { y: 0, v: 0, on: 0 };
    this.ys = createSpring(0, (val, vel) => {
      this.row.y = val;
      this.row.v = vel;
      this.renderRow();
    }, { stiffness: 520, damping: 36 });
    this.os = createSpring(0, (val) => {
      this.panel.style.opacity = String(clamp(val, 0, 1));
      this.surface.setDelta({ h: -(1 - val) * this.panel.offsetHeight * 0.35 });
      if (val <= 0.001 && !this.open) this.panel.hidden = true;
    }, { stiffness: 520, damping: 34 });
  }

  attach() {
    this.lens = createGlass(this.copy, { ...glassShape(this.corner), hidden: true, refraction: 6, bezel: 0.5, curvature: 3, chroma: 0.15, specular: 0.4, specularWidth: 1.5 });
  }

  detach() {
    this.close();
    this.os.stop();
    this.ys.stop();
    this.panel.hidden = true;
    this.surface.detach();
    this.lens?.destroy();
    this.lens = null;
  }

  show() {
    if (this.open) return;
    if (openMenu && openMenu !== this) openMenu.close();
    openMenu = this;
    this.open = true;
    this.panel.hidden = false;
    this.trigger.setAttribute('aria-expanded', 'true');
    if (!this.surface.mode) this.surface.attach();
    this.surface.update();
    this.os.set(1);
  }

  close() {
    if (!this.open) return;
    this.open = false;
    if (openMenu === this) openMenu = null;
    this.trigger.setAttribute('aria-expanded', 'false');
    this.highlight(-1);
    this.os.set(0);
  }

  focusItem(i) {
    const n = this.items.length;
    if (!n) return;
    this.items[(i + n) % n].focus();
  }

  highlight(i) {
    const item = this.items[i];
    this.row.index = i;
    if (!item) {
      if (this.corner) this.corner.hidden = true;
      this.lens?.update({ hidden: true });
      this.shadow.style.opacity = '0';
      this.row.on = 0;
      return;
    }
    const y = item.offsetTop;
    this.ys.set(y, { immediate: !this.row.on });
    this.row.on = 1;
  }

  renderRow() {
    const item = this.items[this.row.index];
    if (!item || !this.lens) return;
    const stretch = Math.min(6, Math.abs(this.row.v) * 0.01);
    const w = item.offsetWidth + stretch;
    const h = item.offsetHeight + stretch * 0.5;
    const x = item.offsetLeft - stretch / 2;
    const y = this.row.y - stretch * 0.25;
    if (this.corner) {
      this.corner.hidden = false;
      positionFrame(this.corner, x, y, w, h, this.list.offsetWidth, this.list.offsetHeight, 6);
    }
    // the copy sits 6px inside the panel (its padding), so lens coords are relative to the copy
    const mapRadius = parseFloat(getComputedStyle(item).borderTopLeftRadius);
    const radius = Math.min(h / 2, mapRadius);
    this.lens.update({ hidden: false, x, y, width: w, height: h, radius, mapWidth: item.offsetWidth, mapHeight: item.offsetHeight, mapRadius });
    place(this.shadow, x + 6, y + 6, w, h, radius);
  }
}

/* ------------------------------------------------------------------------------------------------ */
/* <lg-toast> and toast()                                                                             */
/* ------------------------------------------------------------------------------------------------ */

class LgToast extends LgElement {
  build() {
    this.setAttribute('role', 'status');
    const text = el('span', 'lg-toast__text');
    text.append(...this.childNodes);
    const children = [text];
    const name = this.getAttribute('icon');
    if (name) {
      const i = el('span', 'lg-toast__icon');
      i.innerHTML = icon(name);
      children.unshift(i);
    }
    this.replaceChildren(...children);
    this.surface = new Surface(this, { radius: radiusOf(this, Infinity), bleed: 16, optics: optics(this, { refraction: 14, bezel: 0.8, curvature: 3, chroma: 0.15, blur: 1, specular: 0.6, specularWidth: 1.5 }) });
  }
  attach() {
    this.surface.attach();
  }
  detach() {
    this.surface.detach();
  }
}

const regions = new WeakMap();
function regionFor(container) {
  let region = regions.get(container);
  if (region?.isConnected) return region;
  region = el('div', 'lg-toast-region', { 'aria-live': 'polite' });
  if (container !== document.body) {
    region.classList.add('lg-toast-region--local');
    if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
  }
  container.append(region);
  regions.set(container, region);
  return region;
}

/**
 * Show a glass toast. Returns { close() }.
 *   toast('Saved', { icon: 'check' | 'info' | 'alert' | 'bell' | '<svg…>', duration: 2600,
 *                    container: element, tone: 'dark' | 'light', backdrop: selector })
 * Inside a container marked data-lg-backdrop the toast refracts that backdrop in every engine.
 */
export function toast(message, { icon: name = 'check', duration = 2600, container = document.body, tone, backdrop } = {}) {
  injectStyles();
  const region = regionFor(container);
  const t = el('lg-toast', container.classList.contains('squircle') ? 'squircle' : null, name ? { icon: name } : {});
  if (tone) t.setAttribute('tone', tone);
  if (backdrop) t.setAttribute('backdrop', backdrop);
  t.textContent = message;
  region.prepend(t);

  const place = (val, vel) => {
    t.style.transform = `translateY(${val}px)`;
    t.style.opacity = String(clamp(1 + val / 64, 0, 1));
    const stretch = Math.min(16, Math.abs(vel) * 0.03);
    t.surface?.setDelta({ x: -stretch / 2, w: stretch, h: -stretch * 0.3, y: stretch * 0.15 });
  };
  const spring = createSpring(-64, place, { stiffness: 380, damping: 22 });
  place(-64, 0);
  const enterFrame = requestAnimationFrame(() => spring.set(0));

  let closed = false;
  let timer;
  const close = () => {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(enterFrame);
    clearTimeout(timer);
    spring.set(-64);
    setTimeout(() => {
      spring.stop();
      t.remove();
    }, reducedMotion.matches ? 0 : 600);
  };
  if (duration > 0) timer = setTimeout(close, duration);
  t.addEventListener('click', close);
  return { close, element: t };
}

/* ------------------------------------------------------------------------------------------------ */
/* <lg-dock>                                                                                          */
/* ------------------------------------------------------------------------------------------------ */

class LgDock extends LgElement {
  build() {
    this.items = el('div', 'lg-dock__items');
    this.items.append(...this.childNodes);
    this.shadow = el('span', 'lg-lens-shadow', { 'aria-hidden': 'true' });
    this.append(this.items, this.shadow);
    this.surface = new Surface(this, { radius: radiusOf(this, 24), bleed: 4, optics: optics(this, { refraction: 18, bezel: 0.5, curvature: 4, chroma: 0.1, blur: 2, specular: 0.5, specularWidth: 2 }) });
    this.pos = 0;
    this.presence = 0;
    this.ps = createSpring(0, (val) => {
      this.presence = val;
      this.render();
    }, { stiffness: 500, damping: 34 });
    this.xs = createSpring(0, (val) => {
      this.pos = val;
      this.render();
    }, { stiffness: 700, damping: 40 });
    this.addEventListener('pointermove', (e) => {
      const r = this.items.getBoundingClientRect();
      const x = e.clientX - r.left;
      this.xs.set(x, { immediate: this.presence < 0.05 });
      this.ps.set(1);
    });
    this.addEventListener('pointerleave', () => this.ps.set(0));
    this.addEventListener('focusin', (e) => {
      const r = this.items.getBoundingClientRect();
      const b = e.target.getBoundingClientRect();
      this.xs.set(b.left - r.left + b.width / 2, { immediate: this.presence < 0.05 });
      this.ps.set(1);
    });
    this.addEventListener('focusout', (e) => {
      if (!this.contains(e.relatedTarget)) this.ps.set(0);
    });
  }

  attach() {
    this.surface.attach();
    // A dome (bezel 1) magnifies the whole disc, not just its rim.
    this.lens = createGlass(this.items, { hidden: true, refraction: 16, bezel: 1, curvature: 2, chroma: 0, specular: 0.6, specularWidth: 1.5 });
  }

  detach() {
    this.ps.set(0, { immediate: true });
    this.xs.stop();
    this.surface.detach();
    this.lens?.destroy();
    this.lens = null;
  }

  render() {
    if (!this.lens) return;
    const p = this.presence;
    if (p < 0.02) {
      this.lens.update({ hidden: true });
      this.shadow.style.opacity = '0';
      return;
    }
    const H = this.items.offsetHeight;
    const size = H * lerp(0.7, 1, p);
    const x = clamp(this.pos - size / 2, 0, this.items.offsetWidth - size);
    const y = (H - size) / 2;
    this.lens.update({ hidden: false, x, y, width: size, height: size, radius: size / 2, mapWidth: H, mapHeight: H, mapRadius: H / 2 });
    place(this.shadow, x + this.items.offsetLeft, y + this.items.offsetTop, size, size, size / 2);
    this.shadow.style.opacity = String(p);
  }
}

/* ------------------------------------------------------------------------------------------------ */
/* <lg-lens>                                                                                          */
/* ------------------------------------------------------------------------------------------------ */

class LgLens extends LgElement {
  build() {
    this.content = el('div', 'lg-lens__content');
    this.content.append(...this.childNodes);
    this.shadow = el('span', 'lg-lens-shadow', { 'aria-hidden': 'true' });
    this.append(this.content, this.shadow);
    const num = (a, d) => {
      const value = Number(this.getAttribute(a));
      return this.hasAttribute(a) && Number.isFinite(value) ? value : d;
    };
    const size = Math.max(1, num('size', 160));
    this.size = { w: Math.max(1, num('width', size)), h: Math.max(1, num('height', size)) };
    this.rest = { x: num('x', 50) / 100, y: num('y', 50) / 100 };
    this.pos = { x: 0, y: 0 };
    this.press = 0;
    this.xs = createSpring(0, (v) => {
      this.pos.x = v;
      this.render();
    }, { stiffness: 260, damping: 26 });
    this.ys = createSpring(0, (v) => {
      this.pos.y = v;
      this.render();
    }, { stiffness: 260, damping: 26 });
    this.ps = createSpring(0, (v) => {
      this.press = v;
      this.render();
    }, { stiffness: 600, damping: 36 });
    const follow = (e, immediate) => {
      const r = this.getBoundingClientRect();
      this.xs.set(e.clientX - r.left, { immediate });
      this.ys.set(e.clientY - r.top, { immediate });
    };
    this.addEventListener('pointermove', (e) => follow(e, false));
    this.addEventListener('pointerdown', (e) => {
      this.ps.set(1);
      follow(e, false);
    });
    this.addEventListener('pointerup', () => this.ps.set(0));
    const release = () => {
      this.ps.set(0);
      this.goHome();
    };
    this.addEventListener('pointerleave', release);
    this.addEventListener('pointercancel', release);
  }

  attach() {
    const r = Math.min(this.size.w, this.size.h) / 2;
    this.glass = createGlass(this.content, { ...optics(this, { refraction: 26, bezel: 0.6, curvature: 4, chroma: 0.15, specular: 0.5, specularWidth: 2 }), radius: radiusOf(this, r) });
    this.observer = new ResizeObserver(() => this.goHome(true));
    this.observer.observe(this);
    this.goHome(true);
  }

  detach() {
    this.glass?.destroy();
    this.glass = null;
    this.ps.set(0, { immediate: true });
    this.xs.stop();
    this.ys.stop();
    this.observer?.disconnect();
  }

  goHome(immediate = false) {
    // Both position springs can render in one frame. Read the box once per resize.
    this.bounds = { width: this.clientWidth, height: this.clientHeight };
    const x = this.bounds.width * this.rest.x;
    const y = this.bounds.height * this.rest.y;
    this.xs.set(x, { immediate });
    this.ys.set(y, { immediate });
  }

  /** Change size and optics at runtime: { width, height, radius, refraction, bezel, … }. */
  configure(next = {}) {
    if (Number.isFinite(next.width) && next.width > 0) this.size.w = next.width;
    if (Number.isFinite(next.height) && next.height > 0) this.size.h = next.height;
    if (next.radius !== undefined) this.setAttribute('radius', String(next.radius));
    const { width, height, radius, ...rest } = next;
    this.glass?.update(rest);
    this.render();
  }

  /** Move the lens programmatically (content coordinates, px). */
  moveTo(x, y) {
    this.xs.set(x);
    this.ys.set(y);
  }

  render() {
    if (!this.glass) return;
    const { width: clientWidth, height: clientHeight } = this.bounds;
    if (!clientWidth || !clientHeight) return;
    // Fit the preview without changing the requested size or the shared code.
    const scale = Math.min(1, clientWidth / this.size.w, clientHeight / this.size.h);
    const mapWidth = this.size.w * scale;
    const mapHeight = this.size.h * scale;
    const half = Math.min(mapWidth, mapHeight) / 2;
    const mapRadius = Math.min(radiusOf(this, Infinity) * scale, half);
    const w = Math.min(clientWidth, mapWidth * (1 + 0.08 * this.press));
    const h = Math.min(clientHeight, mapHeight * (1 - 0.05 * this.press));
    const x = clamp(this.pos.x - w / 2, 0, clientWidth - w);
    const y = clamp(this.pos.y - h / 2, 0, clientHeight - h);
    const r = Math.min(mapRadius, w / 2, h / 2);
    this.glass.update({ x, y, width: w, height: h, radius: r, mapWidth, mapHeight, mapRadius });
    place(this.shadow, x, y, w, h, r);
  }
}

/* ------------------------------------------------------------------------------------------------ */

// The action and the confirmation share one operation lifecycle. A reset,
// disconnect or new attempt invalidates results, including late rejections.
class AsyncControl extends LgElement {
  static observedAttributes = ['disabled'];
  state = 'idle';

  build() {
    this.idleLabel = this.textContent.trim() || this.getAttribute('label') || this.getAttribute('aria-label') || (this.slide ? 'Slide to confirm' : 'Continue');
    this.button = el('button', 'lg-task lg-contour', { type: 'button' });
    this.status = el('span', 'lg-task__status', { role: 'status', 'aria-atomic': 'true' });
    this.label = el('span', 'lg-task__label');
    this.mark = el('span', 'lg-task__mark', { 'aria-hidden': 'true' });
    this.replaceChildren(this.button, this.status);
    this.button.addEventListener('click', (e) => {
      // Native keyboard activation and assistive clicks have detail zero.
      if (!this.slide || e.detail === 0) this.run();
    });
    this.setState('idle');
  }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(value) { this.toggleAttribute('disabled', !!value); }

  attributeChangedCallback() {
    if (!this.button) return;
    this.button.disabled = this.disabled;
    if (this.disabled) this.cancelDrag?.();
    this.button.setAttribute('aria-disabled', String(this.disabled || this.state === 'pending' || this.state === 'success'));
  }

  setState(state) {
    this.state = this.dataset.state = state;
    const pending = state === 'pending';
    const locked = pending || state === 'success';
    const fallback = { pending: 'Working…', success: 'Done', error: 'Retry' };
    const label = state === 'idle' ? this.idleLabel : this.getAttribute(state + '-label') || fallback[state];
    this.label.textContent = label;
    this.mark.innerHTML = state === 'success' ? icon('check') : state === 'pending' ? '' : icon('arrow');
    this.button.disabled = this.disabled;
    this.button.setAttribute('aria-busy', String(pending));
    this.button.setAttribute('aria-disabled', String(locked || this.disabled));
    this.button.setAttribute('aria-label', label);
    this.status.textContent = state === 'idle' ? '' : label;
    this.onState?.(locked);
  }

  async run() {
    if (!this.isConnected || this.disabled || this.state === 'pending' || this.state === 'success') return;
    const controller = this.operation = new AbortController();
    const { signal } = controller;
    const jobs = [];
    const event = new CustomEvent(this.slide ? 'confirm' : 'action', {
      bubbles: true, cancelable: true,
      detail: { signal, waitUntil: (promise) => jobs.push(Promise.resolve(promise)) },
    });
    this.cancelDrag?.();
    this.setState('pending');
    try {
      const accepted = this.dispatchEvent(event);
      const listeners = Promise.all(jobs);
      if (!accepted || signal.aborted) {
        listeners.catch(() => {});
        if (!signal.aborted) this.reset();
        return;
      }
      const [, value] = await Promise.all([listeners, Promise.resolve().then(() => {
        if (!signal.aborted) return this.action?.(signal);
      })]);
      if (signal.aborted) return;
      this.operation = null;
      this.setState('success');
      const ms = Number(this.getAttribute('reset-after'));
      if (ms > 0) this.timer = setTimeout(() => this.reset(), ms);
      this.dispatchEvent(new CustomEvent('success', { bubbles: true, detail: { value } }));
    } catch (error) {
      if (signal.aborted) return;
      this.operation = null;
      this.setState('error');
      this.dispatchEvent(new CustomEvent('actionerror', { bubbles: true, detail: { error } }));
    }
  }

  reset() {
    clearTimeout(this.timer);
    const previous = this.operation;
    this.operation = null;
    previous?.abort();
    this.cancelDrag?.();
    if (this.button) this.setState('idle');
  }
}

class LgActionButton extends AsyncControl {
  build() {
    super.build();
    this.body = el('span', 'lg-task__body');
    this.drop = el('span', 'lg-task__drop');
    this.body.append(this.label);
    this.drop.append(this.mark);
    this.bridge = el('span', 'lg-task__bridge', { 'aria-hidden': 'true' });
    this.drop.prepend(this.bridge);
    this.button.append(this.body, this.drop);
    const options = { owner: this, bleed: 0, transformPress: true, optics: optics(this, { refraction: 12, blur: 2 }) };
    // Give the aligned image room to grow into the drop (48px + 8px gap).
    this.face = new Surface(this.body, { ...options, bleed: 56 });
    this.bead = new Surface(this.drop, options);
    pressLight(this.button, this.face.tint);
    this.press = pressSpring(this.button, (p) => {
      if (this.state === 'idle' || this.state === 'error') this.face.setDelta({ x: -2*p, w: 4*p, y: p, h: -2*p });
    });
    // Grow the existing optical surface into the space occupied by the arrow.
    // Neither layer needs a new map while the gap closes.
    this.join = createSpring(0, (t) => {
      const span = this.drop.offsetWidth;
      const gap = this.drop.offsetLeft - this.body.offsetWidth;
      const extra = (span + gap) * t;
      this.bridge.style.transform = 'scaleY(' + Math.sin(Math.PI * clamp(t*2, 0, 1)) + ')';
      this.face.setDelta({ w: extra, x: 0, y: 0, h: 0 });
      this.bead.root.style.opacity = String(clamp((1-t)*2, 0, 1));
      this.mark.style.transform = 'translateX(' + (-4*t) + 'px)';
    }, { stiffness: 310, damping: 26 });
  }
  onState(locked) { this.join?.set(locked ? 1 : 0); }
  attach() {
    this.face.attach();
    this.bead.attach();
  }
  detach() {
    this.reset();
    this.face.detach();
    this.bead.detach();
    this.press.set(0, { immediate: true });
    this.join.set(0, { immediate: true });
  }
}

class LgSlideConfirm extends AsyncControl {
  build() {
    this.slide = true;
    super.build();
    const track = el('span', 'lg-confirm__track lg-contour', { 'aria-hidden': 'true' });
    const fill = el('span', 'lg-confirm__fill');
    track.append(fill, this.label);
    // Clip a white copy at the fill edge so the label never loses contrast.
    const ink = el('span', 'lg-confirm__ink');
    this.inverse = this.label.cloneNode(true);
    ink.append(this.inverse);
    track.append(ink);
    this.copy = track.cloneNode(true);
    this.copy.className = 'lg-confirm__track lg-confirm__copy';
    this.shadow = el('span', 'lg-lens-shadow', { 'aria-hidden': 'true' });
    this.button.append(track, this.copy, this.shadow, this.mark);
    this.corner = cornerFrame(this, this.copy, this.shadow);
    this.progress = createSpring(0, (v, speed) => this.draw(v, speed), { stiffness: 400, damping: 30 });
    this.cancelDrag = dragGesture(this.button, 'x', (down) => {
      if (this.disabled || this.state === 'pending' || this.state === 'success') return;
      const rect = this.button.getBoundingClientRect();
      if (down.clientX - rect.left > 56) return;
      const distance = Math.max(1, rect.width - 56);
      const value = (e) => clamp((e.clientX - down.clientX) / distance, 0, 1);
      this.toggleAttribute('dragging', true);
      return {
        move: (e) => this.progress.set(value(e)),
        end: (e, moved) => {
          this.removeAttribute('dragging');
          const inTrack = e && e.clientY >= rect.top - 16 && e.clientY <= rect.bottom + 16;
          if (inTrack && moved && value(e) >= 0.94 && !this.disabled) this.run();
          else this.progress.set(0);
        },
      };
    });
  }
  onState(locked) {
    if (!this.copy) return;
    this.inverse.textContent = this.label.textContent;
    for (const label of this.copy.querySelectorAll('.lg-task__label')) label.textContent = this.label.textContent;
    this.progress.set(locked ? 1 : 0);
  }
  attach() {
    this.glass = createGlass(this.copy, { ...glassShape(this.corner),
      ...optics(this, { refraction: 9, chroma: 0.08, specular: 0.72, bezel: 0.8 }) });
    this.resize = new ResizeObserver(() => this.draw(this.progress.value, 0));
    this.resize.observe(this.button);
    this.draw(this.progress.value, 0);
  }
  draw(v, speed) {
    if (!this.glass) return;
    const width = this.button.clientWidth;
    const height = this.button.clientHeight;
    const size = height - 8;
    if (size < 1 || width < height) return;
    const center = height/2 + clamp(v, 0, 1) * (width - height);
    const stretch = Math.min(8, Math.abs(speed) * 1.6);
    const w = size + stretch;
    const h = size - stretch * 0.25;
    const x = center - w/2;
    const y = (height-h)/2;
    this.button.style.setProperty('--lg-filled', String(clamp(v * 8, 0, 1)));
    this.button.style.setProperty('--lg-travel', center + 'px');
    this.glass.update({ x, y, width: w, height: h, mapWidth: size, mapHeight: size });
    positionFrame(this.corner, x, y, w, h, width, height);
    place(this.shadow, x, y, w, h, 0);
  }
  detach() {
    this.reset();
    this.resize.disconnect();
    this.glass.destroy();
    this.glass = null;
    this.progress.set(0, { immediate: true });
  }
}

// Top-layer panels keep their original DOM ancestry and form controls.
// An optional slotted trigger stays outside the panel when content moves.
let overlayId = 0;
class Overlay extends LgElement {
  build() {
    this.trigger = this.querySelector(':scope > [slot="trigger"]');
    if (this.trigger) this.trigger.remove();
    this.panel = el(this.modal ? 'dialog' : 'div', 'lg-overlay lg-contour', {
      id: 'lg-overlay-' + ++overlayId, tabindex: '-1', role: 'dialog',
      'aria-label': this.getAttribute('label') || this.getAttribute('aria-label') || this.trigger?.textContent.trim() || (this.modal ? 'Sheet' : 'Popover'),
    });
    this.body = el('div', 'lg-overlay__body');
    this.body.append(...this.childNodes);
    if (this.trigger) this.append(this.trigger);
    this.panel.append(this.body);
    this.append(this.panel);
    this.surface = new Surface(this.panel, {
      owner: this, bleed: 0, optics: optics(this, { blur: 8, refraction: 15, bezel: 0.24, chroma: 0.05 }),
    });
    this.panel.addEventListener('click', (e) => {
      if (e.target.closest('[data-lg-close]')) this.close();
    });
    this.panel.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !e.defaultPrevented) {
        e.preventDefault();
        e.stopPropagation();
        this.close();
      }
    });
    this.toggle = () => this.open ? this.close() : this.show();
  }

  static observedAttributes = ['open'];
  get open() { return !!this.session; }
  set open(value) { this.toggleAttribute('open', !!value); }
  attributeChangedCallback() {
    if (!this.panel || !this.isConnected) return;
    if (this.hasAttribute('open')) this.show();
    else this.close();
  }

  attach() {
    const selector = this.getAttribute('trigger');
    this.anchor = selector ? document.querySelector(selector) : this.trigger;
    if (this.anchor) {
      if (this.anchor.localName === 'button' && !this.anchor.hasAttribute('type')) this.anchor.type = 'button';
      this.anchor.setAttribute('aria-controls', this.panel.id);
      this.anchor.setAttribute('aria-haspopup', 'dialog');
      this.anchor.setAttribute('aria-expanded', 'false');
      this.anchor.addEventListener('click', this.toggle);
    }
    if (this.hasAttribute('open')) this.show();
  }

  show(anchor = this.anchor) {
    if (!this.isConnected || this.open || (!this.modal && !anchor)) return;
    this.origin = anchor;
    this.previous = document.activeElement;
    this.session = new AbortController();
    const { signal } = this.session;
    this.origin?.setAttribute('aria-expanded', 'true');
    this.setAttribute('open', '');
    this.present(signal);
    this.surface.attach();
    this.surface.update();
    const resize = () => this.layout();
    window.addEventListener('resize', resize, { signal });
    window.visualViewport?.addEventListener('resize', resize, { signal });
    const focus = this.body.querySelector('[autofocus]') ?? this.panel;
    focus.focus({ preventScroll: true });
    this.dispatchEvent(new CustomEvent('open', { bubbles: true }));
  }

  close(restore = true) {
    if (!this.open) return;
    this.session.abort();
    this.session = null;
    this.removeAttribute('open');
    this.origin?.setAttribute('aria-expanded', 'false');
    this.dismiss();
    this.surface.detach();
    const target = this.origin ?? this.previous;
    if (restore && target?.isConnected) target.focus({ preventScroll: true });
    this.previous = this.origin = null;
    this.dispatchEvent(new CustomEvent('close', { bubbles: true }));
  }

  detach() {
    this.close(false);
    this.anchor?.removeEventListener('click', this.toggle);
    for (const name of ['aria-controls', 'aria-haspopup', 'aria-expanded']) this.anchor?.removeAttribute(name);
  }
}

class LgSheet extends Overlay {
  modal = true;
  snapIndex = 0;

  build() {
    super.build();
    this.handle = el('button', 'lg-sheet__handle', { type: 'button',
      'aria-label': this.getAttribute('handle-label') || 'Resize sheet' });
    this.panel.insertBefore(this.handle, this.body);
    this.handle.addEventListener('click', () => this.snapTo((this.snapIndex + 1) % this.stops.length));
    this.handle.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      this.snapTo(this.snapIndex + (e.key === 'ArrowUp' ? 1 : -1));
    });
    this.panel.addEventListener('cancel', (e) => { e.preventDefault(); this.close(); });
    this.panel.addEventListener('close', () => { if (!this.panel.open) this.close(); });
    this.panel.addEventListener('click', (e) => {
      if (e.target !== this.panel) return;
      const r = this.panel.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) this.close();
    });
    this.motion = createSpring(0, (height) => {
      if (!this.open) return;
      // Slide a fixed-height optical frame. Only the scrollport changes size.
      const visible = clamp(height, 0, this.maxHeight);
      this.panel.style.transform = 'translateY(' + (this.maxHeight - visible) + 'px)';
      this.body.style.maxHeight = Math.max(0, visible - this.handle.offsetHeight) + 'px';
      if (this.surface.mode === 'copy') this.surface.update();
    }, { stiffness: 330, damping: 36 });
    this.cancelDrag = dragGesture(this.handle, 'y', (down) => {
      const initial = this.motion.value;
      const height = (e) => initial + down.clientY - e.clientY;
      return {
        move: (e) => this.motion.set(height(e), { immediate: true }),
        end: (e, moved) => {
          if (!this.open) return;
          if (!e || !moved) return this.snapTo(this.snapIndex);
          const y = height(e);
          if (y < this.stops[0] * 0.55) return this.close();
          this.snapTo(this.stops.reduce((i, v, j) => Math.abs(y-v) < Math.abs(y-this.stops[i]) ? j : i, 0));
        },
      };
    });
  }

  present() {
    this.panel.showModal();
    this.maxHeight = 0;
    this.motion.set(0, { immediate: true });
    this.layout(true);
  }
  layout(animate = false) {
    const size = window.visualViewport?.height ?? window.innerHeight;
    const fractions = (this.getAttribute('snap-points') ?? '').split(/[,\s]+/).map(Number)
      .filter((v) => v > 0 && v <= 1);
    const values = fractions.length ? fractions : [0.45, 0.85];
    this.stops = [...new Set(values.map((v) => Math.min(size, Math.max(96, Math.round(v*size)))))].sort((a,b) => a-b);
    this.maxHeight = this.stops.at(-1);
    this.panel.style.height = this.maxHeight + 'px';
    this.snapTo(this.snapIndex, !animate);
  }
  snapTo(index, immediate = false) {
    if (!this.open || !Number.isInteger(index)) return;
    const next = clamp(index, 0, this.stops.length - 1);
    const changed = this.snapIndex !== next;
    this.snapIndex = next;
    this.motion.set(this.stops[next], { immediate });
    if (changed) this.dispatchEvent(new CustomEvent('snapchange', { bubbles: true, detail: { index: next } }));
  }
  dismiss() {
    this.cancelDrag();
    this.motion.stop();
    this.panel.close();
    this.snapIndex = 0;
  }
}

class LgPopover extends Overlay {
  build() {
    super.build();
    this.panel.hidden = true;
    if (this.panel.showPopover) this.panel.setAttribute('popover', 'manual');
  }
  present(signal) {
    this.panel.hidden = false;
    this.panel.showPopover?.();
    this.layout();
    const resize = new ResizeObserver(() => this.layout());
    resize.observe(this.panel);
    resize.observe(this.origin);
    signal.addEventListener('abort', () => resize.disconnect());
    window.addEventListener('scroll', () => this.layout(), { capture: true, passive: true, signal });
    const outside = (e) => {
      if (!this.panel.contains(e.target) && !this.origin.contains(e.target)) this.close(false);
    };
    document.addEventListener('pointerdown', outside, { capture: true, signal });
    document.addEventListener('focusin', outside, { signal });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !e.defaultPrevented) this.close();
    }, { signal });
    if (!reducedMotion.matches) {
      const a = this.origin.getBoundingClientRect();
      const p = this.panel.getBoundingClientRect();
      const dx = a.left + (a.width - p.width)/2 - p.left;
      const dy = a.top + (a.height - p.height)/2 - p.top;
      this.animation = this.panel.animate([
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + Math.min(1,a.width/p.width) + ',' + Math.min(1,a.height/p.height) + ')', opacity: 0 },
        { transform: 'scale(1.025)', opacity: 1, offset: 0.8 },
        { transform: 'none', opacity: 1 },
      ], { duration: 300, easing: 'cubic-bezier(.22,.8,.3,1)' });
    }
  }
  layout() {
    if (!this.open) return;
    if (!this.origin.isConnected) return this.close(false);
    const a = this.origin.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = window.visualViewport?.height ?? window.innerHeight;
    const above = a.top - 20;
    const below = vh - a.bottom - 20;
    const flip = below < this.body.scrollHeight && above > below;
    this.body.style.maxHeight = Math.max(40, flip ? above : below) + 'px';
    const { offsetWidth: w, offsetHeight: h } = this.panel;
    const y = flip ? a.top - h - 8 : a.bottom + 8;
    this.panel.style.left = clamp(a.left + (a.width - w)/2, 12, vw - w - 12) + 'px';
    this.panel.style.top = clamp(y, 12, vh - h - 12) + 'px';
    if (this.surface.mode === 'copy') this.surface.update();
  }
  dismiss() {
    this.animation?.cancel();
    if (this.panel.hidePopover && this.panel.matches(':popover-open')) this.panel.hidePopover();
    this.panel.hidden = true;
  }
}

const ELEMENTS = {
  'lg-action-button': LgActionButton,
  'lg-slide-confirm': LgSlideConfirm,
  'lg-sheet': LgSheet,
  'lg-popover': LgPopover,
  'lg-switch': LgSwitch,
  'lg-slider': LgSlider,
  'lg-segmented': LgSegmented,
  'lg-button': LgButton,
  'lg-panel': LgPanel,
  'lg-navbar': LgNavbar,
  'lg-menubar': LgMenubar,
  'lg-menu': LgMenu,
  'lg-toast': LgToast,
  'lg-dock': LgDock,
  'lg-lens': LgLens,
};
if (typeof customElements !== 'undefined') {
  for (const [name, ctor] of Object.entries(ELEMENTS)) if (!customElements.get(name)) customElements.define(name, ctor);
}

export { LgActionButton, LgSlideConfirm, LgSheet, LgPopover, LgSwitch, LgSlider, LgSegmented, LgButton, LgPanel, LgNavbar, LgMenubar, LgMenu, LgToast, LgDock, LgLens, Surface };
