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
import { DEFAULTS, createGlass, createSpring, engine, reducedMotion, renderLensMap } from './liquid-glass.js?v=contours-20';

export { createGlass, createSpring, renderLensMap, engine, DEFAULTS } from './liquid-glass.js?v=contours-20';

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
lg-switch, lg-slider, lg-range-slider, lg-segmented, lg-button, lg-panel, lg-navbar, lg-menubar, lg-menu, lg-toast, lg-dock, lg-lens { box-sizing: border-box; }
:is(lg-switch, lg-slider, lg-range-slider, lg-segmented, lg-button, lg-panel, lg-navbar, lg-menubar, lg-menu, lg-toast, lg-dock, lg-lens) *,
:is(lg-switch, lg-slider, lg-range-slider, lg-segmented, lg-button, lg-panel, lg-navbar, lg-menubar, lg-menu, lg-toast, lg-dock, lg-lens) *::before,
:is(lg-switch, lg-slider, lg-range-slider, lg-segmented, lg-button, lg-panel, lg-navbar, lg-menubar, lg-menu, lg-toast, lg-dock, lg-lens) *::after { box-sizing: border-box; }

/* glass body over a backdrop */
.lg-surface[data-lg-away] { display: none; }
.lg-surface { position: absolute; inset: calc(var(--lg-edge-t, 0px) - var(--lg-bleed, 16px)) calc(var(--lg-edge-r, 0px) - var(--lg-bleed, 16px)) calc(var(--lg-edge-b, 0px) - var(--lg-bleed, 16px)) calc(var(--lg-edge-l, 0px) - var(--lg-bleed, 16px)); pointer-events: none; z-index: 0; }
.lg-surface__glass, .lg-surface__press { position: absolute; inset: calc(-1 * var(--lg-edge-t, 0px)) calc(-1 * var(--lg-edge-r, 0px)) calc(-1 * var(--lg-edge-b, 0px)) calc(-1 * var(--lg-edge-l, 0px)); }
.lg-surface__glass { overflow: hidden; }
.lg-surface__press > span { --lg-edge-t: 0px; --lg-edge-l: 0px; }
.lg-surface__glass--backdrop, .lg-surface__glass--fallback { inset: auto; left: calc(-1 * var(--lg-edge-l, 0px)); top: calc(-1 * var(--lg-edge-t, 0px)); overflow: visible; }
.lg-surface__glass--fallback { backdrop-filter: var(--lg-fallback); -webkit-backdrop-filter: var(--lg-fallback); }
.lg-surface__copy { position: absolute; left: 0; top: 0; display: block; max-width: none; max-height: none; margin: 0; transform-origin: 0 0; }
.lg-surface__shadow, .lg-surface__tint { position: absolute; left: calc(-1 * var(--lg-edge-l, 0px)); top: calc(-1 * var(--lg-edge-t, 0px)); }
.lg-surface__shadow { box-shadow: var(--lg-shadow-2); }
.lg-surface__tint { background: var(--lg-tint); }
.lg-light {
  position: absolute; inset: 0; pointer-events: none; border-radius: inherit; corner-shape: inherit;
  background: radial-gradient(ellipse 90px 65px at var(--lg-light-x,28%) var(--lg-light-y,0%),rgb(255 255 255 / .26),transparent);
  box-shadow: inset 0 1px 1px rgb(255 255 255 / .42),inset 0 -1px 1px rgb(255 255 255 / .16);
}
@media (prefers-reduced-transparency: reduce), (forced-colors: active) { .lg-light { display: none; } }

/* Keep the optical copy inside its own native border. Its shadow and the
   actual focusable controls remain siblings, outside this decorative layer. */
/* positionFrame uses physical offsets. With both insets specified RTL
   would align the sized frame to the right before applying that offset. */
.lg-corner { position: absolute; left: 0; top: 0; overflow: hidden; pointer-events: none; }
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
lg-slider, lg-range-slider { display: inline-block; width: 240px; vertical-align: middle; }
/* Keep WebKit from propagating the old thumb position into page overflow on resize. */
.lg-slider__control { --lg-slider-progress: 0; position: relative; height: 36px; contain: layout; direction: ltr; }
.lg-slider__input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; padding: 0; border: 0; appearance: none; opacity: 0; cursor: pointer; z-index: 4; }
/* Keep every optical coordinate in track space. Mirror that space once,
   then leave text and the native keyboard/assistive control right-reading. */
.lg-slider__control:dir(rtl) { transform: scaleX(-1); }
.lg-slider__control:dir(rtl) :is(.lg-slider__input,.lg-slider__bubble) { direction: rtl; transform: scaleX(-1); }
/* A native range can change on touchstart, even before a scroll wins.
   On touch-capable devices let the track arbitrate pointer intent first. */
@media (any-pointer: coarse) {
  .lg-slider__control { touch-action: pan-y pinch-zoom; cursor: pointer; }
  .lg-slider__input { pointer-events: none; }
}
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
.lg-button__el:disabled, .lg-button__el[aria-disabled=true] { opacity: 0.5; cursor: default; }
.lg-button__label { position: relative; z-index: 1; display: inline-flex; align-items: center; gap: 8px; }
lg-button[tone="tinted"] .lg-surface__tint { background: color-mix(in srgb, var(--lg-accent) 55%, transparent); }
lg-button[tone="light"] .lg-button__el { color: var(--lg-text); }
lg-button[tone="light"] .lg-surface__tint { background: var(--lg-tint-strong); }

/* panel */
:is(lg-panel,lg-glass-group)[cutout] { clip-path: var(--lg-cut-path,none); }
lg-panel[hidden] { display: none; }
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
.lg-press-light { position: absolute; inset: 0; border-radius: inherit; corner-shape: inherit; opacity: 0;
  background: radial-gradient(circle 80px at var(--lx,50%) var(--ly,50%), rgb(255 255 255 / 48%), transparent); }
:is(.lg-button__el,.lg-task):active .lg-press-light { opacity: 1; transition-duration: .04s; }
[data-lg-ink="dark"] { --lg-on-glass: #111; --lg-tint: rgb(255 255 255 / 48%); }
[data-lg-ink="light"] { --lg-on-glass: white; --lg-tint: rgb(0 0 0 / 45%); }
[data-lg-ink] > .lg-surface .lg-surface__tint { transition: background-color .22s; }

/* Profiled controls also get a polygonal clip when native curves are missing. */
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
.lg-task:focus-visible { outline: 2px solid var(--lg-focus); outline-offset: 3px; }
.lg-task[aria-disabled=true] { cursor: default; }
.lg-task:disabled { opacity: .5; }
.lg-task__status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.lg-task__sweep {
  position: absolute; inset: 0; z-index: 4; overflow: hidden; pointer-events: none;
  border-radius: inherit; corner-shape: inherit;
}
.lg-task__sweep > span {
  position: absolute; inset: -30% 0; background: linear-gradient(108deg,transparent 26%,rgb(255 255 255 / 12%) 40%,
    rgb(255 255 255 / 46%) 50%,color-mix(in srgb,var(--lg-on) 20%,transparent) 56%,transparent 76%);
}
.lg-task__body, .lg-task__drop { position: relative; display: grid; place-items: center; min-height: 48px; }
lg-action-button, lg-action-button > .lg-task { min-width: min(152px, 100%); }
lg-action-button > .lg-task { width: max-content; max-width: 100%; }
.lg-task__body { flex: auto; min-width: 0; padding: 4px 12px; }
/* Keep the original 20px inset and wrapped height of the idle label.
   The other states share one invisible, zero-height width measurement. */
.lg-task__body::before { content: attr(data-idle); visibility: hidden; padding-inline: 8px; overflow-wrap: anywhere; }
.lg-task__body::before, .lg-task__body > .lg-task__label { grid-area: 1 / 1; }
.lg-task__body::after, .lg-pull__button::before {
  content: attr(data-labels); grid-area: 1 / 1; visibility: hidden; height: 0; white-space: pre; overflow: hidden;
}
.lg-task__drop { flex: none; width: 48px; }
.lg-task__bridge { position: absolute; top: 0; left: -28px; width: 48px; height: 48px; background: var(--lg-action); transform: scaleY(0);
  clip-path: path('M0 0 C20 0 16 15 24 15 S28 0 48 0 V48 C28 48 32 33 24 33 S20 48 0 48 Z'); }
.lg-task__label { position: relative; overflow-wrap: anywhere; }
.lg-task__mark { position: relative; display: grid; place-items: center; width: 24px; height: 24px; pointer-events: none; }
.lg-task__mark svg { width: 21px; height: 21px; }
.lg-task .lg-surface__tint { background: color-mix(in srgb, var(--lg-action) 84%, transparent); }
[data-state=pending] .lg-task__mark::before { content: ''; width: 18px; height: 18px; box-sizing: border-box; border: 2px solid; border-right-color: transparent; border-radius: 50%; animation: lg-turn .7s linear infinite; }
@keyframes lg-turn { to { rotate: 360deg; } }
lg-slide-confirm { width: 300px; --lg-corner: 22px; --_lg-size: calc(var(--lg-corner) + var(--_lg-soft)*6px); }
/* The handle is inset 4px from the ends of the 56px track. */
lg-slide-confirm .lg-task > .lg-profile { --_lg-size: calc(var(--lg-corner) + var(--_lg-soft)*2px); }
@supports not (corner-shape: superellipse(1.16)) {
  lg-slide-confirm .lg-task > .lg-confirm__track { clip-path: polygon(var(--_lg-points)); }
}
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
/* The fallback shadow masks its interior. Keep the tint in the clipped handle. */
lg-slide-confirm .lg-corner::after { content: ''; position: absolute; inset: 0; background: rgb(255 255 255 / 35%); }
lg-slide-confirm .lg-lens-shadow { opacity: 1; box-shadow: var(--lg-shadow-2), inset 0 0 0 1px rgb(255 255 255 / 60%); }
lg-slide-confirm .lg-task__mark { position: absolute; z-index: 3; top: 16px; left: calc(var(--lg-travel,28px) - 12px); color: #111; }
lg-slide-confirm:is([data-state=pending],[data-state=success]) .lg-confirm__track:not(.lg-confirm__copy) { color: white; padding: 0 56px 0 16px; background: var(--lg-action); }
lg-slide-confirm:is([data-state=pending],[data-state=success]) .lg-confirm__copy { color: transparent; background: var(--lg-action); }
lg-slide-confirm:is([data-state=idle],[data-state=error]) .lg-task__mark { opacity: calc(1 - var(--lg-filled,0)); }
lg-slide-confirm:is([data-state=pending],[data-state=success]) .lg-task__mark { color: white; }
lg-slide-confirm:is([data-state=pending],[data-state=success]) .lg-corner::after { background: rgb(0 0 0 / 12%); }

/* Editable surfaces and detachable field actions */
:is(lg-textarea,lg-search,lg-input,lg-select,lg-tabbar), :is(lg-textarea,lg-search,lg-input,lg-select,lg-tabbar) * { box-sizing: border-box; }
lg-textarea, lg-input, lg-search, lg-select {
  position: relative; display: inline-flex; align-items: center; vertical-align: middle; isolation: isolate;
  width: min(340px, 100%); min-width: 0; color: var(--lg-text); --lg-corner: 20px;
}
:is(lg-textarea,lg-input,lg-search,lg-select)[disabled] { opacity: .55; }
.lg-field { display: flex; align-items: center; width: 100%; min-width: 0; height: 48px; position: relative; }
.lg-field .lg-surface__tint, lg-tabbar .lg-surface__tint {
  background: color-mix(in srgb, var(--lg-surface) 74%, transparent); box-shadow: inset 0 0 0 1px rgb(128 128 128 / 25%);
}
.lg-field:focus-within, .lg-field__scope:focus-visible, .lg-field__clear:focus-visible, lg-tabbar > :is(a,button):focus-visible {
  outline: 2px solid var(--lg-focus); outline-offset: 2px;
}
.lg-field__text, .lg-field__select {
  position: relative; flex: 1; min-width: 0; height: 100%; width: 100%; margin: 0; padding: 0 16px; border: 0;
  background: transparent; color: inherit; font: inherit; font-size: 16px; outline: 0; appearance: none;
}
.lg-field > :is(.lg-field__text, .lg-field__select):focus-visible { outline: none; }
.lg-field__text::placeholder { color: currentColor; opacity: .66; }
.lg-field__text::-webkit-search-cancel-button { display: none; }
.lg-field__icon { position: relative; display: flex; padding-inline-start: 16px; }
.lg-field__icon + .lg-field__text { padding-inline-start: 10px; }
.lg-field svg, .lg-field__clear svg { width: 20px; height: 20px; flex: none; }
.lg-field__clear, .lg-field__scope, .lg-choices {
  background: color-mix(in srgb, var(--lg-surface) 83%, transparent); color: inherit;
  backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
  box-shadow: var(--lg-shadow-2), inset 0 0 0 1px rgb(128 128 128 / 22%);
}
.lg-field__clear, .lg-field__scope {
  flex: none; height: 48px; padding: 0; border: 0; cursor: pointer; font: inherit; font-size: 14px;
}
.lg-field__clear {
  position: absolute; inset-inline-end: 0; display: grid; place-items: center; width: 48px;
  transform: translateX(-24px) scale(.3); opacity: 0; visibility: hidden;
  transition: transform .32s cubic-bezier(.2,.85,.25,1.35), opacity .16s, visibility 0s .18s;
}
[data-clearable] > .lg-field__clear { transform: none; opacity: 1; visibility: visible; transition-delay: 0s; }
[data-clearable] > .lg-field { margin-inline-end: 56px; }
/* A narrowing neck joins the glass for the first half of separation.
   Only the decoration animates. The caret and target already have their final geometry. */
[data-clearable] > .lg-field__clear::before {
  content: ''; position: absolute; inset-inline-start: -21px; width: 34px; height: 48px;
  pointer-events: none; opacity: 0; background: var(--lg-surface);
  clip-path: path('M0 0 C11 0 7 14 17 14 S23 0 34 0 V48 C23 48 27 34 17 34 S11 48 0 48 Z');
  animation: lg-neck .27s ease-in;
}
@keyframes lg-neck { from { opacity: .8; } to { opacity: 0; transform: scaleY(.08); } }
.lg-field__clear:hover { color: var(--lg-accent); }
.lg-field__scope { max-width: 32%; padding-inline: 10px; margin-inline-end: 8px; text-overflow: ellipsis; }
lg-search:not(:focus-within):not([data-clearable]):not(:has(.lg-field__scope option:checked:not([value=""]))) > .lg-field__scope { display: none; }
lg-search > .lg-field__scope { animation: lg-split .28s cubic-bezier(.2,.85,.25,1.2); }
@keyframes lg-split { from { opacity: 0; transform: translateX(24px) scale(.6); } }
.lg-field__select { cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 8px; text-align: start; }
.lg-field__select > span { text-overflow: ellipsis; white-space: nowrap; overflow: hidden; }
.lg-field__select[aria-expanded=true] svg { transform: rotate(180deg); }
.lg-choices {
  position: fixed; inset: auto; margin: 0; padding: 5px; border: 0; z-index: 1001; font: inherit;
  overflow: auto; overscroll-behavior: contain; text-align: start; animation: lg-expand .24s cubic-bezier(.2,.85,.25,1.14);
}
@keyframes lg-expand { from { opacity: 0; transform: scale(.94,.75); } }
.lg-choice {
  display: flex; align-items: center; min-height: 44px; padding: 8px 12px; font-size: 15px; line-height: 1.4;
  overflow-wrap: anywhere; gap: 12px; --lg-corner: 14px;
}
.lg-choice[aria-selected=true]::after { content: '✓'; margin-inline-start: auto; }
.lg-choice[aria-disabled=true] { opacity: .48; }
.lg-choice[aria-disabled=false] { cursor: pointer; }
.lg-choices:not([data-lens]) > .lg-choice[data-active] { color: white; background: var(--lg-on); }
.lg-choices > .lg-corner { --lg-corner: 14px; }
.lg-choices__copy { position: absolute; padding: 5px; color: white; background: var(--lg-on); }

/* Modal backdrop fades from a soft rim to full frost at the center. */
lg-dialog { display: contents; }
lg-dialog > .lg-overlay { backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); inset: 0; margin: auto; width: min(var(--lg-dialog-width,420px),100vw - 32px); max-width: none; max-height: none; }
lg-dialog > .lg-overlay::backdrop {
  background: rgb(0 0 0 / 42%); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  mask-image: radial-gradient(ellipse, black 24%, rgb(0 0 0 / 48%)); animation: lg-dim .2s ease-out;
}
@keyframes lg-dim { from { opacity: 0; } }
html:has(lg-dialog > dialog[open]) { overflow: hidden; }

/* Bottom navigation. Use fixed only when the page owns the safe area. */
lg-tabbar, lg-tabbar .lg-nav__copy { display: flex; align-items: center; padding: 5px; gap: 4px; }
lg-tabbar { position: relative; isolation: isolate; width: min(420px,100%); color: var(--lg-text);
  --lg-corner: 24px; touch-action: pan-y pinch-zoom; user-select: none; -webkit-user-select: none; }
lg-tabbar[fixed] { position: fixed; bottom: calc(12px + env(safe-area-inset-bottom)); left: 50%; translate: -50% 0; width: min(420px,100% - 24px); z-index: 100; }
lg-tabbar > :is(a,button), lg-tabbar .lg-nav__copy > span {
  position: relative; z-index: 2; display: flex; flex: 1 1 0; flex-direction: column; gap: 3px; justify-content: center; align-items: center;
  background: transparent; margin: 0; border: 0; border-radius: 0; padding: 0 2px; min-width: 0; height: 56px; overflow: hidden;
  color: inherit; font: inherit; font-size: 12px; font-weight: 600; line-height: 1.2; white-space: nowrap; text-decoration: none; cursor: pointer;
}
lg-tabbar :is(a,button,.lg-nav__copy > span) > span { max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
lg-tabbar svg { width: 22px; height: 22px; }
lg-tabbar > button:disabled { opacity: .45; }
lg-tabbar > .lg-corner { z-index: 3; --lg-corner: 19px; }
lg-tabbar .lg-nav__copy { background: var(--lg-on); color: white; }
lg-tabbar > .lg-lens-shadow { opacity: 1; --lg-corner: 19px; }
@media (prefers-reduced-motion: reduce) {
  .lg-field__clear { transition: none; }
  [data-clearable] > .lg-field__clear::before { animation: none; }
  lg-search > .lg-field__scope, .lg-choices, lg-dialog > .lg-overlay::backdrop { animation: none; }
}
@media (prefers-reduced-transparency: reduce) {
  .lg-field .lg-surface__tint, .lg-field__clear, .lg-field__scope, .lg-choices, lg-tabbar .lg-surface__tint { background: var(--lg-surface); }
  lg-dialog > .lg-overlay { backdrop-filter: none; -webkit-backdrop-filter: none; }
  lg-dialog > .lg-overlay::backdrop { mask-image: none; backdrop-filter: none; -webkit-backdrop-filter: none; background: rgb(0 0 0 / 65%); }
}


/* Calendar wheels */
:is(lg-picker,lg-timepicker,lg-datepicker,lg-carousel,lg-accordion), :is(lg-picker,lg-timepicker,lg-datepicker,lg-carousel,lg-accordion) * { box-sizing: border-box; }
lg-picker, lg-timepicker, lg-datepicker, lg-carousel, lg-accordion { display: block; position: relative; isolation: isolate; min-width: 0; max-width: 100%; color: var(--lg-text); }
lg-picker, lg-timepicker, lg-datepicker { width: 344px; padding: 14px 12px 10px; --lg-corner: 24px; font-variant-numeric: tabular-nums; }
:is(lg-picker,lg-timepicker,lg-datepicker)[disabled] { opacity: .6; }
:is(lg-picker,lg-timepicker,lg-datepicker) > .lg-surface .lg-surface__tint, lg-accordion :is(summary,.lg-fold__panel) > .lg-surface .lg-surface__tint {
  background: color-mix(in srgb,var(--lg-surface) 78%,transparent); box-shadow: inset 0 0 0 1px rgb(128 128 128 / 19%);
}
.lg-date__headers, .lg-date__grid, .lg-date__copy { display: grid; grid-template-columns: repeat(var(--lg-columns,3),minmax(0,1fr)); position: relative; text-align: center; }
.lg-date__headers { font-size: 12px; font-weight: 600; line-height: 20px; margin-bottom: 4px; }
.lg-date__headers span, .lg-date__strip span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.lg-date__grid { height: 190px; grid-template-rows: 100%; user-select: none; -webkit-user-select: none; }
.lg-date__wheel { position: relative; overflow: hidden; mask-image: linear-gradient(transparent,#000 40% 60%,transparent); cursor: grab; --lg-corner: 14px; }
:is(lg-picker,lg-timepicker,lg-datepicker):not([disabled]) .lg-date__wheel { touch-action: pan-x pinch-zoom; }
.lg-date__wheel:active { cursor: grabbing; }
.lg-date__strip { height: 100%; min-height: 0; }
.lg-date__strip span { height: 20%; display: grid; align-items: center; font-size: 16px; font-weight: 500; }
.lg-date__band { position: absolute; top: 0; left: 0; width: 100%; height: 20%; pointer-events: none; overflow: hidden; --lg-corner: 14px; box-shadow: var(--lg-shadow-1); }
.lg-date__copy { position: absolute; grid-template-rows: 100%; overflow: hidden; background: var(--lg-on); color: white; }
.lg-date__copy span { font-weight: 650; }
.lg-date__wheel:focus-visible, lg-accordion summary:focus-visible, .lg-carousel__controls button:focus-visible {
  outline: 2px solid var(--lg-focus); outline-offset: -2px;
}

/* One live carousel track inside a fixed refracting window. */
lg-carousel { width: 100%; aspect-ratio: 16 / 9; --lg-corner: 24px; }
.lg-carousel__view { position: absolute; inset: 0; overflow: hidden; touch-action: pan-y pinch-zoom; background: var(--lg-surface); }
.lg-carousel__track { display: flex; width: 100%; height: 100%; }
.lg-carousel__slide { flex: 0 0 100%; min-width: 0; height: 100%; position: relative; overflow: hidden; }
.lg-carousel__slide > :only-child { display: block; margin: 0; width: 100%; height: 100%; }
.lg-carousel__slide img { display: block; width: 100%; height: 100%; object-fit: cover; -webkit-user-drag: none; }
.lg-carousel__view, .lg-carousel__controls { user-select: none; -webkit-user-select: none; }
.lg-carousel__controls:not([hidden]) {
  position: absolute; display: flex; align-items: center; left: 50%; bottom: 12px; translate: -50% 0;
  background: rgb(0 0 0 / 62%); color: white; backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
  box-shadow: var(--lg-shadow-2), inset 0 0 0 1px rgb(255 255 255 / 24%); --lg-corner: 18px;
}
.lg-carousel__controls span { direction: ltr; white-space: nowrap; font-size: 14px; font-weight: 600; font-variant-numeric: tabular-nums; }
.lg-carousel__controls button { display: grid; place-items: center; width: 44px; height: 44px; padding: 0; background: none; border: 0; color: inherit; cursor: pointer; }
.lg-carousel__controls button[aria-disabled=true] { opacity: .45; cursor: default; }
.lg-carousel__controls button[aria-disabled=false]:hover { background: rgb(255 255 255 / 16%); }
.lg-carousel__controls svg { width: 20px; height: 20px; }
.lg-carousel__controls button:first-child svg { rotate: 180deg; }
.lg-carousel__controls:dir(rtl) svg { scale: -1 1; }

/* Split glass accordion */
lg-accordion { width: 420px; display: grid; grid-template-columns: minmax(0,1fr); gap: 10px; --lg-corner: 18px; }
lg-accordion > details { min-width: 0; }
lg-accordion > details > summary {
  position: relative; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 13px 18px;
  min-height: 50px; cursor: pointer; list-style: none; text-align: start; font-size: 16px; font-weight: 600; line-height: 1.4;
}
lg-accordion > details > summary::-webkit-details-marker { display: none; }
.lg-fold__title, .lg-fold__body { position: relative; min-width: 0; overflow-wrap: anywhere; }
.lg-fold__mark { position: relative; display: flex; flex: none; transition: rotate .24s; }
.lg-fold__mark svg { width: 20px; height: 20px; }
lg-accordion summary[aria-expanded=true] .lg-fold__mark { rotate: 180deg; color: var(--lg-accent); }
.lg-fold__reveal { position: relative; display: flow-root; }
.lg-fold__reveal[data-moving] { overflow: clip; }
.lg-fold__panel { position: relative; margin-top: 6px; padding: 16px 18px; }
.lg-fold__body { text-align: start; font-size: 15px; line-height: 1.55; }
.lg-fold__body > :first-child { margin-top: 0; }
.lg-fold__body > :last-child { margin-bottom: 0; }
@media (prefers-reduced-motion: reduce) { .lg-fold__mark { transition: none; } }
@media (prefers-reduced-transparency: reduce) {
  :is(lg-picker,lg-timepicker,lg-datepicker) > .lg-surface .lg-surface__tint, lg-accordion :is(summary,.lg-fold__panel) > .lg-surface .lg-surface__tint { background: var(--lg-surface); }
  .lg-carousel__controls:not([hidden]) { background: black; }
}


/* Shared transitions, focused guidance, navigation titles and text magnification */
lg-text-magnifier:not([hidden]) { display: block; }
lg-text-magnifier[for]:not([hidden]) { display: contents; }
.lg-mag__lens {
  box-sizing: border-box; position: fixed; inset: auto; z-index: 1001; margin: 0; padding: 0; border: 0;
  --lg-corner: 24px; background: transparent; color: var(--lg-text); isolation: isolate; overflow: visible;
  pointer-events: none; user-select: none; -webkit-user-select: none;
}
.lg-mag__lens > .lg-surface .lg-surface__tint {
  background: color-mix(in srgb,var(--lg-surface) 92%,transparent);
  box-shadow: inset 0 0 0 1px rgb(128 128 128 / .25),0 6px 20px rgb(0 0 0 / .15);
}
.lg-mag__view {
  position: absolute; inset: 0; overflow: hidden;
  -webkit-mask-image: linear-gradient(to right,transparent,#000 10%,#000 90%,transparent);
  mask-image: linear-gradient(to right,transparent,#000 10%,#000 90%,transparent);
}
.lg-mag__strip { position: absolute; left: 50%; top: 50%; width: max-content; line-height: 1.3; transform-origin: left center; }
.lg-mag__selection { background: var(--lg-on); color: white; position: relative; }
.lg-mag__selection::after {
  content: ''; position: absolute; inset-block: -2px; inset-inline-end: -1px; width: 1px; background: var(--lg-on);
}
.lg-mag__selection[data-back]::after { inset-inline: -1px auto; }
@media (prefers-reduced-transparency: reduce) {
  .lg-mag__lens > .lg-surface .lg-surface__tint { background: var(--lg-surface); }
}
@media (forced-colors: active) {
  .lg-mag__selection { forced-color-adjust: none; background: Highlight; color: HighlightText; }
}

lg-morph:not([hidden]) {
  position: relative; isolation: isolate; display: inline-grid; grid-template-columns: minmax(0,1fr); vertical-align: middle;
  max-width: 100%; min-width: 0; color: var(--lg-text); --lg-corner: 22px;
}
lg-morph[disabled] { opacity: .55; }
.lg-morph__frame { position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; }
.lg-morph__frame > .lg-surface .lg-surface__tint {
  background: color-mix(in srgb,var(--lg-surface) 80%,transparent);
  box-shadow: inset 0 0 0 1px rgb(128 128 128 / 19%);
}
lg-morph > [hidden] { display: none; }
.lg-morph__body:not([hidden]) {
  position: relative; display: flex; align-items: center; justify-content: center; flex-wrap: wrap;
  padding: 5px; gap: 4px; box-sizing: border-box; overflow-wrap: anywhere;
}
lg-morph > button[slot="trigger"], .lg-morph__body > :is(button,a) {
  position: relative; box-sizing: border-box; min-height: 44px; max-width: 100%;
  padding: 8px 14px; color: inherit; background: transparent; border: 0; border-radius: 0;
  font: inherit; font-size: 15px; font-weight: 600; text-decoration: none; cursor: pointer; overflow-wrap: anywhere;
}
lg-morph > button[slot="trigger"] { min-height: 48px; padding-inline: 20px; width: 100%; }
.lg-morph__body > a:not([hidden]) { display: inline-flex; align-items: center; }
lg-morph > button[slot="trigger"]:enabled:hover, .lg-morph__body > :is(button:enabled,a):hover { background: var(--lg-on); color: white; }
.lg-morph__body > :disabled { cursor: default; opacity: .55; }
lg-morph > button[slot="trigger"]:disabled { cursor: default; }
lg-morph > button[slot="trigger"]:focus-visible, .lg-morph__body > :is(button,a):focus-visible,
.lg-morph__body:focus-visible { outline: 2px solid var(--lg-focus); outline-offset: -2px; }
@supports (corner-shape: squircle) {
  lg-morph > button[slot="trigger"] { border-radius: var(--lg-corner); corner-shape: squircle; }
  .lg-morph__body > :is(button,a) { border-radius: 16px; corner-shape: squircle; }
}
@media (prefers-reduced-transparency: reduce) {
  .lg-morph__frame > .lg-surface .lg-surface__tint { background: var(--lg-surface); }
}

lg-spotlight:not([hidden]) { display: contents; }
.lg-spot__layer[hidden] { display: none; }
.lg-spot__layer {
  position: fixed; inset: 0; width: auto; height: auto; max-width: none; max-height: none; margin: 0;
  padding: 0; border: 0; overflow: hidden; background: transparent; pointer-events: none; z-index: 1001;
}
.lg-spot__mask, .lg-spot__shield { position: absolute; inset: 0; }
.lg-spot__mask { background: rgb(0 0 0 / 48%); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); }
.lg-spot__ring { position: absolute; outline: 2px solid var(--lg-on); box-shadow: 0 0 0 3px rgb(255 255 255 / 66%); }
.lg-spot__shield, .lg-spot__panel { pointer-events: auto; }
.lg-spot__layer > .lg-spot__panel {
  display: flex; align-items: center; gap: 4px; width: var(--lg-spot-width,320px); --lg-corner: 22px;
  backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
}
.lg-spot__layer > .lg-spot__panel > .lg-surface .lg-surface__tint { background: color-mix(in srgb,var(--lg-surface) 94%,transparent); }
.lg-spot__panel > .lg-overlay__body { flex: 1; min-width: 0; padding: 14px 16px; padding-inline-end: 0; }
.lg-spot__exit {
  display: grid; place-items: center; position: relative; flex: none; width: 44px; height: 44px; padding: 0;
  margin-inline-end: 4px; background: transparent; border: 0; color: inherit; cursor: pointer; --lg-corner: 14px;
}
.lg-spot__exit svg { width: 20px; height: 20px; }
.lg-spot__exit:hover { background: color-mix(in srgb,currentColor 10%,transparent); }
.lg-spot__exit:focus-visible { outline: 2px solid var(--lg-focus); outline-offset: -3px; }
@media (prefers-reduced-transparency: reduce) {
  .lg-spot__mask, .lg-spot__layer > .lg-spot__panel { backdrop-filter: none; -webkit-backdrop-filter: none; }
  .lg-spot__mask { background: rgb(0 0 0 / 70%); }
  .lg-spot__layer > .lg-spot__panel > .lg-surface .lg-surface__tint { background: var(--lg-surface); }
  .lg-spot__layer > .lg-spot__panel > .lg-surface .lg-surface__tint { background: var(--lg-surface); }
}

lg-large-title:not([hidden]) {
  display: block; box-sizing: border-box; position: sticky; top: calc(var(--lg-title-top,0px) - 56px);
  height: 108px; min-width: 0; z-index: 2; pointer-events: none; color: var(--lg-text);
}
.lg-title__bar {
  position: sticky; isolation: isolate; top: var(--lg-title-top,0px); display: flex; align-items: center;
  height: 52px; padding-inline: 4px; box-sizing: border-box; pointer-events: auto; --lg-corner: 18px;
  --lg-title-progress: 0; --lg-title-gap: 14px;
}
.lg-title__bar > .lg-surface .lg-surface__tint {
  background: color-mix(in srgb,var(--lg-surface) calc(72% + 23% * var(--lg-title-progress)),transparent);
  box-shadow: inset 0 0 0 1px rgb(128 128 128 / 18%);
}
.lg-title__bar > .lg-title__heading {
  position: absolute; box-sizing: border-box; top: 50%; margin: 0; width: max-content; color: inherit;
  font: 700 calc(32px - 14px * var(--lg-title-progress))/1.2 system-ui; letter-spacing: -.025em;
  white-space: nowrap; text-overflow: ellipsis; overflow: hidden;
  max-width: calc(100% - 2 * var(--lg-title-gap));
  inset-inline-start: calc(var(--lg-title-gap) + (50% - var(--lg-title-gap)) * var(--lg-title-progress));
  translate: calc(-50% * var(--lg-title-progress)) calc(-50% + 56px * (1 - var(--lg-title-progress)));
}
.lg-title__bar:dir(rtl) > .lg-title__heading {
  translate: calc(50% * var(--lg-title-progress)) calc(-50% + 56px * (1 - var(--lg-title-progress)));
}
.lg-title__bar > :is(button,a) {
  position: relative; box-sizing: border-box; height: 44px; min-width: 44px; max-width: 34%;
  padding: 0 10px; border: 0; color: var(--lg-on); background: transparent;
  font: 600 16px/44px system-ui; text-align: center; text-decoration: none; cursor: pointer;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; --lg-corner: 14px;
}
.lg-title__bar > .lg-title__heading + :is(button,a) { margin-inline-start: auto; }
.lg-title__bar > :is(button,a):focus-visible { outline: 2px solid var(--lg-focus); outline-offset: -2px; }
.lg-title__bar > :is(button,a):not(:disabled):hover { background: var(--lg-on); color: white; }
.lg-title__bar > button:disabled { opacity: .45; cursor: default; }
@media (prefers-reduced-transparency: reduce) {
  .lg-title__bar > .lg-surface .lg-surface__tint { background: var(--lg-surface); }
}

/* Page navigation, selection, reordering, commands and refresh */
lg-page-control:not([hidden]) {
  display: inline-flex; position: relative; isolation: isolate; align-items: center; vertical-align: middle;
  max-width: 100%; min-height: 48px; padding: 2px 14px 2px 8px; gap: 8px; box-sizing: border-box;
  color: var(--lg-text); --lg-corner: 20px; touch-action: pan-y pinch-zoom;
  user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent;
}
lg-page-control:dir(rtl) { padding-inline: 8px 14px; }
lg-page-control[aria-disabled=true] { opacity: .6; }
lg-page-control:focus-visible { outline: 2px solid var(--lg-focus); outline-offset: 3px; }
lg-page-control > .lg-surface .lg-surface__tint {
  background: color-mix(in srgb,var(--lg-surface) 80%,transparent); box-shadow: inset 0 0 0 1px rgb(128 128 128 / 20%);
}
.lg-pages__dots { position: relative; display: flex; align-items: center; min-width: 0; cursor: pointer; }
.lg-pages__dots > span { display: grid; place-items: center; height: 44px; width: 28px; min-width: 0; }
.lg-pages__dots > span::after { content: ''; height: 8px; width: 8px; background: currentColor; opacity: .38; }
.lg-pages__dots > [data-small]::after { scale: .65; }
.lg-pages__dots > [data-active]::after {
  background: var(--lg-on); opacity: 1; scale: 1.48; box-shadow: inset 0 1px 1px rgb(255 255 255 / .42);
}
.lg-pages__status { position: relative; flex: none; font: 600 13px/1.3 system-ui; font-variant-numeric: tabular-nums;
  white-space: nowrap; text-align: end; max-width: 50%; overflow: hidden; text-overflow: ellipsis; }
/* The final page is the widest tabular label. Measure it with the live font
   so dragging across a digit boundary never moves the dots under the pointer. */
.lg-pages__status::before { content: attr(data-limit); display: block; height: 0; visibility: hidden; }
@supports (corner-shape: squircle) {
  .lg-pages__dots > span::after { corner-shape: squircle; border-radius: 50%; }
}
@media (prefers-reduced-motion: no-preference) {
  .lg-pages__dots > span::after { transition: scale .24s cubic-bezier(.18,.85,.24,1.36), opacity .16s, background-color .16s; }
}
@media (prefers-reduced-transparency: reduce) {
  lg-page-control > .lg-surface .lg-surface__tint { background: var(--lg-surface); }
}

lg-edit-menu:not([hidden]) { display: block; }
lg-edit-menu > lg-toolbar.lg-edit__bar:not([hidden]) {
  position: fixed; inset: auto; margin: 0; width: max-content; max-width: calc(100vw - 16px);
  border: 0; background: transparent; color: var(--lg-text); z-index: 1000; overflow: visible;
  user-select: none; -webkit-user-select: none;
}
lg-edit-menu > .lg-edit__bar[hidden] { display: none; }
lg-edit-menu > .lg-edit__bar > :is(button,a) { max-width: 100%; white-space: normal; overflow-wrap: anywhere; }

lg-reorder-list:not([hidden]) {
  display: grid; position: relative; isolation: isolate; gap: 6px; width: min(340px,100%); min-width: 0;
  grid-template-columns: minmax(0,1fr); color: var(--lg-text); overflow-anchor: none;
}
.lg-reorder__row:not([hidden]) {
  position: relative; isolation: isolate; box-sizing: border-box; display: flex; gap: 10px; align-items: center;
  min-height: 52px; padding: 4px 4px 4px 16px; padding-inline: 16px 4px; list-style: none;
  --lg-corner: 18px; translate: 0 var(--lg-row-y,0px);
}
.lg-reorder__row > .lg-surface .lg-surface__tint {
  background: color-mix(in srgb,var(--lg-surface) 80%,transparent); box-shadow: inset 0 0 0 1px rgb(128 128 128 / 19%);
}
.lg-reorder__row[data-lg-lift] { z-index: 2; }
.lg-reorder__row[data-lg-lift] > .lg-surface .lg-surface__tint {
  box-shadow: inset 0 0 0 2px var(--lg-on),0 8px 20px rgb(0 0 0 / .18);
}
.lg-reorder__content { position: relative; flex: 1; min-width: 0; overflow-wrap: anywhere; }
.lg-reorder__handle {
  position: relative; display: grid; place-items: center; box-sizing: border-box; flex: none;
  width: 44px; height: 44px; padding: 0; margin: 0; border: 0; background: transparent;
  color: inherit; cursor: grab; user-select: none; -webkit-user-select: none; --lg-corner: 14px;
}
.lg-reorder__handle:enabled { touch-action: none; }
.lg-reorder__handle svg { width: 20px; height: 20px; pointer-events: none; }
.lg-reorder__handle:enabled:hover { background: color-mix(in srgb,currentColor 10%,transparent); }
.lg-reorder__handle[aria-pressed=true] { color: var(--lg-on); cursor: grabbing; }
.lg-reorder__handle:focus-visible { outline: 2px solid var(--lg-focus); outline-offset: -3px; }
.lg-reorder__handle:disabled { cursor: default; opacity: .38; }
@media (prefers-reduced-motion: no-preference) {
  .lg-reorder__row { transition: scale .18s ease-out; }
  .lg-reorder__row[data-lg-lift] { scale: 1.015; }
}
@media (prefers-reduced-transparency: reduce) {
  .lg-reorder__row > .lg-surface .lg-surface__tint { background: var(--lg-surface); }
}

/* A fixed search line keeps the caret still as a query shrinks the options. */
lg-command-palette:not([hidden]) { display: contents; }
lg-command-palette > .lg-overlay {
  inset: auto 0; margin: 0 auto; width: min(var(--lg-command-width,520px),100vw - 24px);
  max-width: none; max-height: none; backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
}
lg-command-palette > .lg-overlay::backdrop { background: rgb(0 0 0 / 42%); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
html:has(lg-command-palette > dialog[open]) { overflow: hidden; }
lg-command-palette > .lg-overlay > .lg-overlay__body {
  display: flex; flex-direction: column; align-items: stretch; gap: 0; text-align: start; padding: 8px; overflow: hidden;
}
.lg-command__field { display: flex; align-items: center; gap: 10px; padding: 0 0 6px; padding-inline-start: 12px; border-bottom: 1px solid color-mix(in srgb,currentColor 18%,transparent); }
.lg-command__icon, .lg-command__exit { display: grid; place-items: center; }
.lg-command__icon svg, .lg-command__exit svg { width: 20px; height: 20px; }
.lg-command__query { flex: 1; min-width: 0; height: 44px; color: inherit; font: inherit; font-size: 16px; background: transparent; padding: 0; border: 0; border-radius: 0; outline: none; }
.lg-command__field:has(:focus-visible) { border-color: var(--lg-focus); }
.lg-command__query::placeholder { color: inherit; opacity: .7; }
.lg-command__exit { width: 44px; height: 44px; border: 0; background: transparent; color: inherit; cursor: pointer; --lg-corner: 16px; }
.lg-command__exit:hover { background: color-mix(in srgb,currentColor 10%,transparent); }
.lg-command__exit:focus-visible { outline: 2px solid var(--lg-focus); outline-offset: -2px; }
.lg-command__list { overflow: auto; overscroll-behavior: contain; max-height: 360px; min-height: 0; }
.lg-command__list:not(:empty) { margin-top: 6px; }
.lg-command__list > section[aria-label]::before { content: attr(aria-label); display: block; padding: 10px 12px 6px; opacity: .75; font-size: 12px; font-weight: 600; }
.lg-command__list [role=option] {
  display: flex; align-items: center; gap: 10px; width: 100%; min-height: 44px; padding: 8px 12px; border: 0; --lg-corner: 14px;
  text-align: start; font: inherit; font-size: 15px; color: inherit; text-decoration: none; background: transparent; cursor: pointer; overflow-wrap: anywhere;
}
.lg-command__list [role=option] > kbd { margin-inline-start: auto; opacity: .8; }
.lg-command__list [role=option][aria-selected=true] { color: white; background: var(--lg-on); }
.lg-command__list [role=option]:is(:disabled,[aria-disabled=true]) { opacity: .48; cursor: default; }
.lg-command__list [data-lg-filtered], .lg-command__list [hidden] { display: none; }
.lg-command__empty { padding: 24px 12px; font-size: 14px; text-align: center; }
/* Top-layer surfaces may have no blurred backdrop. Keep text behind them quiet. */
:is(lg-command-palette > .lg-overlay, lg-edit-menu > .lg-edit__bar) > .lg-surface .lg-surface__tint {
  background: color-mix(in srgb,var(--lg-surface) 94%,transparent);
}
@media (prefers-reduced-transparency: reduce) {
  lg-command-palette > .lg-overlay, lg-command-palette > .lg-overlay::backdrop { backdrop-filter: none; -webkit-backdrop-filter: none; }
  :is(lg-command-palette > .lg-overlay, lg-edit-menu > .lg-edit__bar) > .lg-surface .lg-surface__tint { background: var(--lg-surface); }
}

/* A local scrollport with an always reachable refresh button. */
lg-pull-refresh:not([hidden]) {
  position: relative; display: grid; grid-template-rows: auto minmax(0,1fr); isolation: isolate; overflow: clip;
  width: min(340px,100%); height: var(--lg-pull-height,220px); min-width: 0; max-width: 100%;
  gap: 6px; padding: 8px; color: var(--lg-text); --lg-corner: 24px;
}
lg-pull-refresh, lg-pull-refresh * { box-sizing: border-box; }
lg-pull-refresh > .lg-surface .lg-surface__tint {
  background: color-mix(in srgb,var(--lg-surface) 78%,transparent); box-shadow: inset 0 0 0 1px rgb(128 128 128 / 20%);
}
.lg-pull__button {
  position: relative; isolation: isolate; display: inline-grid; grid-template-columns: minmax(0,1fr);
  justify-self: center; min-width: 0; min-height: 44px; max-width: 100%; padding: 6px 16px;
  border: none; background: transparent; color: inherit; font: inherit; font-size: 15px; font-weight: 600;
  cursor: pointer; --lg-corner: 18px;
}
/* Measure the longest localized state in the same cell, including the
   24px spinner and gap. Center the actual icon and label as a unit. */
.lg-pull__button::before { padding-inline-start: 32px; }
.lg-pull__caption { grid-area: 1 / 1; display: flex; min-width: 0; align-items: center; justify-content: center; gap: 8px; }
.lg-pull__caption > :is(.lg-pull__mark,lg-spinner) { flex: none; width: 24px; justify-content: center; }
.lg-pull__button > .lg-surface .lg-surface__tint { background: color-mix(in srgb,var(--lg-surface) 88%,transparent); }
.lg-pull__button > .lg-surface { z-index: -1; }
.lg-pull__mark:not([hidden]) { display: flex; color: var(--lg-on); }
.lg-pull__label { text-overflow: ellipsis; overflow: hidden; white-space: nowrap; }
.lg-pull__button:disabled { opacity: .55; cursor: default; }
.lg-pull__button[aria-busy=true] { cursor: progress; }
lg-pull-refresh[data-state=armed] .lg-pull__button,
lg-pull-refresh[data-state=armed] .lg-pull__mark { color: white; }
lg-pull-refresh[data-state=armed] .lg-pull__button > .lg-surface .lg-surface__tint { background: var(--lg-on); }
.lg-pull__button:focus-visible { outline: 2px solid var(--lg-focus); outline-offset: 1px; }
lg-pull-refresh > .lg-pull__list {
  position: relative; min-height: 0; max-height: none; padding-inline: 8px; --lg-fade: 18px;
  scrollbar-width: thin;
}
lg-pull-refresh:is([data-state=pulling],[data-state=armed]) .lg-pull__list { user-select: none; cursor: grabbing; }
@media (prefers-reduced-transparency: reduce) {
  lg-pull-refresh > .lg-surface .lg-surface__tint, .lg-pull__button > .lg-surface .lg-surface__tint { background: var(--lg-surface); }
}

/* List actions, filter chips and editable text */
:is(lg-swipe-actions,lg-chip), :is(lg-swipe-actions,lg-chip) * { box-sizing: border-box; }
:is(lg-swipe-actions,lg-chip):not([hidden]) {
  position: relative; isolation: isolate; max-width: 100%; min-width: 0; color: var(--lg-text);
}
lg-swipe-actions:not([hidden]) { display: grid; overflow: clip; width: min(380px,100%); --lg-corner: 20px; }
.lg-swipe__front, .lg-swipe__actions { display: flex; position: relative; align-items: center; min-width: 0; }
.lg-swipe__front { isolation: isolate; padding: 8px 8px 8px 16px; min-height: 64px; gap: 6px; touch-action: pan-y pinch-zoom; user-select: none; cursor: grab; }
.lg-swipe__front:active { cursor: grabbing; }
.lg-swipe__front .lg-surface__tint, lg-chip > .lg-surface .lg-surface__tint {
  background: color-mix(in srgb,var(--lg-surface) 80%,transparent); box-shadow: inset 0 0 0 1px rgb(128 128 128 / 21%);
}
.lg-swipe__content { position: relative; flex: 1; min-width: 0; overflow-wrap: anywhere; }
.lg-swipe__front { padding-inline-start: calc(16px + max(0px, -1 * var(--lg-shift,0px)));
  padding-inline-end: calc(8px + max(0px,var(--lg-shift,0px))); }
.lg-swipe__toggle { flex: none; }
.lg-swipe__actions { position: absolute; inset-block: 0; gap: 3px; max-width: 78%; visibility: hidden; overflow: auto; }
.lg-swipe__actions[data-side=start] { inset-inline-start: 0; }
.lg-swipe__actions[data-side=end] { inset-inline-end: 0; }
.lg-swipe__actions > :is(button,a), .lg-swipe__toggle, .lg-chip__remove {
  color: inherit; font: inherit; font-weight: 550; border: 0; background: transparent; cursor: pointer; margin: 0;
  display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; position: relative; padding: 0;
}
.lg-swipe__actions > :is(button,a):not([hidden]) {
  height: 100%; color: white; background: var(--lg-on); padding-inline: 16px; overflow-wrap: anywhere;
  text-decoration: none; border-radius: inherit; corner-shape: inherit;
}
.lg-swipe__actions > :is(button,a) + :is(button,a) { background: #333; }
.lg-swipe__actions > :is(button,a):is(:disabled,[aria-disabled=true]) { opacity: .55; cursor: default; }
.lg-swipe__toggle { font-size: 20px; --lg-corner: 16px; }
.lg-swipe__toggle:hover, .lg-chip__remove:hover { background: color-mix(in srgb,currentColor 12%,transparent); }
.lg-swipe__actions > [data-lg-armed] { box-shadow: inset 0 0 0 3px white; }
.lg-swipe__actions > :focus-visible, .lg-swipe__toggle:focus-visible, .lg-chip__remove:focus-visible,
.lg-chip__label:has(:focus-visible) { outline: 2px solid var(--lg-focus); outline-offset: -3px; }
.lg-swipe__actions > :focus-visible, lg-chip[data-selected] :is(.lg-chip__label:has(:focus-visible),.lg-chip__remove:focus-visible) { outline-color: white; }
lg-chip:not([hidden]) { display: inline-flex; align-items: center; vertical-align: middle; --lg-corner: 18px; }
lg-chip[data-selected]:not([hidden]) { color: white; }
lg-chip[data-selected] > .lg-surface .lg-surface__tint { background: color-mix(in srgb,var(--lg-on) 94%,transparent); }
lg-glass-group > lg-chip[data-selected] { background: var(--lg-on); }
/* Trade padding for the checkmark so a toggle never reflows adjacent chips. */
.lg-chip__label { position: relative; display: flex; align-items: center; min-height: 44px; min-width: 0; gap: 2px;
  padding-inline: 18px; cursor: pointer; font-size: 15px; font-weight: 550; overflow-wrap: anywhere; user-select: none; }
lg-chip[data-selected] .lg-chip__label { padding-inline: 6px 12px; }
lg-chip[removable] .lg-chip__label { padding-inline-end: 6px; }
lg-chip[removable][data-selected] .lg-chip__label { padding-inline-end: 0; }
.lg-chip__remove { --lg-corner: 16px; }
.lg-chip__check, .lg-chip__remove[hidden], .lg-swipe__actions > [hidden] { display: none; }
lg-chip[data-selected] .lg-chip__check { display: inline-flex; flex: none; }
.lg-chip__check svg { height: 16px; width: 16px; }
.lg-chip__remove svg { height: 18px; width: 18px; }
:is(lg-chip,lg-swipe-actions)[disabled] { opacity: .5; }
:is(lg-chip,lg-swipe-actions)[disabled] * { cursor: default; }
lg-textarea .lg-field { height: auto; display: grid; grid-template-columns: minmax(0,1fr); padding: 14px 16px; gap: 6px; }
lg-textarea .lg-field__text { padding: 0; line-height: 24px; resize: none; min-height: 24px; overflow-wrap: anywhere; }
.lg-area__count { position: relative; font: 500 12px/1.5 system-ui; font-variant-numeric: tabular-nums; text-align: end; opacity: .75; }
lg-picker { width: min(240px,100%); }
@media (prefers-reduced-motion: no-preference) {
  lg-chip > .lg-surface .lg-surface__tint { transition: background-color .2s; }
  lg-chip .lg-chip__check { animation: lg-chip-in .24s cubic-bezier(.18,.75,.28,1.3); }
  @keyframes lg-chip-in { from { scale: .6; opacity: 0; } }
}
@media (prefers-reduced-transparency: reduce) {
  lg-chip:not([data-selected]) > .lg-surface .lg-surface__tint, .lg-swipe__front .lg-surface__tint { background: var(--lg-surface); }
  lg-chip[data-selected] > .lg-surface .lg-surface__tint { background: var(--lg-on); }
}

/* Rolling digits, compact navigation and shared material */
:is(lg-counter,lg-badge,lg-toolbar,lg-sidebar,lg-speed-dial,lg-glass-group),
:is(lg-counter,lg-badge,lg-toolbar,lg-sidebar,lg-speed-dial,lg-glass-group) * { box-sizing: border-box; }
:is(lg-counter,lg-badge,lg-toolbar,lg-sidebar,lg-speed-dial,lg-glass-group):not([hidden]) {
  position: relative; isolation: isolate; display: inline-flex; vertical-align: middle; align-items: center; max-width: 100%; color: var(--lg-text);
}
:is(lg-counter,lg-toolbar,lg-sidebar,lg-glass-group) > .lg-surface .lg-surface__tint,
.lg-dial__menu > :is(button,a) > .lg-surface .lg-surface__tint {
  background: color-mix(in srgb,var(--lg-surface) 76%,transparent); box-shadow: inset 0 0 0 1px rgb(128 128 128 / 18%);
}
lg-counter { font-variant-numeric: tabular-nums; font-weight: 650; font-size: var(--lg-counter-size,28px); padding: .28em .56em; --lg-corner: 20px; }
.lg-roll { position: relative; display: inline-flex; align-items: center; line-height: 1.3; overflow: hidden; white-space: nowrap; }
.lg-roll__cell { display: inline-grid; position: relative; flex: none; overflow: hidden; text-align: center; }
.lg-roll__old { position: absolute; inset: 0; }
lg-badge:not([hidden]) { color: white; font: 650 13px/1.3 system-ui; font-variant-numeric: tabular-nums; justify-content: center;
  min-width: 24px; min-height: 24px; padding: 3px 7px; --lg-corner: 10px; }
lg-badge[dot]:not([hidden]) { min-width: 10px; min-height: 10px; width: 10px; height: 10px; padding: 0; --lg-corner: 4px; }
lg-badge[hide-zero][data-zero]:not([hidden]) { display: none; }
:is(lg-badge,lg-speed-dial) > .lg-surface .lg-surface__tint {
  background: color-mix(in srgb,var(--lg-on) 94%,transparent); box-shadow: inset 0 1px 2px rgb(255 255 255 / 36%);
}
lg-toolbar { padding: 5px; gap: 3px; flex-wrap: wrap; --lg-corner: 22px; }
:is(lg-toolbar,lg-speed-dial)[fixed]:not([hidden]) { position: fixed; bottom: calc(env(safe-area-inset-bottom) + 16px); z-index: 999; }
lg-toolbar[fixed]:not([hidden]) { left: 50%; translate: -50% 0; width: max-content; max-width: calc(100% - 24px); }
lg-speed-dial[fixed] { inset-inline-end: 16px; }
:is(lg-toolbar,lg-glass-group,.lg-side__list,.lg-dial__menu) > :is(button,a), .lg-side__handle, .lg-dial__trigger {
  display: inline-flex; position: relative; align-items: center; justify-content: center; gap: 8px; min-width: 44px;
  min-height: 44px; padding: 8px 13px; margin: 0; border: 0; background: transparent; cursor: pointer; color: inherit;
  font: inherit; font-size: 15px; font-weight: 550; line-height: 1.4; text-decoration: none; overflow-wrap: anywhere;
  text-align: start; max-width: 100%; --lg-corner: 16px; touch-action: manipulation; -webkit-tap-highlight-color: transparent;
}
:is(lg-toolbar,lg-glass-group,.lg-side__list,.lg-dial__menu) > [hidden], lg-toolbar:not([expanded]) > [data-extra] { display: none; }
:is(lg-toolbar,lg-glass-group,.lg-side__list,.lg-dial__menu) > :is(button,a):is(:disabled,[aria-disabled=true]) { opacity: .45; cursor: default; }
:is(lg-toolbar,lg-glass-group,.lg-side__list,.lg-dial__menu) > :is(button,a):focus-visible,
.lg-side__handle:focus-visible, .lg-dial__trigger:focus-visible { outline: 2px solid var(--lg-focus); outline-offset: -3px; }
:is(lg-toolbar,lg-glass-group,.lg-side__list) > :is(button,a):not(:disabled):hover, .lg-side__handle:hover {
  background: color-mix(in srgb,currentColor 9%,transparent);
}
:is(lg-toolbar,lg-glass-group,.lg-side__list) > :is(button,a):not(:disabled):active, .lg-side__handle:active { scale: .95; }
lg-toolbar > :is(button,a)[aria-pressed=true], lg-toolbar[expanded] > .lg-tools__more,
.lg-side__list > :is(button,a)[aria-current=page], lg-glass-group > :is(button,a)[aria-pressed=true] {
  color: white; background: var(--lg-on);
}
:is(lg-toolbar,lg-glass-group,.lg-side__list) > :is(button,a):is([aria-pressed=true],[aria-current=page]):hover,
lg-toolbar[expanded] > .lg-tools__more:hover { color: white; background: var(--lg-on); }
lg-toolbar[drag-select] { touch-action: pan-y pinch-zoom; }
lg-toolbar > [data-lg-preview] { background: var(--lg-on); color: white; }
lg-toolbar > .lg-tools__more { order: 1; font-size: 20px; line-height: 1; }
lg-toolbar > hr { width: 1px; height: 22px; border: none; margin: 0 3px; background: currentColor; opacity: .22; }
:is(lg-toolbar,lg-glass-group,.lg-side__list) > :is(button,a), .lg-dial__trigger { border-radius: 0; }
@supports (corner-shape: squircle) {
  :is(lg-toolbar,lg-glass-group,.lg-side__list) > :is(button,a), .lg-dial__trigger { border-radius: var(--lg-corner); corner-shape: squircle; }
}
lg-sidebar:not([hidden]) { flex-direction: column; align-items: stretch; width: var(--lg-sidebar-width,240px); height: var(--lg-sidebar-height,320px); padding: 8px; --lg-corner: 24px; }
lg-sidebar[collapsed]:not([hidden]) { width: 64px; }
.lg-side__header, .lg-side__list { position: relative; min-width: 0; }
.lg-side__header { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }
.lg-side__title { font-weight: 650; white-space: nowrap; text-overflow: ellipsis; overflow: hidden; }
.lg-side__handle { padding: 0; width: 48px; flex: none; }
.lg-side__icon { width: 22px; display: grid; place-items: center; flex: none; font-variant-numeric: tabular-nums; }
.lg-side__handle svg, .lg-side__icon > :is(svg,img) { width: 20px; height: 20px; }
lg-sidebar > .lg-side__list { flex: 1; min-height: 0; max-height: none; --lg-fade: 20px; scrollbar-width: thin; }
.lg-side__list > :is(button,a) { width: 100%; justify-content: start; gap: 12px; padding: 10px 13px; --lg-corner: 14px; }
.lg-side__list > :is(button,a) + :is(button,a) { margin-top: 3px; }
.lg-side__list > :is(button,a)[aria-current=page]:focus-visible, lg-toolbar > [aria-pressed=true]:focus-visible { outline-color: white; }
.lg-side__text { min-width: 0; }
lg-sidebar[collapsed] :is(.lg-side__title,.lg-side__text) { position: absolute; width: 1px; height: 1px; clip-path: inset(50%); white-space: nowrap; overflow: hidden; }
lg-sidebar[collapsed] .lg-side__list > :is(button,a) { justify-content: center; padding-inline: 0; }
lg-sidebar[collapsed] > .lg-side__list { scrollbar-width: none; }
lg-speed-dial { --lg-corner: 22px; }
.lg-dial__trigger { width: 54px; height: 54px; padding: 0; color: white; --lg-corner: 22px; }
.lg-dial__trigger:focus-visible { outline-color: white; }
.lg-dial__plus { font: 400 30px/1 system-ui; }
lg-speed-dial[open] .lg-dial__plus { rotate: 45deg; }
.lg-dial__menu:not([hidden]) { display: flex; position: fixed; flex-direction: column; align-items: stretch; gap: 9px;
  inset: auto; margin: 0; padding: 0; width: max-content; min-width: min(144px,100vw - 16px); max-width: calc(100vw - 16px);
  background: transparent; color: var(--lg-text); border: none; overflow: visible; font: inherit; z-index: 1002; }
.lg-dial__menu[data-above]:not([hidden]) { flex-direction: column-reverse; }
.lg-dial__menu[data-scroll]:not([hidden]) { overflow-y: auto; overscroll-behavior: contain; }
.lg-dial__menu > :is(button,a) { display: flex; flex: none; min-width: 0; isolation: isolate; text-align: center; --lg-corner: 17px; }
.lg-dial__menu > :is(button,a):not(:disabled):hover .lg-surface__tint { background: var(--lg-on); }
.lg-dial__menu > :is(button,a):not(:disabled):hover { color: white; }
.lg-dial__text { position: relative; min-width: 0; }
lg-glass-group:not([hidden]) { flex-wrap: wrap; gap: var(--lg-group-gap,8px); --lg-corner: 0px; }
lg-glass-group > .lg-surface {
  -webkit-mask: linear-gradient(transparent,transparent) 0 0 / 100% 100% no-repeat;
  mask: linear-gradient(transparent,transparent) 0 0 / 100% 100% no-repeat;
}
lg-glass-group > .lg-surface .lg-surface__tint { box-shadow: none; }
lg-glass-group > .lg-surface .lg-surface__shadow { box-shadow: none; }
lg-glass-group > :not(.lg-surface) { position: relative; }
lg-glass-group > lg-button { min-width: 0; }
lg-glass-group > lg-button > .lg-button__el {
  color: inherit; max-width: 100%; white-space: normal; overflow-wrap: anywhere; --lg-corner: 20px;
}
lg-glass-group > lg-button > .lg-button__el:not(:disabled):hover { background: color-mix(in srgb,currentColor 9%,transparent); }
lg-glass-group > lg-button > .lg-button__el:not(:disabled):active { scale: .95; }
lg-glass-group:not([hidden]) > :is(button,a) { min-height: 48px; min-width: 48px; --lg-corner: 20px; }
@media (prefers-reduced-motion: no-preference) {
  lg-sidebar { transition: width .26s cubic-bezier(.2,.75,.25,1); }
  .lg-dial__plus { transition: rotate .25s cubic-bezier(.18,.9,.3,1.2); }
  :is(lg-toolbar,lg-glass-group,.lg-side__list) > :is(button,a), .lg-side__handle { transition: scale .16s ease-out, background-color .16s; }
}
@media (prefers-reduced-transparency: reduce) {
  :is(lg-counter,lg-toolbar,lg-sidebar,lg-glass-group) > .lg-surface .lg-surface__tint, .lg-dial__menu > :is(button,a) > .lg-surface .lg-surface__tint { background: var(--lg-surface); }
}

/* Glass settings and compact feedback */
:is(lg-checkbox,lg-radio-group,lg-spinner,lg-tooltip), :is(lg-checkbox,lg-radio-group,lg-spinner,lg-tooltip) * { box-sizing: border-box; }
lg-checkbox, lg-radio-group { color: var(--lg-text); max-width: 100%; text-align: start; }
lg-checkbox { display: inline-block; vertical-align: middle; --lg-corner: 8px; }
.lg-check, .lg-radio__row { position: relative; display: flex; align-items: center; gap: 12px; padding: 8px 0; min-height: 44px; cursor: pointer; overflow-wrap: anywhere; }
.lg-native-choice { position: absolute; inset-inline-start: 0; width: 24px; height: 24px; margin: 0; opacity: 0; cursor: inherit; }
.lg-check__text:empty { display: none; }
.lg-check__box { flex: none; display: grid; place-items: center; position: relative; isolation: isolate; width: 24px; height: 24px;
  scale: calc(1 + var(--lg-bounce,0) - .12 * var(--lg-press,0)); pointer-events: none; }
.lg-check__box .lg-surface__tint { background: color-mix(in srgb, var(--lg-surface) 70%, transparent); box-shadow: inset 0 0 0 1.5px currentColor; }
lg-checkbox[data-on] .lg-surface__tint { background: color-mix(in srgb, var(--lg-on) 94%, transparent); box-shadow: inset 0 1px 2px rgb(255 255 255 / .4); }
.lg-check__mark { display: grid; place-items: center; position: relative; color: white; }
.lg-check__mark svg { width: 18px; height: 18px; stroke-width: 3; }
lg-checkbox[data-mixed] .lg-check__mark svg { display: none; }
lg-checkbox[data-mixed] .lg-check__mark::before { content: ''; width: 12px; height: 2px; background: currentColor; }
.lg-check:has(:disabled), .lg-radio__row:has(:disabled) { opacity: .48; cursor: default; }
.lg-native-choice:focus-visible + .lg-check__box, .lg-radio__row:has(:focus-visible) { outline: 2px solid var(--lg-focus); outline-offset: 2px; }
lg-radio-group { display: block; isolation: isolate; position: relative; width: 300px; padding: 7px; --lg-corner: 22px; }
lg-radio-group[disabled] .lg-radio__band { opacity: .5; }
lg-radio-group > .lg-surface .lg-surface__tint, .lg-tip > .lg-surface .lg-surface__tint, lg-spinner > .lg-surface .lg-surface__tint {
  background: color-mix(in srgb,var(--lg-surface) 82%,transparent); box-shadow: inset 0 0 0 1px rgb(128 128 128 / 20%);
}
.lg-radio__list { position: relative; display: grid; gap: 4px; grid-template-columns: minmax(0,1fr); --lg-corner: 15px; }
.lg-radio__row { padding: 10px 14px; line-height: 1.4; }
.lg-radio__row > span { flex: 1; min-width: 0; }
.lg-radio__row::before { content: ''; flex: none; width: 16px; height: 16px; border: 2px solid currentColor; opacity: .58; }
.lg-radio__copy .lg-radio__row::before { background: white; box-shadow: inset 0 0 0 3px var(--lg-on); opacity: 1; }
.lg-radio__copy { position: absolute; color: white; background: var(--lg-on); }
.lg-radio__row:not(:has(:disabled)):hover { background: color-mix(in srgb, currentColor 7%, transparent); }
.lg-radio__band { overflow: hidden; }
lg-timepicker { width: 224px; }
lg-range-slider { max-width: 100%; }
lg-range-slider .lg-thumb { display: grid; place-items: center; --lg-corner: 12px; }
lg-range-slider .lg-thumb::after { content: ''; width: 7px; height: 10px; border-inline: 2px solid #666; }
lg-range-slider[data-joined] .lg-thumb::after { width: 17px; }
lg-range-slider[data-joined]:has(input:focus-visible) .lg-thumb { outline: 2px solid var(--lg-focus); outline-offset: 2px; }
@supports not (corner-shape: superellipse(1.16)) {
  lg-range-slider[data-joined]:has(input:focus-visible) .lg-thumb { outline-offset: -6px; }
}
lg-tooltip { display: contents; }
.lg-tip { position: fixed; inset: auto; isolation: isolate; margin: 0; padding: 9px 13px; border: 0; color: var(--lg-text); background: transparent;
  width: max-content; max-width: min(280px,100vw - 16px); font: inherit; font-size: 14px; line-height: 1.4; pointer-events: none; overflow-wrap: anywhere;
  --lg-corner: 15px; box-shadow: var(--lg-shadow-2); z-index: 1002; text-align: start; }
.lg-tip__text { position: relative; }
lg-spinner:not([hidden]) { display: inline-grid; vertical-align: middle; position: relative; isolation: isolate; width: var(--lg-spinner-size,48px); aspect-ratio: 1; --lg-corner: calc(var(--lg-spinner-size,48px) * .4); }
.lg-spinner__ring { position: absolute; inset: 18%; --_lg-stroke: max(2px,calc(var(--lg-spinner-size,48px) * .07));
  padding: var(--_lg-stroke); overflow: hidden; isolation: isolate; transform: translateZ(0); }
.lg-spinner__ring::before { content: ''; position: absolute; inset: -50%; background: conic-gradient(from 60deg,transparent,var(--lg-on) 68% 93%,white 97%,transparent); }
@supports (corner-shape: superellipse(1.16)) {
  .lg-radio__row::before { border-radius: 6px; corner-shape: squircle; }
  .lg-spinner__ring { border-radius: 50%; corner-shape: squircle; clip-path: none;
    mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); mask-composite: exclude; }
}
@media (prefers-reduced-motion: no-preference) {
  .lg-spinner__ring::before { animation: lg-turn 1.05s linear infinite; }
  .lg-check__box .lg-surface__tint { transition: background-color .16s; }
}
@media (prefers-reduced-transparency: reduce) {
  lg-radio-group > .lg-surface .lg-surface__tint, .lg-tip > .lg-surface .lg-surface__tint, lg-spinner > .lg-surface .lg-surface__tint { background: var(--lg-surface); }
}
@media (forced-colors: active) {
  .lg-native-choice { position: static; opacity: 1; }
  .lg-check__box, .lg-radio__row::before, .lg-radio__band { display: none; }
  .lg-spinner__ring::before { background: Highlight; }
}


/* Motion and input variants */
lg-tabbar { transform-origin: bottom; }
lg-tabbar[data-compact]:not(:focus-within) { scale: .84; }
lg-sheet > .lg-overlay > .lg-overlay__body[data-top] { touch-action: pan-x pan-down pinch-zoom; }
lg-popover > .lg-overlay { overflow: visible; }
lg-popover[liquid-bridge] > .lg-overlay::before { display: none; }
.lg-bridge { position: fixed; inset: auto; margin: 0; padding: 0; border: none; background: transparent;
  isolation: isolate; overflow: hidden; pointer-events: none; user-select: none; }
.lg-bridge .lg-surface__tint { background: color-mix(in srgb,var(--lg-surface) 52%,transparent); }
.lg-bridge::backdrop { pointer-events: none; }
lg-select[liquid-bridge] > .lg-choices { animation: none; }
lg-popover > .lg-overlay::before { content: ''; position: absolute; top: -9px; left: var(--lg-join-x); width: 36px; height: 10px; translate: -50% 0;
  background: color-mix(in srgb, var(--lg-surface) 75%, transparent); clip-path: path('M0 0Q26 5 0 10H36Q10 5 36 0Z'); pointer-events: none; }
lg-popover > .lg-overlay[data-above]::before { top: auto; bottom: -9px; }
.lg-carousel__controls .lg-carousel__position { position: absolute; bottom: 0; left: 0; width: 100%; height: 3px; background: var(--lg-on); transform-origin: left; }
.lg-carousel__position:dir(rtl) { transform-origin: right; }
:is(lg-slider[range],lg-range-slider) .lg-slider__input:first-child { clip-path: inset(0 calc(100% - var(--lg-split,50%)) 0 0); }
:is(lg-slider[range],lg-range-slider) .lg-slider__upper { clip-path: inset(0 0 0 var(--lg-split,50%)); }
:is(lg-slider[range],lg-range-slider) .lg-slider__control:dir(rtl) .lg-slider__input:first-child { clip-path: inset(0 0 0 calc(100% - var(--lg-split,50%))); }
:is(lg-slider[range],lg-range-slider) .lg-slider__control:dir(rtl) .lg-slider__upper { clip-path: inset(0 var(--lg-split,50%) 0 0); }
:is(lg-slider[range],lg-range-slider) .lg-slider__fill { left: calc(18px + var(--lg-slider-progress) * (100% - 36px)); width: calc((var(--lg-end) - var(--lg-slider-progress)) * (100% - 36px)); }
:is(lg-slider[range],lg-range-slider) .lg-slider__input:first-child:focus-visible ~ .lg-slider__upper ~ .lg-thumb { outline: none; }
.lg-slider__bubble { display: none; position: absolute; top: -30px; translate: -50% 0; white-space: nowrap; background: var(--lg-on); color: white; padding: 4px 8px; font: 600 13px/1.3 system-ui; --lg-corner: 10px; }
.lg-slider__control:has(input:focus-visible,input:active) .lg-slider__bubble,
.lg-slider__control[data-adjusting] .lg-slider__bubble { display: block; }
.lg-toast-region { max-width: calc(100% - 16px); width: max-content; max-height: calc(100% - 32px); }
.lg-toast-region[data-expanded] { overflow: auto; overscroll-behavior: contain; pointer-events: auto; }
.lg-toast-region lg-toast { touch-action: pan-y pinch-zoom; max-width: 100%; box-sizing: border-box; padding-inline: 14px 6px; flex: none; }
.lg-toast__text { overflow-wrap: anywhere; min-width: 0; }
.lg-toast-region lg-toast[hidden], .lg-toast__button[hidden] { display: none; }
.lg-toast__button { flex: none; position: relative; min-width: 36px; min-height: 36px; padding: 0 8px; background: transparent; color: inherit; font: inherit; font-weight: 600; border: 0; cursor: pointer; pointer-events: auto; }
.lg-toast-region > .lg-toast__button { background: var(--lg-surface); color: var(--lg-text); box-shadow: var(--lg-shadow-2); order: -1; position: sticky; top: 0; z-index: 2; }
.lg-toast__button:hover { background: var(--lg-on); color: white; }
@media (prefers-reduced-motion: no-preference) {
  lg-tabbar { transition: scale .26s ease-out; }
  .lg-carousel__position { transition: transform .3s ease; }
}

/* Native scroll edges, context actions, steppers and progress */
lg-scroll-area { display: block; max-height: var(--lg-scroll-height, 240px); overflow: auto; min-width: 0; --lg-fade: 28px; scroll-padding-block: var(--lg-fade-top,var(--lg-fade)) var(--lg-fade-bottom,var(--lg-fade));
  --lg-mask: linear-gradient(to bottom, transparent, black min(45%,var(--lg-fade-top,var(--lg-fade)),var(--lg-top,0px)),
    black calc(100% - min(45%,var(--lg-fade-bottom,var(--lg-fade)),var(--lg-bottom,0px))), transparent);
  -webkit-mask-image: var(--lg-mask); mask-image: var(--lg-mask); }
lg-scroll-area[edge-blur]::before, lg-scroll-area[edge-blur]::after {
  content: ''; display: block; position: sticky; z-index: 2; pointer-events: none;
  backdrop-filter: blur(var(--lg-edge-blur,4px)); -webkit-backdrop-filter: blur(var(--lg-edge-blur,4px));
}
lg-scroll-area[edge-blur]::before {
  top: 0; height: min(var(--lg-fade),var(--lg-top,0px)); margin-bottom: calc(-1 * min(var(--lg-fade),var(--lg-top,0px)));
  -webkit-mask-image: linear-gradient(black,transparent);
  mask-image: linear-gradient(black,transparent);
}
lg-scroll-area[edge-blur]::after {
  bottom: 0; height: min(var(--lg-fade),var(--lg-bottom,0px)); margin-top: calc(-1 * min(var(--lg-fade),var(--lg-bottom,0px)));
  -webkit-mask-image: linear-gradient(transparent,black);
  mask-image: linear-gradient(transparent,black);
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active) {
  lg-scroll-area { -webkit-mask-image: none; mask-image: none; }
  lg-scroll-area[edge-blur]::before, lg-scroll-area[edge-blur]::after { display: none; }
}
lg-context-menu { display: contents; }
lg-context-menu > .lg-overlay { width: min(var(--lg-menu-width,224px),100vw - 24px); z-index: 1000; backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); --lg-corner: 22px; }
lg-context-menu .lg-overlay__body { padding: 6px; }
lg-context-menu .lg-menu__items > button, lg-context-menu .lg-menu__copy > span { height: 40px; flex: none; overflow: hidden; border-radius: 0; }
lg-context-menu .lg-menu__items { width: 100%; }
lg-context-menu .lg-menu__copy { border-radius: 0; background: var(--lg-on); }
lg-context-menu .lg-overlay__body > .lg-corner { z-index: 3; }
lg-context-menu .lg-menu__items > button:disabled { opacity: .48; }
lg-context-menu .lg-menu__items > button:focus-visible { outline: 2px solid var(--lg-focus); outline-offset: -2px; }
lg-context-menu .lg-overlay__body > .lg-corner, lg-context-menu .lg-overlay__body > .lg-lens-shadow { --lg-corner: 14px; }
lg-stepper { display: inline-grid; grid-template-columns: 44px minmax(0,1fr) 44px; align-items: center; position: relative; isolation: isolate; vertical-align: middle;
  width: 176px; max-width: 100%; padding: 4px; box-sizing: border-box; --lg-corner: 23px; color: var(--lg-text); }
lg-stepper > .lg-surface .lg-surface__tint { background: color-mix(in srgb, var(--lg-surface) 78%, transparent); }
lg-stepper > button, .lg-stepper__number { position: relative; box-sizing: border-box; width: 100%; height: 44px; padding: 0; border: 0; text-align: center; font: inherit; font-variant-numeric: tabular-nums; font-weight: 600; color: inherit; background: transparent; --lg-corner: 18px; }
.lg-stepper__number { appearance: textfield; }
.lg-stepper__number::-webkit-inner-spin-button, .lg-stepper__number::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
lg-stepper > button { font-size: 24px; font-weight: 400; cursor: pointer; touch-action: manipulation; user-select: none; -webkit-user-select: none; }
lg-stepper > button:enabled:is(:hover,:active) { background: var(--lg-on); color: white; }
lg-stepper > :disabled { opacity: .45; cursor: default; }
lg-stepper > :focus-visible, lg-scroll-area:focus-visible { outline: 2px solid var(--lg-focus); outline-offset: -2px; }
lg-progress:not([hidden]) { display: block; position: relative; isolation: isolate; height: var(--lg-progress-height,14px); width: 100%; --lg-corner: 8px; }
.lg-progress__track { position: absolute; inset: 2px; overflow: hidden; background: color-mix(in srgb, var(--lg-track) 65%, transparent); }
.lg-progress__fill { position: absolute; inset-block: 0; inset-inline-start: 0; width: calc(100% * var(--_lg-fill,1)); background: var(--lg-on); overflow: hidden; }
.lg-progress__fill::after { content: ''; position: absolute; inset: 0; opacity: var(--lg-glint); background: linear-gradient(110deg,transparent 65%,white 95%,transparent); }
lg-progress:not([value]) .lg-progress__fill { width: 40%; inset-inline-start: 30%; }
@media (prefers-reduced-motion: no-preference) {
  lg-progress:not([value]) .lg-progress__fill { animation: lg-travel 1.5s ease-in-out infinite alternate; }
}
@keyframes lg-travel { from { translate: -75% 0; } to { translate: 75% 0; } }
lg-toast lg-progress:not([hidden]) { width: 72px; --lg-progress-height: 10px; }
lg-progress.lg-task__progress:not([hidden]) { position: absolute; width: 65%; bottom: 3px; --lg-progress-height: 7px; }


/* Floating surfaces */
lg-sheet, lg-popover { display: contents; }
.lg-overlay { position: fixed; inset: auto; margin: 0; padding: 0; border: 0; background: transparent; overflow: hidden;
  color: var(--lg-text); font: inherit; isolation: isolate; outline: none; --lg-corner: 26px; box-shadow: 0 16px 48px rgb(0 0 0 / 22%); }
.lg-overlay > :is(.lg-surface,.lg-sheet__face) .lg-surface__tint { background: color-mix(in srgb, var(--lg-surface) 78%, transparent); }
lg-popover > .lg-overlay { backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }
.lg-overlay__body { position: relative; overflow: auto; overscroll-behavior: contain; padding: 22px; overflow-wrap: anywhere; }
lg-popover > .lg-overlay { width: min(var(--lg-popover-width,320px),100vw - 24px); z-index: 1000; }
lg-sheet > .lg-overlay {
  left: 50%; translate: -50% 0; bottom: 0; width: min(var(--lg-sheet-width,560px),100%); max-height: none; max-width: none;
  --_lg-size: calc(var(--lg-corner) + var(--_lg-soft)*8px);
  border-bottom-left-radius: 0; border-bottom-right-radius: 0;
}
/* Carry the lens past the bottom of the dialog. Its lower corners and
   highlights stay out of view even at the highest snap point. */
.lg-sheet__face { position: absolute; inset: 0 0 calc(-1 * var(--_lg-size)); pointer-events: none; }
@supports (corner-shape: superellipse(1.46)) {
  lg-sheet > .lg-overlay { corner-shape: superellipse(var(--_lg-panel)); border-radius: var(--_lg-size) var(--_lg-size) 0 0; }
}
@supports not (corner-shape: superellipse(1.46)) {
  lg-sheet > .lg-overlay { box-shadow: none; }
}
lg-sheet > .lg-overlay::backdrop { background: rgb(0 0 0 / var(--lg-dim,.34)); }
html:has(lg-sheet > dialog[open]) { overflow: hidden; }
lg-sheet > .lg-overlay > .lg-overlay__body { padding-top: 4px; padding-bottom: calc(24px + env(safe-area-inset-bottom)); }
.lg-sheet__handle { z-index: 1; display: grid; place-items: center; position: relative; width: 100%; height: 44px; padding: 0; border: 0; background: transparent; color: inherit; cursor: ns-resize; touch-action: none; }
.lg-sheet__handle:focus-visible { outline: none; }
.lg-sheet__handle::after { content: ''; width: 44px; height: 4px; background: currentColor; opacity: .42; }
.lg-sheet__handle:focus-visible::after { outline: 2px solid var(--lg-focus); outline-offset: 6px; opacity: 1; }
@media (prefers-reduced-motion: reduce) {
  .lg-task__mark::before { animation: none !important; }
  .lg-confirm__track:not(.lg-confirm__copy), .lg-press-light, [data-lg-ink] > .lg-surface .lg-surface__tint { transition: none !important; }
}
@media (prefers-reduced-transparency: reduce) {
  .lg-task .lg-surface__tint { background: var(--lg-action); }
  .lg-overlay > :is(.lg-surface,.lg-sheet__face) .lg-surface__tint { background: var(--lg-surface); }
}

/* lens (magnifier) */
lg-lens { position: relative; display: block; overflow: hidden; touch-action: none; }
.lg-lens__content { position: relative; background: var(--lg-surface); will-change: filter; }
lg-lens .lg-lens-shadow { z-index: 2; opacity: 1; }

@media (prefers-reduced-transparency: reduce) {
  .lg-surface__tint { background: rgb(255 255 255 / 0.85); }
  lg-button, lg-panel, lg-navbar, lg-menubar, lg-toast { color: var(--lg-text); }
}
/* Collection fields */
:is(lg-token-input,lg-calendar,lg-selection-list,lg-submenu),
:is(lg-token-input,lg-calendar,lg-selection-list,lg-submenu) * { box-sizing: border-box; }
:is(lg-token-input,lg-calendar,lg-selection-list):not([hidden]) {
  display: block; position: relative; isolation: isolate; width: min(360px,100%); min-width: 0; color: var(--lg-text); --lg-corner: 24px;
}
:is(lg-token-input,lg-calendar,lg-selection-list)[disabled] { opacity: .56; }
:is(lg-calendar,lg-selection-list) > .lg-surface .lg-surface__tint,
.lg-sub__panel > .lg-surface .lg-surface__tint {
  background: color-mix(in srgb,var(--lg-surface) 82%,transparent);
  box-shadow: inset 0 0 0 1px rgb(128 128 128 / .24),inset 0 1px 0 rgb(255 255 255 / .55);
}
:is(lg-calendar,.lg-bulk__head,.lg-sub__panel) button, .lg-token {
  color: inherit; font: inherit; border: 0; padding: 0; background: transparent; cursor: pointer;
}
:is(lg-calendar,.lg-bulk__head,.lg-sub__panel) button:focus-visible,
.lg-hierarchy button:focus-visible, .lg-bulk__box:focus-visible, .lg-token:focus-visible {
  outline: 2px solid var(--lg-focus); outline-offset: -2px;
}
lg-token-input .lg-field { flex-wrap: wrap; height: auto; gap: 6px; min-height: 52px; padding: 8px 10px; }
.lg-tokens__items { display: contents; }
lg-token-input .lg-field__text { flex: 1 0 min(94px,100%); height: 36px; padding: 0 4px; }
.lg-token {
  position: relative; display: inline-flex; align-items: center; max-width: 100%; min-height: 36px;
  gap: 6px; padding: 0 8px 0 12px; --lg-corner: 13px; font-size: 14px; font-weight: 550;
  color: white; background: var(--lg-on); box-shadow: inset 0 1px 0 rgb(255 255 255 / .4);
}
.lg-token span { white-space: nowrap; text-overflow: ellipsis; overflow: hidden; }
.lg-token:enabled:hover { background: #161616; }
.lg-token:focus-visible { outline-color: white; outline-offset: -4px; }
lg-token-input .lg-token svg { width: 16px; height: 16px; }
lg-token-input[readonly] .lg-token svg { display: none; }
lg-calendar { padding: 14px; font-variant-numeric: tabular-nums; }
.lg-cal__head, .lg-cal__grid, .lg-bulk__head, .lg-bulk__row, lg-selection-list > :not(.lg-surface) { position: relative; }
.lg-cal__head, .lg-bulk__head { display: flex; align-items: center; gap: 6px; }
.lg-cal__head { margin-bottom: 4px; }
.lg-cal__head strong { padding-inline: 6px; flex: 1; font-size: 17px; line-height: 1.3; }
.lg-cal__head button { width: 38px; min-height: 38px; line-height: 1; font-size: 26px; --lg-corner: 13px; }
.lg-cal__head:dir(rtl) button { transform: scaleX(-1); }
.lg-cal__row { display: grid; grid-template-columns: repeat(7,minmax(0,1fr)); align-items: center; text-align: center; }
.lg-cal__row [role=columnheader] { font-size: 12px; line-height: 30px; overflow: hidden; white-space: nowrap; font-weight: 600; opacity: .68; }
.lg-cal__row button { display: block; width: 100%; height: 38px; font-size: 14px; font-weight: 550; --lg-corner: 13px; }
lg-calendar button:disabled { opacity: .34; cursor: default; }
.lg-cal__row button[aria-current] { text-decoration: underline; text-underline-offset: 4px; }
.lg-cal__row [aria-selected=true] button:not([data-edge]), .lg-cal__row [data-preview] {
  background: color-mix(in srgb,currentColor 12%,transparent); border-radius: 0;
}
.lg-cal__head button:enabled:hover, .lg-cal__row button[data-edge], .lg-bulk__head > button:hover {
  background: var(--lg-on); color: white;
}
.lg-cal__row button:enabled:hover:not([data-edge]) { box-shadow: inset 0 0 0 2px var(--lg-on); }
.lg-cal__row button[data-edge]:focus-visible { outline-color: white; outline-offset: -4px; }
lg-selection-list { padding: 8px; font-size: 15px; }
.lg-bulk__head { padding: 0 10px; min-height: 44px; font-size: 14px; font-weight: 600; }
.lg-bulk__head label:not([hidden]), .lg-bulk__row:not([hidden]) { display: flex; align-items: center; gap: 12px; min-width: 0; }
.lg-bulk__head label { cursor: pointer; }
.lg-bulk__head output { margin-inline-start: auto; font-variant-numeric: tabular-nums; }
.lg-bulk__head > button { min-height: 36px; padding: 0 10px; --lg-corner: 12px; color: var(--lg-on); }
.lg-bulk__row { min-height: 46px; overflow-wrap: anywhere; padding: 6px 10px; --lg-corner: 14px; }
.lg-bulk__row:has(.lg-bulk__box:not([hidden])) { user-select: none; -webkit-user-select: none; cursor: pointer; }
.lg-bulk__row[data-selected], .lg-bulk__row:hover { background: color-mix(in srgb,currentColor 8%,transparent); }
.lg-bulk__row:is([disabled],[aria-disabled=true]) { opacity: .48; }
.lg-bulk__box {
  appearance: none; margin: 0; flex: none; width: 22px; height: 22px; position: relative;
  border: 1px solid currentColor; color: inherit; border-radius: 0; background: transparent; cursor: pointer; touch-action: none;
}
.lg-bulk__box:is(:checked,:indeterminate) { background: var(--lg-on); border-color: var(--lg-on); }
.lg-bulk__box:is(:checked,:indeterminate)::before { content: ''; display: block; position: absolute; }
.lg-bulk__box:checked::before { left: 7px; top: 3px; width: 5px; height: 10px; border: solid white; border-width: 0 2px 2px 0; transform: rotate(45deg); }
.lg-bulk__box:indeterminate::before { inset: 9px 4px; background: white; }
.lg-bulk__box:focus-visible { outline-offset: 3px; }
lg-selection-list > [slot=actions][hidden], .lg-bulk__box[hidden] { display: none; }
lg-submenu { display: contents; }
.lg-menu__items.lg-hierarchy .lg-sub__trigger, .lg-sub__panel button:not([hidden]) {
  display: flex; align-items: center; justify-content: space-between; gap: 14px; border: none; background: transparent;
  font: inherit; font-size: 14px; color: inherit; text-align: start; height: 40px; padding: 0 12px;
  width: 100%; --lg-corner: 12px; cursor: pointer; overflow: hidden; white-space: nowrap;
}
.lg-sub__panel {
  position: fixed; inset: auto; margin: 0; padding: 6px; border: 0; color: var(--lg-text); background: transparent;
  overflow: auto; z-index: 1001; isolation: isolate; --lg-corner: 20px; backdrop-filter: blur(16px);
  box-shadow: var(--lg-shadow-2); overscroll-behavior: contain;
}
.lg-sub__items,.lg-sub__back { position: relative; }
.lg-sub__panel > .lg-surface .lg-surface__tint { background: color-mix(in srgb,var(--lg-surface) 94%,transparent); }
.lg-sub__trigger::after, .lg-sub__back::before {
  content: ''; display: block; width: 6px; height: 6px; border: solid currentColor; border-width: 2px 2px 0 0; transform: rotate(45deg);
}
.lg-sub__back::before, .lg-sub__trigger:dir(rtl)::after { transform: rotate(-135deg); }
.lg-sub__back:dir(rtl)::before { transform: rotate(45deg); }
.lg-hierarchy .lg-sub__panel button:enabled:is(:hover,:focus-visible,[aria-expanded=true]),
.lg-menu__items.lg-hierarchy .lg-sub__trigger:enabled:is(:hover,:focus-visible,[aria-expanded=true]) { background: var(--lg-on); color: white; }
.lg-sub__panel button:disabled { cursor: default; opacity: .45; }
.lg-hierarchy > button:focus-visible { outline: 2px solid var(--lg-focus); outline-offset: -2px; }
.lg-hierarchy > button, .lg-hierarchy ~ .lg-menu__copy > span, .lg-hierarchy ~ .lg-corner .lg-menu__copy > span { min-height: 40px; }
.lg-menu--nested .lg-menu__items > button, .lg-menu--nested .lg-menu__copy, .lg-menu--nested .lg-menu__copy > span { border-radius: 0; }
lg-submenu[hidden] { display: none; }
@media (prefers-reduced-transparency:reduce),(forced-colors:active) {
  :is(lg-calendar,lg-selection-list) > .lg-surface .lg-surface__tint, .lg-sub__panel > .lg-surface .lg-surface__tint { background: var(--lg-surface); }
}
@media (forced-colors: active) {
  .lg-bulk__box { appearance: auto; }
  .lg-bulk__box::before { display: none; }
  lg-calendar [aria-selected=true] button { outline: 1px solid Highlight; }
}

/* Two scrollports sharing a fixed contour. The grip has a wider hit area. */
lg-split-view:not([hidden]) {
  box-sizing: border-box; display: block; position: relative; isolation: isolate;
  width: 100%; min-width: 0; height: 240px; color: var(--lg-text); --lg-corner: 22px;
}
lg-split-view > .lg-surface .lg-surface__tint {
  background: color-mix(in srgb,var(--lg-surface) 79%,transparent);
  box-shadow: inset 0 0 0 1px rgb(128 128 128 / .28),inset 0 1px 0 rgb(255 255 255 / .46);
}
.lg-split__body {
  position: relative; height: 100%; overflow: hidden; display: grid;
  grid-template-rows: auto minmax(0,1fr); grid-template-columns: minmax(0,1fr);
}
.lg-split__panes {
  grid-row: 2; display: grid; grid-template-rows: minmax(0,1fr);
  grid-template-columns: var(--lg-split-start,0px) 28px minmax(0,1fr);
}
.lg-split__pane {
  box-sizing: border-box; min-width: 0; overflow: auto; padding: var(--lg-split-padding,12px);
  overscroll-behavior: contain; overflow-wrap: anywhere;
}
.lg-split__pane[data-pane=end] { grid-column: 3; }
.lg-split__divider { position: relative; grid-column: 2; }
.lg-split__handle { position: absolute; inset: 0; cursor: col-resize; touch-action: pan-y pinch-zoom; user-select: none; }
.lg-split__handle::before, .lg-split__handle::after {
  content: ''; position: absolute; left: 50%; transform: translateX(-50%);
}
.lg-split__handle::before { top: 46px; bottom: 12px; width: 1px; background: color-mix(in srgb,currentColor 22%,transparent); }
.lg-split__handle::after { top: calc(50% - 17px); width: 4px; height: 34px; background: currentColor; opacity: .6; }
.lg-split__handle[aria-disabled=false]:is(:hover,:focus-visible,[data-dragging])::after { background: var(--lg-on); opacity: 1; }
.lg-split__handle[data-dragging]::after { transform: translateX(-50%) scale(1.35,1.2); }
.lg-split__handle[aria-disabled=true], .lg-split__nav button:disabled, .lg-split__fold:disabled { cursor: default; opacity: .5; }
lg-split-view[collapsed] > .lg-split__body > .lg-split__panes > .lg-split__divider .lg-split__handle { cursor: default; }
.lg-split__nav button, .lg-split__fold {
  box-sizing: border-box; color: inherit; border: 0; background: transparent; cursor: pointer; font: inherit;
  --lg-corner: 12px; padding: 0;
}
.lg-split__fold { position: absolute; top: 8px; inset-inline: 0; height: 32px; width: 100%; }
.lg-split__fold::after {
  content: ''; display: block; margin: auto; width: 6px; height: 6px;
  border: solid currentColor; border-width: 2px 2px 0 0; transform: rotate(-135deg);
}
.lg-split__fold[aria-expanded=false]::after, .lg-split__fold[aria-expanded=true]:dir(rtl)::after { transform: rotate(45deg); }
.lg-split__fold[aria-expanded=false]:dir(rtl)::after { transform: rotate(-135deg); }
.lg-split__nav:not([hidden]) { display: flex; padding: 6px; gap: 4px; }
.lg-split__nav button { flex: 1; min-width: 0; padding: 0 8px; font-size: 14px; font-weight: 600; height: 40px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lg-split__nav button[aria-pressed=true], .lg-split__nav button:enabled:hover, .lg-split__fold:enabled:hover { background: var(--lg-on); color: white; }
.lg-split__nav button:focus-visible, .lg-split__fold:focus-visible, .lg-split__handle:focus-visible, .lg-split__pane:focus-visible {
  outline: 2px solid var(--lg-focus); outline-offset: -3px;
}
.lg-split__nav button[aria-pressed=true]:focus-visible { outline-color: white; }
.lg-split__nav:not([hidden]) + .lg-split__panes { grid-template-columns: minmax(0,1fr); }
.lg-split__nav:not([hidden]) + .lg-split__panes > .lg-split__pane { grid-column: 1; }
@media (prefers-reduced-motion:no-preference) {
  .lg-split__handle::after { transition: transform .16s ease-out; }
}
@media (prefers-reduced-transparency:reduce),(forced-colors:active),(prefers-contrast:more) {
  lg-split-view > .lg-surface .lg-surface__tint { background: var(--lg-surface); }
}

/* Palette */
lg-palette:not([hidden]) {
  display: block; position: relative; isolation: isolate; box-sizing: border-box;
  width: min(324px,100%); min-width: 0; padding: 16px; color: var(--lg-text); --lg-corner: 24px;
}
lg-palette > .lg-surface .lg-surface__tint {
  background: color-mix(in srgb,var(--lg-surface) 82%,transparent);
  box-shadow: inset 0 0 0 1px rgb(128 128 128 / .24),inset 0 1px 0 rgb(255 255 255 / .55);
}
.lg-palette__head { position: relative; display: flex; align-items: baseline; gap: 10px; justify-content: space-between; font-size: 15px; line-height: 1.4; }
.lg-palette__head > * { min-width: 0; overflow-wrap: anywhere; }
.lg-palette__head > :empty, .lg-palette__grid:empty { display: none; }
.lg-palette__caption { margin-inline-start: auto; text-align: end; font-size: 14px; font-weight: 500; }
.lg-palette__grid {
  display: grid; position: relative; gap: 10px;
  grid-template-columns: repeat(auto-fit,minmax(min(100%,max(44px,calc((100% + 10px) / var(--lg-columns) - 10px))),1fr));
}
.lg-palette__head:has(> :not(:empty)) + .lg-palette__grid { margin-top: 14px; }
.lg-palette__tile {
  display: grid; place-items: center; position: relative; min-height: 44px; --lg-corner: 14px;
  box-shadow: inset 0 0 0 1px rgb(128 128 128 / .45),inset 0 2px 1px rgb(255 255 255 / .1);
}
.lg-palette__tile input {
  position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer;
}
.lg-palette__tile svg {
  width: 22px; height: 22px; stroke-width: 3; color: white; pointer-events: none;
  visibility: hidden; filter: drop-shadow(0 1px 1px #000) drop-shadow(0 0 1px #000);
}
.lg-palette__tile input:checked + svg { visibility: visible; }
.lg-palette__tile:has(:checked) { outline: 2px solid currentColor; outline-offset: 2px; }
.lg-palette__tile:has(:focus-visible) { outline: 3px solid var(--lg-focus); outline-offset: 2px; }
.lg-palette__tile:has(:disabled) { opacity: .46; }
.lg-palette__tile input:disabled { cursor: default; }
.lg-palette__tile:has(:disabled:not(:checked))::after {
  content: ''; position: absolute; pointer-events: none; width: 2px; height: 24px; transform: rotate(45deg);
  background: white; box-shadow: 0 0 0 1px #111;
}
@media (prefers-reduced-motion: no-preference) {
  .lg-palette__tile { transition: scale .16s ease; }
  .lg-palette__tile:has(:enabled:hover) { scale: 1.035; }
  .lg-palette__tile:has(:enabled:active) { scale: .96; }
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active) {
  lg-palette > .lg-surface .lg-surface__tint { background: var(--lg-surface); }
}
@media (forced-colors: active) {
  .lg-palette__tile { forced-color-adjust: none; color: CanvasText; }
  .lg-palette__tile:has(:focus-visible) { outline-color: Highlight; }
}

lg-nav-stack:not([hidden]) {
  position: relative; display: grid; grid-template: 52px minmax(0,1fr) / minmax(0,1fr); isolation: isolate;
  width: min(380px,100%); height: 280px; min-width: 0; box-sizing: border-box; overflow: clip;
  text-align: start; color: var(--lg-text); --lg-corner: 24px; --lg-stack-p: 0; box-shadow: var(--lg-shadow-2);
}
lg-nav-stack > .lg-surface .lg-surface__tint {
  background: color-mix(in srgb,var(--lg-surface) 81%,transparent);
  box-shadow: inset 0 0 0 1px rgb(128 128 128 / .22),inset 0 1px 0 rgb(255 255 255 / .6);
}
.lg-stack__bar {
  position: relative; display: grid; grid-template-columns: 44px minmax(0,1fr) 44px; align-items: center;
  padding-inline: 6px; border-bottom: 1px solid color-mix(in srgb,currentColor 14%,transparent);
}
.lg-stack__back, lg-nav-stack > [data-page] > button:is([data-push],[data-pop]) {
  box-sizing: border-box; margin: 0; padding: 0; cursor: pointer; color: inherit;
  background: transparent; border: 0; font: inherit; --lg-corner: 14px;
}
.lg-stack__back:not([hidden]) { grid-area: 1 / 1; display: grid; place-items: center; height: 44px; color: var(--lg-on); }
.lg-stack__back > svg { width: 22px; height: 22px; transform: rotate(180deg); }
.lg-stack__back { user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.lg-stack__history .lg-menu__items > button, .lg-stack__history .lg-menu__copy > span { border-radius: 0; }
.lg-stack__bar:dir(rtl) .lg-stack__back > svg { transform: none; }
.lg-stack__title {
  grid-area: 1 / 2; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
  text-align: center; font-size: 17px; font-weight: 650; line-height: 1.3;
}
lg-nav-stack > [data-page] {
  grid-area: 2 / 1; position: relative; min-height: 0; min-width: 0; overflow: auto; padding: 16px;
  box-sizing: border-box; overscroll-behavior: contain; overflow-wrap: anywhere;
}
lg-nav-stack[data-lg-swiping] { user-select: none; -webkit-user-select: none; }
lg-nav-stack:has(> .lg-stack__bar > .lg-stack__back:not([hidden])) > [data-page] { touch-action: pan-y pinch-zoom; }
lg-nav-stack > [data-page][hidden], .lg-stack__back[hidden] { display: none; }
lg-nav-stack > [data-page][data-lg-front] { z-index: 1; box-shadow: var(--lg-shadow-2); translate: calc(var(--lg-stack-p)*100%) 0; }
lg-nav-stack > [data-page][data-lg-under] { opacity: calc(.6 + var(--lg-stack-p)*.4); clip-path: inset(0 calc(100% - var(--lg-stack-p)*100%) 0 0); }
lg-nav-stack:dir(rtl) > [data-lg-front] { translate: calc(var(--lg-stack-p)*-100%) 0; }
lg-nav-stack:dir(rtl) > [data-lg-under] { clip-path: inset(0 0 0 calc(100% - var(--lg-stack-p)*100%)); }
lg-nav-stack > [data-page] > button:is([data-push],[data-pop]):not([hidden]) {
  display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 44px;
  width: 100%; text-align: start; padding: 8px 12px; font-size: 15px; font-weight: 550;
}
lg-nav-stack > [data-page] > button[data-push]::after {
  content: ''; flex: none; width: 7px; height: 7px; margin-inline-end: 4px;
  transform: rotate(45deg); border: solid currentColor; border-width: 2px 2px 0 0;
}
lg-nav-stack:dir(rtl) > [data-page] > button[data-push]::after { transform: rotate(-135deg); }
.lg-stack__back:enabled:hover, lg-nav-stack > [data-page] > button:is([data-push],[data-pop]):enabled:hover {
  color: white; background: var(--lg-on);
}
.lg-stack__back:disabled, lg-nav-stack > [data-page] > button:is([data-push],[data-pop]):disabled { cursor: default; opacity: .48; }
.lg-stack__back:focus-visible, lg-nav-stack > [data-page]:focus-visible,
lg-nav-stack > [data-page] > button:is([data-push],[data-pop]):focus-visible {
  outline: 2px solid var(--lg-focus); outline-offset: -3px;
}
@media (prefers-reduced-transparency: reduce), (forced-colors: active) {
  lg-nav-stack > .lg-surface .lg-surface__tint { background: var(--lg-surface); }
}

lg-image-viewer:not([hidden]) { display: block; width: min(380px,100%); min-width: 0; }
.lg-view__trigger, .lg-view__bar button {
  display: grid; place-items: center; position: relative; padding: 0; border: 0; background: transparent;
  font: inherit; color: inherit; cursor: pointer; --lg-corner: 16px;
}
.lg-view__trigger { width: 100%; overflow: hidden; cursor: zoom-in; --lg-corner: 22px; }
.lg-view__trigger :is(picture,img) { width: 100%; display: block; object-fit: cover; }
.lg-view__trigger:focus-visible, .lg-view__bar button:focus-visible { outline: 3px solid var(--lg-focus); outline-offset: -4px; }
.lg-view__badge {
  display: grid; place-items: center; position: absolute; right: 12px; bottom: 12px;
  width: 44px; height: 44px; --lg-corner: 16px; color: #fff; pointer-events: none;
}
.lg-view__badge svg, .lg-view__bar svg { position: relative; width: 22px; height: 22px; }
.lg-view__badge .lg-surface__tint, .lg-view__bar .lg-surface__tint {
  background: rgb(0 0 0 / 58%); box-shadow: inset 0 1px 0 rgb(255 255 255 / 55%),inset 0 0 0 1px rgb(255 255 255 / 26%);
}
.lg-view__trigger:is(:hover,:focus-visible) .lg-view__badge .lg-surface__tint { background: var(--lg-on); }
html:has(lg-image-viewer > dialog[open]) { overflow: hidden; }
lg-image-viewer > .lg-overlay {
  inset: 0; width: 100%; height: 100%; max-width: none; max-height: none; box-shadow: none;
  overflow: clip; overscroll-behavior: none; color: #fff; background: rgb(0 0 0 / var(--lg-view-shade,1));
}
lg-image-viewer > .lg-overlay::backdrop { background: transparent; }
lg-image-viewer > .lg-overlay > .lg-overlay__body {
  width: 100%; height: 100%; padding: 0; overflow: clip; touch-action: none; -webkit-user-select: none; user-select: none;
}
lg-image-viewer .lg-view__image {
  display: block; margin: 0; width: 100%; height: 100%; object-fit: contain;
  pointer-events: none; transform-origin: center; -webkit-touch-callout: none;
}
.lg-view__bar {
  position: absolute; inset-inline: 0; margin: auto; bottom: max(20px,env(safe-area-inset-bottom));
  width: max-content; max-width: 100%; padding: 5px; display: flex; justify-content: center;
  align-items: center; --lg-corner: 21px; box-shadow: var(--lg-shadow-2);
}
.lg-view__bar button { height: 44px; width: 44px; font-size: 24px; line-height: 1; }
.lg-view__bar button.lg-view__percent { width: 68px; font-size: 15px; font-weight: 600; font-variant-numeric: tabular-nums; }
.lg-view__bar button:disabled { opacity: .5; cursor: default; }
.lg-view__bar button:enabled:is(:hover,:active) { color: white; background: var(--lg-on); }
@media (prefers-reduced-transparency:reduce),(forced-colors:active),(prefers-contrast:more) {
  .lg-view__badge .lg-surface__tint, .lg-view__bar .lg-surface__tint { background: black; }
}

/* A persistent tile grid and at most one expanded control group. */
lg-control-center:not([hidden]) {
  position: relative; isolation: isolate; display: block; min-width: 0; width: min(380px,100%);
  color: var(--lg-text); padding: 12px; text-align: start; box-sizing: border-box; --lg-corner: 26px;
}
lg-control-center > .lg-surface .lg-surface__tint {
  background: color-mix(in srgb,var(--lg-surface) 67%,transparent);
  box-shadow: inset 0 0 0 1px rgb(128 128 128 / .26),inset 0 1px 1px rgb(255 255 255 / .55);
}
.lg-center__tiles {
  display: grid; position: relative; gap: 8px;
  grid-template-columns: repeat(auto-fit,minmax(min(100%,max(118px,50% - 4px)),1fr));
}
.lg-center__tile, lg-control-center > [data-unit] {
  position: relative; min-width: 0; box-sizing: border-box; background: color-mix(in srgb,var(--lg-surface) 78%,transparent);
  box-shadow: inset 0 0 0 1px rgb(128 128 128 / .24),inset 0 1px 1px rgb(255 255 255 / .45); --lg-corner: 16px;
}
.lg-center__tile {
  display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: center; gap: 2px 8px;
  padding: 12px 14px; border: 0; margin: 0; font: inherit; font-size: 15px; line-height: 1.25;
  cursor: pointer; color: inherit; text-align: start;
}
.lg-center__icon { width: 22px; height: 22px; color: var(--lg-on); }
.lg-center__arrow { width: 18px; height: 18px; }
.lg-center__tile[aria-expanded=true] .lg-center__arrow { rotate: 180deg; }
.lg-center__tile :is(.lg-center__icon,.lg-center__arrow) > svg { display: block; width: 100%; height: 100%; }
.lg-center__title, .lg-center__value { grid-column: 1/-1; overflow-wrap: anywhere; }
.lg-center__title { margin-top: 5px; font-weight: 650; }
.lg-center__value { font-size: 13px; font-weight: 500; font-variant-numeric: tabular-nums; }
.lg-center__tile:enabled:is([data-on],:hover) { background: var(--lg-on); color: white; }
.lg-center__tile:enabled:is([data-on],:hover) .lg-center__icon { color: inherit; }
.lg-center__tile[aria-expanded=true] { box-shadow: inset 0 0 0 2px var(--lg-on); }
.lg-center__tile:focus-visible { outline: 2px solid currentColor; outline-offset: -5px; }
.lg-center__tile:disabled { opacity: .52; cursor: default; }
lg-control-center > [data-unit]:not([hidden]) {
  display: grid; grid-template-columns: minmax(0,1fr); gap: 12px; margin-top: 8px; padding: 16px;
}
lg-control-center > [data-unit][hidden], lg-control-center > [data-unit] > [slot=icon] { display: none; }
lg-control-center > [data-unit] > :is(lg-switch,lg-slider,lg-range-slider) { width: 100%; min-width: 0; }
lg-control-center > [data-unit] .lg-switch__text { min-width: 0; overflow-wrap: anywhere; }
@media (prefers-reduced-motion:no-preference) {
  .lg-center__tile { transition: scale .14s,background-color .16s,color .16s; }
  .lg-center__tile:enabled:active { scale: .965; }
  .lg-center__arrow { transition: rotate .22s ease-out; }
}
@media (prefers-reduced-transparency:reduce),(forced-colors:active) {
  lg-control-center > .lg-surface .lg-surface__tint, .lg-center__tile, lg-control-center > [data-unit] { background: var(--lg-surface); }
  .lg-center__tile { border: 1px solid currentColor; }
}

/* The art scales, while the five hit areas keep their physical size. */
lg-transform-box:not([hidden]) {
  position: relative; display: block; box-sizing: border-box; isolation: isolate;
  width: 100%; height: 300px; min-width: 0; --lg-corner: 22px;
}
lg-transform-box > .lg-surface .lg-surface__tint {
  background: rgb(0 0 0 / .34);
  box-shadow: inset 0 0 0 1px rgb(128 128 128 / .35),inset 0 1px 0 rgb(255 255 255 / .56);
}
.lg-tx__stage { position: relative; height: 100%; overflow: clip; }
.lg-tx__frame {
  position: absolute; top: 50%; left: 50%; width: max-content; touch-action: none;
  cursor: move; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
  box-shadow: 0 0 0 calc(1px * var(--lg-inv)) white,0 0 0 calc(2px * var(--lg-inv)) var(--lg-on);
}
.lg-tx__content { display: grid; }
.lg-tx__content > img { display: block; -webkit-user-drag: none; }
:where(.lg-tx__content) > img:not([width]) { width: var(--lg-image-width,180px); }
:where(.lg-tx__content) > img:not([height]):not([width]) { aspect-ratio: 3 / 2; object-fit: cover; }
.lg-tx__grip {
  position: absolute; display: grid; place-items: center; top: 0; left: 0;
  width: var(--lg-hit); height: var(--lg-hit); transform: translate(-50%,-50%) scale(var(--lg-inv)); cursor: nwse-resize;
}
.lg-tx__grip[data-x="1"] { left: 100%; }
.lg-tx__grip[data-y="1"] { top: 100%; }
.lg-tx__grip[data-x="1"][data-y="-1"],.lg-tx__grip[data-x="-1"][data-y="1"] { cursor: nesw-resize; }
.lg-tx__grip > span {
  --lg-corner: 6px; position: relative; display: grid; place-items: center;
  width: 15px; height: 15px; background: var(--lg-on); color: white;
  box-shadow: inset 0 0 0 2px white, inset 0 4px 2px rgb(255 255 255 / .25), 0 1px 5px rgb(0 0 0 / .45);
  pointer-events: none;
}
.lg-tx__turn { --lg-hit: 36px; top: calc(-1 * var(--lg-stem) * var(--lg-inv)); left: 50%; cursor: grab; }
.lg-tx__turn:active { cursor: grabbing; }
.lg-tx__turn::before { content: ''; position: absolute; width: 2px; height: var(--lg-stem); top: 50%; background: white; }
.lg-tx__turn > span { --lg-corner: 12px; width: 30px; height: 30px; }
.lg-tx__turn svg { width: 18px; height: 18px; }
.lg-tx__grip:is(:hover,:active) > span { background: #111; scale: 1.15; }
.lg-tx__frame:focus-visible,.lg-tx__grip:focus-visible { outline: 2px solid var(--lg-focus); outline-offset: 3px; }
lg-transform-box[disabled] > .lg-tx__stage > .lg-tx__frame { cursor: default; touch-action: auto; box-shadow: none; }
lg-transform-box[disabled] > .lg-tx__stage > .lg-tx__frame > .lg-tx__grip { display: none; }
@media (prefers-reduced-motion:no-preference) {
  .lg-tx__grip > span { transition: scale .16s ease-out; }
}
@media (prefers-reduced-transparency:reduce),(forced-colors:active) {
  lg-transform-box > .lg-surface .lg-surface__tint { background: var(--lg-surface); }
}

/* Verification field and content tabs share a single moving glass highlight.
   The actual input, labels and hit targets never move with the lens. */
lg-pin-input,lg-split-button,lg-tabs,.lg-choice-glass,.lg-verify__digit,.lg-verify__input,
.lg-tabs__list,.lg-tabs__list > button,.lg-split-action,.lg-split-action > button { box-sizing: border-box; }
.lg-choice-glass {
  pointer-events: none; position: absolute; left: 0; top: 0; z-index: 1; --lg-corner: 14px;
}
.lg-choice-glass .lg-surface__tint {
  background: rgb(255 255 255 / .81);
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / .85), inset 0 -1px 2px rgb(0 0 0 / .08);
}
.lg-choice-glass .lg-surface__shadow { box-shadow: 0 2px 6px rgb(0 0 0 / .14),0 0 1px rgb(0 0 0 / .18); }

lg-pin-input:not([hidden]) {
  --lg-pin-gap: 6px;
  display: inline-block; vertical-align: middle; max-width: 100%;
  width: calc(var(--lg-digits,6) * (var(--lg-digit-width,44px) + var(--lg-pin-gap)) - var(--lg-pin-gap));
}
.lg-verify { position: relative; display: grid; grid-template-columns: repeat(var(--lg-digits),minmax(0,1fr));
  gap: var(--lg-pin-gap); isolation: isolate; direction: ltr; }
.lg-verify__digit {
  position: relative; z-index: 2; display: grid; place-items: center; height: 52px; min-width: 0; --lg-corner: 14px;
  font: inherit; font-weight: 600; font-size: 21px; font-variant-numeric: tabular-nums; color: #111;
  background: rgb(255 255 255 / .78); box-shadow: inset 0 0 0 1px rgb(0 0 0 / .21), var(--lg-shadow-1);
  backdrop-filter: grayscale(1) blur(8px); -webkit-backdrop-filter: grayscale(1) blur(8px);
}
.lg-verify__digit[data-current] { background: rgb(255 255 255 / .86); box-shadow: inset 0 0 0 2px var(--lg-on),0 0 0 1px white; }
.lg-verify__digit[data-current]:empty::after { content: ''; width: 2px; height: 21px; background: var(--lg-on); }
.lg-verify__digit[data-selected] { background: var(--lg-on); color: white; }
.lg-verify .lg-choice-glass .lg-surface__tint { background: transparent; box-shadow: inset 0 0 0 2px var(--lg-on); }
.lg-verify .lg-choice-glass .lg-surface__shadow { box-shadow: none; }
.lg-verify__input {
  position: absolute; inset: 0; width: 100%; height: 100%; z-index: 3;
  margin: 0; padding: 0; border: 0; appearance: none; opacity: 0; cursor: text;
  font: 20px monospace; direction: ltr; letter-spacing: calc(var(--lg-step) - 1ch);
  text-indent: calc((var(--lg-step) - var(--lg-pin-gap) - 1ch) / 2); text-align: left;
}
.lg-verify:has(:disabled) { opacity: .54; }
.lg-verify__input:disabled { cursor: default; }
.lg-verify:has(:user-invalid) .lg-verify__digit:not([data-selected]) { box-shadow: inset 0 -3px #111; }

lg-split-button:not([hidden]) { display: inline-flex; vertical-align: middle; max-width: 100%; }
.lg-split-action {
  display: inline-flex; align-items: stretch; position: relative; isolation: isolate;
  --lg-corner: 20px; --_lg-size: calc(var(--lg-corner) + var(--_lg-soft)*2px); min-width: 0;
  --_lg-disclosure: 44px;
}
.lg-split-action .lg-surface__tint {
  overflow: hidden;
  background: color-mix(in srgb,var(--lg-on) 87%, transparent);
  box-shadow: inset 0 1px rgb(255 255 255 / .6), inset 0 -1px rgb(0 0 0 / .17);
}
.lg-split-action > button {
  font: inherit; font-weight: 600; color: white; position: relative; z-index: 1;
  background: transparent; border: 0; border-radius: 0; height: auto; min-height: 44px; min-width: 0;
  cursor: pointer; padding: 0 18px; margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  -webkit-tap-highlight-color: transparent;
}
.lg-split-action > button + button { display: grid; place-items: center; padding: 0; width: var(--_lg-disclosure); flex: none; }
.lg-split-action > button + button::before {
  content: ''; position: absolute; inset-block: 24%; inset-inline-start: 0; width: 1px; background: rgb(255 255 255 / .55);
}
.lg-split-action svg { width: 17px; height: 17px; pointer-events: none; }
.lg-split-action [aria-expanded=true] svg { transform: rotate(180deg); }
/* Paint feedback inside the same moving silhouette as the glass. The
   two hit targets and the vertical seam stay fixed, including in RTL. */
.lg-split-action .lg-surface__tint::after { content: ''; position: absolute; inset-block: 0; background: rgb(0 0 0 / .14); }
/* WebKit can miss the first hover inside a nested :is() in :has(). */
.lg-split-action:has(> .lg-split-action__primary:enabled:hover, > .lg-split-action__primary:enabled:active)
  .lg-surface__tint::after { inset-inline: 0 var(--_lg-disclosure); }
.lg-split-action:has(> .lg-split-action__trigger:enabled:hover, > .lg-split-action__trigger:enabled:active, > .lg-split-action__trigger[aria-expanded=true])
  .lg-surface__tint::after { inset-inline: calc(100% - var(--_lg-disclosure)) 0; }
.lg-split-action > button:focus-visible { outline: 2px solid white; outline-offset: -4px; }
.lg-split-action > button:disabled { opacity: .56; cursor: default; }
@supports (corner-shape: superellipse(1.16)) {
  .lg-split-action > button:first-of-type {
    corner-shape: superellipse(var(--_lg-small)); border-start-start-radius: var(--_lg-size); border-end-start-radius: var(--_lg-size);
  }
  .lg-split-action > button:last-of-type {
    corner-shape: superellipse(var(--_lg-small)); border-start-end-radius: var(--_lg-size); border-end-end-radius: var(--_lg-size);
  }
}
lg-split-button > .lg-overlay { width: min(var(--lg-menu-width,224px),100vw - 24px); z-index: 1000; --lg-corner: 20px; --_lg-size: calc(var(--lg-corner) + var(--_lg-soft)*2px); }
@supports not (corner-shape: superellipse(1.16)) {
  .lg-split-action > button:focus-visible { outline-offset: -8px; }
  lg-split-button > .lg-overlay { clip-path: polygon(var(--_lg-points)); }
}
lg-split-button > .lg-overlay > .lg-overlay__body { padding: 6px; }
lg-split-button .lg-overlay__body > button {
  display: block; width: 100%; --lg-corner: 13px; min-height: 40px; text-align: start;
  border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; padding: 6px 12px;
}
lg-split-button .lg-overlay__body > button[hidden] { display: none; }
lg-split-button .lg-overlay__body > button:is(:hover,:focus):enabled { background: var(--lg-on); color: white; }
lg-split-button .lg-overlay__body > button:disabled { opacity: .5; cursor: default; }
lg-split-button .lg-overlay__body > button:focus-visible { outline: 2px solid white; outline-offset: -4px; }
lg-split-button .lg-overlay__body > hr { margin: 5px 12px; border: 0; border-top: 1px solid rgb(128 128 128 / .4); }

lg-tabs:not([hidden]) { display: block; min-width: 0; }
.lg-tabs__list {
  display: flex; position: relative; isolation: isolate; overflow: auto hidden; max-width: 100%;
  scrollbar-width: thin; gap: 3px; padding: 5px; background: rgb(227 227 227 / .82);
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / .08); --lg-corner: 19px;
}
.lg-tabs__list > button {
  position: relative; z-index: 2; flex: 1 0 auto; cursor: pointer;
  margin: 0; padding: 0 16px; min-height: 38px; border: 0; color: #222; font: inherit;
  background: transparent; white-space: nowrap; font-weight: 550; --lg-corner: 14px;
}
.lg-tabs__list > .lg-choice-glass { filter: grayscale(1); }
.lg-tabs__list > button:is(:hover,[aria-selected=true]):enabled { color: var(--lg-on); }
.lg-tabs__list > button:focus-visible, lg-tabs > [role=tabpanel]:focus-visible { outline: 2px solid var(--lg-on); outline-offset: -3px; }
.lg-tabs__list > button:is(:disabled,[aria-disabled=true]) { opacity: .48; cursor: default; }
lg-tabs > [data-panel][hidden],.lg-tabs__list > button[hidden] { display: none; }
@media (prefers-reduced-transparency: reduce), (forced-colors: active) {
  .lg-choice-glass .lg-surface__tint,.lg-verify__digit { background: white; }
  .lg-split-action .lg-surface__tint { background: var(--lg-on); }
  .lg-tabs__list { background: #ddd; }
  .lg-verify__digit,.lg-tabs__list { backdrop-filter: none; -webkit-backdrop-filter: none; }
}
@media (forced-colors: active) {
  .lg-verify__digit,.lg-split-action > button { border: 1px solid ButtonText; }
  .lg-verify__digit[data-selected],.lg-tabs__list > [aria-selected=true] { border-bottom: 3px solid Highlight; }
  .lg-verify:focus-within [data-current],.lg-split-action > button:focus-visible { outline: 2px solid Highlight; outline-offset: -3px; }
}

/* A single glass surface around native media controls. */
lg-media-controls:not([hidden]) {
  position: relative; display: block; container-type: inline-size; width: 100%; max-width: 520px; min-width: 0;
}
.lg-media {
  --lg-corner: 22px; --lg-track: rgb(255 255 255 / .26); --lg-surface: rgb(0 0 0 / .45);
  position: relative; isolation: isolate; box-sizing: border-box; display: grid; align-items: center;
  grid-template-columns: 44px minmax(0,1fr) auto 40px 95px 56px; padding: 10px; gap: 0 3px;
  color: white; font: inherit; font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums;
  line-height: 1.35; -webkit-user-select: none; user-select: none; direction: ltr;
}
.lg-media .lg-surface__tint {
  background: rgb(0 0 0 / .66);
  box-shadow: inset 0 1px 1px rgb(255 255 255 / .4), inset 0 -1px rgb(255 255 255 / .2);
}
.lg-media > :not(.lg-surface) { position: relative; z-index: 1; }
.lg-media > :is(button,select) {
  --lg-corner: 15px; box-sizing: border-box; width: 100%; min-width: 0; height: 44px;
  cursor: pointer; color: inherit; background: transparent; margin: 0; border: none; padding: 0; font: inherit;
}
.lg-media > button { display: grid; place-items: center; }
.lg-media > .lg-media__play { background: var(--lg-on); }
.lg-media svg { display: block; width: 22px; height: 22px; pointer-events: none; }
.lg-media > select { color-scheme: dark; appearance: none; text-align: center; text-align-last: center; background: rgb(255 255 255 / .12); }
.lg-media > :is(button,select):enabled:hover { box-shadow: inset 0 0 0 30px rgb(255 255 255 / .13); }
.lg-media > :is(button,select):focus-visible { outline: 2px solid white; outline-offset: -3px; }
.lg-media > :is(button,select):disabled,.lg-media > lg-slider[disabled] { opacity: .55; cursor: default; }
.lg-media > lg-slider[class] { width: 100%; min-width: 0; --lg-corner: 11px; --lg-focus: white; }
.lg-media .lg-slider__track { --lg-corner: 3px; background-image: var(--lg-buffer,none); }
.lg-media__time { white-space: nowrap; padding-inline: 2px; text-align: center; }
.lg-media__duration { color: rgb(255 255 255 / .78); font-weight: 500; }
.lg-media__status:not(:empty) { grid-column: 1/-1; padding: 6px 5px 2px; text-align: center; overflow-wrap: anywhere; }
.lg-media[data-idle]:not(:focus-within) { opacity: 0; }
.lg-media[data-idle]:not(:focus-within) > * { pointer-events: none; }
@container (max-width: 429px) {
  .lg-media { grid-template-columns: 44px minmax(0,1fr) auto; gap: 3px; }
}
@container (max-width: 268px) {
  .lg-media { grid-template-columns: 44px minmax(0,1fr) 52px; }
  .lg-media__time { grid-column: 2/4; grid-row: 1; }
  .lg-media__seek { grid-column: 1/-1; grid-row: 2; }
}
@media (prefers-reduced-motion: no-preference) {
  .lg-media { transition: opacity .16s; }
  .lg-media svg { transition: transform .16s; }
  .lg-media button:active svg { transform: scale(.83); }
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  .lg-media .lg-surface__tint { background: black; }
}
@media (forced-colors: active) {
  .lg-media > :is(button,select) { border: 1px solid ButtonText; }
  .lg-media .lg-slider__input { opacity: 1; appearance: auto; }
  .lg-media .lg-slider__control > :not(input) { visibility: hidden; }
}

/* Notification groups. The stepped edges below a folded group are paint only. */
lg-notification-stack:not([hidden]) {
  display: grid; position: relative; gap: 12px; min-width: 0; width: 100%; grid-template-columns: minmax(0,1fr);
  text-align: start; line-height: 1.4; font-size: 14px; color: var(--lg-text); --lg-corner: 22px;
}
lg-notification-stack,lg-notification-stack * { box-sizing: border-box; }
.lg-notes__group,.lg-notes__rows,.lg-notes__row { position: relative; min-width: 0; }
.lg-notes__rows { display: grid; grid-template-columns: minmax(0,1fr); gap: 7px; isolation: isolate; }
.lg-notes__rows[data-fold] { margin-bottom: 8px; }
.lg-notes__rows[data-fold="2"] { margin-bottom: 15px; }
.lg-notes__rows[data-fold]::before,.lg-notes__rows[data-fold="2"]::after {
  content: ""; position: absolute; inset: 60% 4% -7px; background: color-mix(in srgb,var(--lg-surface) 64%,#888); box-shadow: var(--lg-shadow-1);
  z-index: -1; border-radius: inherit; corner-shape: inherit; pointer-events: none;
}
.lg-notes__rows[data-fold="2"]::after { inset: 72% 9% -14px; background: color-mix(in srgb,var(--lg-surface) 34%,#888); z-index: -2; }
.lg-notes__row { isolation: isolate; overflow: clip; box-shadow: var(--lg-shadow-1); }
.lg-notes__card { isolation: isolate; position: relative; touch-action: pan-y pinch-zoom; }
.lg-notes__card > .lg-surface .lg-surface__tint {
  width: 100%; height: 100%;
  background: color-mix(in srgb,var(--lg-surface) 76%,transparent);
  box-shadow: inset 0 0 0 1px rgb(128 128 128 / .25), inset 0 1px 1px rgb(255 255 255 / .75);
}
.lg-notes__bar { position: relative; display: flex; align-items: center; padding-inline-end: 6px; }
:where(.lg-notes__bar > button, .lg-notes__heading, .lg-notes__undo) {
  margin: 0; padding: 0; cursor: pointer; border: 0; text-align: start; font: inherit; color: inherit;
  user-select: none; -webkit-user-select: none; background: transparent;
}
:is(.lg-notes__bar > button, .lg-notes__heading, .lg-notes__undo):focus-visible { outline: 2px solid var(--lg-focus); outline-offset: -3px; }
.lg-notes__heading,.lg-notes__undo:not([hidden]) {
  display: flex; gap: 8px; align-items: center; color: #fff; background: rgb(0 0 0 / .7);
  min-height: 40px; max-width: 100%; padding: 6px 14px; font-weight: 600; font-size: 13px; --lg-corner: 16px;
}
.lg-notes__heading { margin-bottom: 6px; }
.lg-notes__heading:disabled { cursor: default; }
.lg-notes__heading:disabled > svg:last-child { display: none; }
.lg-notes__heading > span:first-of-type, .lg-notes__undo { overflow-wrap: anywhere; }
.lg-notes__heading > span:last-of-type { padding-inline: 6px; background: var(--lg-on); font-variant-numeric: tabular-nums; --lg-corner: 7px; }
.lg-notes__undo:not([hidden]) { justify-self: end; background: var(--lg-on); }
.lg-notes__title {
  display: grid; min-width: 0; grid-template-columns: minmax(0,1fr) fit-content(33%) 16px; flex: 1; align-items: center;
  padding-block: 13px; padding-inline: 16px 6px; gap: 3px 8px; min-height: 50px;
}
.lg-notes__title > span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lg-notes__title > span:first-child { font-weight: 650; font-size: 15px; }
.lg-notes__title > span:nth-child(2) { opacity: .8; font-size: 12px; font-variant-numeric: tabular-nums; }
.lg-notes__preview:not([hidden]) { grid-column: 1 / -1; opacity: .86; font-size: 13px; }
.lg-notes__archive { display: grid; place-items: center; width: 42px; min-height: 44px; --lg-corner: 14px; }
:is(.lg-notes__archive,.lg-notes__rail,.lg-notes__title,.lg-notes__heading) > svg { width: 18px; height: 18px; flex: none; }
.lg-notes__title[aria-expanded=true] > svg,.lg-notes__heading[aria-expanded=true] > svg:last-child { transform: rotate(180deg); }
.lg-notes__body { position: relative; padding: 0 16px 14px; overflow-wrap: anywhere; }
.lg-notes__body > :first-child { margin: 0; font: inherit; color: inherit; }
.lg-notes__rail {
  display: flex; position: absolute; inset: 0; align-items: center; justify-content: space-between; padding: 0 16px;
  color: white; background: #333; clip-path: inset(50%); pointer-events: none;
}
.lg-notes__rail[data-armed],.lg-notes__archive:is(:hover,:focus-visible),.lg-notes__heading:enabled:hover { background: var(--lg-on); color: white; }
.lg-notes__title:hover > span:first-child { text-decoration: underline; text-underline-offset: 3px; }
.lg-notes__undo:hover { background: #111; }
@media (prefers-reduced-motion: no-preference) {
  .lg-notes__title > svg,.lg-notes__heading > svg:last-child { transition: transform .18s; }
  .lg-notes__body:not([hidden]) { animation: lg-notes-open .18s ease-out; }
  @keyframes lg-notes-open { from { opacity: 0; transform: translateY(-4px); } }
}
@media (prefers-reduced-transparency: reduce),(prefers-contrast: more),(forced-colors: active) {
  .lg-notes__card > .lg-surface .lg-surface__tint { background: var(--lg-surface); }
  .lg-notes__heading { background: #111; }
  .lg-notes__card { outline: 1px solid currentColor; outline-offset: -1px; }
}

/* Precision dial */
lg-dial:not([hidden]) {
  position: relative; display: inline-block; isolation: isolate; vertical-align: middle;
  box-sizing: border-box; width: var(--lg-dial-size,152px); max-width: 100%; aspect-ratio: 1;
  --lg-corner: 50%; cursor: grab; touch-action: pinch-zoom;
  user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent;
}
lg-dial[data-turning] { cursor: grabbing; }
lg-dial:has(.lg-rotary__range:disabled) { opacity: .55; cursor: default; touch-action: auto; }
lg-dial:has(.lg-rotary__range:focus-visible) { outline: 2px solid var(--lg-focus); outline-offset: 3px; }
lg-dial .lg-surface__tint {
  background: radial-gradient(closest-side,#fff 0%,rgb(255 255 255 / .9) 48%,rgb(255 255 255 / .64) 85%,rgb(255 255 255 / .28) 116%);
  box-shadow: inset 0 1px 1px white, inset 0 -1px 1px rgb(255 255 255 / .55);
}
.lg-rotary__range { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; pointer-events: none; }
.lg-rotary__face {
  position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
  container-type: inline-size; color: #111; line-height: 1.15; pointer-events: none;
}
.lg-rotary__face > svg { position: absolute; inset: 0; width: 100%; height: 100%; stroke: currentColor; stroke-linecap: butt; }
.lg-rotary__marks { stroke-opacity: .5; }
.lg-rotary__major { stroke-width: 1.8; }
.lg-rotary__track { stroke-opacity: .13; stroke-width: 3; }
.lg-rotary__arc, .lg-rotary__needle { stroke: var(--lg-accent); stroke-width: 3.5; }
.lg-rotary__needle { filter: drop-shadow(0 0 1px #fff); }
lg-dial[data-turning] .lg-rotary__needle { stroke-width: 5; }
.lg-rotary__reading, .lg-rotary__caption { max-width: 52%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lg-rotary__reading { direction: ltr; font-weight: 620; font-variant-numeric: tabular-nums; letter-spacing: -.04em; }
.lg-rotary__caption { color: #434343; font-size: 7.5cqi; font-weight: 500; }
.lg-rotary__caption:empty { display: none; }
@media (prefers-reduced-motion: no-preference) {
  .lg-rotary__reading { transition: transform .22s cubic-bezier(.23,1.45,.54,1); }
  lg-dial[data-turning] .lg-rotary__reading { transform: scale(.91); }
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active) {
  lg-dial .lg-surface__tint { background: white; }
}
@media (forced-colors: active) {
  .lg-rotary__needle, .lg-rotary__arc { stroke: Highlight; }
}

/* Optical outlines. Registered lengths let the renderer read a computed
   pixel radius even when it comes from calc() or an inherited theme token. */
@property --_lg-r { syntax: '<length>'; inherits: false; initial-value: 0px; }
lg-switch { --_lg-size: 12px; }
lg-switch.squircle { --_lg-size: calc(11px + var(--_lg-soft)*1px); }
lg-switch :is(.lg-switch__track,.lg-switch__fill) { --_lg-size: calc(12px + var(--_lg-soft)*2px); }
lg-switch.squircle :is(.lg-switch__track,.lg-switch__fill) { --_lg-size: calc(13px + var(--_lg-soft)*1px); }

/* Local profiles change only the named surfaces. Keep row heights, form
   hit areas, wheel bands, calendar cells and drag coordinates independent. */
@property --_lg-cap { syntax: '<length>'; inherits: false; initial-value: 9999px; }
:is(lg-slider,lg-range-slider) { --_lg-size: calc(20px - var(--_lg-soft)*8px); }
:is(lg-slider,lg-range-slider) .lg-slider__track { --_lg-size: 3px; }
lg-menubar { --_lg-size: 22px; }
lg-menubar.squircle { --_lg-size: calc(var(--sq-r,20px) + var(--_lg-soft)*2px); }
lg-menu { --_lg-size: calc(18px + var(--_lg-soft)*4px); }
lg-menu.squircle { --_lg-size: calc(var(--sq-r,20px) + var(--_lg-soft)*2px); }
lg-menu > .lg-menu__trigger { --_lg-size: 16px; }
lg-menu > .lg-menu__panel > .lg-profile { --_lg-size: calc(var(--lg-radius-sm) + var(--_lg-soft)*8px); }
lg-menu.squircle > .lg-menu__panel > .lg-profile,
lg-menu.squircle > .lg-menu__trigger { --_lg-size: calc(var(--sq-inner,14px) + var(--_lg-soft)*2px); }
lg-edit-menu > .lg-edit__bar { --_lg-size: calc(22px + var(--_lg-soft)*5px); }
lg-edit-menu > .lg-edit__bar > :is(button,a) { --_lg-size: calc(16px + var(--_lg-soft)*4px); }
/* Paint only the header. Clipping the stack would also clip its history
   menu and the translated pages during interactive navigation. */
.lg-stack__bar::before {
  content: ""; position: absolute; inset: 0; pointer-events: none; z-index: -1;
  background: rgb(128 128 128 / calc(8% * var(--_lg-soft)));
  border-radius: inherit; corner-shape: inherit; border-bottom-left-radius: 0; border-bottom-right-radius: 0;
}
.lg-stack__back:enabled:is(:hover,:active) { background: rgb(128 128 128 / calc(14% * var(--_lg-soft))); }
.lg-command__field { background: rgb(128 128 128 / calc(8% * var(--_lg-soft))); }
.lg-command__field:has(:focus-visible) { outline: calc(2px * var(--_lg-soft)) solid var(--lg-focus); outline-offset: -2px; }
@supports not (corner-shape: superellipse(1.16)) {
  /* Clip the painted parts only. A menu, tooltip, focus ring or popover
     connector must be able to extend beyond its parent's optical frame. */
  .lg-stack__bar::before { bottom: -1px; clip-path: polygon(var(--_lg-top-points)); }
  .lg-notes__rows[data-fold]::before,.lg-notes__rows[data-fold="2"]::after { clip-path: polygon(var(--_lg-points)); }
  lg-popover > .lg-overlay {
    box-shadow: none; backdrop-filter: none; -webkit-backdrop-filter: none;
  }
  lg-popover > .lg-overlay::after {
    content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none;
    backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); clip-path: polygon(var(--_lg-points));
  }
}

lg-segmented { --_lg-size: calc(20px - var(--_lg-soft)*1px); }
lg-segmented > :is(.lg-profile,button) { --_lg-size: calc(14px + var(--_lg-soft)*1px); }
lg-segmented.squircle { --_lg-size: var(--sq-r,19px); }
lg-segmented.squircle > :is(.lg-profile,button) { --_lg-size: var(--sq-inner,15px); }
lg-button { --_lg-size: calc(20px + var(--_lg-soft)*2px); }
lg-action-button,lg-search { --_lg-size: calc(20px + var(--_lg-soft)*4px); }
lg-navbar { --_lg-size: calc(20px + var(--_lg-soft)*2px); }
lg-navbar > :is(.lg-profile,button,a) { --_lg-size: calc(20px - var(--_lg-soft)*2px); }
lg-navbar.squircle { --_lg-size: var(--sq-r,20px); }
lg-navbar.squircle > :is(.lg-profile,button,a) { --_lg-size: var(--sq-inner,16px); }
lg-tabbar { --_lg-size: calc(24px + var(--_lg-soft)*8px); }
lg-tabbar > .lg-profile { --_lg-size: calc(19px + var(--_lg-soft)*8px); }
.lg-tabs__list { --_lg-size: calc(19px + var(--_lg-soft)*5px); }
.lg-tabs__list > :is(.lg-choice-glass,button) { --_lg-size: calc(14px + var(--_lg-soft)*5px); }
lg-toolbar { --_lg-size: calc(22px + var(--_lg-soft)*5px); }
lg-toolbar > :is(button,a) { --_lg-size: calc(16px + var(--_lg-soft)*6px); }
lg-dock { --_lg-size: calc(24px + var(--_lg-soft)*6px); }
lg-panel { --_lg-size: calc(24px + var(--_lg-soft)*10px); }
:is(lg-panel,lg-dock).squircle { --_lg-size: var(--sq-r,24px); }

@supports not (corner-shape: superellipse(1.16)) {
  .lg-profile,:is(lg-slider,lg-range-slider) .lg-slider__track,lg-switch .lg-switch__fill,
  lg-segmented,.lg-tabs__list,lg-toolbar > :is(button,a),lg-search > :is(.lg-field__clear,.lg-field__scope) {
    clip-path: polygon(var(--_lg-points));
  }
  /* Drop a shadow from a clipped silhouette, then subtract its interior.
     A box-shadow applied directly to a polygon would be clipped away. */
  .lg-profile:is(.lg-surface__shadow,.lg-lens-shadow) {
    clip-path: polygon(evenodd,-40px -40px,calc(100% + 40px) -40px,calc(100% + 40px) calc(100% + 40px),-40px calc(100% + 40px),-40px -40px,var(--_lg-points));
    filter: drop-shadow(0 3px 6px rgb(0 0 0 / 12%)); box-shadow: none;
  }
  .lg-profile:is(.lg-surface__shadow,.lg-lens-shadow)::before {
    content: ""; position: absolute; inset: 0; background: black; clip-path: polygon(var(--_lg-points));
  }
  .lg-profile.lg-lens-shadow { filter: drop-shadow(0 1px 2px rgb(0 0 0 / 14%)); }
  /* A clipped rectangular inset shadow loses its corners. Use the same
     outline on both sides of the stroke, including the spinner's hole. */
  .lg-spinner__ring { clip-path: var(--_lg-ring); }
  .lg-pages__dots > span::after { clip-path: polygon(var(--_lg-points)); }
  /* A clipped fallback popover can lose its backdrop blur. Keep the
     target's label from showing through the guide's instructions. */
  .lg-spot__panel > .lg-surface:has(.lg-surface__glass--fallback) .lg-surface__tint { background: var(--lg-surface); }
  lg-checkbox:not([data-on]) .lg-check__box .lg-surface__tint { --_lg-stroke: 1.5px; box-shadow: none; }
  .lg-verify__digit { --_lg-stroke: 1px; --_lg-cap: var(--_lg-cell-cap,26px); box-shadow: none; }
  .lg-verify__digit[data-current],.lg-verify .lg-choice-glass .lg-surface__tint { --_lg-stroke: 2px; box-shadow: none; }
  lg-checkbox:not([data-on]) .lg-check__box .lg-surface__tint::after,
  .lg-verify__digit::before,.lg-verify .lg-choice-glass .lg-surface__tint::before {
    content: ''; position: absolute; inset: 0; pointer-events: none; clip-path: var(--_lg-ring); background: currentColor;
  }
  .lg-verify__digit::before { background: rgb(0 0 0 / .21); }
  .lg-verify__digit[data-current]::before,.lg-verify .lg-choice-glass .lg-surface__tint::before { background: var(--lg-on); }
  :is(.lg-spot__exit,lg-morph > [slot=trigger],.lg-morph__body > :is(button,a)):focus-visible {
    --_lg-stroke: 2px; position: relative; outline-color: transparent;
  }
  :is(.lg-spot__exit,lg-morph > [slot=trigger],.lg-morph__body > :is(button,a)):focus-visible::after {
    content: ''; position: absolute; inset: 0; pointer-events: none; clip-path: var(--_lg-ring); background: var(--lg-focus);
  }
  /* The fill can be shorter than the track is tall, especially near 0%. */
  .lg-progress__track { container-type: size; --_lg-cap: max(0px,calc(var(--lg-progress-height,14px)/2 - 2px)); }
  .lg-progress__fill { --_lg-cap: min(50cqh,calc(50cqw * var(--_lg-fill,1))); }
  lg-progress:not([value]) .lg-progress__fill { --_lg-cap: min(50cqh,20cqw); }
  lg-segmented .lg-seg__option:focus-visible,lg-search .lg-field__clear:focus-visible,
  lg-search .lg-field__scope:focus-visible { outline-offset: -4px; }
  :is(lg-switch,lg-slider,lg-range-slider) input:focus-visible ~ .lg-thumb { outline: 2px solid var(--lg-focus); outline-offset: -6px; }
}

`;
// The four values in each preset travel together, including through nested
// overrides. Keep radii independent of K: changing the profile never moves a
// hit target, a slider stop or a label.
let usePolygon = false;
const shapedControls = [
  'lg-switch,lg-slider,lg-segmented,lg-button,lg-action-button,lg-search,lg-navbar,lg-tabbar,lg-tabs,lg-toolbar,lg-dock,lg-panel',
  'lg-split-button,lg-split-view,lg-palette,lg-token-input,lg-calendar,lg-submenu,lg-selection-list',
  'lg-swipe-actions,lg-chip,lg-textarea,lg-picker,lg-radio-group,lg-range-slider,lg-timepicker',
  'lg-tooltip,lg-context-menu,lg-stepper,lg-datepicker,lg-accordion,lg-input,lg-select',
  'lg-dialog,lg-slide-confirm,lg-sheet,lg-popover,lg-sidebar,lg-speed-dial,lg-menubar',
  'lg-menu,lg-toast,lg-reorder-list,lg-command-palette,lg-image-viewer,lg-control-center,lg-media-controls',
  'lg-notification-stack,lg-page-control,lg-counter,lg-pull-refresh,lg-progress,lg-morph',
  'lg-badge,lg-pin-input,lg-spotlight,.lg-mag__lens,lg-transform-box',
  'lg-checkbox,lg-spinner,lg-dial',
].join(',');

function profileStyles() {
  const native = globalThis.CSS.supports('corner-shape','superellipse(1.16)');
  usePolygon = !native;
  const tokens = (small,bar,panel,soft) => {
    const values = { small,bar,panel,plainPanel:soft?panel:1,plainDock:soft?bar:1,plainSmall:soft?small:1,rest:2 };
    let css = '--_lg-soft:'+soft+';';
    for (const [name,k] of Object.entries(values)) {
      css += '--_lg-'+name+':'+k+';';
      if (!native) {
        // Parametric superellipse. Store unitless distances so each layer
        // multiplies them by its own radius, including during a press.
        for (let i=1;i<8;i++) {
          const d = 1 - Math.cos(i*Math.PI/16)**(2 / 2**k);
          css += '--_lg-'+name+i+':'+d.toFixed(6)+';';
        }
      }
    }
    return css;
  };
  let styles = ':where(:root,[data-lg-shape="soft"]){'+tokens(1.16,1.34,1.46,1)+'}'+
    ':where([data-lg-shape="classic"]){'+tokens(2,2,2,0)+'}';
  // Hosts and their *own* glass share a profile. A named inner part may
  // have its own K and inset, without changing a nested component.
  const layers = selector => ':is('+selector+') > .lg-surface .lg-profile';
  const surface = selector => selector+','+layers(selector);
  const parts = [
    ['small',[
      'lg-switch .lg-switch__control > .lg-profile','lg-switch .lg-switch__fill',
      ':is(lg-slider,lg-range-slider) .lg-slider__control > .lg-profile',
      ':is(lg-slider,lg-range-slider) .lg-slider__track',
      'lg-segmented','lg-segmented > :is(.lg-profile,button)',
      surface('lg-button > .lg-button__el'),
      layers('lg-action-button .lg-task__body,lg-action-button .lg-task__drop'),
      surface('lg-search > .lg-field'),'lg-search > :is(.lg-field__clear,.lg-field__scope)',
      'lg-slide-confirm > .lg-task','lg-slide-confirm > .lg-task > :is(.lg-confirm__track,.lg-profile)',
      surface('lg-split-button > .lg-split-action'),
    ].join(',')],
    ['bar',[
      surface('lg-navbar'),'lg-navbar > :is(.lg-profile,button,a)',
      'lg-tabbar > .lg-profile',layers('lg-tabbar'),
      'lg-tabs > .lg-tabs__list','lg-tabs > .lg-tabs__list > button',
      'lg-tabs > .lg-tabs__list .lg-choice-glass .lg-profile',
      'lg-toolbar > :is(button,a)',layers('lg-toolbar'),surface('lg-dock.squircle'),
      surface('lg-menubar.squircle'),surface('lg-menu.squircle > .lg-menu__panel'),
      surface('lg-split-button > .lg-overlay'),
    ].join(',')],
    ['small','lg-menu.squircle > .lg-menu__trigger,lg-menu.squircle > .lg-menu__panel > .lg-profile'],
    ['panel',surface('lg-panel.squircle')+','+layers('lg-sheet > .lg-overlay > .lg-sheet__face')],
    ['plainPanel',layers('lg-panel:not(.squircle)')],
    ['plainDock',layers('lg-dock:not(.squircle),lg-menubar:not(.squircle),lg-menu:not(.squircle) > .lg-menu__panel')],
    ['plainSmall','lg-menu:not(.squircle) > .lg-menu__trigger,lg-menu:not(.squircle) > .lg-menu__panel > .lg-profile'],
  ];

  // A local adjustment is relative to that part's existing radius. Keep
  // these separate from the optical frames for rows, chips and toolbars.
  const painted = [];
  function part(name, selector, extra, clip = false, base = 'var(--lg-corner,20px)') {
    parts.push([name,selector]);
    styles += ':root :is('+selector+'){--_lg-size:calc('+base+' + var(--_lg-soft)*'+extra+'px);}';
    if (clip) painted.push(selector);
  }
  part('panel',surface('lg-split-view,lg-palette,lg-calendar,lg-selection-list,lg-sidebar'),6);
  part('panel','.lg-split__body',6,true);
  part('panel',surface('lg-control-center'),6);
  part('bar','.lg-center__tile,lg-control-center > [data-unit]',4,true);
  part('bar',surface('lg-token-input > .lg-field'),2);
  part('small','.lg-token,.lg-cal__head > button',5,true);
  part('panel',surface('lg-datepicker,lg-picker,lg-timepicker'),6);
  part('panel',surface('lg-textarea > .lg-field'),5);
  part('small',surface(':is(lg-input,lg-select) > .lg-field'),4);
  part('small','lg-input > .lg-field__clear,lg-select > .lg-field > .lg-field__select',4,true);
  part('bar',':is(lg-select,lg-token-input) > .lg-choices',3,true);
  part('small',':is(lg-select,lg-token-input) > .lg-choices > :is(.lg-choice,.lg-corner)',4,true);
  part('bar',surface('lg-radio-group'),4);
  part('small','.lg-radio__band,.lg-radio__row',4,true);
  part('small',surface('lg-chip:not(lg-glass-group > lg-chip)')+',lg-chip > .lg-chip__label',4);
  part('small','lg-chip > .lg-chip__remove',4,true);
  part('bar',surface('.lg-swipe__front')+',lg-swipe-actions,.lg-swipe__actions',6);
  part('bar',surface('lg-accordion > details > summary,.lg-fold__panel'),5);
  // Only the outside edge changes. The two inner button boundaries
  // keep their original shape on either side of the numeric input.
  part('small',surface('lg-stepper'),3);
  part('small',surface('lg-speed-dial')+',.lg-dial__trigger',5);
  part('bar',surface('.lg-dial__menu > :is(button,a)'),3);
  part('panel','.lg-carousel__view',6,true);
  part('small','.lg-carousel__controls,.lg-carousel__controls > button',4,true);
  part('panel',surface('lg-popover > .lg-overlay'),5);
  part('panel',surface(':is(lg-dialog,lg-command-palette) > .lg-overlay'),6);
  // Keep authored form controls intact unless they opted into site corners.
  part('small','lg-dialog form[method=dialog] button.squircle:not([type=button],[type=reset])',6,true,'var(--sq-r,16px)');
  part('small','.lg-command__exit',5,true);
  part('small','.lg-command__field',22,true,'0px');
  part('bar',surface('lg-context-menu > .lg-overlay,.lg-sub__panel'),4);
  part('small','lg-context-menu > .lg-overlay > .lg-overlay__body > .lg-profile',5);
  part('bar',surface('.lg-tip'),3);
  part('bar',surface('lg-toast'),3);
  part('bar','.lg-stack__bar',0);
  part('small','.lg-title__bar > :is(button,a),.lg-stack__back',6,true);
  part('rest',surface('.lg-reorder__row:not([data-lg-lift])'),0);
  part('bar',surface('.lg-reorder__row[data-lg-lift]'),6);
  part('bar',surface('.lg-view__bar,.lg-media'),5);
  part('small','.lg-view__bar > button,.lg-media > .lg-media__play',6,true);
  part('panel',surface('.lg-notes__card')+',.lg-notes__row,.lg-notes__rows',5);
  // Change only the surrounding glass. The page markers, rolling glyphs,
  // selection handles and the spotlight's target keep their own geometry.
  part('bar',surface('lg-counter,lg-page-control'),4);
  part('panel',surface('lg-pull-refresh,lg-transform-box,.lg-spot__panel'),6);
  part('panel','.lg-tx__stage',6,true);
  part('small',surface('lg-pull-refresh > .lg-pull__button'),4);
  part('small','lg-spotlight .lg-spot__exit',6,true);
  part('small',surface('lg-morph:not([open]) > .lg-morph__frame'),2);
  part('small','lg-morph > button[slot="trigger"]',2,true);
  part('bar',surface('lg-morph[open] > .lg-morph__frame'),1);
  part('small','.lg-morph__body > :is(button,a)',4,true,'16px');
  part('small',surface('lg-progress'),0);
  part('small','.lg-progress__track,.lg-progress__fill',0,true);
  part('small',surface('lg-badge:not([dot])'),2);
  part('rest',surface('lg-badge[dot]'),0);
  part('bar','.lg-verify__digit',1,true);
  part('bar',layers('.lg-verify > .lg-choice-glass'),1);
  part('bar',surface('.lg-mag__lens'),6);
  part('bar','.lg-mag__view',6,true);
  // Preserve the original K=2 outlines in either preset.
  part('rest',surface('.lg-check__box,lg-spinner'),0);
  if (!native) {
    part('rest',layers('lg-dial'),0,false,'var(--_lg-cap,0px)');
    part('rest','.lg-pages__dots > span',0,false,'4px');
    part('rest','.lg-spinner__ring',0,false,'var(--lg-spinner-size,48px) * .32');
    painted.push('.lg-dial__trigger','.lg-swipe__actions','.lg-notes__row','.lg-sub__panel','.lg-tip','.lg-menu__trigger',
      ':is(lg-dialog,lg-command-palette,lg-context-menu) > .lg-overlay','.lg-spot__panel');
    const selector = ':root :is('+painted.join(',')+')';
    styles += selector+'{clip-path:polygon(var(--_lg-points));}'+selector+':focus-visible{outline-offset:-3px;}';
  }
  // Emit the long polygon once per K, not once per component.
  const grouped = new Map();
  for (const [name,selector] of parts) {
    if (!grouped.has(name)) grouped.set(name,[]);
    grouped.get(name).push(selector);
  }
  for (const [name,selectors] of grouped) {
    const group = ':root :is('+selectors.join(',')+')';
    styles += group+'{--_lg-k:var(--_lg-'+name+');';
    if (native) {
      styles += '--_lg-r:var(--_lg-size);corner-shape:superellipse(var(--_lg-k));border-radius:var(--_lg-r);}';
    } else {
      // Square, non-interactive frames are clipped instead of placing a
      // mask over the entire component (which could cut off focus/dropdowns).
      styles += '--_lg-r:min(var(--_lg-size),var(--_lg-cap,9999px));';
      const axis = (i,flip,inset) => {
        // Standalone decorations (e.g. a one-character tooltip) have no
        // place() pass. Limit each axis there to avoid crossing corners.
        const r = 'min(50%,var(--_lg-r))';
        const start = inset ? 'min(var(--_lg-stroke),'+r+')' : '0px';
        const v = i===0 ? start : i===8 ? r :
          (inset ? start+' + ('+r+' - '+start+')' : r)+' * var(--_lg-'+name+i+')';
        return flip ? 'calc(100% - ('+v+'))' : 'calc('+v+')';
      };
      const outline = inset => Array.from({length:36},(_,index)=>{
        const q = Math.floor(index/9), i = index%9;
        const j = q%2===0 ? i : 8-i;
        return axis(j,q===1||q===2,inset)+' '+axis(8-j,q>=2,inset);
      });
      const points = outline(false);
      if (name==='bar') styles += '--_lg-top-points:'+points.slice(0,18).join(',')+',100% 100%,0 100%;';
      styles += '--_lg-points:'+points.concat(points[0]).join(',')+';border-radius:0;}';
      if (name==='bar' || name==='rest' || name==='small') {
        const inner = outline(true);
        const rings = name==='small' ? '.lg-spot__exit,lg-morph > [slot=trigger],.lg-morph__body > :is(button,a)' :
          name==='bar' ? '.lg-verify__digit,.lg-verify .lg-choice-glass .lg-surface__tint' :
          '.lg-spinner__ring,lg-checkbox:not([data-on]) .lg-check__box .lg-surface__tint';
        styles += rings+'{--_lg-ring:polygon(evenodd,var(--_lg-points),'+inner.concat(inner[0]).join(',')+');}';
      }
    }
  }
  return styles;
}

// CSS inheritance changes on a parent need not cause a resize. Re-measure
// only the affected optical frames, never on a pointer/spring frame.
const profiledGlass = new WeakMap();
function framedGlass(target, options) {
  const glass = createGlass(target, options);
  const frame = options.cornerFrame;
  if (frame?.classList.contains('lg-profile')) profiledGlass.set(frame, glass);
  return glass;
}
function observeProfiles() {
  const observer = new MutationObserver(records => {
    const frames = new Set();
    for (const {target,attributeName} of records) {
      // A magnifier floats under body, outside its component's inheritance tree.
      if (attributeName==='data-lg-shape') {
        for (const m of openMagnifiers) if (target.contains(m)) m.syncShape();
      }
      for (const frame of target.querySelectorAll('.lg-corner.lg-profile,.lg-carousel__view.lg-profile')) frames.add(frame);
    }
    for (const frame of frames) profiledGlass.get(frame)?.flush();
  });
  observer.observe(document.documentElement, {subtree:true,attributeFilter:['data-lg-shape','data-lg-lift']});
}

let styled = false;
function injectStyles() {
  if (styled || typeof document === 'undefined') return;
  styled = true;
  if (document.getElementById('liquid-glass-components')) return;
  const style = document.createElement('style');
  style.id = 'liquid-glass-components';
  style.textContent = CSS + profileStyles();
  observeProfiles();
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
  // Polygon points do not get CSS's automatic overlapping-radius reduction.
  // The layout pass already knows these dimensions, including press stretch.
  if (usePolygon && node.classList.contains('lg-profile')) {
    node.style.setProperty('--_lg-cap', Math.max(0,Math.min(w,h)/2)+'px');
  }
  node.style.width = `${w}px`;
  node.style.height = `${h}px`;
  if (!node.matches('.squircle, .lg-contour')) node.style.borderRadius = `${r}px`;
  node.style.transform = `translate(${x}px, ${y}px)`;
}

// A native corner belongs to a box, while the refracted copy can be much larger.
// Keep only the decorative pixels inside that box, never the controls or shadow.
function cornerFrame(owner, copy, shadow, tint, host = owner) {
  const useDefault = owner.matches('lg-button,lg-navbar,lg-segmented,lg-switch,lg-panel,lg-dock,lg-menu,lg-menubar') && !owner.matches('.squircle,[radius]');
  const shape = useDefault || owner.matches('lg-media-controls,lg-notification-stack,lg-dial,lg-pin-input,lg-split-button,lg-tabs,lg-image-viewer,.lg-view__badge,.lg-view__bar,lg-control-center,lg-transform-box,lg-split-view,lg-palette,lg-nav-stack,lg-token-input,lg-calendar,lg-selection-list,lg-submenu,.lg-mag__lens,lg-text-magnifier,lg-morph,lg-spotlight,lg-large-title,lg-page-control,lg-edit-menu,lg-reorder-list,lg-command-palette,lg-pull-refresh,lg-textarea,lg-chip,lg-swipe-actions,lg-picker,lg-action-button,lg-slide-confirm,lg-sheet,lg-popover,lg-dialog,lg-tabbar,lg-input,lg-search,lg-select,lg-datepicker,lg-accordion,lg-stepper,lg-context-menu,lg-progress,lg-toast,lg-slider,lg-range-slider,lg-checkbox,lg-radio-group,lg-timepicker,lg-tooltip,lg-spinner,lg-counter,lg-badge,lg-toolbar,lg-sidebar,lg-speed-dial,lg-glass-group') ? 'lg-contour' : 'squircle';
  if (shape === 'squircle' && !owner.classList.contains(shape)) return null;
  const frame = el('span', 'lg-corner ' + shape, { 'aria-hidden': 'true' });
  shadow.classList.add(shape);
  tint?.classList.add(shape);
  if (owner.matches(shapedControls) && !host.classList.contains('lg-bridge')) {
    frame.classList.add('lg-profile');
    shadow.classList.add('lg-profile');
    tint?.classList.add('lg-profile');
  }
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

// Optics attributes: refraction, bezel, curvature, ior, chroma, blur, specular, specular-width, light-angle, specular-secondary, depth, dispersion.
const OPTIC_ATTRS = { depth: 'depth', dispersion: 'dispersion', 'specular-secondary': 'specularSecondary', refraction: 'refraction', bezel: 'bezel', curvature: 'curvature', ior: 'ior', chroma: 'chroma', blur: 'blur', specular: 'specular', 'specular-width': 'specularWidth', 'light-angle': 'lightAngle' };
const opticDefaults = new WeakMap();
function optics(host, defaults) {
  const out = { ...defaults };
  opticDefaults.set(out,{host,defaults});
  if (host.hasAttribute('quality')) out.quality = host.getAttribute('quality');
  for (const [attr, key] of Object.entries(OPTIC_ATTRS)) {
    const v = host.getAttribute(attr);
    if (v !== null && v !== '' && Number.isFinite(Number(v))) out[key] = Number(v);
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
  search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  clear: '<path d="m6 6 12 12M6 18 18 6"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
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

function backdropLayers(owner) {
  const selector = owner.getAttribute('backdrop-layers');
  const layers = selector ? [...document.querySelectorAll(selector)].filter(n => !owner.contains(n)) : [];
  if (!layers.length) {
    const single = resolveBackdrop(owner);
    if (single) layers.push(single);
  }
  return layers;
}

// Reuse the image the browser selected, including <picture> and responsive sources.
// Cloning src/srcset before layout can start downloads even for offscreen lazy images.
function backdropStyle(source) {
  const css = getComputedStyle(source);
  const values = { opacity: css.opacity, visibility: css.visibility, filter: css.filter, backgroundColor: css.backgroundColor };
  if (source instanceof HTMLImageElement) return { ...values, objectFit: css.objectFit, objectPosition: css.objectPosition };
  for (const k of ['backgroundImage', 'backgroundSize', 'backgroundPosition',
    'backgroundRepeat', 'backgroundOrigin', 'backgroundClip']) values[k] = css[k];
  return values;
}

function cloneBackdrop(source) {
  let copy;
  if (source instanceof HTMLImageElement) {
    copy = new Image();
    copy.alt = '';
    if (source.crossOrigin !== null) copy.crossOrigin = source.crossOrigin;
    copy.referrerPolicy = source.referrerPolicy;
  } else copy = document.createElement('span');
  Object.assign(copy.style, backdropStyle(source));
  copy.classList.add('lg-surface__copy');
  copy.setAttribute('aria-hidden', 'true');
  return copy;
}

// Each 2D border box is located by its projected corner and accumulated
// linear transform. The measured bounds already include scrolling, offsets
// and transform origins. Never feed those viewport dimensions back into CSS.
function axes(node, cache) {
  if (!node) return null;
  if (cache.has(node)) return cache.get(node);
  const parent = axes(node.parentElement, cache);
  const css = getComputedStyle(node);
  let matrix = parent;
  if (css.rotate && css.rotate !== 'none') {
    const angle = css.rotate.split(' ').at(-1);
    const degrees = parseFloat(angle) * (angle.endsWith('turn') ? 360 : angle.endsWith('grad') ? .9 : angle.endsWith('rad') ? 180/Math.PI : 1);
    if (Number.isFinite(degrees)) matrix = (matrix ?? new DOMMatrix()).rotate(degrees);
  }
  if (css.scale && css.scale !== 'none') {
    const [x,y=x] = css.scale.split(' ').map(s => s.endsWith('%') ? parseFloat(s)/100 : Number(s));
    matrix = (matrix ?? new DOMMatrix()).scale(x,y);
  }
  if (css.transform && css.transform !== 'none') {
    const {a,b,c,d} = new DOMMatrix(css.transform);
    if (a !== 1 || b || c || d !== 1) {
      const local = new DOMMatrix([a,b,c,d,0,0]);
      matrix = matrix ? matrix.multiply(local) : local;
    }
  }
  cache.set(node, matrix);
  return matrix;
}

function localBox(node, cache, rect = node.getBoundingClientRect()) {
  const basis = axes(node, cache);
  const { left, top } = rect;
  if (!basis) return { width: rect.width, height: rect.height, matrix: new DOMMatrix([1,0,0,1,left,top]) };
  const {a,b,c,d} = basis;
  if (!Number.isFinite(a*d-b*c) || Math.abs(a*d-b*c) < 1e-8) return null;
  const width = b || c ? node.offsetWidth : rect.width / Math.abs(a);
  const height = b || c ? node.offsetHeight : rect.height / Math.abs(d);
  const x = left - Math.min(0,a*width) - Math.min(0,c*height);
  const y = top - Math.min(0,b*width) - Math.min(0,d*height);
  return { width, height, matrix: new DOMMatrix([a,b,c,d,x,y]) };
}

function affine({a,b,c,d,e,f}) {
  return [a,b,c,d,e,f].map(v => Math.round(v*1e6)/1e6);
}

// Computed object-position normalizes edge offsets to percentages, pixels or
// a sum of both. A cover crop has negative free space on the overflowing axis.
function imageOffset(value, free) {
  if (value === 'center') return free / 2;
  if (value === 'right' || value === 'bottom') return free;
  const terms = value.replace(/\s/g,'').match(/[+-]?(?:\d*\.)?\d+(?:e[+-]?\d+)?(?:px|%)/gi) ?? [];
  return terms.reduce((n,t) => n + parseFloat(t) * (t.endsWith('%') ? free/100 : 1), 0);
}

function drawImageLayer(ctx, image, w, h, style) {
  const {objectFit, objectPosition} = style;
  const iw = image.naturalWidth, ih = image.naturalHeight;
  const sx = w/iw, sy = h/ih;
  const scale = objectFit === 'cover' ? Math.max(sx,sy) : objectFit === 'contain' ? Math.min(sx,sy)
    : objectFit === 'none' ? 1 : objectFit === 'scale-down' ? Math.min(1,sx,sy) : null;
  const width = scale ? iw*scale : w, height = scale ? ih*scale : h;
  const [x, y='50%'] = objectPosition.match(/calc\([^)]+\)|\S+/g);
  ctx.drawImage(image, imageOffset(x,w-width), imageOffset(y,h-height), width,height);
}

const linearChannel = Float32Array.from({length:256}, (_,i) => {
  const value = i / 255;
  return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
});

// Only sample explicitly selected images and solid fills. Complex CSS images
// stay on the visual copy. No DOM capture or extra requests.
// Use the same ordered CSS colour operations even on engines without Canvas filter.
// Compositing the isolated layer first keeps its alpha independent of the backdrop.
function filterPixels(ctx, filter, n) {
  const ops = [...filter.matchAll(/(brightness|contrast|grayscale)\(([\d.e+-]+)(%)?\)/gi)];
  if (ops.map(m=>m[0]).join(' ') !== filter) return false;
  const image = ctx.getImageData(0,0,n,n);
  const pixels = image.data;
  for (const [,op,v,percent] of ops) {
    const k = Number(v)/(percent ? 100 : 1);
    for (let i=0;i<pixels.length;i+=4) {
      const mid = op === 'brightness' ? 0 : op === 'contrast' ? 127.5 :
        .2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2];
      const gain = op === 'grayscale' ? Math.max(0,1-k) : k;
      for (let c=i;c<i+3;c++) pixels[c] = mid+(pixels[c]-mid)*gain;
    }
  }
  ctx.putImageData(image,0,0);
  return true;
}

function backdropLevels({width, height, layers}) {
  const canvas = document.createElement('canvas');
  const n = canvas.width = canvas.height = 12;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  let isolated;
  for (const {node,style,w,h,transform} of layers) {
    const opacity = Number(style.opacity);
    if (!opacity || !w || !h || style.visibility !== 'visible') continue;
    const filtered = style.filter && style.filter !== 'none';
    const image = node instanceof HTMLImageElement && node.naturalWidth;
    // CSS opacity applies to the image and its own background as one layer.
    let paint = ctx;
    if (filtered || (image && opacity < 1)) {
      isolated ??= canvas.cloneNode().getContext('2d');
      if (!isolated) return null;
      isolated.clearRect(0,0,n,n);
      paint = isolated;
    }
    ctx.globalAlpha = opacity;
    paint.save();
    paint.scale(n/width,n/height);
    paint.transform(...transform);
    paint.beginPath();
    paint.rect(0,0,w,h);
    paint.clip();
    paint.fillStyle = style.backgroundColor;
    paint.fillRect(0,0,w,h);
    if (image) drawImageLayer(paint,node,w,h,style);
    paint.restore();
    if (filtered && !filterPixels(paint, style.filter, n)) return null;
    if (paint !== ctx) ctx.drawImage(paint.canvas,0,0);
  }
  const pixels = ctx.getImageData(0,0,n,n).data;
  const luma = new Float32Array(n*n);
  const histogram = new Uint32Array(256);
  let detail = 0, sum = 0, weight = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const k = i/4, a = pixels[i+3];
    const y = .2126*linearChannel[pixels[i]] + .7152*linearChannel[pixels[i+1]] + .0722*linearChannel[pixels[i+2]];
    const level = luma[k] = 255 * (y <= .0031308 ? 12.92*y : 1.055*y**(1/2.4)-.055);
    histogram[Math.round(level)] += a;
    sum += level*a;
    if (k%n) detail += Math.abs(level-luma[k-1])*Math.min(a,pixels[i-1]);
    if (k>=n) detail += Math.abs(level-luma[k-n])*Math.min(a,pixels[i-n*4+3]);
    weight += a;
  }
  if (!weight) return null;
  // A few bright reflections should not flip the whole control's ink.
  const percentile = p => {
    let i = 0, target = weight*p;
    while (i < 255 && (target -= histogram[i]) > 0) i++;
    return i;
  };
  const contrast = percentile(.9) - percentile(.1);
  const busy = clamp((contrast-48)/280 + detail/(weight*360), 0, 1);
  return { level: .8*sum/weight + .2*percentile(.5), frost: Math.round(busy * 6) };
}

// Sample each visible region once per batch. Ink hysteresis remains local
// to the control, even if another control has the same underlying pixels.
const pendingTones = new Set();
let toneTimer = 0;
function sampleTones() {
  toneTimer = 0;
  const cache = new Map();
  for (const face of pendingTones) {
    const sample = face.sampleBox;
    if (face.offscreen || !sample || face.owner.getAttribute('tone') !== 'auto') continue;
    if (!cache.has(sample.key)) {
      try { cache.set(sample.key, backdropLevels(sample)); }
      catch { cache.set(sample.key, false); } // Cross-origin images may taint the canvas.
    }
    const levels = cache.get(sample.key);
    const threshold = face.autoInk === 'dark' ? 115 : face.autoInk === 'light' ? 145 : 130;
    face.glass?.update({ blur: (face.optics.blur ?? 0) + (levels?.frost ?? 0) });
    face.autoInk = levels ? levels.level > threshold ? 'dark' : 'light' : null;
    if (face.autoInk) face.owner.dataset.lgInk = face.autoInk;
    else face.owner.removeAttribute('data-lg-ink');
    face.unreadable = levels === false;
    face.toneKey = sample.key;
    face.sampleBox = null;
  }
  pendingTones.clear();
}

// Observe a source once, including when several translucent controls reuse it.
const backdropUsers = new WeakMap();
const dirtyBackdrops = new Set();
let backdropRevision = 0;
export function invalidateBackdrop(source) {
  const entry = backdropUsers.get(source);
  if (!entry) return;
  entry.revision = ++backdropRevision;
  for (const face of entry.users) {
    pendingTones.delete(face);
    face.toneKey = null;
    face.unreadable = false;
    if (!face.offscreen) dirtyBackdrops.add(face);
  }
  if (dirtyBackdrops.size) requestSync({ type: 'backdrop' });
}

function watchBackdrop(face, source) {
  let entry = backdropUsers.get(source);
  if (!entry) {
    const dirty = () => invalidateBackdrop(source);
    const observer = new MutationObserver(records => {
      if (records.some(r=>r.attributeName==='class' || r.attributeName==='id'))
        for (const user of entry.users) user.recheck = true;
      dirty();
    });
    observer.observe(source, { attributes: true, attributeFilter: ['id','class', 'style', 'width', 'height', 'src', 'srcset','sizes','hidden'] });
    let initial = true;
    const size = new ResizeObserver(() => { if (!initial) dirty(); initial = false; });
    size.observe(source);
    const events = ['load','error','transitionend','animationend'];
    events.forEach(name => source.addEventListener(name, dirty));
    entry = { users: new Set(), revision: ++backdropRevision, stop() {
      observer.disconnect();
      size.disconnect();
      events.forEach(name => source.removeEventListener(name, dirty));
      backdropUsers.delete(source);
    } };
    backdropUsers.set(source, entry);
  }
  entry.users.add(face);
  return () => {
    dirtyBackdrops.delete(face);
    entry.users.delete(face);
    if (!entry.users.size) entry.stop();
  };
}

// An ambient rim and a directional reflection stay on the decorative tint.
// Neither the live text nor the refraction map needs to be redrawn for light.
function lightSurface(face) {
  const mode = face.owner.getAttribute('lighting');
  if (mode !== 'ambient' && mode !== 'dynamic') return;
  const rim = el('span','lg-light');
  face.tint.append(rim);
  let frame = 0, x, y;
  const move = e => {
    if (reducedMotion.matches) return;
    x = e.clientX;
    y = e.clientY;
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      const box = localBox(face.tint, new Map());
      if (!box) return;
      const point = box.matrix.inverse().transformPoint({x,y});
      rim.style.setProperty('--lg-light-x', point.x + 'px');
      rim.style.setProperty('--lg-light-y', point.y + 'px');
    });
  };
  const reset = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    rim.removeAttribute('style');
  };
  const controller = new AbortController();
  if (mode === 'dynamic') {
    for (const name of ['pointerdown','pointermove','pointerleave','pointercancel']) {
      face.host.addEventListener(name, name === 'pointerdown' || name === 'pointermove' ? move : reset,
        { passive: true, signal: controller.signal });
    }
  }
  return () => { controller.abort(); reset(); rim.remove(); };
}


const surfaces = new Set();

// Share listeners on the immediate source lists. An observer on the whole document
// would wake every surface whenever a menu, a filter or an unrelated card changed.
const sourceLists = new WeakMap();
function watchSourceList(parent, face) {
  let list = sourceLists.get(parent);
  if (!list) {
    const users = new Set();
    const changes = new MutationObserver(records => {
      if (!records.some(m=>m.type==='attributes' || [...m.addedNodes,...m.removedNodes].some(n=>n.nodeType===1))) return;
      for (const item of users) {
        dirtyBackdrops.add(item);
        item.recheck = true;
      }
      requestSync({type:'backdrop'});
    });
    changes.observe(parent,{childList:true,attributes:true,attributeFilter:['hidden','style','class','data-lg-backdrop']});
    list = {users,changes};
    sourceLists.set(parent,list);
  }
  list.users.add(face);
  return () => {
    list.users.delete(face);
    if (!list.users.size) {
      list.changes.disconnect();
      sourceLists.delete(parent);
    }
  };
}

// Transform-only writes do not trigger ResizeObserver. Collect just the glass
// surfaces inside the moved subtree and do one read/write pass for the frame.
function syncMovedGlass(root) {
  if (!surfaces.size) return;
  const mark = node => {
    const face = observed.get(node);
    if (face && !face.offscreen && face.mode==='copy') dirtyBackdrops.add(face);
  };
  mark(root);
  for (const layer of root.querySelectorAll('.lg-surface')) mark(layer.parentElement);
  if (dirtyBackdrops.size) requestSync({type:'backdrop'});
}

// Measure every surface before writing to any: interleaved reads and writes would force one layout
// per surface instead of one for the whole batch.
function syncAll(list, refresh = true) {
  if (!list.length) return;
  for (const face of list) if (face.recheck) face.rebind();
  list = list.filter(face=>!face.offscreen && face.mode);
  if (!list.length) return;
  const page = readPage();
  // Controls over the same backdrop share one measurement per batch.
  const backdrops = list.length > 1 ? new Map() : null;
  const styles = refresh ? new Map() : null;
  const metrics = list.map((s) => s.measure(page, backdrops, styles));
  list.forEach((s, i) => s.apply(metrics[i]));
}

// The page's own size, without content that overflows it, and the side it scrolls towards.
function readPage() {
  const d = document.documentElement;
  return {
    axes: new Map(),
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
let syncEveryHost = false, syncVisible = false;
function requestSync(event) {
  // Initial layout, image loads and resize still have to update page-edge guards
  // everywhere, even when a scroll was already queued for this frame.
  if (event?.type !== 'scroll' && event?.type !== 'backdrop') syncEveryHost = true;
  if (event?.type === 'scroll') syncVisible = true;
  if (syncFrame) return;
  syncFrame = requestAnimationFrame(() => {
    syncFrame = 0;
    const all = syncEveryHost;
    const list = all || syncVisible ? [...surfaces] : [...dirtyBackdrops];
    const refresh = all || dirtyBackdrops.size > 0;
    dirtyBackdrops.clear();
    syncEveryHost = syncVisible = false;
    syncAll(all ? list : list.filter(s => !s.offscreen), refresh);
  });
}

// Warm up surfaces before they enter the viewport, including after a jump to
// an anchor. Wait for initial intersection before allocating displacement maps.
let visibility;
function trackVisibility(entries) {
  const entering = [];
  for (const entry of entries) {
    const surface = observed.get(entry.target);
    if (!surface) continue;
    const changed = surface.offscreen !== !entry.isIntersecting;
    if (surface.offscreen && entry.isIntersecting) entering.push(surface);
    surface.offscreen = !entry.isIntersecting;
    // A previously wide surface can otherwise keep the page horizontally
    // scrollable after a resize while its owner is outside the warm region.
    surface.root.toggleAttribute('data-lg-away', surface.offscreen);
    if (changed) surface.visibilityChanged?.(!surface.offscreen);
  }
  syncAll(entering);
  for (const face of entering) face.glass?.flush();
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
  resizer ??= new ResizeObserver((entries) => syncAll(entries.map(e => observed.get(e.target)).filter(s => s && !s.offscreen)));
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
  surface.root.removeAttribute('data-lg-away');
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
    this.corner = cornerFrame(owner, this.layer, this.shadow, this.tint, host);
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
    this.offscreen = typeof IntersectionObserver !== 'undefined';
    this.stopLight = lightSurface(this);
    // A closed popup or disconnected element may have missed attribute changes.
    // Keep non-attribute options (mask targets, cutouts and suspension hooks).
    const preset = opticDefaults.get(this.optics);
    if (preset) {
      const fresh = optics(preset.host,preset.defaults);
      for (const key of [...Object.values(OPTIC_ATTRS),'quality']) {
        if (key in fresh) this.optics[key] = fresh[key];
        else delete this.optics[key];
      }
    }
    this.settings = new MutationObserver(changes => {
      const keys = new Set(changes.map(m=>m.attributeName));
      if (keys.has('lighting')) {
        this.stopLight?.();
        this.stopLight = lightSurface(this);
      }
      const next = optics(preset?.host ?? this.owner,preset?.defaults ?? {});
      const update = {};
      for (const attr of keys) {
        const key = OPTIC_ATTRS[attr] ?? (attr==='quality' ? 'quality' : null);
        if (!key) continue;
        update[key] = next[key] ?? DEFAULTS[key] ?? 'high';
        this.optics[key] = update[key];
      }
      if (Object.keys(update).length) {
        if (this.mode==='backdrop') update.chroma = 0;
        this.glass?.update(update);
      }
      if (keys.has('backdrop') || keys.has('backdrop-layers')) this.recheck = true;
      this.resetTone();
      dirtyBackdrops.add(this);
      requestSync({type:'backdrop'});
    });
    const properties = ['quality',...Object.keys(OPTIC_ATTRS)];
    const controller = preset?.host ?? this.owner;
    this.settings.observe(this.owner, {attributes:true, attributeFilter:['backdrop','backdrop-layers','tone','lighting',
      ...(controller===this.owner ? properties : [])]});
    if (controller!==this.owner) this.settings.observe(controller,{attributes:true,attributeFilter:properties});
    const layers = backdropLayers(this.owner);
    this.watchLists(layers);
    const suspended = () => this.offscreen;
    if (layers.length) {
      this.mode = 'copy';
      this.bindLayers(layers);
      this.glass = framedGlass(this.layer, { ...this.optics, suspended, ...glassShape(this.corner) });
    } else if (engine === 'blink') {
      this.mode = 'backdrop';
      if (!this.corner) this.layer.classList.add('lg-surface__glass--backdrop');
      this.glass = framedGlass(this.layer, { ...this.optics, suspended, chroma: 0, mode: 'backdrop',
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

  watchLists(nodes) {
    this.lists?.forEach(stop=>stop());
    const parents = new Set(nodes.map(n=>n.parentElement).filter(Boolean));
    // Keep the last source list alive through an empty interval.
    if (!nodes.length && this.owner.matches('[backdrop-layers],[backdrop]:not([backdrop=none])')) {
      for (const parent of this.parents ?? []) if (parent.isConnected) parents.add(parent);
      if (this.owner.parentElement) parents.add(this.owner.parentElement);
    }
    const scope = this.owner.parentElement?.closest('[data-lg-backdrop]');
    if (scope && !this.owner.hasAttribute('backdrop')) parents.add(scope);
    this.parents = parents;
    this.lists = [...parents].map(parent=>watchSourceList(parent,this));
  }

  rebind() {
    this.recheck = false;
    const nodes = backdropLayers(this.owner);
    if (!!nodes.length !== !!this.source) {
      const parents = this.parents;
      this.detach();
      this.parents = parents;
      this.attach();
      this.modeChanged?.();
      return;
    }
    if (nodes.length && (this.layers.length !== nodes.length ||
        nodes.some((n,i)=>n!==this.layers[i].node || !this.parents.has(n.parentElement)))) {
      this.bindLayers(nodes);
      this.watchLists(nodes);
      this.resetTone();
    }
  }

  bindLayers(nodes) {
    const previous = new Map(this.layers?.map(layer => [layer.node,layer]));
    this.layers = nodes.map(node => {
      const reused = previous.get(node);
      previous.delete(node);
      return reused ?? { node, copy: cloneBackdrop(node), stop: watchBackdrop(this,node) };
    });
    for (const layer of previous.values()) layer.stop();
    this.source = nodes[0];
    this.copy = this.layers[0].copy;
    this.extra = this.layers.slice(1);
    this.layer.replaceChildren(...this.layers.map(layer => layer.copy));
  }

  resetTone() {
    pendingTones.delete(this);
    if (this.autoInk) this.owner.removeAttribute('data-lg-ink');
    if (this.autoInk) this.glass?.update({ blur:this.optics.blur ?? 0 });
    this.sampleBox = this.autoInk = this.toneKey = null;
    this.unreadable = false;
  }

  detach() {
    this.settings?.disconnect();
    this.lists?.forEach(stop=>stop());
    this.parents = this.lists = null;
    this.recheck = false;
    this.glass?.destroy();
    this.glass = null;
    this.stopLight?.();
    this.layers?.forEach(layer => layer.stop());
    this.extra = this.layers = this.source = this.stopLight = null;
    dirtyBackdrops.delete(this);
    this.resetTone();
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
    this.lastKey = null;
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
  measure(page = readPage(), backdrops, styles = new Map()) {
    const W = this.host.offsetWidth;
    const H = this.host.offsetHeight;
    if (!W || !H) return null;
    const box = this.host.getBoundingClientRect();
    const m = { W, H, box, edge: edgeInsets(box, this.bleed, this.baseBleed, page) };
    // Nothing apply() writes moves the layer (place() sizes the shadow and tint; the glass sets the
    // layer's filter and clip-path; edge insets are offset on the layer), so these read the same as
    // they did after the writes.
    if (this.mode === 'copy') {
      const layerBox = localBox(this.layer, page.axes);
      if (!layerBox) return null;
      const local = layerBox.matrix.inverse();
      const toneBox = this.owner.getAttribute('tone') === 'auto' && !this.unreadable && localBox(this.host,page.axes,box);
      const d = this.delta;
      const toneSpace = toneBox && toneBox.matrix.translate(d.x,d.y).inverse();
      if (toneBox) m.sample = {
        width:Math.max(1,toneBox.width+d.w), height:Math.max(1,toneBox.height+d.h), layers:[]
      };
      m.layers = this.layers.map(layer => {
        const {node} = layer;
        if (styles && !styles.has(node)) styles.set(node,backdropStyle(node));
        const style = styles?.get(node) ?? layer.style ?? backdropStyle(node);
        if (backdrops && !backdrops.has(node)) backdrops.set(node,localBox(node,page.axes));
        const srcBox = backdrops ? backdrops.get(node) : localBox(node,page.axes);
        const src = node instanceof HTMLImageElement && node.complete ?
          node.naturalWidth ? node.currentSrc || node.src : '' : null;
        if (!srcBox) return {layer,style,src,w:0,h:0,transform:[1,0,0,1,0,0]};
        const {width:w,height:h,matrix} = srcBox;
        if (toneBox) m.sample.layers.push({node,style,w,h,transform:affine(toneSpace.multiply(matrix))});
        return {layer,style,src,w,h,transform:affine(local.multiply(matrix))};
      });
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
    if (this.offscreen) return;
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
    // A shared-element transition animates real layout dimensions while
    // reusing one optical map for the destination.
    const mapWidth = this.mapSize?.width ?? W + (d.mapExtra ?? 0);
    const mapHeight = this.mapSize?.height ?? H;
    const mapR = Math.min(this.radius, mapWidth / 2, mapHeight / 2);
    const key = `${x}|${y}|${w}|${h}|${r}|${W}|${H}|${mapR}|${mapWidth}|${mapHeight}`;
    if (key !== this.lastKey) {
      this.lastKey = key;
      place(this.shadow, x, y, w, h, r);
      place(this.tint, x, y, w, h, r);
      if (this.corner) positionFrame(this.corner, x, y, w, h, W + 2 * this.bleed, H + 2 * this.bleed);
      const geometry = { width: w, height: h, radius: r, mapWidth, mapHeight, mapRadius: mapR };
      if (!this.corner && this.mode !== 'copy') {
        place(this.layer, x, y, w, h, r);
        this.glass?.update(geometry);
      } else this.glass?.update({ x, y, ...geometry });
    }
    if (this.mode !== 'copy') return;
    for (const {layer,style,src,w,h,transform} of m.layers) {
      const {copy} = layer;
      if (src && src !== copy.src) copy.src = src;
      if (src === '' && copy.hasAttribute('src')) copy.removeAttribute('src');
      if (style !== layer.style) {
        for (const [key,value] of Object.entries(style)) {
          if (value !== layer.style?.[key]) copy.style[key] = value;
        }
        layer.style = style;
      }
      const key = [w,h,...transform].join('|');
      if (layer.alignKey !== key) {
        layer.alignKey = key;
        copy.style.width = w + 'px';
        copy.style.height = h + 'px';
        copy.style.transform = 'matrix(' + transform.join(',') + ')';
      }
    }
    const sample = m.sample;
    if (sample && !this.offscreen) {
      const fields = [sample.width,sample.height];
      for (const {node,style,w,h,transform} of sample.layers) {
        fields.push(backdropUsers.get(node)?.revision,w,h,...transform,
          style.objectFit,style.objectPosition,style.opacity,style.visibility,style.filter,style.backgroundColor);
      }
      sample.key = fields.join('|');
      if (sample.key === this.toneKey) {
        pendingTones.delete(this);
        this.sampleBox = null;
      } else {
        this.sampleBox = sample;
        pendingTones.add(this);
        if (!toneTimer) toneTimer = setTimeout(sampleTones,100);
      }
    }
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

function consumeEscape(e) {
  if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing || e.keyCode === 229) return false;
  e.preventDefault();
  e.stopPropagation();
  return true;
}

// The same pointerdown bubbles from the innermost eligible control outward.
// Defer ownership until direction is clear. Once claimed, a gesture cannot
// transfer to an ancestor, even if the winner is removed or cancelled.
const dragSessions = new WeakMap();
function startDragSession(down) {
  const id = down.pointerId;
  const controller = new AbortController();
  const options = {signal:controller.signal,capture:true};
  const candidates = [];
  let owner, hold;
  function finish(event) {
    if (controller.signal.aborted || event && event.pointerId !== id) return;
    clearTimeout(hold);
    controller.abort();
    if (owner?.target.hasPointerCapture(id)) owner.target.releasePointerCapture(id);
    // A tap is still native. Some controls also use its release position.
    const first = owner ?? candidates[0];
    for (const c of candidates) c.end(c === first ? event : null, !!owner, !!owner || !event);
  }
  const cancel = () => finish(null);
  function claim(c) {
    clearTimeout(hold);
    if (!c || !c.target.isConnected) return cancel();
    owner = c;
    c.target.setPointerCapture(id);
    c.target.addEventListener('lostpointercapture',e => {
      if (e.pointerId === id && e.target === c.target) cancel();
    },options);
    const others = candidates.splice(0);
    candidates.push(c);
    for (const other of others) if (other !== c) other.end(null,false,true);
  }
  window.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    if (!owner) {
      const dx = Math.abs(e.clientX-down.clientX), dy = Math.abs(e.clientY-down.clientY);
      if (Math.max(dx,dy) < 5) return;
      const axis = dx >= dy ? 'x' : 'y';
      claim(candidates.find(c => (c.axis === axis || c.axis === 'both') && (!c.action.accept || c.action.accept(e))));
    }
    if (!controller.signal.aborted) owner.action.move(e);
  }, options);
  window.addEventListener('pointerup',finish,options);
  window.addEventListener('pointercancel',e => { if (e.pointerId === id) cancel(); },options);
  window.addEventListener('pointerdown',e => {
    if (down.pointerType === 'touch' && e.pointerType === 'touch' && e.pointerId !== id) cancel();
  },options);
  window.addEventListener('blur',cancel,{signal:controller.signal});
  window.addEventListener('keydown',e => { if (consumeEscape(e)) cancel(); },options);
  down.composedPath().find(n => n.localName === 'dialog')?.addEventListener('cancel',e => {
    e.preventDefault();
    cancel();
  },options);
  const session = {cancel,add(c) {
    candidates.push(c);
    if (c.action.hold && !hold) hold = setTimeout(() => {
      claim(c);
      if (!controller.signal.aborted) c.action.hold();
    },280);
  }};
  dragSessions.set(down,session);
  return session;
}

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
    const session = dragSessions.get(down) ?? startDragSession(down);
    active = session.cancel;
    session.add({target,axis,action,end(event,moved,block) {
      active = null;
      suppress = block;
      action.end(event,moved);
    }});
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
  // Only the highlight and glass skirt yield at the ends. The physical
  // buttons, text and focus rects keep their original hit coordinates.
  if (host.matches('lg-tabbar,lg-segmented')) {
    host.give = createSpring(0, value => {
      host.edgePull = value;
      if (host.localName==='lg-tabbar' && host.surface?.mode) {
        const width = Math.abs(value)*.5;
        host.surface.setDelta({x:value*.55-width/2,w:width});
      }
      host.render();
    },{stiffness:440,damping:35});
  }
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
    const offset = point(down) - center(hit);
    const ordered = [...options].sort((a,b) => a.offsetLeft - b.offsetLeft);
    // Interpolate between centers before converting to the spring's left
    // edge coordinate. The nearest item is only relevant on release.
    const leftAt = x => {
      const i = ordered.findIndex(item => center(item) >= x);
      if (i <= 0) return ordered[i === 0 ? 0 : ordered.length-1].offsetLeft;
      const a = ordered[i-1], b = ordered[i];
      return lerp(a.offsetLeft,b.offsetLeft,(x-center(a))/(center(b)-center(a) || 1));
    };
    host.dragging = true;
    host.lift.set(1);
    let previous = point(down), time = down.timeStamp, velocity = 0;
    return {
      move(e) {
        const x = point(e) - offset;
        const edge = x - clamp(x, center(items[0]), center(items.at(-1)));
        const speed = (point(e)-previous)/Math.max(4,e.timeStamp-time);
        if (speed*velocity<0) velocity = 0;
        velocity = .55*velocity+.45*speed;
        previous = point(e);
        time = e.timeStamp;
        host.give?.set(reducedMotion.matches ? 0 : 12*Math.tanh(edge/65) + 2*Math.tanh(velocity));
        host.xs.set(leftAt(x - edge));
      },
      end(e, moved) {
        host.give?.set(0);
        host.dragging = false;
        host.lift.set(0);
        if (e && moved) commit(options.indexOf(nearest(point(e)-offset)));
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
  const pull = reducedMotion.matches ? 0 : host.edgePull ?? 0;
  const impulse = Math.tanh(host.acceleration / 30000);
  const stretch = (reducedMotion.matches ? 0 : host.raised * 7) + Math.min(8, Math.abs(host.v) * 0.009) +
    Math.sign(host.v || 1) * impulse * 5 + Math.abs(pull)*.55;
  const w = lensWidth(items, host.x) + stretch;
  const h = first.offsetHeight + host.raised * 6 - stretch * 0.23;
  const left = host.x - stretch / 2 - 2.5 * impulse + pull*.72;
  return { w, h, left, top: first.offsetTop + (first.offsetHeight - h) / 2 };
}

function pressLight(button, tint) {
  const light = el('span', 'lg-press-light', { 'aria-hidden': 'true' });
  tint.append(light);
  const axis = key => createSpring(0, v => light.style.setProperty(key, v + 'px'), { stiffness: 390, damping: 27 });
  const x = axis('--lx'), y = axis('--ly');
  const power = createSpring(0, v => { light.style.opacity = clamp(v, 0, 1); }, { stiffness: 380, damping: 29 });
  button.addEventListener('pointerdown', () => power.set(1));
  for (const type of ['pointerup','pointerleave','pointercancel','blur']) button.addEventListener(type, () => power.set(0));
  const point = (e) => {
    const box = button.getBoundingClientRect();
    const immediate = e.type === 'pointerdown';
    x.set(e.clientX - box.left, { immediate });
    y.set(e.clientY - box.top, { immediate });
  };
  button.addEventListener('pointerdown', point);
  button.addEventListener('pointermove', (e) => { if (e.buttons) point(e); });
  button.addEventListener('keydown', () => { x.stop(); y.stop(); power.set(0, { immediate: true }); light.removeAttribute('style'); });
}

// A native element that follows the pointer press: returns a spring 0..1.
// Pull the decorative layer only. The clickable rectangle stays stationary.
function pullSurface(target, root) {
  let pointer, dx = 0, dy = 0;
  const render = () => {
    root.style.translate = dx || dy ? dx + 'px ' + dy + 'px' : '';
    root.style.scale = dx || dy ? (1+Math.abs(dx)*.004) + ' ' + (1+Math.abs(dy)*.003) : '';
  };
  const x = createSpring(0, v => { dx = v; render(); });
  const y = createSpring(0, v => { dy = v; render(); });
  const release = e => {
    if (e?.pointerId != null && e.pointerId !== pointer?.pointerId) return;
    pointer = null;
    x.set(0, { immediate: !e });
    y.set(0, { immediate: !e });
    window.removeEventListener('blur',release);
  };
  target.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button || reducedMotion.matches || target.disabled) return;
    pointer = e;
    window.addEventListener('blur',release);
  });
  target.addEventListener('pointermove', e => {
    if (e.pointerId !== pointer?.pointerId) return;
    x.set(4 * Math.tanh((e.clientX-pointer.clientX)/40));
    y.set(3 * Math.tanh((e.clientY-pointer.clientY)/25));
  });
  for (const name of ['pointerleave','pointerup','pointercancel','blur','lostpointercapture'])
    target.addEventListener(name,release);
  return release;
}

function pressSpring(target, onUpdate) {
  const spring = createSpring(0, onUpdate, { stiffness: 600, damping: 36 });
  let keyboard = false;
  target.addEventListener('pointerdown', () => { keyboard = false; spring.set(1); });
  target.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') { keyboard = true; spring.set(1); }
  });
  target.addEventListener('keyup', () => spring.set(0));
  // A child can transfer focus to a menu before keyup. A pointer press can
  // also blur the previous child while still holding down the next one.
  target.addEventListener('blur', e => {
    if (keyboard || e.target === target) spring.set(0);
  }, true);
  for (const type of ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture']) target.addEventListener(type, () => spring.set(0));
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
      this.thumb.classList.add(cls, 'lg-profile');
      control.querySelector('.lg-switch__track').classList.add(cls, 'lg-profile');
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
    this.glass = framedGlass(this.refract, { ...glassShape(this.corner), ...optics(this, { refraction: 10, bezel: 0.9, curvature: 3, chroma: isOpaque(this.refract) ? 0.2 : 0, specular: 0.7, specularWidth: 1.5 }) });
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
    centerSwitches.get(this)?.();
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
  static observedAttributes = ['value', 'disabled', 'min', 'max', 'step', 'name', 'end'];

  constructor() {
    super();
    const internals = this.attachInternals?.();
    if (internals?.setFormValue) this._internals = internals;
  }

  formResetCallback() {
    if (!this.input) return;
    this.cancelAdjustment?.();
    if (this.upper) this.upper.value = this.defaultUpper;
    this.value = this._defaultValue;
  }

  formDisabledCallback(disabled) {
    if (disabled) this.cancelAdjustment?.();
    if (this.input) this.input.disabled = disabled;
    if (this.upper) this.upper.disabled = disabled;
  }

  _syncForm() {
    if (this.upper) {
      const [low, high] = this.values;
      this.input.setAttribute('aria-valuemax', high);
      this.upper.setAttribute('aria-valuemin', low);
      const data = new FormData();
      const name = this.getAttribute('name');
      if (name) for (const value of [low, high]) data.append(name, value);
      this._internals?.setFormValue(data);
      return;
    }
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
    this.input.value = this.getAttribute('value') ?? (this.fuse ? this.input.min || '0' : '');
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
      this.thumb.classList.add('lg-contour');
      if (this.corner.classList.contains('lg-profile')) this.thumb.classList.add('lg-profile');
      visibleTrack.classList.add('lg-contour');
      this.refract.firstChild.classList.add('lg-contour');
    }
    if (this.fuse || this.hasAttribute('range')) {
      this.upper = this.input.cloneNode();
      this.upper.classList.add('lg-slider__upper');
      const label = this.input.getAttribute('aria-label');
      this.input.setAttribute('aria-label', this.getAttribute('start-label') || (label + ' minimum').trim());
      this.upper.setAttribute('aria-label', this.getAttribute('end-label') || (label + ' maximum').trim());
      this.upper.value = this.getAttribute('end') ?? (this.input.max || '100');
      this.defaultUpper = this.upper.value;
      this.highThumb = el('span', 'lg-thumb lg-contour', { 'aria-hidden': 'true' });
      this.highShadow = el('span', 'lg-lens-shadow', { 'aria-hidden': 'true' });
      this.highRefract = this.refract.cloneNode(true);
      this.control.append(this.upper, this.highRefract, this.highShadow, this.highThumb);
      this.highCorner = cornerFrame(this, this.highRefract, this.highShadow);
      if (this.highCorner?.classList.contains('lg-profile')) this.highThumb.classList.add('lg-profile');
      this.highMotion = createSpring(this.fraction(this.upper), v => { this.high = v; this.render(); });
      this.highPress = pressSpring(this.upper, v => { this.hp = v; this.render(); });
      this.hp = 0;
      this.high = this.fraction(this.upper);
      this.upper.addEventListener('input', () => this.updateRange(true));
    }
    if (this.hasAttribute('show-value')) {
      this.bubble = el('span', 'lg-slider__bubble lg-contour', { 'aria-hidden': 'true' });
      this.control.append(this.bubble);
    }
    this.control.addEventListener('focusin', () => this.render());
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
    this.input.addEventListener('input', () => this.updateRange(false));
    this.input.addEventListener('change', () => this._syncForm());
    this.cancelAdjustment = dragGesture(this.control,'x',down=>this.adjust(down));
    this.updateRange(false);
  }

  adjust(down) {
    // A mouse on a fine-only device still lands on the actual range.
    if (down.target.localName==='input' || this.input.disabled) return;
    const track = localBox(this.control,new Map());
    if (!track || track.width<=36) return;
    const inverse = track.matrix.inverse();
    const x = e=>inverse.transformPoint({x:e.clientX,y:e.clientY}).x;
    const position = value=>18+value*(track.width-36);
    const start = x(down);
    const high = this.upper && start>position((this.t+this.high)/2);
    const input = high ? this.upper : this.input;
    const spring = high ? this.highPress : this.press;
    const before = input.value;
    const offset = start-position(high ? this.high : this.t);
    const min = Number(input.min || 0), max = Number(input.max || 100);
    const preview = value=>{
      const old = input.value;
      // Let the native input apply its step and min/max constraints.
      input.value = value;
      if (this.upper && this.value>this.upper.valueAsNumber)
        input.value = high ? this.input.value : this.upper.value;
      if (input.value!==old) input.dispatchEvent(new Event('input',{bubbles:true,composed:true}));
    };
    const move = e=>{
      const point = x(e)-(Math.abs(offset)<=18 ? offset : 0);
      preview(min+clamp((point-18)/(track.width-36),0,1)*(max-min));
    };
    this.control.setAttribute('data-adjusting','');
    spring.set(1);
    return {move,end:e=>{
      this.control.removeAttribute('data-adjusting');
      spring.set(0);
      if (!e) return preview(before);
      input.focus({preventScroll:true});
      move(e);
      if (input.value!==before) input.dispatchEvent(new Event('change',{bubbles:true}));
    }};
  }

  get values() { return this.upper ? [this.value, this.upper.valueAsNumber] : [this.value]; }
  set values([start, end]) {
    // Move the lower bound first when both new values precede the old range.
    if (this.upper && end != null) this.input.value = String(start);
    if (end != null) this.setAttribute('end', end);
    this.value = start;
  }
  updateRange(fromEnd) {
    if (this.upper) {
      if (this.value > this.upper.valueAsNumber) {
        if (fromEnd) this.upper.value = this.input.value;
        else this.input.value = this.upper.value;
      }
      this.highMotion.set(this.fraction(this.upper));
    }
    this.ts.set(this.fraction());
    this._syncForm();
    this.render();
  }
  fraction(input = this.input) {
    const min = Number(this.input.min || 0);
    const max = Number(this.input.max || 100);
    return clamp((input.valueAsNumber - min) / (max - min || 1), 0, 1);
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
    const preset = optics(this, { refraction: 6, bezel: 0.9, curvature: 3, chroma: isOpaque(this.refract) ? 0.15 : 0, specular: 0.7, specularWidth: 1.5 });
    this.glass = framedGlass(this.refract, { ...glassShape(this.corner), ...preset });
    if (this.upper) this.highGlass = framedGlass(this.highRefract, { ...glassShape(this.highCorner), ...preset });
  }

  detach() {
    this.cancelAdjustment();
    this.glass?.destroy();
    this.glass = null;
    this.highGlass?.destroy();
    this.highMotion?.set(this.highMotion.target, { immediate: true });
    this.highPress?.set(0, { immediate: true });
    this.press.set(0, { immediate: true });
    this.ts.set(this.ts.target, { immediate: true });
    this.controlWidth = 0;
    this.observer?.disconnect();
  }

  attributeChangedCallback(name) {
    if (!this.input) return;
    if (name === 'disabled') {
      this.formDisabledCallback(this.hasAttribute('disabled'));
      return;
    }
    if (name === 'name') {
      this._syncForm();
      if (!this._internals) {
        const v = this.getAttribute('name');
        if (v === null) this.input.removeAttribute('name');
        else this.input.setAttribute('name', v);
        if (this.upper) this.upper.name = v ?? '';
      }
      return;
    }
    const v = this.getAttribute(name);
    if (name === 'value') this.input.value = v ?? '';
    else if (name === 'end') {
      if (this.upper) this.upper.value = v ?? (this.input.max || '100');
    } else for (const input of [this.input, this.upper]) {
      if (!input) continue;
      if (v === null) input.removeAttribute(name);
      else input.setAttribute(name, v);
    }
    this.updateRange(name === 'end');
  }

  get value() {
    return this.input ? this.input.valueAsNumber : Number(this.getAttribute('value'));
  }
  set value(v) {
    this.setAttribute('value', String(v));
  }

  render() {
    if (!this.glass) return;
    const width = this.controlWidth;
    if (!width) return;
    // As the two rims meet, extend a single optical frame across both
    // positions. Input hit areas stay split even at identical values.
    const gap = this.fuse ? Math.max(0, (this.high - this.t) * (width - 36)) : 0;
    const join = this.fuse ? clamp((46 - gap) / 14, 0, 1) : 0;
    const press = Math.max(this.p, join * (this.hp || 0));
    if (this.upper) {
      const w = lerp(36, 52, this.hp), h = lerp(24, 34, this.hp);
      const x = 18 + this.high * (width - 36) - w / 2, y = 18 - h / 2;
      const split = 18 + (this.t + this.high) * .5 * (width - 36);
      this.control.style.setProperty('--lg-split', split + 'px');
      this.control.style.setProperty('--lg-end', this.high.toFixed(4));
      if (this.highCorner) positionFrame(this.highCorner, x+16, y+16, w, h, width+32, 68, -16);
      const pressed = this.hp > 0.5;
      this.highGlass.update({ x: x+16, y: y+16, width: w, height: h, radius: h/2,
        mapWidth: pressed ? 52 : 36, mapHeight: pressed ? 34 : 24, mapRadius: pressed ? 17 : 12 });
      place(this.highThumb, x, y, w, h, h/2);
      place(this.highShadow, x, y, w, h, h/2);
      this.highThumb.style.opacity = (1 - this.hp) * (1 - join);
      this.highShadow.style.opacity = this.hp * (1 - join);
      if (this.fuse) {
        this.highCorner.style.opacity = 1 - join;
        this.toggleAttribute('data-joined', join === 1);
      }
    }
    if (this.bubble) {
      const end = this.upper && (this.hp || this.upper === document.activeElement);
      this.bubble.textContent = end ? this.upper.value : this.input.value;
      this.bubble.style.left = 18 + (end ? this.high : this.t) * (width - 36) + 'px';
    }
    const stretch = Math.min(10, Math.abs(this.v) * 1.2);
    const w = lerp(36, 52, press) + stretch + gap * join;
    const h = lerp(24, 34, press) - stretch * 0.2;
    const left = 18 + this.t * (width - 36) - (w - gap * join) / 2;
    const top = 18 - h / 2;
    if (this.corner) positionFrame(this.corner, left + 16, top + 16, w, h, width + 32, 68, -16);
    this.control.style.setProperty('--lg-slider-progress', this.t.toFixed(4));
    // A joined lens can be almost twice as wide as a single thumb. Add
    // the span to its map so the end highlights do not stretch apart.
    const mapW = (press > 0.5 ? 52 : 36) + Math.round(gap * join);
    const mapH = press > 0.5 ? 34 : 24;
    this.glass.update({ x: left + 16, y: top + 16, width: w, height: h, radius: h / 2, mapWidth: mapW, mapHeight: mapH, mapRadius: mapH / 2 });
    place(this.thumb, left, top, w, h, h / 2);
    place(this.shadow, left, top, w, h, h / 2);
    this.thumb.style.opacity = String(1 - press);
    this.shadow.style.opacity = String(press);
  }
}

class LgRangeSlider extends LgSlider {
  fuse = true;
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
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const dir = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
      const enabled = this.buttons.filter(b => !b.disabled);
      const i = enabled.indexOf(e.target);
      const next = { Home:0, End:enabled.length-1, ArrowRight:i+dir, ArrowLeft:i-dir, ArrowDown:i+1, ArrowUp:i-1 }[e.key];
      if (i < 0 || typeof next !== 'number') return;
      e.preventDefault();
      this.select(this.buttons.indexOf(enabled[(next+enabled.length)%enabled.length]), { emit:true, focus:true });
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
    this.glass = framedGlass(this.refract, { ...glassShape(this.corner), ...optics(this, { refraction: 5, bezel: 0.35, curvature: 4, chroma: isOpaque(this.refract) ? 0.2 : 0, specular: 0.6, specularWidth: 1.5 }) });
    this.observer = new ResizeObserver(() => this.select(this.index, { immediate: true }));
    this.observer.observe(this);
    this.disabledObserver = new MutationObserver(() => this.select(this.index, { immediate:true }));
    for (const button of this.buttons) this.disabledObserver.observe(button, { attributeFilter:['disabled'] });
    this.select(this.index, { immediate: true });
  }

  detach() {
    this.disabledObserver?.disconnect();
    this.cancelDrag();
    this.give?.set(0,{immediate:true});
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
    if (this.index === -1) return null;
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
    let next = i < 0 ? 0 : (i+n)%n;
    if (this.buttons[next].disabled) {
      if (this.index >= 0 && !this.buttons[this.index].disabled) return;
      next = this.buttons.findIndex(b => !b.disabled);
      if (next < 0) {
        this.buttons.forEach(b => { b.tabIndex = -1; b.setAttribute('aria-checked','false'); });
        this.index = -1;
        this.shadow.hidden = true;
        this.glass?.update({ hidden:true });
        return;
      }
    }
    this.shadow.hidden = false;
    this.glass?.update({ hidden:false });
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
  static observedAttributes = ['disabled','href'];
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(value) { this.toggleAttribute('disabled',value); }

  build() {
    const href = this.getAttribute('href');
    this.button = href ? el('a', 'lg-button__el', { href }) : el('button', 'lg-button__el', { type: this.getAttribute('type') ?? 'button' });
    if (href && this.hasAttribute('target')) this.button.setAttribute('target', this.getAttribute('target'));
    this.attributeChangedCallback();
    const block = e=>{
      if (!this.disabled) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    for (const type of ['click','auxclick','pointerdown']) this.addEventListener(type,block,true);
    if (this.hasAttribute('aria-label')) this.button.setAttribute('aria-label', this.getAttribute('aria-label'));
    const label = el('span', 'lg-button__label');
    label.append(...this.childNodes);
    this.button.append(label);
    if (this.classList.contains('squircle')) this.button.classList.add('squircle');
    this.replaceChildren(this.button);
    this.surface = new Surface(this.button, { owner: this, radius: radiusOf(this, Infinity), bleed: 12, transformPress: true, optics: optics(this, { refraction: 14, bezel: 0.8, curvature: 3, chroma: 0.12, specular: 0.6, specularWidth: 1.5 }) });
    pressLight(this.button, this.surface.tint);
    this.resetPull = pullSurface(this.button,this.surface.root);
    this.press = pressSpring(this.button, (p) => this.surface.setDelta({ x: -5 * p, y: 2 * p, w: 10 * p, h: -4 * p }));
  }
  attach() {
    // A group already draws the rim and refraction behind all its children.
    this.surface.root.hidden = this.parentElement?.localName === 'lg-glass-group';
    if (!this.surface.root.hidden) this.surface.attach();
  }
  detach() {
    this.resetPull();
    if (this.surface.mode) this.surface.detach();
    this.press.set(0, { immediate: true });
  }
  attributeChangedCallback() {
    if (!this.button) return;
    if (this.button.localName==='button') {
      this.button.disabled = this.disabled;
      return;
    }
    const href = this.getAttribute('href');
    if (!this.disabled && href) this.button.setAttribute('href',href);
    else this.button.removeAttribute('href');
    if (this.disabled) {
      this.button.setAttribute('aria-disabled','true');
      this.button.setAttribute('role','link');
    } else {
      this.button.removeAttribute('aria-disabled');
      this.button.removeAttribute('role');
    }
  }
}

/* ------------------------------------------------------------------------------------------------ */
/* <lg-panel>                                                                                         */
/* ------------------------------------------------------------------------------------------------ */

// A CSS clip (unlike a mask) removes the hole from hit testing as well.
// Keep the outer path beyond the host so it doesn't crop its shadow.
function applyCutout(host) {
  const parts = (host.getAttribute('cutout') ?? '').trim().split(/[ ,]+/).map(Number);
  const [x,y,width,height,r=0] = parts;
  const cutouts = [];
  if ((parts.length===4 || parts.length===5) && parts.every(Number.isFinite) && width>0 && height>0) {
    const radius = clamp(r,0,Math.min(width,height)/2);
    cutouts.push({x,y,width,height,radius});
    const points = [];
    const power = v => Math.sign(v)*Math.sqrt(Math.abs(v));
    for (let corner=0;corner<4;corner++) {
      const cx = x + (corner===0 || corner===3 ? width-radius : radius);
      const cy = y + (corner<2 ? height-radius : radius);
      for (let i=0;i<=(radius ? 12 : 0);i++) {
        const t = (corner+i/12)*Math.PI/2;
        points.push((cx+radius*power(Math.cos(t))).toFixed(2)+' '+(cy+radius*power(Math.sin(t))).toFixed(2));
      }
    }
    host.style.setProperty('--lg-cut-path','path(evenodd,"M-65536 -65536H65536V65536H-65536Z M'+points.join('L')+'Z")');
  } else host.style.removeProperty('--lg-cut-path');
  const options = {cutouts};
  Object.assign(host.surface.optics,options);
  host.surface.glass?.update(options);
  host.geometry = null;
}

class LgPanel extends LgElement {
  static observedAttributes = ['cutout'];
  attributeChangedCallback() { if (this.surface) applyCutout(this); }
  build() {
    const body = el('div', 'lg-panel__body');
    body.append(...this.childNodes);
    this.append(body);
    this.surface = new Surface(this, { radius: radiusOf(this, 24), bleed: 4, optics: optics(this, { refraction: 24, bezel: 0.3, curvature: 4, chroma: 0.1, blur: 2, specular: 0.5, specularWidth: 2 }) });
    if (this.hasAttribute('cutout')) applyCutout(this);
    this.content = body;
  }
  reveal(visible=true) {
    if (!this.content || !this.isConnected) { this.hidden = !visible; return; }
    if (!this.materialMotion && this.hidden===!visible) return;
    if (visible) this.hidden = false;
    if (!visible && !this.inert) this.lockedForExit = this.inert = true;
    if (visible && this.lockedForExit) this.lockedForExit = this.inert = false;
    materialize(this,this.content,visible,()=>{
      this.hidden = !visible;
      if (this.lockedForExit) this.lockedForExit = this.inert = false;
    });
  }
  attach() {
    this.surface.attach();
    if (this.hasAttribute('materialize') && !this.hidden) materialize(this,this.content,true);
  }
  detach() {
    if (this.materialMotion) {
      stopMaterial(this);
      if (this.lockedForExit) { this.hidden=true; this.lockedForExit=this.inert=false; }
    }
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
      a.addEventListener('click', () => {
        const previous = this.current;
        this.setCurrent(this.links.indexOf(a));
        if (previous !== this.current) this.onNavigate?.();
      });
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
    this.glass = framedGlass(this.copy, {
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

// Both menu kinds use one refracted copy and the same spring-driven row.
const withMenuLens = BaseMenu => class extends BaseMenu {
  setupLens() {
    this.row = { y: 0, v: 0, on: 0 };
    this.ys = createSpring(0, (y, v) => {
      Object.assign(this.row, { y, v });
      this.renderRow();
    }, { stiffness: 520, damping: 36 });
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
};

class LgMenu extends withMenuLens(LgElement) {
  build() {
    const items = [...this.childNodes];
    this.trigger = el('button', 'lg-menu__trigger', { type: 'button', role: 'menuitem', 'aria-haspopup': 'menu', 'aria-expanded': 'false' });
    this.trigger.textContent = this.getAttribute('label') ?? '';
    this.panel = el('div', 'lg-menu__panel', { role: 'menu' });
    this.panel.hidden = true;
    this.list = el('div', 'lg-menu__items');
    this.list.append(...items);
    this.copy = el('div', 'lg-menu__copy', { 'aria-hidden': 'true' });
    for (const node of menuEntries(this)) {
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
      if (node.branch) c.classList.add('lg-branch-copy');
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
      if (consumeEscape(e)) {
        this.close();
        this.trigger.focus({preventScroll:true});
        return;
      }
      if (e.target === this.trigger) return;
      const i = this.items.filter(enabledAction).indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        this.focusItem(i + (e.key === 'ArrowDown' ? 1 : -1));
      }
    });
    for (const [i, item] of this.items.entries()) {
      const highlight = () => this.highlight(item.branch || item.disabled ? -1 : i);
      item.addEventListener('pointerenter', highlight);
      item.addEventListener('focus', highlight);
      if (item.branch) continue;
      item.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('select', { bubbles: true, detail: { item, value: item.value || item.textContent.trim() } }));
        this.close();
        this.trigger.focus();
      });
    }
    this.panel.addEventListener('pointerleave', () => this.highlight(-1));

    this.setupLens();
    this.os = createSpring(0, (val) => {
      this.panel.style.opacity = String(clamp(val, 0, 1));
      this.surface.setDelta({ h: -(1 - val) * this.panel.offsetHeight * 0.35 });
      if (val <= 0.001 && !this.open) this.panel.hidden = true;
    }, { stiffness: 520, damping: 34 });
  }

  attach() {
    this.lens = framedGlass(this.copy, { ...glassShape(this.corner), hidden: true, refraction: 6, bezel: 0.5, curvature: 3, chroma: 0.15, specular: 0.4, specularWidth: 1.5 });
  }

  detach() {
    this.close();
    bridges.get(this)?.();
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
    popupBridge(this,this.trigger,this.panel);
    this.os.set(1);
  }

  close() {
    if (!this.open) return;
    this.open = false;
    this.closeBranches?.();
    if (openMenu === this) openMenu = null;
    this.trigger.setAttribute('aria-expanded', 'false');
    this.highlight(-1);
    popupBridge(this,this.trigger,this.panel,true);
    this.os.set(0);
  }

  focusItem(i) {
    const items = this.items.filter(enabledAction);
    const n = items.length;
    if (n) items[(i + n) % n].focus();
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
export function toast(message, { icon: name = 'check', duration = 2600, container = document.body, tone, backdrop, action, closeLabel = 'Close', progress } = {}) {
  injectStyles();
  const region = regionFor(container);
  const t = el('lg-toast', container.classList.contains('squircle') ? 'squircle' : null, name ? { icon: name } : {});
  if (tone) t.setAttribute('tone', tone);
  if (backdrop) t.setAttribute('backdrop', backdrop);
  t.textContent = message;
  const actionButton = (label, title) => {
    const button = el('button', 'lg-toast__button lg-contour', { type: 'button', 'aria-label': title || label });
    button.textContent = label;
    return button;
  };
  if (!region.queue) {
    region.queue = [];
    const more = region.more = actionButton('', 'Notifications');
    more.addEventListener('click', () => {
      region.toggleAttribute('data-expanded');
      region.refresh();
    });
    region.append(more);
    region.refresh = () => {
      const extra = region.queue.length - 3;
      if (extra <= 0) region.removeAttribute('data-expanded');
      const all = region.hasAttribute('data-expanded');
      more.hidden = extra <= 0;
      more.textContent = all ? '−' : '+' + extra;
      more.setAttribute('aria-expanded', String(all));
      region.queue.forEach((entry, i) => entry.visible(i < 3 || all));
    };
  }
  t.classList.add('lg-contour');
  t.tabIndex = 0;
  const place = (val, vel) => {
    t.style.transform = 'translateY(' + val + 'px)';
    t.style.opacity = String(clamp(1 + val / 64, 0, 1));
    const stretch = Math.min(16, Math.abs(vel) * 0.03);
    t.surface?.setDelta({ x: -stretch / 2, w: stretch, h: -stretch * 0.3, y: stretch * 0.15 });
  };
  const spring = createSpring(-64, place, { stiffness: 380, damping: 22 });
  let closed = false, timer, started, frame, remaining = duration;
  const pauses = new Set(['queue']);
  const pause = (reason, on) => {
    if (on) pauses.add(reason);
    else pauses.delete(reason);
    if (pauses.size && timer) {
      clearTimeout(timer);
      remaining -= performance.now() - started;
      timer = null;
    } else if (!closed && !pauses.size && !timer && duration > 0) {
      started = performance.now();
      timer = setTimeout(close, Math.max(0, remaining));
    }
  };
  const entry = {
    visible(show) {
      if (show && !t.parentNode) {
        region.insertBefore(t, region.more);
        // The region owns the live announcement.
        t.removeAttribute('role');
        if (action) {
          const button = actionButton(action.label);
          button.addEventListener('click', () => { if (!closed) { close(); action.onClick(); } });
          t.append(button);
        }
        if (progress !== undefined) {
          const bar = el('lg-progress', '', { label: message });
          bar.value = progress;
          t.append(bar);
        }
        const dismiss = actionButton('×', closeLabel);
        dismiss.addEventListener('click', close);
        t.append(dismiss);
        frame = requestAnimationFrame(() => spring.set(0));
      }
      t.hidden = !show;
      pause('queue', !show);
    },
  };
  const close = () => {
    if (closed) return;
    closed = true;
    cancelDrag();
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    region.queue.splice(region.queue.indexOf(entry), 1);
    spring.set(-64);
    t.inert = true;
    const remove = () => {
      spring.stop();
      t.remove();
      region.refresh();
    };
    if (t.hidden || !t.isConnected || reducedMotion.matches) remove();
    else setTimeout(remove, 420);
  };
  const cancelDrag = dragGesture(t, 'x', down => {
    pause('drag', true);
    return {
      move: e => { t.style.translate = (e.clientX - down.clientX) + 'px'; },
      end: (e, moved) => {
        pause('drag', false);
        if (e && moved && Math.abs(e.clientX - down.clientX) > Math.min(72, t.offsetWidth * .35)) close();
        else t.style.translate = '';
      },
    };
  });
  t.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') pause('hover', true); });
  t.addEventListener('pointerleave', () => pause('hover', false));
  t.addEventListener('focusin', () => pause('focus', true));
  t.addEventListener('focusout', e => { if (!t.contains(e.relatedTarget)) pause('focus', false); });
  t.addEventListener('keydown', e => { if (e.key === 'Escape' || (e.key === 'Enter' && e.target === t)) close(); });
  t.addEventListener('click', close);
  place(-64, 0);
  region.queue.push(entry);
  region.refresh();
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
    this.addEventListener('pointercancel', () => this.ps.set(0));
    this.addEventListener('pointerup', e => { if (e.pointerType === 'touch') this.ps.set(0); });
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
    const max = Math.max(0,this.items.offsetWidth-size);
    const edge = clamp(this.pos - size / 2,0,max);
    const x = edge + (reducedMotion.matches ? 0 : 4*p*Math.tanh((this.pos-size/2-edge)/22));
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
      // Pointer coordinates are in viewport pixels, even when a parent
      // scales or rotates the preview. The lens uses content coordinates.
      const box = localBox(this, new Map());
      if (!box) return;
      const point = box.matrix.inverse().transformPoint({x:e.clientX,y:e.clientY});
      this.xs.set(point.x - this.clientLeft, { immediate });
      this.ys.set(point.y - this.clientTop, { immediate });
    };
    this.addEventListener('pointermove', (e) => follow(e, false));
    this.addEventListener('pointerdown', (e) => {
      this.ps.set(1);
      follow(e, false);
    });
    this.addEventListener('pointerup', () => this.ps.set(0));
    const release = this.release = () => {
      this.ps.set(0);
      this.goHome();
    };
    this.addEventListener('pointerleave', release);
    this.addEventListener('pointercancel', release);
    this.addEventListener('lostpointercapture', release);
  }

  attach() {
    const r = Math.min(this.size.w, this.size.h) / 2;
    this.glass = createGlass(this.content, { ...optics(this, { refraction: 26, bezel: 0.6, curvature: 4, chroma: 0.15, specular: 0.5, specularWidth: 2 }), radius: radiusOf(this, r) });
    this.observer = new ResizeObserver(() => this.goHome(true));
    this.observer.observe(this);
    window.addEventListener('blur', this.release);
    this.goHome(true);
  }

  detach() {
    window.removeEventListener('blur', this.release);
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
  static observedAttributes = ['disabled','sweep'];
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
      if (!this.slide || e.detail === 0) this.run(e.detail ? e.clientX : undefined);
    });
    this.setState('idle');
  }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(value) { this.toggleAttribute('disabled', !!value); }
  get sweep() { return this.hasAttribute('sweep'); }
  set sweep(on) { this.toggleAttribute('sweep',!!on); }

  attributeChangedCallback(name) {
    if (!this.button) return;
    if (this.disabled || !this.sweep) this.stopSweep?.();
    if (name === 'sweep') return;
    this.button.disabled = this.disabled;
    if (this.disabled) this.cancelDrag?.();
    this.button.setAttribute('aria-disabled', String(this.disabled || this.state === 'pending' || this.state === 'success'));
  }

  labelFor(state) {
    const fallback = { pending: 'Working…', success: 'Done', error: 'Retry' };
    return state === 'idle' ? this.idleLabel : this.getAttribute(state + '-label') || fallback[state];
  }

  setState(state) {
    this.state = this.dataset.state = state;
    const pending = state === 'pending';
    const locked = pending || state === 'success';
    const label = this.labelFor(state);
    this.label.textContent = label;
    this.mark.innerHTML = state === 'success' ? icon('check') : state === 'pending' ? '' : icon('arrow');
    this.button.disabled = this.disabled;
    this.button.setAttribute('aria-busy', String(pending));
    this.button.setAttribute('aria-disabled', String(locked || this.disabled));
    this.button.setAttribute('aria-label', label);
    this.status.textContent = state === 'idle' ? '' : label;
    this.onState?.(locked);
  }

  // A single clipped reflection travels away from the activation point.
  // The button and its hit area never move, and no backdrop is re-encoded.
  reflect(origin) {
    if (!this.sweep || this.disabled || reducedMotion.matches || !this.button.animate) return;
    const clip = el('span','lg-task__sweep',{'aria-hidden':'true'});
    const beam = el('span');
    clip.append(beam);
    // The slide's success track contracts. Clip the beam to that moving
    // surface so it cannot spill over the now-transparent part of the button.
    (this.sweepTrack ?? this.button).append(clip);
    const move = x => 'translateX('+x+'%)';
    const to = origin > .5 ? -90 : 90;
    const from = origin*100-50;
    const animation = beam.animate([
      {transform:move(from),opacity:0},
      {transform:move(lerp(from,to,.2)),opacity:1,offset:.2},
      {transform:move(to),opacity:0},
    ],{duration:510,easing:'cubic-bezier(.22,.55,.35,1)'});
    const stop = this.stopSweep = () => {
      reducedMotion.removeEventListener('change',stop);
      animation.onfinish = animation.oncancel = null;
      animation.cancel();
      clip.remove();
      this.stopSweep = null;
    };
    animation.onfinish = animation.oncancel = stop;
    reducedMotion.addEventListener('change',stop);
  }

  async run(clientX) {
    if (!this.isConnected || this.disabled || this.state === 'pending' || this.state === 'success') return;
    this.stopSweep?.();
    const rect = this.sweep && Number.isFinite(clientX) && this.button.getBoundingClientRect();
    const origin = rect?.width ? clamp((clientX-rect.left)/rect.width,0,1) : this.slide ? 1 : 0;
    const controller = this.operation = new AbortController();
    const { signal } = controller;
    const jobs = [];
    const event = new CustomEvent(this.runEvent ?? (this.slide ? 'confirm' : 'action'), {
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
      this.reflect(origin);
      const ms = Number(this.getAttribute('reset-after'));
      if (ms > 0 && this.state === 'success') this.timer = setTimeout(() => this.reset(), ms);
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
    this.stopSweep?.();
    const previous = this.operation;
    this.operation = null;
    previous?.abort();
    this.cancelDrag?.();
    if (this.button) this.setState('idle');
  }
}

class LgActionButton extends AsyncControl {
  static observedAttributes = [...super.observedAttributes,'pending-label','success-label','error-label'];

  reserveLabels() {
    this.body.dataset.labels = ['pending','success','error'].map(state=>this.labelFor(state)).join('\n');
  }

  attributeChangedCallback(name) {
    if (!name.endsWith('-label')) return super.attributeChangedCallback(name);
    if (!this.body) return;
    this.reserveLabels();
    if (name === this.state+'-label') this.setState(this.state);
  }

  build() {
    super.build();
    this.body = el('span', 'lg-task__body', { 'data-idle': this.idleLabel });
    this.reserveLabels();
    this.drop = el('span', 'lg-task__drop');
    this.body.append(this.label);
    this.drop.append(this.mark);
    this.bridge = el('span', 'lg-task__bridge', { 'aria-hidden': 'true' });
    this.drop.prepend(this.bridge);
    this.button.append(this.body, this.drop);
    if (this.hasAttribute('progress')) {
      this.bar = el('lg-progress', 'lg-task__progress', { label: this.label.textContent.trim() });
      this.bar.hidden = true;
      this.body.append(this.bar);
    }
    const options = { owner: this, bleed: 0, optics: optics(this, { refraction: 12, blur: 2 }) };
    // Resize the actual frame into the arrow space. Scaling a press layer
    // horizontally would stretch both ends, the shadow and the reflection.
    this.face = new Surface(this.body, { ...options, bleed: 56 });
    this.sweepTrack = this.face.tint;
    this.bead = new Surface(this.drop, options);
    pressLight(this.button, this.face.tint);
    this.resetPull = pullSurface(this.button,this.face.root);
    this.press = pressSpring(this.button, (p) => {
      if (this.state === 'idle' || this.state === 'error') this.face.setDelta({ x: -2*p, w: 4*p, y: p, h: -2*p });
    });
    // Reuse the nearer endpoint's map while the spring moves. Both resting
    // shapes have exact optics without encoding a map on every frame.
    this.join = createSpring(0, (t) => {
      const span = this.button.offsetWidth - this.body.offsetWidth || 56;
      const extra = span * t;
      this.bridge.style.transform = 'scaleY(' + Math.sin(Math.PI * clamp(t*2, 0, 1)) + ')';
      this.face.setDelta({ w: extra, mapExtra: t >= .5 ? span : 0, x: 0, y: 0, h: 0 });
      this.label.style.translate = extra / 2 + 'px';
      if (this.bar) this.bar.style.translate = this.label.style.translate;
      this.bead.root.style.opacity = String(clamp((1-t)*2, 0, 1));
      this.mark.style.transform = 'translateX(' + (-4*t) + 'px)';
    }, { stiffness: 310, damping: 26 });
  }
  onState(locked) {
    this.join?.set(locked ? 1 : 0);
    if (this.bar) this.bar.hidden = this.state !== 'pending';
  }
  attach() {
    this.face.attach();
    this.bead.attach();
  }
  detach() {
    this.reset();
    this.resetPull();
    this.face.detach();
    this.bead.detach();
    this.press.set(0, { immediate: true });
    this.join.set(0, { immediate: true });
  }
}

class LgSlideConfirm extends AsyncControl {
  get strict() { return this.hasAttribute('strict'); }
  set strict(on) { this.toggleAttribute('strict',!!on); }
  build() {
    this.slide = true;
    super.build();
    const track = this.sweepTrack = el('span', 'lg-confirm__track lg-contour', { 'aria-hidden': 'true' });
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
    pressLight(this.button, track);
    this.corner = cornerFrame(this, this.copy, this.shadow);
    this.progress = createSpring(0, (v, speed) => this.draw(v, speed), { stiffness: 400, damping: 30 });
    this.cancelDrag = dragGesture(this.button, 'x', (down) => {
      if (this.disabled || this.state === 'pending' || this.state === 'success') return;
      const rect = this.button.getBoundingClientRect();
      if (down.clientX - rect.left > rect.height) return;
      const distance = Math.max(1, rect.width - rect.height);
      const value = (e) => clamp((e.clientX - down.clientX) / distance, 0, 1);
      const strict = this.strict;
      const inside = e => e.clientX >= rect.left && e.clientX <= rect.right &&
        e.clientY >= rect.top && e.clientY <= rect.bottom;
      this.toggleAttribute('dragging', true);
      return {
        move: e => {
          if (strict && !inside(e)) return this.cancelDrag();
          this.progress.set(value(e));
        },
        end: (e, moved) => {
          this.removeAttribute('dragging');
          const inTrack = e && (strict ? inside(e) : e.clientY >= rect.top - 16 && e.clientY <= rect.bottom + 16);
          if (inTrack && moved && value(e) >= 0.94 && !this.disabled) this.run(e.clientX);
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
    this.glass = framedGlass(this.copy, { ...glassShape(this.corner),
      ...optics(this, { refraction: 9, chroma: 0.08, specular: 0.72, bezel: 0.8 }) });
    this.resize = new ResizeObserver(entries => {
      for (const entry of entries) {
        if (entry.target === this.button) this.draw(this.progress.value, 0);
        else {
          // The success track contracts independently of its hit area.
          const box = entry.borderBoxSize?.[0];
          const side = box ? Math.min(box.inlineSize,box.blockSize) : Math.min(entry.target.offsetWidth,entry.target.offsetHeight);
          entry.target.style.setProperty('--_lg-cap', side/2 + 'px');
        }
      }
    });
    this.resize.observe(this.button);
    if (usePolygon) this.resize.observe(this.sweepTrack, { box:'border-box' });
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

// Delegated close controls belong to the nearest panel, including morphs
// nested in dialogs. Keep the click itself available to application code.
function closeRequested(e, panel) {
  const path = e.composedPath();
  const action = path.find(node => node.hasAttribute?.('data-lg-close'));
  return !e.defaultPrevented && action && path.indexOf(action) < path.indexOf(panel) && !action.matches('[aria-disabled=true],:disabled') &&
    path.find(node => node.matches?.('.lg-overlay,.lg-morph__body')) === panel;
}

// A short-lived top-layer connector has no hit targets. Copy the selected
// backdrop into the neck, using the same viewport coordinates as the popup.
const bridges = new WeakMap();
function popupBridge(host, anchor, panel, closing=false) {
  bridges.get(host)?.();
  if (!host.hasAttribute('liquid-bridge') || !host.isConnected || !anchor?.isConnected ||
      reducedMotion.matches || !panel.showPopover || !panel.offsetWidth) return;
  const a = anchor.getBoundingClientRect();
  const b = panel.getBoundingClientRect();
  const above = b.bottom <= a.top+1;
  const top = above ? b.bottom : a.bottom;
  const gap = (above ? a.top : b.top)-top;
  const start = Math.max(a.left,b.left), end = Math.min(a.right,b.right);
  if (gap < -1 || gap>36 || end-start<20) return;
  const width = Math.min(96,end-start-2);
  const height = Math.max(6,gap+6);
  const node = el('span','lg-bridge',{popover:'manual','aria-hidden':'true'});
  Object.assign(node.style,{left:((start+end-width)/2)+'px',top:top-3+'px',width:width+'px',height:height+'px'});
  host.append(node);
  node.showPopover();
  const face = new Surface(node,{owner:host,radius:0,bleed:0,optics:{refraction:5,bezel:1,blur:2,chroma:0}});
  face.attach();
  // Both halves retain a wide root where the liquid meets the glass.
  const shape = waist => {
    const l = width*(1-waist)/2, r = width-l, y=height/2;
    return 'path("M0 0 H'+width+' C'+r+' 2 '+r+' 2 '+r+' '+y+
      ' S'+r+' '+(height-2)+' '+width+' '+height+' H0 C'+l+' '+(height-2)+' '+l+' '+(height-2)+' '+l+' '+y+' S'+l+' 2 0 0Z")';
  };
  const anim = node.animate([
    {clipPath:shape(.88),opacity:0}, {clipPath:shape(.63),opacity:1,offset:.18},
    {clipPath:shape(.08),opacity:1,offset:.76}, {clipPath:shape(0),opacity:0},
  ],{duration:closing ? 180 : 305,direction:closing?'reverse':'normal',fill:'both'});
  const clear = () => {
    if (bridges.get(host)!==clear) return;
    bridges.delete(host);
    window.removeEventListener('scroll',clear,true);
    window.removeEventListener('resize',clear);
    anim.cancel();
    face.detach();
    node.remove();
  };
  bridges.set(host,clear);
  window.addEventListener('scroll',clear,{capture:true,passive:true});
  window.addEventListener('resize',clear);
  anim.finished.then(clear,clear);
}

// Keep one reversible timeline for the optical layer and the live content.
// Reversal never reconnects the input controls or snapshots editable text.
function stopMaterial(owner) {
  const running = owner.materialMotion;
  owner.materialMotion = null;
  running?.forEach(animation=>animation.cancel());
}
function materialize(owner, body, visible, finish) {
  if (!owner.isConnected || reducedMotion.matches || !owner.hasAttribute('materialize')) {
    stopMaterial(owner);
    finish?.();
    return;
  }
  const duration = 300;
  const time = owner.materialMotion?.[0].currentTime;
  // WAAPI's play() at the beginning of a reverse animation seeks to its end.
  if (time!=null && (visible ? time>=duration : time<=0)) {
    stopMaterial(owner);
    finish?.();
    return;
  }
  if (!owner.materialMotion) {
    const options = {duration,fill:'both',easing:'cubic-bezier(.24,.76,.24,1)'};
    owner.materialMotion = [
      owner.surface.root.animate([
        {opacity:0,scale:'.88'}, {opacity:1,scale:'1.025',offset:.68}, {opacity:1,scale:'1'},
      ],options),
      body.animate([
        {opacity:0}, {opacity:0,offset:.32}, {opacity:1},
      ],options),
    ];
    for (const part of owner.materialMotion) part.currentTime = visible ? 0 : duration;
  }
  for (const part of owner.materialMotion) {
    part.playbackRate = visible ? 1 : -1.45;
    part.play();
  }
  const motion = owner.materialMotion;
  const token = owner.motionToken = {};
  const complete = () => {
    if (owner.materialMotion!==motion || owner.motionToken!==token) return;
    stopMaterial(owner);
    finish?.();
  };
  Promise.all(motion.map(a=>a.finished)).then(complete,complete);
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
      'aria-label': this.getAttribute('label') || this.getAttribute('aria-label') || this.trigger?.textContent.trim() || (this.localName.slice(3)),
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
      if (closeRequested(e,this.panel)) this.close();
    });
    this.panel.addEventListener('keydown', (e) => {
      if (consumeEscape(e) && this.dismissible !== false) this.close();
    });
    if (this.modal) {
      this.panel.addEventListener('cancel', e => {
        if (e.defaultPrevented || e.target !== this.panel) return;
        e.preventDefault();
        if (this.dismissible !== false) this.close();
      });
      this.panel.addEventListener('close', () => { if (!this.panel.open) this.close(); });
      this.panel.addEventListener('click', (e) => {
        if (e.target !== this.panel || this.dismissible === false) return;
        const r = this.panel.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) this.close();
      });
    }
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
    const reuse = !!this.exiting;
    this.exiting = null;
    if (reuse) this.panel.inert = false;
    this.present(signal);
    if (!this.surface.mode) this.surface.attach();
    this.surface.update();
    if (this.hasAttribute('materialize') || this.materialMotion) materialize(this,this.body,true);
    if (!this.modal) popupBridge(this,anchor,this.panel);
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
    const target = this.origin ?? this.previous;
    if (!this.modal) popupBridge(this,this.origin,this.panel,true);
    const finish = () => {
      this.exiting = null;
      this.panel.inert = false;
      this.dismiss();
      if (!this.panel.inert) this.surface.detach();
      if (restore && target?.isConnected && this.isConnected) target.focus({ preventScroll: true });
    };
    if (this.hasAttribute('materialize') && this.isConnected && !reducedMotion.matches && (!this.modal || this.panel.open)) {
      this.panel.inert = true;
      this.exiting = finish;
      materialize(this,this.body,false,finish);
    } else {
      stopMaterial(this);
      finish();
    }
    this.previous = this.origin = null;
    this.dispatchEvent(new CustomEvent('close', { bubbles: true }));
  }

  detach() {
    this.close(false);
    stopMaterial(this);
    this.exiting?.();
    bridges.get(this)?.();
    this.anchor?.removeEventListener('click', this.toggle);
    for (const name of ['aria-controls', 'aria-haspopup', 'aria-expanded']) this.anchor?.removeAttribute(name);
  }
}

class LgSheet extends Overlay {
  modal = true;
  get dismissible() { return this.getAttribute('dismissible') !== 'false'; }
  set dismissible(value) { this.setAttribute('dismissible',String(!!value)); }
  get fadeFrom() { return Math.max(0,Math.trunc(Number(this.getAttribute('fade-from'))) || 0); }
  set fadeFrom(value) { this.setAttribute('fade-from',value); }
  dim(visible) {
    const i = Math.min(this.fadeFrom,this.stops.length-1);
    const base = this.stops[i-1] ?? 0;
    this.panel.style.setProperty('--lg-dim',String(.34*clamp((visible-base)/(this.stops[i]-base),0,1)));
  }
  static observedAttributes = ['open','fade-from','snap-points'];
  attributeChangedCallback(key) {
    if (key==='open') super.attributeChangedCallback();
    else if (this.open && this.stops) this.layout();
  }
  snapIndex = 0;

  build() {
    super.build();
    const face = el('span','lg-sheet__face',{'aria-hidden':'true'});
    this.panel.prepend(face);
    face.append(this.surface.root);
    this.surface.host = face;
    this.handle = el('button', 'lg-sheet__handle', { type: 'button',
      'aria-label': this.getAttribute('handle-label') || 'Resize sheet' });
    this.panel.insertBefore(this.handle, this.body);
    this.handle.addEventListener('click', () => this.snapTo((this.snapIndex + 1) % this.stops.length));
    this.handle.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      this.snapTo(this.snapIndex + (e.key === 'ArrowUp' ? 1 : -1));
    });
    this.motion = createSpring(0, (height) => {
      if (!this.open) return;
      // Slide a fixed-height optical frame. Only the scrollport changes size.
      const extra = Math.max(0, height - this.maxHeight);
      const visible = clamp(height, 0, this.maxHeight);
      if (this.stops) this.dim(visible);
      this.panel.style.scale = extra && !reducedMotion.matches ? '1 ' + (1 + Math.min(.06,extra/this.maxHeight)) : '';
      this.panel.style.transformOrigin = 'bottom';
      this.panel.style.transform = 'translateY(' + (this.maxHeight - visible) + 'px)';
      this.body.style.maxHeight = Math.max(0, visible - this.handle.offsetHeight) + 'px';
      if (this.surface.mode === 'copy') this.surface.update();
    }, { stiffness: 330, damping: 36 });
    let lastScroll = -Infinity;
    const locked = () => performance.now()-lastScroll < Math.max(0,Number(this.getAttribute('scroll-lock') ?? 100));
    const scrollState = event => {
      if (event) lastScroll = performance.now();
      this.body.toggleAttribute('data-top',this.body.scrollTop<=0);
    };
    this.body.addEventListener('scroll', scrollState, { passive: true });
    scrollState();
    // Preserve native scrolling. Start the panel only after a fresh pull at
    // the top, never on the momentum scroll that brings content there.
    let handoff;
    const endTouch = e => {
      if (handoff?.active && this.open) this.settleDrag(e.type === 'touchcancel' ? null : handoff.height,0);
      handoff = null;
    };
    this.body.addEventListener('touchstart', e => {
      handoff = e.touches.length === 1 && this.body.scrollTop > 0 &&
        !e.target.closest('input,textarea,select,button,a,[contenteditable],lg-scroll-area')
        ? { y:null, initial:this.motion.value } : null;
    },{passive:true});
    this.body.addEventListener('touchmove', e => {
      if (!handoff || !this.open || e.touches.length !== 1 || !e.cancelable) return;
      if (this.body.scrollTop > 0 || (!handoff.active && locked())) { handoff.y = null; return; }
      const y = e.touches[0].clientY;
      if (handoff.y == null || y < handoff.y) handoff.y = y;
      const dy = y-handoff.y;
      if (!handoff.active && dy < 10) return;
      e.preventDefault();
      handoff.active = true;
      handoff.height = handoff.initial-Math.max(0,dy-10);
      this.motion.set(handoff.height,{immediate:true});
    },{passive:false});
    this.body.addEventListener('touchend',endTouch);
    this.body.addEventListener('touchcancel',endTouch);
    this.cancelDrag = dragGesture(this.panel, 'y', down => {
      const fromContent = !this.handle.contains(down.target);
      if (fromContent && (!this.body.contains(down.target) || (down.pointerType === 'touch' && (this.body.scrollTop > 0 || locked())) ||
        down.target.closest('button,a,input,textarea,select,[contenteditable],[role=spinbutton],lg-scroll-area'))) return;
      const initial = this.motion.value;
      const speed = glide(down, e => -e.clientY);
      const initialScroll = fromContent ? Math.max(0,this.body.scrollTop) : 0;
      const height = e => initial + down.clientY + initialScroll - e.clientY;
      let claimed = !fromContent;
      return {
        move: e => {
          if (!claimed && initialScroll) this.body.scrollTop = Math.max(0,initialScroll + down.clientY-e.clientY);
          if (!claimed && (this.body.scrollTop > 0 || e.clientY < down.clientY + initialScroll)) return;
          claimed = true;
          speed.sample(e);
          const h = height(e);
          const overshoot = Math.max(0,h-this.maxHeight);
          this.motion.set(Math.min(h,this.maxHeight)+24*Math.tanh(overshoot/80), { immediate:true });
        },
        end: (e, moved) => {
          if (!this.open || !claimed) return;
          if (!e || !moved) return this.snapTo(this.snapIndex);
          this.settleDrag(height(e),speed.distance(e));
        },
      };
    });
  }

  settleDrag(y, travel) {
    if (y == null) return this.snapTo(this.snapIndex);
    if (y < this.stops[0]*.55) return this.dismissible ? this.close() : this.snapTo(0);
    const projected = y + clamp(travel,-this.maxHeight*.45,this.maxHeight*.45);
    const nearest = this.stops.reduce((i,v,j) => Math.abs(projected-v) < Math.abs(projected-this.stops[i]) ? j : i,0);
    this.snapTo(nearest);
  }

  present() {
    if (this.panel.open) return this.layout();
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
    this.dim(this.motion.value);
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
    const resume = this.panel.inert && this.animation && !reducedMotion.matches;
    if (!resume) this.animation?.cancel();
    this.panel.inert = false;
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
    if (this.hasAttribute('materialize')) {
      this.animation?.cancel();
      this.animation = null;
      return;
    }
    if (this.hasAttribute('liquid-bridge') && !resume && !reducedMotion.matches) {
      this.animation = this.panel.animate([{opacity:0},{opacity:1}],{duration:205,fill:'both'});
      return;
    }
    if (resume) {
      this.animation.onfinish = null;
      this.animation.playbackRate = 1;
      this.animation.play();
    } else if (!reducedMotion.matches) {
      const a = this.point ?? this.origin.getBoundingClientRect();
      const p = this.panel.getBoundingClientRect();
      const dx = a.left + (a.width - p.width)/2 - p.left;
      const dy = a.top + (a.height - p.height)/2 - p.top;
      this.animation = this.panel.animate([
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + Math.min(1,a.width/p.width) + ',' + Math.min(1,a.height/p.height) + ')', opacity: 0 },
        { transform: 'scale(1.025)', opacity: 1, offset: 0.8 },
        { transform: 'none', opacity: 1 },
      ], { duration: 300, easing: 'cubic-bezier(.22,.8,.3,1)', fill: 'both' });
    }
  }
  layout() {
    if (!this.open) return;
    if (!this.origin.isConnected) return this.close(false);
    const a = this.point ?? this.origin.getBoundingClientRect();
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
    this.panel.toggleAttribute('data-above', flip);
    this.panel.style.setProperty('--lg-join-x', clamp(a.left + a.width/2 - parseFloat(this.panel.style.left), 24, Math.max(24, w-24)) + 'px');
    if (this.surface.mode === 'copy') this.surface.update();
  }
  dismiss() {
    if (this.animation && !reducedMotion.matches && this.isConnected && !this.point && this.animation.currentTime > 0) {
      this.panel.inert = true;
      const animation = this.animation;
      animation.onfinish = () => { if (!this.open && this.animation === animation) this.hidePanel(); };
      animation.playbackRate = -1.6;
      animation.play();
    } else this.hidePanel();
  }
  detach() {
    super.detach();
    this.hidePanel();
  }
  hidePanel() {
    if (this.panel.inert) this.surface.detach();
    this.panel.inert = false;
    this.animation?.cancel();
    this.animation = null;
    if (this.panel.hidePopover && this.panel.matches(':popover-open')) this.panel.hidePopover();
    this.panel.hidden = true;
  }
}

// Form values stay on native controls. A top-layer listbox only previews
// choices, so Escape, reset and cancelled keyboard navigation never submit one.
const fieldAttrs = ['name', 'form', 'disabled', 'required', 'autocomplete', 'placeholder',
  'readonly', 'minlength', 'maxlength', 'pattern', 'inputmode', 'label', 'aria-label', 'value'];

class Field extends LgElement {
  static observedAttributes = fieldAttrs;
  build() {
    this.frame = el('div', 'lg-field lg-contour');
    this.surface = new Surface(this.frame, { owner: this, bleed: 6,
      optics: optics(this, { refraction: 10, blur: 5, bezel: 0.5, specular: 0.65 }) });
    this.append(this.frame);
    this.setup();
    for (const name of fieldAttrs) this.attributeChangedCallback(name);
    if (this.initial != null) {
      this.value = this.initial;
      delete this.initial;
    }
    this.sync();
    this.resetField = (e) => {
      if (e.target === this.control.form) queueMicrotask(() => {
        if (e.defaultPrevented) return;
        this.close();
        this.sync();
      });
    };
  }
  attributeChangedCallback(name) {
    if (!this.control) return;
    const value = this.getAttribute(name);
    if (name === 'label' || name === 'aria-label' || name === 'placeholder') {
      this.trigger.setAttribute('aria-label', this.getAttribute('label') || this.getAttribute('aria-label') ||
        this.getAttribute('placeholder') || this.localName.slice(3));
      if (name !== 'placeholder') return;
    }
    if (name === 'value') {
      if (this.control.localName === 'select') {
        if (value !== null) for (const opt of this.control.options) opt.defaultSelected = opt.value === value;
        if (value !== null) this.control.value = value;
      } else this.control.defaultValue = value ?? '';
    } else {
      if (name === 'autocomplete' && value == null && this.localName === 'lg-search') this.control.autocomplete = 'off';
      else if (value == null) this.control.removeAttribute(name);
      else this.control.setAttribute(name, value);
    }
    if (name === 'disabled' || name === 'readonly') this.close();
    this.sync();
  }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled', on); }
  get value() { return this.control?.value ?? this.initial ?? this.getAttribute('value') ?? ''; }
  set value(value) {
    if (!this.control) { this.initial = String(value); return; }
    this.control.value = value;
    this.sync();
    this.close();
  }
  focus(options) { this.trigger?.focus(options); }
  get open() { return !!this.list?.session; }
  close() { this.list?.close(); }
  attach() {
    this.surface.attach();
    this.sync();
    document.addEventListener('reset', this.resetField, true);
  }
  detach() {
    this.close();
    bridges.get(this)?.();
    if (this.list?.exit) this.list.hide();
    this.surface.detach();
    document.removeEventListener('reset', this.resetField, true);
  }
}

class LgInput extends Field {
  setup() {
    this.control = this.trigger = el('input', 'lg-field__text', { type: 'text' });
    const type = this.getAttribute('type');
    if (['email', 'password', 'tel', 'url', 'search'].includes(type)) this.control.type = type;
    this.clearButton = el('button', 'lg-field__clear lg-contour', {
      type: 'button', 'aria-label': this.getAttribute('clear-label') || 'Clear',
    });
    this.clearButton.innerHTML = icon('clear');
    this.frame.append(this.control);
    this.append(this.clearButton);
    this.clearButton.addEventListener('pointerdown', (e) => e.preventDefault());
    this.clearButton.addEventListener('click', () => this.clear());
    this.control.addEventListener('input', () => this.sync());
  }
  sync() {
    this.clearButton.disabled = !this.value || this.control.readOnly || this.disabled;
    this.toggleAttribute('data-clearable', !this.clearButton.disabled);
  }
  clear() {
    if (!this.value || this.disabled || this.control.readOnly) return;
    this.control.value = '';
    this.focus({ preventScroll: true });
    this.control.dispatchEvent(new Event('input', { bubbles: true }));
    this.control.dispatchEvent(new Event('change', { bubbles: true }));
    this.dispatchEvent(new CustomEvent('clear', { bubbles: true }));
  }
}

class ChoiceList {
  constructor(host, editable) {
    this.host = host;
    this.editable = editable;
    const trigger = this.trigger = host.trigger;
    const panel = this.panel = el('div', 'lg-choices lg-contour', {
      id: 'lg-options-' + ++overlayId, role: 'listbox', hidden: '',
    });
    if (panel.showPopover) panel.setAttribute('popover', 'manual');
    host.append(panel);
    trigger.setAttribute('role', 'combobox');
    trigger.setAttribute('aria-controls', panel.id);
    trigger.setAttribute('aria-expanded', 'false');
    if (editable) trigger.setAttribute('aria-autocomplete', 'list');
    trigger.addEventListener('keydown', (e) => this.key(e));
    trigger.addEventListener('click', () => {
      if (!host.open) host.show();
      else if (!editable) this.close();
    });
    panel.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const row = e.target.closest('[role=option]');
      const i = this.rows.indexOf(row);
      if (i >= 0 && i !== this.active && !this.options[i].disabled) this.activate(i, false);
    });
    panel.addEventListener('mousedown', (e) => e.preventDefault());
    panel.addEventListener('click', (e) => {
      const row = e.target.closest('[role=option]');
      if (row) this.choose(this.rows.indexOf(row));
    });
  }
  render(options, active) {
    const old = this.session ? this.options[this.active]?.value : null;
    const scroll = this.session ? this.panel.scrollTop : 0;
    if (old != null) {
      const index = options.findIndex(o => o.value === old && !o.disabled);
      if (index >= 0) active = index;
    }
    this.clearLens();
    this.options = options;
    const { panel, host, trigger } = this;
    panel.setAttribute('aria-label', trigger.getAttribute('aria-label'));
    this.rows = options.map((opt, i) => {
      const row = el('div', 'lg-choice lg-contour', {
        role: 'option', id: panel.id + '-' + i,
        'aria-disabled': String(opt.disabled),
        'aria-selected': String(host.control.localName === 'select' ? opt.selected : opt.value === host.value),
      });
      row.textContent = opt.label;
      return row;
    });
    panel.replaceChildren(...this.rows);
    if (!options.length) {
      const empty = el('div', 'lg-choice', { role: 'status' });
      empty.textContent = host.getAttribute('empty-label') || 'No results';
      panel.append(empty);
    }
    if (!this.session) {
      this.session = new AbortController();
      const { signal } = this.session;
      this.exit?.cancel();
      this.exit = null;
      panel.inert = false;
      panel.hidden = false;
      panel.showPopover?.();
      trigger.setAttribute('aria-expanded', 'true');
      const outside = (e) => { if (!host.contains(e.target)) this.close(); };
      host.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.session) {
          e.preventDefault();
          e.stopPropagation();
          this.close();
        }
      }, { signal });
      document.addEventListener('pointerdown', outside, { signal, capture: true });
      document.addEventListener('focusin', outside, { signal });
      window.addEventListener('blur', () => this.close(), { signal });
      const layout = () => this.layout();
      window.addEventListener('scroll', layout, { signal, capture: true, passive: true });
      window.visualViewport?.addEventListener('resize', layout, { signal });
      window.addEventListener('resize', layout, { signal });
      const observer = new ResizeObserver(() => {
        layout();
        const row = this.rows[this.active];
        if (row && this.motion) this.motion.set(row.offsetTop, { immediate: true });
      });
      observer.observe(host);
      signal.addEventListener('abort', () => observer.disconnect());
    }
    this.layout();
    if (host.localName==='lg-select' && host.hasAttribute('liquid-bridge') && !this.entered) {
      this.entered = true;
      popupBridge(host,host,this.panel);
      if (!reducedMotion.matches) this.panel.animate([{opacity:0,scale:'.96 .9'},{opacity:1,scale:'1'}],{duration:210});
    }
    // Bound the size of the filtered text layer. Long or live-filtered lists
    // keep a plain highlight and never allocate a full list-sized SVG filter.
    if (!this.editable && options.length && panel.scrollHeight <= 1600 && !this.lens) {
      this.frame = el('span', 'lg-corner lg-contour', { 'aria-hidden': 'true', hidden: '' });
      const copy = el('div', 'lg-choices__copy');
      for (const row of this.rows) {
        const label = el('div', 'lg-choice', { 'aria-selected': row.getAttribute('aria-selected') });
        label.textContent = row.textContent;
        copy.append(label);
      }
      this.frame.append(copy);
      panel.append(this.frame);
      panel.toggleAttribute('data-lens', true);
      if (host.matches('lg-select,lg-token-input')) this.frame.classList.add('lg-profile');
      this.lens = framedGlass(copy, { cornerFrame: this.frame, hidden: true,
        refraction: 6, bezel: .55, specular: .56, chroma: .08 });
      this.motion = createSpring(0, (y, velocity) => {
        const row = this.rows[this.active];
        if (!row || !this.lens) return;
        const stretch = Math.min(5, Math.abs(velocity) * .006);
        const x = row.offsetLeft - stretch / 2;
        const w = row.offsetWidth + stretch;
        const h = row.offsetHeight;
        positionFrame(this.frame, x, y, w, h, panel.clientWidth, panel.scrollHeight);
        this.lens.update({ hidden: false, x, y, width: w, height: h, mapWidth: row.offsetWidth, mapHeight: h });
      }, { stiffness: 520, damping: 34 });
    }
    this.panel.scrollTop = scroll;
    this.activate(active);
  }
  layout() {
    if (!this.session) return;
    const { panel } = this;
    const box = this.host.getBoundingClientRect();
    const view = window.visualViewport;
    const top = view?.offsetTop ?? 0;
    const bottom = top + (view?.height ?? innerHeight);
    const width = document.documentElement.clientWidth;
    const w = Math.min(box.width, width - 16);
    panel.style.width = w + 'px';
    const above = box.top - top - 16;
    const below = bottom - box.bottom - 16;
    const flip = below < Math.min(280, panel.scrollHeight) && above > below;
    panel.style.maxHeight = clamp(flip ? above : below, 48, 280) + 'px';
    panel.style.left = clamp(box.left, 8, width - w - 8) + 'px';
    panel.style.top = clamp(flip ? box.top - panel.offsetHeight - 8 : box.bottom + 8,
      top + 8, bottom - panel.offsetHeight - 8) + 'px';
    panel.style.transformOrigin = flip ? 'bottom' : 'top';
  }
  activate(index, scroll = true) {
    this.active = index;
    this.panel.querySelector('[data-active]')?.removeAttribute('data-active');
    this.rows[index]?.setAttribute('data-active', '');
    const row = this.rows[index];
    if (!row) return this.trigger.removeAttribute('aria-activedescendant');
    this.trigger.setAttribute('aria-activedescendant', row.id);
    if (this.lens) {
      const immediate = this.frame.hidden;
      this.frame.hidden = false;
      this.motion.set(row.offsetTop, { immediate });
    }
    if (!scroll) return;
    const p = this.panel;
    if (row.offsetTop < p.scrollTop) p.scrollTop = row.offsetTop;
    if (row.offsetTop + row.offsetHeight > p.scrollTop + p.clientHeight)
      p.scrollTop = row.offsetTop + row.offsetHeight - p.clientHeight;
  }
  key(e) {
    if (e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
    const { key } = e;
    if (key === 'Tab') return this.close();
    if (key === 'Escape' && this.session) {
      e.preventDefault();
      e.stopPropagation();
      return this.close();
    }
    if (this.session && (key === 'Enter' || (!this.editable && key === ' '))) {
      if (this.active >= 0) {
        e.preventDefault();
        this.choose(this.active);
      } else this.close();
      return;
    }
    const arrow = key === 'ArrowDown' || key === 'ArrowUp';
    const edge = !this.editable && (key === 'Home' || key === 'End');
    const type = !this.editable && key.length === 1 && key !== ' ';
    if (!arrow && !edge && !type) return;
    e.preventDefault();
    if (!this.session) this.host.show();
    if (!this.session) return;
    const dir = key === 'ArrowUp' || key === 'End' ? -1 : 1;
    let i = edge || this.active < 0 ? (dir > 0 ? -1 : 0) : this.active;
    const n = this.options.length;
    for (let count = 0; count < n; count++) {
      i = (i + dir + n) % n;
      if (!this.options[i].disabled && (!type || this.options[i].label.toLowerCase().startsWith(key.toLowerCase())))
        return this.activate(i);
    }
  }
  choose(index) {
    const option = this.options[index];
    if (!option || option.disabled || this.host.disabled) return;
    this.trigger.focus({ preventScroll: true });
    if (!this.host.control.multiple) this.close();
    this.host.choose(option);
  }
  close() {
    if (!this.session) return;
    this.session.abort();
    this.session = null;
    this.clearLens();
    this.host.onListClose?.();
    this.trigger.removeAttribute('aria-activedescendant');
    this.trigger.setAttribute('aria-expanded', 'false');
    if (this.entered) {
      this.entered = false;
      popupBridge(this.host,this.host,this.panel,true);
      if (this.host.isConnected && !reducedMotion.matches) {
        this.panel.inert = true;
        this.exit = this.panel.animate([{opacity:1,scale:'1'}, {opacity:0,scale:'.97 .9'}],{duration:180});
        this.exit.onfinish = () => { if (!this.session) this.hide(); };
        return;
      }
    }
    this.hide();
  }
  hide() {
    this.exit?.cancel();
    this.exit = null;
    this.panel.inert = false;
    if (this.panel.hidePopover && this.panel.matches(':popover-open')) this.panel.hidePopover();
    this.panel.hidden = true;
  }
  clearLens() {
    this.motion?.stop();
    this.lens?.destroy();
    this.frame?.remove();
    this.lens = this.motion = this.frame = null;
    this.panel.removeAttribute('data-lens');
  }
}

function toOption(item) {
  if (item instanceof HTMLOptionElement) return item;
  if (typeof item === 'string') return new Option(item);
  const opt = new Option(item.label ?? item.value, item.value, !!item.selected, !!item.selected);
  if (item.scope) opt.dataset.scope = item.scope;
  opt.disabled = !!item.disabled;
  return opt;
}

const withOptions = BaseField => class extends BaseField {
  attach() {
    super.attach();
    this.readOptions();
    this.watch = new MutationObserver(() => {
      if (this.readOptions() && this.open) this.show();
    });
    this.watch.observe(this, { childList: true });
  }
  detach() {
    this.watch.disconnect();
    super.detach();
  }
  readOptions() {
    const nodes = [...this.querySelectorAll(':scope > option')];
    if (!nodes.length) return false;
    this.updateOptions(nodes, true);
    return true;
  }
  setOptions(items) {
    const nodes = Array.from(items, toOption);
    if (!this.control) {
      this.replaceChildren(...nodes);
      return;
    }
    this.updateOptions(nodes, false);
    if (this.open) this.show();
  }
};

class LgSearch extends withOptions(LgInput) {
  static observedAttributes = [...fieldAttrs, 'scope'];
  attributeChangedCallback(name) {
    if (name !== 'scope') return super.attributeChangedCallback(name);
    if (this.filter) {
      this.filter.value = this.getAttribute('scope') ?? '';
      if (this.open) this.show();
    }
  }
  setup() {
    super.setup();
    this.control.type = 'search';
    const glyph = el('span', 'lg-field__icon');
    glyph.innerHTML = icon('search');
    this.control.before(glyph);
    this.options = [];
    this.filter = el('select', 'lg-field__scope lg-contour', {
      'aria-label': this.getAttribute('scope-label') || 'Search scope',
    });
    this.updateOptions([...this.querySelectorAll(':scope > option')], false);
    this.filter.addEventListener('input', (e) => e.stopPropagation());
    this.list = new ChoiceList(this, true);
    this.filter.addEventListener('change', (e) => {
      e.stopPropagation();
      if (document.activeElement === this.control) this.show();
      else this.focus({ preventScroll: true });
      this.dispatchEvent(new CustomEvent('scopechange', { bubbles: true, detail: { scope: this.scope } }));
    });
    this.control.addEventListener('focus', () => this.show());
    this.control.addEventListener('compositionstart', () => this.close());
    this.control.addEventListener('input', (e) => { if (!e.isComposing && !this.picking) this.show(); });
    this.control.addEventListener('compositionend', () => this.show());
    this.filter.addEventListener('pointerdown', () => this.close());
    this.filter.addEventListener('focus', () => this.close());
  }
  get scope() { return this.filter?.value ?? this.getAttribute('scope') ?? ''; }
  set scope(value) {
    if (!this.filter) return this.setAttribute('scope', value);
    this.filter.value = value;
    if (this.open) this.show();
  }
  sync() {
    super.sync();
    this.filter.disabled = this.disabled || this.control.readOnly;
  }
  updateOptions(nodes, append) {
    nodes.forEach(opt => opt.remove());
    this.options = append ? this.options.concat(nodes) : nodes;
    const scopes = [...new Set(this.options.map(opt => opt.dataset.scope).filter(Boolean))];
    const initial = this.getAttribute('scope') ?? '';
    const value = this.filter.options.length ? this.scope : initial;
    this.filter.replaceChildren(new Option(this.getAttribute('all-label') || 'All', ''));
    for (const name of scopes) this.filter.add(new Option(name, name, name === initial));
    this.filter.value = scopes.includes(value) ? value : '';
    if (!scopes.length) this.filter.remove();
    else if (!this.filter.parentNode) this.prepend(this.filter);
  }
  onListClose() {
    this.request?.abort();
    this.request = null;
    this.trigger.removeAttribute('aria-busy');
  }
  show() {
    if (!this.isConnected || this.disabled || this.control.readOnly) return;
    this.readOptions();
    this.onListClose();
    if (this.provider) {
      const { signal } = this.request = new AbortController();
      const query = this.value, scope = this.scope;
      this.trigger.setAttribute('aria-busy', 'true');
      this.list.render([], -1);
      this.list.panel.firstChild.textContent = this.getAttribute('loading-label') || '…';
      Promise.resolve().then(() => signal.aborted ? [] : this.provider(query, { signal, scope }))
        .then(items => {
          if (!signal.aborted) this.list.render(Array.from(items, toOption), -1);
        }).catch(error => {
          if (signal.aborted) return;
          this.list.render([], -1);
          this.dispatchEvent(new CustomEvent('loaderror', { bubbles: true, detail: { error } }));
        }).finally(() => { if (!signal.aborted) this.trigger.removeAttribute('aria-busy'); });
      return;
    }
    if (!this.options.length && !this.open) return;
    const needle = this.value.trim().toLowerCase();
    const options = this.options.filter((opt) => (!this.scope || opt.dataset.scope === this.scope) &&
      opt.label.toLowerCase().includes(needle));
    this.list.render(options, -1);
  }
  choose(option) {
    this.control.value = option.value;
    this.picking = true;
    this.control.dispatchEvent(new Event('input', { bubbles: true }));
    this.picking = false;
    this.control.dispatchEvent(new Event('change', { bubbles: true }));
    this.dispatchEvent(new CustomEvent('pick', { bubbles: true, detail: { value: this.value, option } }));
  }
}

class LgSelect extends withOptions(Field) {
  setup() {
    this.control = el('select', 'lg-task__status', { tabindex: '-1', 'aria-hidden': 'true' });
    this.control.append(...this.querySelectorAll(':scope > option'));
    this.control.multiple = this.hasAttribute('multiple');
    this.searchable = this.hasAttribute('searchable');
    if (this.searchable) {
      this.trigger = el('input', 'lg-field__text', { type: 'text', autocomplete: 'off' });
      this.trigger.addEventListener('input', e => {
        e.stopPropagation();
        if (!e.isComposing) this.show();
      });
      this.trigger.addEventListener('change', e => e.stopPropagation());
      this.trigger.addEventListener('compositionend', () => this.show());
    } else {
      this.trigger = el('button', 'lg-field__select lg-contour', { type: 'button' });
      this.caption = el('span');
      this.trigger.innerHTML = icon('chevron');
      this.trigger.prepend(this.caption);
    }
    this.frame.append(this.control, this.trigger);
    this.list = new ChoiceList(this, this.searchable);
    if (this.control.multiple) this.list.panel.setAttribute('aria-multiselectable', 'true');
    this.control.addEventListener('change', () => this.sync());
    this.control.addEventListener('focus', () => this.focus());
  }
  sync() {
    this.trigger.disabled = this.disabled;
    this.trigger.setAttribute('aria-required', String(this.control.required));
    const text = [...this.control.selectedOptions].map(o => o.label).join(', ') || this.getAttribute('placeholder') || '';
    if (this.searchable) this.trigger.placeholder = text;
    else this.caption.textContent = text;
  }
  onListClose() {
    if (this.searchable) this.trigger.value = '';
  }
  updateOptions(nodes, append) {
    if (append) this.control.append(...nodes);
    else {
      const previous = this.values;
      const preserve = !nodes.some(o => o.selected) && nodes.some(o => previous.includes(o.value));
      this.control.replaceChildren(...nodes);
      if (preserve) for (const opt of nodes) opt.selected = previous.includes(opt.value);
    }
    this.sync();
  }
  get values() { return [...this.control.selectedOptions].map(o => o.value); }
  set values(values) {
    const chosen = new Set(values);
    for (const opt of this.control.options) opt.selected = chosen.has(opt.value);
    this.sync();
    if (this.open) this.show();
  }
  show() {
    if (!this.isConnected || this.disabled) return;
    this.readOptions();
    const needle = this.searchable ? this.trigger.value.trim().toLowerCase() : '';
    const options = [...this.control.options].filter(o => o.label.toLowerCase().includes(needle));
    this.list.render(options, options.findIndex(opt => opt.selected && !opt.disabled));
  }
  choose(option) {
    if (this.control.multiple) {
      option.selected = !option.selected;
      this.list.render(this.list.options, this.list.options.indexOf(option));
    } else {
      if (option.selected) return;
      this.control.selectedIndex = option.index;
    }
    this.sync();
    this.control.dispatchEvent(new Event('input', { bubbles: true }));
    this.control.dispatchEvent(new Event('change', { bubbles: true }));
  }
}


class LgDialog extends Overlay {
  modal = true;
  present() {
    this.panel.returnValue = '';
    if (!this.panel.open) this.panel.showModal();
    this.layout();
    if (!reducedMotion.matches && !this.hasAttribute('materialize')) this.animation = this.panel.animate([
      { opacity: 0, transform: 'translateY(16px) scale(.92)' },
      { opacity: 1, transform: 'scale(1.015)', offset: .76 },
      { opacity: 1, transform: 'none' },
    ], { duration: 280, easing: 'cubic-bezier(.22,.8,.3,1)' });
  }
  get returnValue() { return this.panel?.returnValue ?? ''; }
  layout() {
    this.body.style.maxHeight = Math.max(48, (window.visualViewport?.height ?? innerHeight) - 32) + 'px';
  }
  dismiss() {
    this.animation?.cancel();
    if (this.panel.open) this.panel.close();
  }
}

// A bottom navigation bar uses the same refracting track as the horizontal
// navbar. Previewing a destination never changes the committed value.
class LgTabbar extends LgNavbar {
  build() {
    super.build();
    const requested = this.getAttribute('value');
    const match = this.links.findIndex(a => !a.disabled && this.keyFor(a) === requested);
    const first = this.links.findIndex(a => !a.disabled);
    this.setCurrent(match >= 0 ? match : this.links[this.current]?.disabled ? first : this.current);
    this.addEventListener('keydown', (e) => {
      const enabled = this.links.filter((a) => !a.disabled);
      const index = enabled.indexOf(e.target);
      if (index < 0 || e.metaKey || e.ctrlKey || e.altKey) return;
      const step = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
      const dest = { ArrowLeft: index - step, ArrowRight: index + step, Home: 0, End: enabled.length - 1 }[e.key];
      if (typeof dest !== 'number') return;
      e.preventDefault();
      enabled[(dest + enabled.length) % enabled.length].focus();
    });
  }
  attach() {
    super.attach();
    if (!this.hasAttribute('collapse-on-scroll')) return;
    const root = this.getAttribute('collapse-on-scroll');
    try { this.scroller = root ? document.querySelector(root) : window; }
    catch { return; }
    if (!this.scroller) return;
    const position = () => Math.max(0, this.scroller === window ? window.scrollY : this.scroller.scrollTop);
    let last = position(), distance = 0;
    this.onScroll = () => {
      const y = position(), dy = y - last;
      last = y;
      distance = distance * dy < 0 ? dy : distance + dy;
      if (y < 12 || distance <= -12 || this.matches(':focus-within')) this.removeAttribute('data-compact');
      else if (distance >= 24 && !this.dragging) this.setAttribute('data-compact', '');
    };
    this.scroller.addEventListener('scroll', this.onScroll, { passive: true });
  }
  detach() {
    this.scroller?.removeEventListener('scroll', this.onScroll);
    this.removeAttribute('data-compact');
    this.give.set(0, { immediate: true });
    super.detach();
  }
  onNavigate() { this.dispatchEvent(new Event('change', { bubbles: true })); }
  keyFor(a) { return a.getAttribute('value') ?? a.getAttribute('href') ?? a.textContent.trim(); }
  get value() {
    const a = this.links?.[this.current];
    return a ? this.keyFor(a) : this.getAttribute('value');
  }
  set value(value) {
    if (!this.links) return this.setAttribute('value', value);
    const index = this.links.findIndex((a) => this.keyFor(a) === value);
    if (index >= 0) this.setCurrent(index);
  }
  setCurrent(index) {
    const a = this.links[index];
    if (!a || a.disabled) return;
    super.setCurrent(index);
  }
}


// Keep a short velocity history for a fling. Pausing before release cancels
// the projection, as does the user's reduced motion preference.
function glide(start, position) {
  let last = start;
  let speed = 0;
  return {
    sample(e) {
      const dt = e.timeStamp - last.timeStamp;
      if (dt > 0) {
        const delta = (position(e) - position(last)) / Math.max(8, dt);
        speed = dt > 80 ? delta : lerp(speed, delta, .55);
        last = e;
      }
    },
    distance(e) {
      if (reducedMotion.matches) return 0;
      return speed * Math.max(0, 100 - (e.timeStamp - last.timeStamp));
    },
  };
}

// Calendar arithmetic stays in local calendar units. There are no UTC-to-local
// conversions when reading or writing the native form control.
const dateKeys = ['year', 'month', 'day'];
function monthLength(year, month) {
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  return [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}
function validDate(value) {
  if (!/^\d{4}-\d\d-\d\d$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  return y > 0 && d >= 1 && d <= monthLength(y, m);
}
function dateString(parts) {
  return parts.map((v, i) => String(v).padStart(i ? 2 : 4, '0')).join('-');
}

class WheelPicker extends LgElement {
  static observedAttributes = ['value', 'disabled', 'min', 'max', 'name', 'form', 'label'];
  get value() { return this.control?.value ?? this.getAttribute('value') ?? ''; }
  set value(v) {
    if (!this.control) return this.setAttribute('value', v);
    this.sync(v);
  }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled', on); }
  get min() { return this.getAttribute('min') ?? ''; }
  set min(value) { this.setAttribute('min', value); }
  get max() { return this.getAttribute('max') ?? ''; }
  set max(value) { this.setAttribute('max', value); }
  focus(options) { this.wheels?.[0].node.focus(options); }

  get locale() {
    let locale = this.closest('[lang]')?.lang || undefined;
    try { locale = Intl.getCanonicalLocales(locale)[0]; } catch { locale = undefined; }
    return locale;
  }
  buildWheels(type, labels, months, locale = this.locale) {
    let names;
    try { names = new Intl.DisplayNames(locale, { type: 'dateTimeField' }); }
    catch { /* Earlier Intl implementations use the supplied column labels. */ }
    const digits = new Intl.NumberFormat(locale, { useGrouping: false });
    const two = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });
    this.digitMap = Array.from({ length: 10 }, (_, i) => digits.format(i));
    this.style.setProperty('--lg-columns', labels.length);
    this.control = type === 'select' ? el('select','lg-task__status',{tabindex:'-1','aria-hidden':'true'})
      : el('input', 'lg-task__status', { type, tabindex: '-1', 'aria-hidden': 'true' });
    if (type === 'select') this.control.append(...this.querySelectorAll(':scope > option,:scope > optgroup'));
    this.setAttribute('role', 'group');
    this.surface = new Surface(this, { bleed: 6, optics: optics(this, { blur: 6, refraction: 12, bezel: .28 }) });
    this.headers = el('div', 'lg-date__headers', { 'aria-hidden': 'true' });
    this.grid = el('div', 'lg-date__grid');
    this.band = el('div', 'lg-date__band lg-contour', { 'aria-hidden': 'true' });
    this.copy = el('div', 'lg-date__copy');
    this.band.append(this.copy);
    this.wheels = labels.map(({ type, label: caption, format }) => {
      const label = caption || this.getAttribute(type + '-label') || (names && names.of(type)) || type;
      const title = el('span');
      title.textContent = label;
      this.headers.append(title);
      const wheel = this.makeWheel(type, label, format ?? (v => type === 'month' ? months[v-1] : (dateKeys.includes(type) ? digits : two).format(v)));
      this.grid.append(wheel.node);
      this.copy.append(wheel.copy);
      return wheel;
    });
    this.grid.append(this.band);
    this.append(this.control, this.headers, this.grid);
    this.configure(type === 'select' ? this.getAttribute('value') ?? this.control.value : undefined);
    this.resetField = (e) => {
      if (e.target === this.control.form) queueMicrotask(() => {
        if (!e.defaultPrevented) this.sync(this.control.value);
      });
    };
    this.control.addEventListener('input', () => this.sync(this.control.value));
  }

  attributeChangedCallback(name) {
    if (!this.control) return;
    this.configure(name === 'value' ? this.getAttribute('value') : this.value);
  }
  configure(value = this.getAttribute('value')) {
    this.limits();
    this.control.disabled = this.disabled;
    if (this.clock) {
      this.clock.disabled = this.disabled;
      if (this.hasAttribute('form')) this.clock.setAttribute('form', this.getAttribute('form'));
      else this.clock.removeAttribute('form');
    }
    for (const key of ['form', 'name']) {
      if (this.hasAttribute(key)) this.control.setAttribute(key, this.getAttribute(key));
      else this.control.removeAttribute(key);
    }
    if (this.hasAttribute('label')) this.setAttribute('aria-label', this.getAttribute('label'));
    this.control.defaultValue = this.limit(this.getAttribute('value'));
    this.sync(value);
  }
  drawWheel(w, value, animate) {
    w.node.tabIndex = this.disabled ? -1 : 0;
    w.node.setAttribute('aria-disabled', String(this.disabled));
    w.node.setAttribute('aria-valuemin', w.low);
    w.node.setAttribute('aria-valuemax', w.high);
    w.node.setAttribute('aria-valuenow', value);
    w.node.setAttribute('aria-valuetext', w.format(value));
    w.motion.set(value, { immediate: !animate });
  }
  makeWheel(type, label, format) {
    const node = el('div', 'lg-date__wheel lg-contour', { role: 'spinbutton', 'aria-label': label, 'data-part': type });
    const strip = el('div', 'lg-date__strip', { 'aria-hidden': 'true' });
    const copy = el('div', 'lg-date__strip');
    node.append(strip);
    const w = { node, copy, format, index: [...dateKeys, 'hour', 'minute'].indexOf(type) };
    // Recycle only the visible rows, even across the full 1–9999 year range.
    const rows = Array.from({ length: 7 }, () => {
      const a = el('span'), b = el('span');
      strip.append(a);
      copy.append(b);
      return [a, b];
    });
    w.motion = createSpring(0, (v) => {
      const center = Math.round(v);
      const key = [center, w.low, w.high].join('/');
      if (w.key !== key) {
        w.key = key;
        rows.forEach(([a, b], i) => {
          const n = center + i - 3;
          a.textContent = b.textContent = n < w.low || n > w.high ? '' : format(n);
        });
      }
      strip.style.transform = copy.style.transform = 'translateY(' + (center - v - 1) * 20 + '%)';
    }, { stiffness: 290, damping: 30 });
    const current = () => Number(node.getAttribute('aria-valuenow'));
    const unit = () => node.getBoundingClientRect().height / 5;
    w.cancel = dragGesture(node, 'y', down => {
      if (this.control.disabled) return;
      const speed = glide(down, e => -e.clientY);
      const start = w.motion.value;
      const step = unit();
      const point = e => start + (down.clientY - e.clientY) / step;
      w.motion.stop();
      return {
        move: e => {
          speed.sample(e);
          w.motion.set(clamp(point(e), w.low - .3, w.high + .3), { immediate: true });
        },
        end: (e, moved) => {
          if (!e || !moved) return w.motion.set(current());
          this.choose(w, point(e) + clamp(speed.distance(e) / step, -6, 6));
        },
      };
    });
    node.addEventListener('click', e => {
      if (!this.disabled && e.detail) this.choose(w, current() + Math.floor((e.clientY - node.getBoundingClientRect().top) / unit()) - 2);
    });
    let buffer = '', typedAt = 0;
    node.addEventListener('blur', () => { buffer = ''; });
    node.addEventListener('keydown', e => {
      if (this.disabled || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
      const digit = this.digitMap.includes(e.key) ? this.digitMap.indexOf(e.key) : /^[0-9]$/.test(e.key) ? Number(e.key) : -1;
      if (digit >= 0) {
        e.preventDefault();
        if (e.timeStamp - typedAt > 1000 || buffer.length >= (w.index ? 2 : 4)) buffer = '';
        typedAt = e.timeStamp;
        buffer += digit;
        if (Number(buffer) >= w.low && Number(buffer) <= w.high && (w.index || buffer.length === 4))
          this.choose(w, Number(buffer));
        return;
      }
      buffer = '';
      const v = current();
      const dest = { ArrowUp: v + 1, ArrowDown: v - 1, PageUp: v + 5, PageDown: v - 5, Home: w.low, End: w.high }[e.key];
      if (typeof dest !== 'number') return;
      e.preventDefault();
      this.choose(w, dest);
    });
    let delta = 0, last = 0;
    node.addEventListener('wheel', e => {
      if (this.disabled || e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const v = current();
      if (e.deltaY > 0 ? v >= w.high : v <= w.low) return;
      e.preventDefault();
      if (e.timeStamp - last > 160 || delta * e.deltaY < 0) delta = 0;
      last = e.timeStamp;
      delta += e.deltaMode ? Math.sign(e.deltaY) : e.deltaY / unit();
      if (Math.abs(delta) >= .65) {
        this.choose(w, v + Math.sign(delta));
        delta = 0;
      }
    }, { passive: false });
    return w;
  }

  attach() {
    this.surface.attach();
    this.sync(this.value);
    this.lens = createGlass(this.copy, { cornerFrame: this.band, refraction: 6, bezel: .6, chroma: .06, specular: .55 });
    this.size = new ResizeObserver(() => {
      const w = this.grid.clientWidth, h = this.grid.clientHeight;
      if (!w || !h) return;
      positionFrame(this.band, 0, h * .4, w, h / 5, w, h);
      this.lens.update({ x: 0, y: h * .4, width: w, height: h / 5 });
    });
    this.size.observe(this.grid);
    document.addEventListener('reset', this.resetField, true);
  }
  detach() {
    this.size.disconnect();
    this.lens.destroy();
    this.surface.detach();
    for (const w of this.wheels) { w.cancel(); w.motion.stop(); }
    document.removeEventListener('reset', this.resetField, true);
  }
}


class LgDatepicker extends WheelPicker {
  build() {
    const now = new Date();
    this.today = dateString([now.getFullYear(), now.getMonth() + 1, now.getDate()]);
    const locale = this.locale;
    const fmt = new Intl.DateTimeFormat(locale, { calendar: 'gregory', year: 'numeric', month: 'short', day: 'numeric' });
    const months = Array.from({ length: 12 }, (_, i) =>
      fmt.formatToParts(new Date(2024, i, 1)).find(part => part.type === 'month').value);
    this.monthOnly = this.getAttribute('mode') === 'month';
    const labels = fmt.formatToParts(now).filter(part => dateKeys.includes(part.type) && !(this.monthOnly && part.type === 'day'));
    if (this.hasAttribute('time')) {
      this.clock = el('input', 'lg-task__status', { type: 'time', tabindex: '-1', 'aria-hidden': 'true' });
      this.clock.defaultValue = this.getAttribute('time') || '00:00';
      if (!this.clock.value) this.clock.defaultValue = '00:00';
      if (this.hasAttribute('time-name')) this.clock.name = this.getAttribute('time-name');
      this.append(this.clock);
      labels.push({ type: 'hour' }, { type: 'minute' });
    }
    this.buildWheels(this.monthOnly ? 'month' : 'date', labels, months, locale);
  }
  limits() {
    const { min, max } = this;
    const valid = value => validDate(this.monthOnly ? value + '-01' : value);
    this.control.min = valid(min) ? min : this.monthOnly ? '0001-01' : '0001-01-01';
    this.control.max = valid(max) && max >= this.control.min ? max : this.monthOnly ? '9999-12' : '9999-12-31';
  }
  limit(value) {
    const { min, max } = this.control;
    const date = this.monthOnly
      ? (validDate(value + '-01') ? value : this.today.slice(0, 7))
      : (validDate(value) ? value : this.today);
    return date < min ? min : date > max ? max : date;
  }
  sync(value, animate = false) {
    for (const w of this.wheels) w.cancel();
    const date = this.limit(value);
    this.control.value = date;
    const parts = date.split('-').map(Number);
    if (this.clock) [parts[3], parts[4]] = this.clock.value.split(':').map(Number);
    const min = this.control.min.split('-').map(Number);
    const max = this.control.max.split('-').map(Number);
    const ends = [9999, 12, monthLength(parts[0], parts[1])];
    for (const w of this.wheels) {
      const i = w.index;
      const prefix = parts.slice(0, i);
      w.low = prefix.every((v, j) => min[j] === v) ? min[i] : 1;
      w.high = prefix.every((v, j) => max[j] === v) ? max[i] : ends[i];
      if (i > 2) { w.low = 0; w.high = i === 3 ? 23 : 59; }
      this.drawWheel(w, parts[i], animate);
    }
  }
  get time() { return this.clock?.value ?? ''; }
  set time(value) {
    if (!this.control) return this.setAttribute('time', value);
    if (!this.clock) return;
    const previous = this.time;
    this.clock.value = value;
    if (!this.time) this.clock.value = previous;
    this.sync(this.value);
  }
  choose(w, value) {
    if (this.disabled) return;
    const n = clamp(Math.round(value), w.low, w.high);
    const previous = this.value + this.time;
    if (w.index > 2) {
      const clock = this.time.split(':');
      clock[w.index - 3] = String(n).padStart(2, '0');
      this.clock.value = clock.join(':');
      this.sync(this.value, true);
    } else {
      const parts = this.value.split('-').map(Number);
      parts[w.index] = n;
      parts[2] = Math.min(parts[2] || 1, monthLength(parts[0], parts[1]));
      this.sync(dateString(parts).slice(0, this.monthOnly ? 7 : 10), true);
    }
    if (previous === this.value + this.time) return;
    this.dispatchEvent(new Event('input', { bubbles: true }));
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }
}

// The native time input owns submission and reset. Wheel arithmetic uses
// local hours and minutes and never passes through Date or a time zone.
const validTime = value => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
class LgTimepicker extends WheelPicker {
  build() {
    this.buildWheels('time', [{ type: 'hour' }, { type: 'minute' }]);
  }
  limits() {
    this.control.min = validTime(this.min) ? this.min : '00:00';
    this.control.max = validTime(this.max) && this.max >= this.control.min ? this.max : '23:59';
  }
  limit(value) {
    const { min, max } = this.control;
    if (!validTime(value)) return min;
    return value < min ? min : value > max ? max : value;
  }
  sync(value, animate = false) {
    const [hour, minute] = this.wheels;
    hour.cancel();
    minute.cancel();
    this.control.value = this.limit(value);
    const [h, m] = this.value.split(':').map(Number);
    const [start, first] = this.control.min.split(':').map(Number);
    const [end, last] = this.control.max.split(':').map(Number);
    hour.low = start;
    hour.high = end;
    minute.low = h === start ? first : 0;
    minute.high = h === end ? last : 59;
    this.drawWheel(hour, h, animate);
    this.drawWheel(minute, m, animate);
  }
  choose(w, value) {
    if (this.disabled) return;
    const previous = this.value;
    const parts = previous.split(':');
    parts[this.wheels.indexOf(w)] = String(clamp(Math.round(value), w.low, w.high)).padStart(2, '0');
    this.sync(parts.join(':'), true);
    if (previous === this.value) return;
    this.dispatchEvent(new Event('input', { bubbles: true }));
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }
}


// Fit one stationary optical map to the viewport. Slides stay live DOM and
// only the track translates, so swiping never rebuilds the displacement map.
class LgCarousel extends LgElement {
  static observedAttributes = ['index'];
  get index() { return this.current ?? (Number(this.getAttribute('index')) || 0); }
  set index(value) { this.goTo(value); }
  attributeChangedCallback() {
    if (this.track) this.goTo(Number(this.getAttribute('index')));
  }
  build() {
    const content = [...this.children];
    this.setAttribute('role', this.getAttribute('role') || 'region');
    if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', this.getAttribute('label') || 'Carousel');
    this.viewport = el('div', 'lg-carousel__view lg-contour lg-profile');
    this.track = el('div', 'lg-carousel__track');
    this.slides = content.map((child, i) => {
      const slide = el('div', 'lg-carousel__slide', { role: 'group', 'aria-label': (i + 1) + ' / ' + content.length });
      slide.append(child);
      this.track.append(slide);
      return slide;
    });
    this.viewport.append(this.track);
    const controls = el('div', 'lg-carousel__controls lg-contour');
    const arrow = (label, step) => {
      const button = el('button', 'lg-contour', { type: 'button',
        'aria-label': this.getAttribute(label.toLowerCase() + '-label') || label });
      button.innerHTML = icon('arrow');
      button.addEventListener('click', () => this.goTo(this.index + step));
      return button;
    };
    this.back = arrow('Previous', -1);
    this.forward = arrow('Next', 1);
    this.status = el('span', '', { 'aria-live': 'polite', 'aria-atomic': 'true' });
    controls.append(this.back, this.status, this.forward);
    this.indicator = el('span', 'lg-carousel__position', { 'aria-hidden': 'true' });
    controls.append(this.indicator);
    controls.hidden = content.length < 2;
    this.replaceChildren(this.viewport, controls);
    this.motion = createSpring(0, v => {
      this.track.style.transform = 'translate3d(' + (-100 * this.direction * v) + '%,0,0)';
    }, { stiffness: 270, damping: 30 });
    this.addEventListener('keydown', e => {
      if ((e.target !== this && !controls.contains(e.target)) || e.altKey || e.metaKey || e.ctrlKey) return;
      const next = { ArrowLeft: this.index - this.direction, ArrowRight: this.index + this.direction,
        Home: 0, End: this.slides.length - 1 }[e.key];
      if (typeof next !== 'number') return;
      e.preventDefault();
      this.goTo(next);
    });
    let wheel = 0, lastWheel = -Infinity, switched = false;
    this.viewport.addEventListener('wheel', e => {
      if (e.defaultPrevented || e.ctrlKey || !e.deltaX || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      // A top-layer child still bubbles through this slide's DOM ancestry.
      for (const node of e.composedPath()) {
        if (node===this.viewport) break;
        if (node.matches?.('dialog[open],.lg-overlay,[role=dialog]')) return;
      }
      if (e.timeStamp - lastWheel > 160 || e.deltaX * wheel < 0) { wheel = 0; switched = false; }
      lastWheel = e.timeStamp;
      e.preventDefault();
      wheel += e.deltaX * (e.deltaMode ? 16 : 1);
      if (!switched && Math.abs(wheel) > 36) {
        switched = true;
        this.goTo(this.index + this.direction * Math.sign(wheel));
      }
    }, { passive: false });
    this.viewport.addEventListener('dragstart', e => e.preventDefault());
    this.cancelDrag = dragGesture(this.viewport, 'x', down => {
      if (this.slides.length < 2 || down.target.closest('input,select,textarea,button,[contenteditable]')) return;
      const width = this.viewport.getBoundingClientRect().width;
      const start = this.motion.value;
      const shift = e => (down.clientX - e.clientX) * this.direction / width;
      const speed = glide(down, shift);
      this.motion.stop();
      return {
        move: e => {
          speed.sample(e);
          const x = start + shift(e);
          const bounded = clamp(x, 0, this.slides.length - 1);
          this.motion.set(bounded + Math.tanh(x - bounded) * .12, { immediate: true });
        },
        end: (e, moved) => {
          if (!e || !moved) return this.motion.set(this.index);
          const projected = shift(e) + clamp(speed.distance(e), -.4, .4);
          this.goTo(this.index + (Math.abs(projected) >= .22 ? Math.sign(projected) : 0));
        },
      };
    });
  }
  goTo(value) {
    if (!Number.isFinite(value)) return;
    if (!this.track) return this.setAttribute('index', value);
    this.cancelDrag();
    const n = this.slides.length;
    const loop = this.hasAttribute('loop') && n > 1;
    const next = loop ? ((Math.round(value) % n) + n) % n : clamp(Math.round(value), 0, Math.max(0, n - 1));
    const previous = this.current;
    this.current = next;
    this.indicator.style.transform = 'scaleX(' + ((next+1)/(n || 1)) + ')';
    this.slides.forEach((slide, i) => { slide.inert = i !== next; });
    this.back.setAttribute('aria-disabled', String(!loop && next === 0));
    this.forward.setAttribute('aria-disabled', String(!loop && next >= this.slides.length - 1));
    this.status.textContent = (this.slides.length ? next + 1 : 0) + ' / ' + this.slides.length;
    this.motion.set(next, { immediate: previous == null || !this.isConnected });
    if (previous != null && previous !== next) this.dispatchEvent(new Event('change', { bubbles: true }));
  }
  next() { this.goTo(this.index + 1); }
  previous() { this.goTo(this.index - 1); }
  attach() {
    this.direction = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    this.goTo(this.index);
    this.motion.set(this.index, { immediate: true });
    this.glass = framedGlass(this.viewport, { fit: true, cornerFrame: this.viewport,
      ...optics(this, { refraction: 16, bezel: .21, curvature: 3, chroma: .08, specular: .55 }) });
  }
  detach() {
    this.cancelDrag();
    this.motion.stop();
    this.glass.destroy();
  }
}



// Each heading and body has a separately measured glass surface. Animate the
// reveal window around the body, never the dimensions of the optical map.
class LgAccordion extends LgElement {
  static observedAttributes = ['multiple'];
  get multiple() { return this.hasAttribute('multiple'); }
  set multiple(value) { this.toggleAttribute('multiple', value); }
  get openIndices() { return this.items?.flatMap((item, i) => item.expanded ? [i] : []) ?? []; }
  attributeChangedCallback() {
    if (!this.multiple) for (const i of this.openIndices.slice(1)) this.close(i);
  }
  build() {
    let hasOpen = false;
    this.items = [...this.querySelectorAll(':scope > details')].map((details, index) => {
      const summary = details.querySelector(':scope > summary') ?? el('summary');
      const title = el('span', 'lg-fold__title');
      title.append(...summary.childNodes);
      if (!title.textContent.trim() && !title.children.length) title.textContent = String(index + 1);
      const mark = el('span', 'lg-fold__mark', { 'aria-hidden': 'true' });
      mark.innerHTML = icon('chevron');
      summary.replaceChildren(title, mark);
      summary.classList.add('lg-contour');
      summary.remove();
      const reveal = el('div', 'lg-fold__reveal', { id: 'lg-fold-' + ++overlayId });
      summary.setAttribute('aria-controls', reveal.id);
      const panel = el('div', 'lg-fold__panel lg-contour');
      const body = el('div', 'lg-fold__body');
      body.append(...details.childNodes);
      panel.append(body);
      reveal.append(panel);
      details.append(summary, reveal);
      const expanded = details.open && (this.multiple || !hasOpen);
      hasOpen ||= expanded;
      details.open = expanded;
      summary.setAttribute('aria-expanded', String(expanded));
      reveal.inert = !expanded;
      const makeSurface = node => new Surface(node, { owner: this, bleed: 4,
        optics: optics(this, { refraction: 10, bezel: .4, blur: 6, specular: .55 }) });
      const item = { details, summary, panel, reveal, expanded, head: makeSurface(summary), base: makeSurface(panel) };
      item.motion = createSpring(expanded ? 1 : 0, v => {
        const settled = v === Number(item.expanded);
        reveal.toggleAttribute('data-moving', !settled);
        reveal.style.height = settled && item.expanded ? '' : Math.max(0, v * (item.height ?? 0)) + 'px';
        panel.style.transform = settled ? '' : 'translateY(' + ((v - 1) * 8) + 'px)';
        if (settled) {
          details.open = item.expanded;
          item.closing = false;
          if (!item.expanded && item.base.mode) item.base.detach();
          if (this.isConnected) requestSync();
        }
      }, { stiffness: 360, damping: 30 });
      summary.addEventListener('click', e => {
        if (e.defaultPrevented || e.target.closest('a,button,input,select,textarea')) return;
        e.preventDefault();
        this.toggle(index);
      });
      summary.addEventListener('keydown', e => {
        if (e.target !== summary) return;
        const n = this.items.length;
        const dest = { ArrowDown: (index + 1) % n, ArrowUp: (index + n - 1) % n, Home: 0, End: n - 1 }[e.key];
        if (typeof dest !== 'number') return;
        e.preventDefault();
        this.items[dest].summary.focus();
      });
      details.addEventListener('toggle', () => {
        if (this.isConnected && !item.closing && details.open !== item.expanded) this.setOpen(index, details.open);
      });
      return item;
    });
  }
  open(index) { this.setOpen(index, true); }
  close(index) { this.setOpen(index, false); }
  toggle(index) { this.setOpen(index, !this.items?.[index]?.expanded); }
  setOpen(index, expanded) {
    const item = this.items?.[index];
    if (!item || item.expanded === expanded || !this.isConnected) return;
    if (expanded && !this.multiple) {
      for (const i of this.openIndices) this.close(i);
    }
    item.expanded = expanded;
    item.closing = !expanded;
    item.summary.setAttribute('aria-expanded', String(expanded));
    if (!expanded && item.reveal.contains(document.activeElement)) item.summary.focus({ preventScroll: true });
    item.reveal.inert = !expanded;
    if (expanded) {
      item.details.open = true;
      if (!item.base.mode) item.base.attach();
    }
    item.height = item.panel.offsetHeight + item.panel.offsetTop;
    item.motion.set(Number(expanded), { immediate: !item.details.open });
    this.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { index, expanded } }));
  }
  attach() {
    for (const item of this.items) {
      item.head.attach();
      if (item.expanded) item.base.attach();
    }
  }
  detach() {
    for (const item of this.items) {
      item.motion.set(Number(item.expanded), { immediate: true });
      item.head.detach();
      if (item.base.mode) item.base.detach();
    }
  }
}


// Keep the scrollport native so wheel, keyboard, anchoring and scroll chaining
// continue to work even when masking is unavailable.
class LgScrollArea extends LgElement {
  build() {
    if (!this.hasAttribute('tabindex')) this.tabIndex = 0;
    if (this.hasAttribute('label')) this.setAttribute('aria-label', this.getAttribute('label'));
    if (this.hasAttribute('aria-label') && !this.hasAttribute('role')) this.setAttribute('role', 'region');
    this.refresh = () => {
      // WebKit reports overscroll outside the actual scroll range.
      const range = Math.max(0, this.scrollHeight - this.clientHeight);
      const top = clamp(this.scrollTop, 0, range);
      const bottom = range - top;
      this.style.setProperty('--lg-top', (top < 1 ? 0 : top) + 'px');
      this.style.setProperty('--lg-bottom', (bottom < 1 ? 0 : bottom) + 'px');
    };
    this.addEventListener('scroll', this.refresh, { passive: true });
    this.addEventListener('focusin', e => {
      if (this === e.target) return;
      const box = this.getBoundingClientRect(), item = e.target.getBoundingClientRect();
      const css = getComputedStyle(this);
      const top = Math.min(this.clientHeight * .45, parseFloat(css.scrollPaddingTop) || 0);
      const bottom = Math.min(this.clientHeight * .45, parseFloat(css.scrollPaddingBottom) || 0);
      if (item.top < box.top + top) this.scrollTop += item.top - box.top - top;
      else if (item.bottom > box.bottom - bottom) this.scrollTop += item.bottom - box.bottom + bottom;
      this.refresh();
    });
  }
  attach() {
    this.resize = new ResizeObserver(this.refresh);
    const watch = () => {
      this.resize.disconnect();
      this.resize.observe(this);
      for (const node of this.children) this.resize.observe(node);
      this.refresh();
    };
    this.changes = new MutationObserver(watch);
    this.changes.observe(this, { childList: true, characterData: true, subtree: true });
    watch();
  }
  detach() {
    this.resize.disconnect();
    this.changes.disconnect();
  }
}

class LgContextMenu extends withMenuLens(LgPopover) {
  build() {
    super.build();
    this.panel.setAttribute('role', 'menu');
    this.list = el('div', 'lg-menu__items');
    this.list.append(...this.body.childNodes);
    this.copy = el('div', 'lg-menu__copy', { 'aria-hidden': 'true' });
    for (const node of menuEntries(this)) {
      const copy = el(node.localName === 'hr' ? 'hr' : 'span');
      if (node.branch) copy.classList.add('lg-branch-copy');
      copy.textContent = node.textContent;
      this.copy.append(copy);
    }
    this.shadow = el('span', 'lg-lens-shadow', { 'aria-hidden': 'true' });
    this.body.append(this.list, this.copy, this.shadow);
    this.corner = cornerFrame(this, this.copy, this.shadow);
    this.corner.hidden = true;
    this.setupLens();
    this.items.forEach((item, i) => {
      item.setAttribute('role', 'menuitem');
      item.type = 'button';
      item.tabIndex = -1;
      const highlight = () => this.highlight(item.branch || item.disabled ? -1 : i);
      item.addEventListener('focus', highlight);
      item.addEventListener('pointerenter', highlight);
      if (item.branch) return;
      item.addEventListener('click', () => {
        this.close();
        this.dispatchEvent(new CustomEvent('select', { bubbles: true,
          detail: { item, value: item.value || item.textContent.trim() } }));
      });
    });
    this.panel.addEventListener('keydown', e => {
      if (e.key === 'Tab') return this.close();
      const enabled = this.items.filter(item => !item.disabled && !item.hidden);
      const i = enabled.indexOf(e.target), n = enabled.length;
      const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
      if (typeof next !== 'number' || !n) return;
      e.preventDefault();
      enabled[(next + n) % n].focus();
    });
  }
  showAt(x, y) {
    if (!this.anchor || !this.isConnected) return;
    if (this.open) this.close(false);
    this.point = { left: x, right: x, top: y, bottom: y, width: 0, height: 0 };
    this.show();
  }
  layout() {
    super.layout();
    if (!this.point || !this.open) return;
    const x = this.point.left, w = this.panel.offsetWidth, width = document.documentElement.clientWidth;
    this.panel.style.left = clamp(x + w > width - 12 && x >= w + 12 ? x - w : x, 12, width - w - 12) + 'px';
    if (this.surface.mode === 'copy') this.surface.update();
  }
  present(signal) {
    super.present(signal);
    this.lens = framedGlass(this.copy, { cornerFrame: this.corner, hidden: true, refraction: 6, bezel: .5, specular: .4 });
    queueMicrotask(() => {
      if (!signal.aborted) this.items.find(item => !item.disabled && !item.hidden)?.focus();
    });
  }
  dismiss() {
    this.closeBranches?.();
    this.stopScrub?.();
    this.ys.stop();
    this.highlight(-1);
    this.lens?.destroy();
    this.lens = null;
    super.dismiss();
    this.point = null;
  }
  attach() {
    super.attach();
    const target = this.anchor;
    if (!target) return;
    target.removeEventListener('click', this.toggle);
    target.setAttribute('aria-haspopup', 'menu');
    const { signal } = this.events = new AbortController();
    if (this.hasAttribute('drag-select')) target.addEventListener('pointerdown', e => {
      if (e.button || !e.isPrimary || e.pointerType !== 'mouse') return;
      this.showAt(e.clientX, e.clientY);
      this.stopScrub?.();
      this.stopScrub = scrubActions(this,e,() => this.items,() => this.close(),signal);
    }, {signal});
    const editable = e => e.target.closest('input,textarea,select,[contenteditable]') || e.target.isContentEditable;
    let hold, suppress = false;
    const cancel = () => { hold?.abort(); hold = null; };
    signal.addEventListener('abort', cancel);
    target.addEventListener('contextmenu', e => {
      if (editable(e)) return;
      e.preventDefault();
      cancel();
      this.showAt(e.clientX, e.clientY);
    }, { signal });
    target.addEventListener('keydown', e => {
      if (editable(e) || !(e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10'))) return;
      e.preventDefault();
      const r = target.getBoundingClientRect();
      this.showAt(r.left, r.bottom);
    }, { signal });
    target.addEventListener('click', e => {
      if (!suppress || !e.detail) return;
      suppress = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    }, { signal, capture: true });
    target.addEventListener('pointerdown', down => {
      suppress = false;
      cancel();
      if (down.pointerType === 'mouse' || !down.isPrimary || down.button || editable(down)) return;
      hold = new AbortController();
      const options = { signal: hold.signal, capture: true };
      const timer = setTimeout(() => {
        cancel();
        suppress = true;
        this.showAt(down.clientX, down.clientY);
        if (this.hasAttribute('drag-select')) {
          this.stopScrub?.();
          this.stopScrub = scrubActions(this,down,() => this.items,() => this.close(),signal);
        }
      }, 520);
      hold.signal.addEventListener('abort', () => clearTimeout(timer));
      for (const type of ['pointerup', 'pointercancel', 'pointerdown', 'scroll', 'blur'])
        window.addEventListener(type, cancel, options);
      window.addEventListener('pointermove', e => {
        if (Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > 9) cancel();
      }, options);
    }, { signal });
  }
  detach() {
    this.events?.abort();
    super.detach();
  }
}

class LgStepper extends LgElement {
  static observedAttributes = ['value', 'min', 'max', 'step', 'disabled', 'name', 'form', 'required', 'label', 'aria-label'];
  get value() { return this.control ? this.control.valueAsNumber : Number(this.getAttribute('value') ?? 0); }
  set value(n) {
    if (!this.control) return this.setAttribute('value', n);
    this.control.value = String(n);
    this.sync();
  }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled', on); }
  focus(options) { this.control?.focus(options); }
  build() {
    this.control = el('input', 'lg-stepper__number lg-contour', { type: 'number' });
    this.surface = new Surface(this, { bleed: 4, optics: optics(this, { refraction: 11, blur: 6, bezel: .42 }) });
    const make = (dir, text, label) => {
      const button = el('button', 'lg-contour', { type: 'button', 'aria-label': this.getAttribute(label + '-label') || label });
      button.textContent = text;
      let repeated = false;
      button.addEventListener('pointerdown', down => {
        if (down.button || !down.isPrimary || button.disabled) return;
        repeated = false;
        this.stopHold();
        button.setPointerCapture(down.pointerId);
        const repeat = () => {
          repeated = true;
          this.adjust(dir);
          if (this.timer && !button.disabled && this.isConnected) this.timer = setTimeout(repeat, 95);
        };
        this.timer = setTimeout(repeat, 400);
      });
      button.addEventListener('pointermove', e => {
        if (!this.timer) return;
        const r = button.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
          repeated = true;
          this.stopHold();
        }
      });
      for (const name of ['pointerup','pointercancel','lostpointercapture','blur'])
        button.addEventListener(name, () => this.stopHold());
      button.addEventListener('click', e => { if (!e.detail || !repeated) this.adjust(dir); });
      return button;
    };
    this.less = make(-1, '−', 'decrease');
    this.more = make(1, '+', 'increase');
    this.append(this.less, this.control, this.more);
    for (const name of LgStepper.observedAttributes) this.attributeChangedCallback(name);
    this.control.addEventListener('input', () => this.sync());
    this.reset = e => { if (e.target === this.control.form) queueMicrotask(() => this.sync()); };
    this.blurWindow = () => this.stopHold();
  }
  attributeChangedCallback(name) {
    if (!this.control) return;
    const value = this.getAttribute(name);
    if (name === 'value') this.control.defaultValue = value ?? this.getAttribute('min') ?? '0';
    else if (name === 'label' || name === 'aria-label')
      this.control.setAttribute('aria-label', this.getAttribute('label') || this.getAttribute('aria-label') || 'Value');
    else if (value == null) this.control.removeAttribute(name);
    else this.control.setAttribute(name, value);
    this.sync();
  }
  sync() {
    const n = this.control;
    const check = n.cloneNode();
    if (check.step === 'any') check.removeAttribute('step');
    const blocked = dir => {
      if (n.disabled) return true;
      if (!n.value || !(dir > 0 ? n.max : n.min)) return false;
      check.value = n.value;
      if (dir > 0) check.stepUp();
      else check.stepDown();
      return dir > 0 ? check.valueAsNumber <= n.valueAsNumber : check.valueAsNumber >= n.valueAsNumber;
    };
    this.less.disabled = blocked(-1);
    this.more.disabled = blocked(1);
    if (n.disabled) this.stopHold();
  }
  adjust(dir) {
    const n = this.control;
    if (n.matches(':disabled')) return;
    const old = n.value;
    if (n.step === 'any') n.removeAttribute('step');
    if (dir > 0) n.stepUp();
    else n.stepDown();
    if (this.getAttribute('step') === 'any') n.step = 'any';
    if (old === n.value) return;
    if (!reducedMotion.matches) {
      this.roll?.cancel();
      this.roll = n.animate([{ transform: 'translateY(' + dir * 7 + 'px)', opacity: .4 },
        { transform: 'none', opacity: 1 }], { duration: 140, easing: 'ease-out' });
    }
    n.dispatchEvent(new Event('input', { bubbles: true }));
    n.dispatchEvent(new Event('change', { bubbles: true }));
  }
  stopHold() { clearTimeout(this.timer); this.timer = null; }
  attach() {
    this.surface.attach();
    this.sync();
    document.addEventListener('reset', this.reset, true);
    window.addEventListener('blur', this.blurWindow);
  }
  detach() {
    this.stopHold();
    this.roll?.cancel();
    this.surface.detach();
    document.removeEventListener('reset', this.reset, true);
    window.removeEventListener('blur', this.blurWindow);
  }
}

class LgProgress extends LgElement {
  static observedAttributes = ['value', 'max', 'label', 'aria-label'];
  get value() { return this.hasAttribute('value') ? this.control?.value ?? Number(this.getAttribute('value')) : null; }
  set value(n) { if (n == null) this.removeAttribute('value'); else this.setAttribute('value', n); }
  get max() { return this.control?.max ?? (Number(this.getAttribute('max')) || 1); }
  set max(n) { this.setAttribute('max', n); }
  build() {
    this.control = el('progress', 'lg-task__status');
    this.track = el('span', 'lg-progress__track lg-contour', { 'aria-hidden': 'true' });
    this.fill = el('span', 'lg-progress__fill lg-contour');
    this.track.append(this.fill);
    this.append(this.control, this.track);
    this.surface = new Surface(this, { bleed: 0, optics: optics(this, { refraction: 4, blur: 2, bezel: .6 }) });
    this.motion = createSpring(0, (v, velocity) => {
      // Resize the fill so its end curves keep their aspect ratio at low values.
      this.fill.style.setProperty('--_lg-fill', clamp(v, 0, 1));
      this.fill.style.setProperty('--lg-glint', Math.min(1, .4 + Math.abs(velocity) / 5));
    }, { stiffness: 250, damping: 30 });
    this.attributeChangedCallback();
  }
  attributeChangedCallback() {
    if (!this.control) return;
    this.control.setAttribute('aria-label', this.getAttribute('label') || this.getAttribute('aria-label') || 'Progress');
    for (const key of ['max','value']) {
      if (this.hasAttribute(key)) this.control.setAttribute(key, this.getAttribute(key));
      else this.control.removeAttribute(key);
    }
    const position = this.control.position;
    this.motion.set(position < 0 ? 1 : position, { immediate: position < 0 || !this.ready });
  }
  attach() {
    this.surface.attach();
    this.attributeChangedCallback();
    this.ready = true;
  }
  detach() {
    this.ready = false;
    this.motion.stop();
    this.surface.detach();
  }
}


// Native inputs own validation, reset and form submission. Only the label
// and the moving optical surface are generated by these two controls.
const choiceAttrs = ['name', 'form', 'disabled', 'required', 'value', 'label', 'aria-label'];
function copyAttribute(host, target, key) {
  const value = host.getAttribute(key);
  if (value == null) target.removeAttribute(key);
  else target.setAttribute(key, value);
}

class LgCheckbox extends LgElement {
  static observedAttributes = [...choiceAttrs, 'checked', 'indeterminate', 'select-all'];
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled', on); }
  get value() { return this.getAttribute('value') ?? 'on'; }
  set value(value) { this.setAttribute('value', value); }
  get checked() { return this.control?.checked ?? this.hasAttribute('checked'); }
  set checked(on) {
    if (!this.control) return this.toggleAttribute('checked', on);
    if (this.hasAttribute('select-all')) return this.selectAll(!!on, false);
    this.control.checked = !!on;
    this.sync();
    this.updateMasters();
  }
  get indeterminate() { return this.control?.indeterminate ?? this.hasAttribute('indeterminate'); }
  set indeterminate(on) {
    if (!this.control) return this.toggleAttribute('indeterminate', on);
    this.control.indeterminate = !!on;
    this.sync();
    this.updateMasters();
  }
  focus(options) { this.control?.focus(options); }
  click() { this.control?.click(); }
  build() {
    const label = el('label', 'lg-check');
    const text = el('span', 'lg-check__text');
    text.append(...this.childNodes);
    this.control = el('input', 'lg-native-choice', { type: 'checkbox' });
    this.box = el('span', 'lg-check__box lg-contour', { 'aria-hidden': 'true' });
    this.mark = el('span', 'lg-check__mark');
    this.mark.innerHTML = icon('check');
    this.box.append(this.mark);
    label.append(this.control, this.box, text);
    this.append(label);
    this.surface = new Surface(this.box, { owner: this, bleed: 4,
      optics: optics(this, { refraction: 6, bezel: .7, specular: .8, blur: 2 }) });
    this.check = createSpring(0, (v, speed) => {
      this.mark.style.transform = 'scale(' + Math.max(0, v) + ')';
      this.box.style.setProperty('--lg-bounce', Math.min(.15, Math.abs(speed) * .014));
    }, { stiffness: 460, damping: 23 });
    this.press = pressSpring(label, v => this.box.style.setProperty('--lg-press', v));
    pressLight(label, this.surface.tint);
    for (const key of LgCheckbox.observedAttributes) {
      if (this.hasAttribute(key)) this.attributeChangedCallback(key);
    }
    this.control.addEventListener('input', () => {
      if (this.hasAttribute('select-all')) return this.selectAll(this.checked, true);
      this.sync();
      this.updateMasters();
    });
    this.reset = e => {
      if (this.control.form === e.target) queueMicrotask(() => {
        if (e.defaultPrevented) return;
        this.control.indeterminate = this.hasAttribute('indeterminate');
        this.sync(true);
        this.updateMasters();
      });
    };
  }
  attributeChangedCallback(key) {
    if (!this.control) return;
    if (key === 'checked') this.control.defaultChecked = this.control.checked = this.hasAttribute(key);
    else if (key === 'indeterminate') this.control.indeterminate = this.hasAttribute(key);
    else if (key === 'label' || key === 'aria-label') {
      const name = this.getAttribute('label') || this.getAttribute('aria-label');
      if (name) this.control.setAttribute('aria-label', name);
      else this.control.removeAttribute('aria-label');
    } else if (key !== 'select-all') copyAttribute(this, this.control, key);
    if (this.mounted) {
      this.sync(true);
      if (key === 'select-all' || key === 'form') this.watchMembers();
      this.updateMasters();
    }
  }
  selectAll(checked, notify) {
    this.batching = true;
    for (const child of this.members()) {
      if (child.checked === checked && !child.indeterminate) continue;
      child.control.indeterminate = false;
      child.control.checked = checked;
      if (notify) {
        child.control.dispatchEvent(new Event('input', { bubbles: true }));
        child.control.dispatchEvent(new Event('change', { bubbles: true }));
      } else child.sync();
    }
    this.batching = false;
    this.updateMasters();
  }
  watchMembers() {
    this.watch?.disconnect();
    if (!this.hasAttribute('select-all')) return;
    this.watch = new MutationObserver(() => this.sync());
    queueMicrotask(() => { if (this.mounted) this.sync(true); });
    this.watch.observe(this.scope(), { subtree: true, childList: true, attributes: true, attributeFilter: ['disabled','name','form'] });
  }
  members() {
    const key = this.getAttribute('select-all');
    if (!key) return [];
    return [...this.scope().querySelectorAll('lg-checkbox[name]:not([select-all])')].filter(child =>
      child.control && child.getAttribute('name') === key && !child.control.matches(':disabled') &&
      child.control.form === this.control.form);
  }
  scope() { return this.control.form || this.parentElement || this; }
  updateMasters() {
    if (!this.hasAttribute('name') && !this.hasAttribute('select-all')) return;
    const name = this.getAttribute('select-all') ?? this.getAttribute('name');
    for (const master of this.scope().querySelectorAll('lg-checkbox[select-all]')) {
      if (master.mounted && !master.batching && master.getAttribute('select-all') === name) master.sync();
    }
  }
  sync(immediate = false) {
    if (this.hasAttribute('select-all')) {
      const children = this.members();
      this.control.checked = !!children.length && children.every(c => c.checked && !c.indeterminate);
      this.control.indeterminate = !this.checked && children.some(c => c.checked || c.indeterminate);
    }
    this.toggleAttribute('data-mixed', this.indeterminate);
    this.toggleAttribute('data-on', this.checked || this.indeterminate);
    const on = Number(this.checked || this.indeterminate);
    if (immediate || on !== this.check.target) this.check.set(on, { immediate });
  }
  attach() {
    this.mounted = true;
    this.watchMembers();
    this.surface.attach();
    this.sync(true);
    document.addEventListener('reset', this.reset, true);
  }
  detach() {
    this.mounted = false;
    this.watch?.disconnect();
    document.removeEventListener('reset', this.reset, true);
    this.press.set(0, { immediate: true });
    this.check.stop();
    this.surface.detach();
  }
}

class LgRadioGroup extends LgElement {
  static observedAttributes = choiceAttrs;
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled', on); }
  get value() {
    return this.inputs ? this.inputs.find(i => i.checked)?.value ?? null : this.getAttribute('value');
  }
  set value(value) {
    if (!this.inputs) {
      if (value == null) this.removeAttribute('value');
      else this.setAttribute('value', value);
      return;
    }
    const selected = this.inputs.find(i => i.value === value);
    for (const input of this.inputs) input.checked = input === selected;
    this.sync();
  }
  focus(options) {
    const enabled = this.inputs?.filter(i => !i.matches(':disabled'));
    (enabled?.find(i => i.checked) ?? enabled?.[0])?.focus(options);
  }
  build() {
    this.setAttribute('role', 'radiogroup');
    this.options = [...this.querySelectorAll(':scope > option')];
    this.list = el('div', 'lg-radio__list');
    this.band = el('span', 'lg-corner lg-contour lg-profile lg-radio__band', { 'aria-hidden': 'true', hidden: '' });
    this.copy = el('div', 'lg-radio__list lg-radio__copy');
    this.band.append(this.copy);
    this.inputs = this.options.map(option => {
      const label = el('label', 'lg-radio__row lg-contour');
      const input = el('input', 'lg-native-choice', { type: 'radio', value: option.value });
      const text = el('span');
      text.textContent = option.label;
      label.append(input, text);
      const copy = el('span', 'lg-radio__row');
      copy.append(text.cloneNode(true));
      this.copy.append(copy);
      this.list.append(label);
      input.addEventListener('input', () => {
        for (const other of this.inputs) if (other !== input) other.checked = false;
        this.sync();
      });
      input.addEventListener('keydown', e => {
        if (e.altKey || e.metaKey || e.ctrlKey) return;
        const enabled = this.inputs.filter(i => !i.matches(':disabled'));
        const i = enabled.indexOf(input), n = enabled.length;
        const dir = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
        const next = { ArrowUp: i-1, ArrowDown: i+1, ArrowLeft: i-dir, ArrowRight: i+dir, Home: 0, End: n-1 }[e.key];
        if (!n || typeof next !== 'number') return;
        e.preventDefault();
        const target = enabled[(next+n)%n];
        target.focus();
        target.click();
      });
      return input;
    });
    this.list.append(this.band);
    this.replaceChildren(this.list);
    this.surface = new Surface(this, { bleed: 4, optics: optics(this, { refraction: 9, blur: 5 }) });
    this.motion = createSpring(0, (y, velocity) => {
      if (!this.lens || !this.rect) return;
      const { width, height, total } = this.rect;
      const stretch = Math.min(10, Math.abs(velocity) * .008);
      const h = height + stretch, top = y - stretch / 2;
      positionFrame(this.band, 0, top, width, h, width, total);
      this.lens.update({ hidden: false, x: 0, y: top, width, height: h, mapWidth: width, mapHeight: height });
    }, { stiffness: 410, damping: 30 });
    this.press = pressSpring(this.list, v => this.band.style.scale = String(1 - v * .025));
    for (const key of choiceAttrs) this.attributeChangedCallback(key);
    this.reset = e => {
      if (this.inputs[0]?.form === e.target) queueMicrotask(() => { if (!e.defaultPrevented) this.sync(true); });
    };
  }
  attributeChangedCallback(key) {
    if (!this.inputs) return;
    if (key === 'label') {
      if (this.hasAttribute(key)) this.setAttribute('aria-label', this.getAttribute(key));
      else if (this.lastLabel === this.getAttribute('aria-label')) this.removeAttribute('aria-label');
      this.lastLabel = this.getAttribute(key);
    }
    if (key === 'aria-label' || key === 'label') return;
    const selected = this.hasAttribute('value') ? this.inputs.findIndex(i => i.value === this.getAttribute('value'))
      : this.options.findIndex(o => o.defaultSelected);
    this.inputs.forEach((input, i) => {
      if (key === 'value') input.defaultChecked = input.checked = i === selected;
      else if (key === 'disabled') input.disabled = this.disabled || this.options[i].disabled;
      else if (key !== 'required') copyAttribute(this, input, key);
    });
    this.sync(true);
  }
  sync(immediate = false) {
    const current = this.inputs.find(i => i.checked);
    const first = this.inputs.find(i => !i.disabled);
    const active = current && !current.disabled ? current : first;
    for (const input of this.inputs) {
      input.tabIndex = active === input ? 0 : -1;
      // Browsers treat nameless radios as independent validation groups.
      input.required = this.hasAttribute('required') && (!!input.name || input === active);
    }
    if (!this.lens) return;
    const row = current?.parentElement;
    if (!row || !row.offsetWidth) {
      this.band.hidden = true;
      this.lens.update({ hidden: true });
      this.motion.stop();
      return;
    }
    const start = this.band.hidden;
    this.band.hidden = false;
    this.rect = { width: row.offsetWidth, height: row.offsetHeight, total: this.list.clientHeight };
    this.motion.set(row.offsetTop, { immediate: immediate || start });
  }
  attach() {
    this.surface.attach();
    this.lens = framedGlass(this.copy, { cornerFrame: this.band, refraction: 7, bezel: .55, chroma: .05, specular: .62 });
    this.resize = new ResizeObserver(() => this.sync(true));
    this.resize.observe(this.list);
    for (const input of this.inputs) this.resize.observe(input.parentElement);
    this.sync(true);
    document.addEventListener('reset', this.reset, true);
  }
  detach() {
    this.resize.disconnect();
    this.motion.stop();
    this.press.set(0, { immediate: true });
    this.lens.destroy();
    this.lens = null;
    this.surface.detach();
    document.removeEventListener('reset', this.reset, true);
  }
}

class LgTooltip extends LgElement {
  get open() { return !!this.session; }
  build() {
    this.trigger = this.querySelector(':scope > [slot=trigger]');
    this.trigger?.remove();
    this.tip = el('div', 'lg-tip lg-contour', { id: 'lg-tip-' + ++overlayId, role: 'tooltip', hidden: '' });
    if (this.tip.showPopover) this.tip.setAttribute('popover', 'manual');
    const text = el('span', 'lg-tip__text');
    text.append(...this.childNodes);
    this.tip.append(text);
    if (this.trigger) this.append(this.trigger);
    this.append(this.tip);
    this.surface = new Surface(this.tip, { owner: this, bleed: 0, optics: optics(this, { blur: 8, refraction: 10 }) });
  }
  attach() {
    const selector = this.getAttribute('trigger');
    const anchor = this.anchor = selector ? document.querySelector(selector) : this.trigger;
    if (!anchor) return;
    if (anchor === this.trigger && anchor.localName === 'button' && !anchor.hasAttribute('type')) anchor.type = 'button';
    const described = anchor.getAttribute('aria-describedby');
    anchor.setAttribute('aria-describedby', [described, this.tip.id].filter(Boolean).join(' '));
    const { signal } = this.events = new AbortController();
    const schedule = delay => {
      clearTimeout(this.timer);
      if (!this.open) this.timer = setTimeout(() => this.show(), delay);
    };
    const point = e => {
      this.pointer = { x: e.clientX, y: e.clientY };
      if (this.open && !this.frame) this.frame = requestAnimationFrame(() => this.layout());
    };
    anchor.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch') return;
      point(e);
      schedule(Number(this.getAttribute('delay') ?? 300));
    }, { signal });
    anchor.addEventListener('pointermove', e => {
      if (e.pointerType !== 'touch') point(e);
      else if (this.pointer && Math.hypot(e.clientX - this.pointer.x, e.clientY - this.pointer.y) > 9) this.close();
    }, { signal });
    anchor.addEventListener('pointerleave', () => {
      this.pointer = null;
      if (anchor.matches(':focus-visible')) this.layout();
      else this.close();
    }, { signal });
    anchor.addEventListener('focus', () => {
      if (anchor.matches(':focus-visible')) { this.pointer = null; this.show(); }
    }, { signal });
    anchor.addEventListener('blur', () => this.close(), { signal });
    anchor.addEventListener('pointerdown', e => {
      this.close();
      if (e.pointerType !== 'touch' || !e.isPrimary) return;
      point(e);
      schedule(500);
    }, { signal });
    for (const type of ['pointerup', 'pointercancel']) anchor.addEventListener(type, e => {
      if (e.pointerType === 'touch') this.close();
    }, { signal });
  }
  show() {
    clearTimeout(this.timer);
    if (this.open || !this.anchor?.isConnected || !this.isConnected) return;
    const { signal } = this.session = new AbortController();
    this.tip.hidden = false;
    this.tip.showPopover?.();
    this.layout();
    this.surface.attach();
    this.surface.update();
    const resize = new ResizeObserver(() => this.layout());
    resize.observe(this.anchor);
    resize.observe(this.tip);
    signal.addEventListener('abort', () => resize.disconnect());
    window.addEventListener('resize', () => this.layout(), { signal });
    window.addEventListener('scroll', () => this.pointer ? this.close() : this.layout(), { capture: true, signal });
    window.addEventListener('blur', () => this.close(), { signal });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') this.close(); }, { signal });
    if (!reducedMotion.matches) this.animation = this.tip.animate([
      { scale: '.78', opacity: 0 }, { scale: '1.04', opacity: 1, offset: .7 }, { scale: '1', opacity: 1 },
    ], { duration: 225, easing: 'ease-out' });
    this.dispatchEvent(new CustomEvent('open', { bubbles: true }));
  }
  layout() {
    this.frame = 0;
    if (!this.open) return;
    if (!this.anchor.isConnected) return this.close();
    const a = this.anchor.getBoundingClientRect();
    const x = this.pointer?.x ?? a.left + a.width / 2;
    // Keep a compact trigger entirely visible. Over a large target the
    // tooltip follows both coordinates instead of jumping to the far edge.
    const y = a.height > 72 ? this.pointer?.y : null;
    const top = y ?? a.top;
    const bottom = y ?? a.bottom;
    const { offsetWidth: w, offsetHeight: h } = this.tip;
    const above = top > h + 22 || top > innerHeight - bottom;
    this.tip.style.left = clamp(x - w/2, 8, document.documentElement.clientWidth - w - 8) + 'px';
    this.tip.style.top = clamp(above ? top - h - 14 : bottom + 14, 8, innerHeight - h - 8) + 'px';
    this.tip.style.transformOrigin = above ? 'bottom' : 'top';
    if (this.surface.mode === 'copy') this.surface.update();
  }
  close() {
    clearTimeout(this.timer);
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.pointer = null;
    if (!this.open) return;
    this.session.abort();
    this.session = null;
    this.animation?.cancel();
    if (this.tip.hidePopover && this.tip.matches(':popover-open')) this.tip.hidePopover();
    this.tip.hidden = true;
    this.surface.detach();
    this.dispatchEvent(new CustomEvent('close', { bubbles: true }));
  }
  detach() {
    this.close();
    this.events?.abort();
    if (!this.anchor) return;
    const ids = (this.anchor.getAttribute('aria-describedby') || '').split(/\s+/).filter(id => id && id !== this.tip.id);
    if (ids.length) this.anchor.setAttribute('aria-describedby', ids.join(' '));
    else this.anchor.removeAttribute('aria-describedby');
    this.anchor = null;
  }
}

class LgSpinner extends LgElement {
  static observedAttributes = ['label', 'size'];
  build() {
    if (!this.hasAttribute('role')) this.setAttribute('role', 'status');
    this.ring = el('span', 'lg-spinner__ring', { 'aria-hidden': 'true' });
    this.status = el('span', 'lg-task__status');
    this.append(this.ring, this.status);
    this.surface = new Surface(this, { bleed: 2, optics: optics(this, { blur: 4, refraction: 9, bezel: .7, specular: .9 }) });
    this.attributeChangedCallback();
  }
  attributeChangedCallback() {
    if (!this.ring) return;
    this.status.textContent = this.getAttribute('label') || this.getAttribute('aria-label') || 'Loading';
    const size = Number(this.getAttribute('size'));
    if (Number.isFinite(size) && size > 0) this.style.setProperty('--lg-spinner-size', size + 'px');
    else this.style.removeProperty('--lg-spinner-size');
  }
  attach() { this.surface.attach(); }
  detach() { this.surface.detach(); }
}

// Keep the accessible text separate from the two glyphs that cross during a
// roll. Match columns from the right so carrying 99 to 100 shifts no units.
class RollingNumber extends LgElement {
  static observedAttributes = ['value', 'digits', 'max', 'lang', 'label', 'dot', 'hide-zero'];
  get value() {
    const value = Number(this.getAttribute('value') ?? this.initial);
    return Number.isFinite(value) ? value : 0;
  }
  set value(value) { this.setAttribute('value', value); }
  build() {
    this.initial = this.textContent.trim();
    this.output = el('span', 'lg-roll', { 'aria-hidden': 'true', dir: 'ltr' });
    this.status = el('span', 'lg-task__status', { role: 'status', 'aria-atomic': 'true' });
    this.replaceChildren(this.output, this.status);
    this.surface = new Surface(this, { bleed: 3, optics: optics(this, { blur: 5, refraction: 9, bezel: .45 }) });
    this.effects = [];
    this.sync(false);
  }
  attributeChangedCallback(name) {
    if (this.output) this.sync(name === 'value' && this.isConnected && !reducedMotion.matches);
  }
  sync(animate) {
    this.cancel();
    const value = this.value;
    const digits = clamp(Math.trunc(Number(this.getAttribute('digits')) || 0), 0, 10);
    const lang = this.closest('[lang]')?.lang || undefined;
    const key = [lang, digits].join('/');
    if (key !== this.formatKey) {
      const format = { minimumFractionDigits: digits, maximumFractionDigits: digits };
      try { this.formatter = new Intl.NumberFormat(lang, format); }
      catch { this.formatter = new Intl.NumberFormat(undefined, format); }
      this.formatKey = key;
    }
    const literal = this.badge && !this.hasAttribute('value') && !Number.isFinite(Number(this.initial));
    const dot = this.badge && this.hasAttribute('dot');
    const full = literal ? this.initial : this.formatter.format(value);
    const max = Number(this.getAttribute('max'));
    const capped = this.badge && !literal && this.hasAttribute('max') && max >= 0 && value > max;
    const text = dot ? '' : capped ? this.formatter.format(max) + '+' : full;
    const label = this.getAttribute('label');
    this.toggleAttribute('data-zero', !literal && value === 0);
    this.status.textContent = [label, dot ? '' : full].filter(Boolean).join(' ');
    const prev = Array.from(this.previousText ?? '');
    const next = Array.from(text);
    const direction = value < this.previousValue ? -1 : 1;
    this.previousText = text;
    this.previousValue = value;
    this.output.replaceChildren();
    next.forEach((glyph, index) => {
      const cell = el('span', 'lg-roll__cell');
      const digit = el('span');
      digit.textContent = glyph;
      cell.append(digit);
      this.output.append(cell);
      const old = prev[index + prev.length - next.length];
      if (!animate || old === glyph) return;
      const frames = (start, end) => [{ transform: 'translateY(' + start + '%)' }, { transform: 'translateY(' + end + '%)' }];
      const timing = { duration: 310, easing: 'cubic-bezier(.18,.82,.24,1.08)' };
      this.effects.push(digit.animate(frames(100 * direction, 0), timing));
      if (old != null) {
        const departing = el('span', 'lg-roll__old');
        departing.textContent = old;
        cell.append(departing);
        const out = departing.animate(frames(0, -100 * direction), timing);
        out.onfinish = () => departing.remove();
        this.effects.push(out);
      }
    });
    if (animate && this.badge && this.effects.length) {
      this.effects.push(this.animate([{ scale: '.9' }, { scale: '1.09', offset: .45 }, { scale: '1' }], { duration: 260 }));
    }
  }
  cancel() {
    for (const effect of this.effects) effect.cancel();
    this.effects.length = 0;
    this.output.querySelectorAll('.lg-roll__old').forEach(el => el.remove());
  }
  attach() {
    this.surface.attach();
    if (!this.badge) this.lens = createGlass(this.output, { fit: true, refraction: 2.5, bezel: .42, radius: 0, specular: .14, chroma: 0 });
  }
  detach() {
    this.cancel();
    this.lens?.destroy();
    this.surface.detach();
  }
}

class LgCounter extends RollingNumber {
  increment(by = 1) {
    if (Number.isFinite(by)) this.value = Number((this.value + by).toFixed(10));
    return this.value;
  }
}

class LgBadge extends RollingNumber {
  badge = true;
  get dot() { return this.hasAttribute('dot'); }
  set dot(on) { this.toggleAttribute('dot', on); }
}

function actionItems(root) {
  return [...root.querySelectorAll(':scope > button, :scope > a[href]')];
}
function prepareActions(root) {
  for (const item of actionItems(root)) {
    if (item.localName === 'button' && !item.hasAttribute('type')) item.type = 'button';
  }
}
function enabledAction(item) {
  return !item.matches(':disabled,[aria-disabled=true],[hidden]') && item.getClientRects().length;
}
function actionValue(item) {
  return item.getAttribute('value') ?? item.getAttribute('href') ?? (item.querySelector('.lg-side__text') ?? item).textContent.trim();
}
function emitSelection(host, item) {
  host.dispatchEvent(new CustomEvent('select', { bubbles: true, detail: { item, value: actionValue(item) } }));
}
function navigateActions(e, items, vertical) {
  if (e.altKey || e.metaKey || e.ctrlKey || e.defaultPrevented) return;
  const current = items.indexOf(e.target);
  if (current < 0) return;
  const dir = getComputedStyle(e.target).direction === 'rtl' ? -1 : 1;
  const next = { Home: 0, End: items.length - 1,
    ...(vertical ? { ArrowDown: current+1, ArrowUp: current-1 }
      : { ArrowRight: current+dir, ArrowLeft: current-dir }) }[e.key];
  if (typeof next !== 'number') return;
  e.preventDefault();
  items[(next + items.length) % items.length].focus();
}

// Reconcile authored actions without replacing focused nodes or reattaching
// unchanged glass layers. Both direct additions and edits in the list work.
function watchActions(host, list, except) {
  let focused;
  const focus = e => { focused = e.target.closest('button,a'); };
  list.addEventListener('focusin', focus);
  const observer = new MutationObserver(records => {
    if (!records.some(r => r.target === host || r.target === list || r.target.parentElement === list ||
      r.target.closest?.('.lg-side__text,.lg-dial__text'))) return;
    refresh();
  });
  function refresh() {
    observer.disconnect();
    const before = host.items.indexOf(focused);
    const leading = [];
    for (const item of actionItems(host)) {
      if (item === except) continue;
      if (item.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING) leading.push(item);
      else list.append(item);
    }
    if (leading.length) list.prepend(...leading);
    host.refresh();
    if (before >= 0 && (!host.items.includes(focused) || focused.disabled || focused.hidden) &&
        (document.activeElement === document.body || document.activeElement === focused)) {
      const items = host.items.filter(enabledAction);
      (items[Math.min(before, items.length-1)] ?? except ?? host.handle)?.focus({preventScroll:true});
    }
    observer.observe(host, {childList:true,subtree:true,attributes:true,attributeFilter:['disabled','hidden','value','href']});
  }
  refresh();
  return () => {
    observer.disconnect();
    list.removeEventListener('focusin', focus);
  };
}

// A drag only previews actions until release. Keep ordinary taps and keyboard
// activation native, and never let a cancelled drag synthesize a second click.
function scrubActions(host, down, items, stop, signal) {
  const controller = new AbortController();
  const options = {signal:controller.signal, capture:true};
  let preview, moved = false;
  function cancel() {
    preview?.removeAttribute('data-lg-preview');
    controller.abort();
    signal?.removeEventListener('abort', cancel);
  }
  function hit(e) {
    const el = document.elementFromPoint(e.clientX,e.clientY)?.closest('button,a');
    return items().includes(el) && enabledAction(el) ? el : null;
  }
  window.addEventListener('pointermove', e => {
    if (down.pointerId !== e.pointerId || (!moved && Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)<6)) return;
    moved = true;
    preview?.removeAttribute('data-lg-preview');
    preview = hit(e);
    preview?.setAttribute('data-lg-preview','');
    if (preview) preview.focus({preventScroll:true});
  }, options);
  function end(e) {
    if (e.pointerId != null && e.pointerId !== down.pointerId) return;
    const target = moved && e.type === 'pointerup' && hit(e);
    cancel();
    if (moved) {
      const suppress = click => {
        if (!click.detail) return;
        click.preventDefault();
        click.stopImmediatePropagation();
      };
      host.addEventListener('click',suppress,true);
      setTimeout(() => host.removeEventListener('click',suppress,true),0);
      if (target) target.click();
      else stop?.();
    }
  }
  for (const name of ['pointerup','pointercancel']) window.addEventListener(name,end,options);
  window.addEventListener('blur',end,{signal:controller.signal});
  window.addEventListener('keydown',e => { if (e.key === 'Escape') end(e); },options);
  signal?.addEventListener('abort',cancel,{once:true});
  return cancel;
}

class LgToolbar extends LgElement {
  static observedAttributes = ['expanded', 'label', 'expand-label'];
  get expanded() { return this.hasAttribute('expanded'); }
  set expanded(on) { this.toggleAttribute('expanded', on); }
  toggle() { this.expanded = !this.expanded; }
  build() {
    this.setAttribute('role', 'toolbar');
    this.more = el('button', 'lg-tools__more lg-contour', { type: 'button' });
    this.more.textContent = '…';
    this.append(this.more);
    this.surface = new Surface(this, { bleed: 4, optics: optics(this, { blur: 7, refraction: 13 }) });
    this.more.addEventListener('click', () => this.toggle());
    this.addEventListener('pointerdown', e => {
      if (!this.hasAttribute('drag-select') || e.button || !e.isPrimary || !e.target.closest('button,a')) return;
      this.stopScrub?.();
      this.stopScrub = scrubActions(this,e,() => actionItems(this));
    });
    this.addEventListener('click', e => {
      const item = e.target.closest('button,a');
      if (!item || item.parentElement !== this || item === this.more) return;
      if (!enabledAction(item)) return e.preventDefault();
      emitSelection(this, item);
    });
    this.addEventListener('focusin', e => this.rove(e.target));
    this.addEventListener('keydown', e => {
      if (e.key === 'Escape' && this.expanded) {
        e.preventDefault();
        this.expanded = false;
        this.more.focus();
      } else navigateActions(e, actionItems(this).filter(enabledAction), false);
    });
    this.refresh();
  }
  rove(active) {
    const actions = actionItems(this);
    const items = actions.filter(enabledAction);
    const target = items.includes(active) ? active : items.find(item => item.tabIndex === 0) || items[0];
    for (const item of actions) item.tabIndex = item === target ? 0 : -1;
  }
  refresh() {
    prepareActions(this);
    const items = actionItems(this);
    this.more.hidden = !items.some(item => item.hasAttribute('data-extra') && !item.hidden);
    this.more.setAttribute('aria-label', this.getAttribute('expand-label') || 'More actions');
    this.more.setAttribute('aria-expanded', String(this.expanded));
    if (this.hasAttribute('label')) this.setAttribute('aria-label', this.getAttribute('label'));
    this.rove(document.activeElement);
  }
  attributeChangedCallback(key) {
    if (!this.more) return;
    if (!this.expanded && document.activeElement?.matches('[data-extra]') && this.contains(document.activeElement)) this.more.focus();
    this.refresh();
    if (key !== 'expanded' || !this.isConnected) return;
    for (const animation of this.effects ?? []) animation.cancel();
    this.effects = [];
    if (!reducedMotion.matches) {
      const toggle = this.more.getBoundingClientRect();
      const visible = this.expanded ? actionItems(this).filter(i => i.hasAttribute('data-extra') && enabledAction(i)) : [this.more];
      for (const item of visible) {
        const box = item.getBoundingClientRect();
        this.effects.push(item.animate([
          { transform: 'translateX(' + (toggle.left - box.left) + 'px) scale(.6)', opacity: .25 },
          { transform: 'none', opacity: 1 },
        ], { duration: 280, easing: 'cubic-bezier(.18,.8,.28,1.15)' }));
      }
    }
    this.dispatchEvent(new CustomEvent('toggle', { bubbles: true, detail: { expanded: this.expanded } }));
  }
  attach() {
    this.surface.attach();
    this.refresh();
    this.watch = new MutationObserver(records => {
      if (records.some(r => r.target === this || (r.target.parentElement === this && r.target !== this.more))) this.refresh();
    });
    this.watch.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-extra','disabled','hidden','aria-disabled'] });
  }
  detach() {
    this.stopScrub?.();
    this.watch.disconnect();
    for (const animation of this.effects ?? []) animation.cancel();
    this.surface.detach();
  }
}

class LgSidebar extends LgElement {
  static observedAttributes = ['collapsed', 'value', 'label', 'collapse-label'];
  get collapsed() { return this.hasAttribute('collapsed'); }
  set collapsed(on) { this.toggleAttribute('collapsed', on); }
  get value() { return this.getAttribute('value'); }
  set value(v) { if (v == null) this.removeAttribute('value'); else this.setAttribute('value', v); }
  toggle() { this.collapsed = !this.collapsed; }
  build() {
    this.setAttribute('role', 'navigation');
    this.list = el('lg-scroll-area', 'lg-side__list', { id: 'lg-side-' + ++overlayId, tabindex: '-1' });
    this.list.append(...this.childNodes);
    this.header = el('div', 'lg-side__header');
    this.headingNode = el('span', 'lg-side__title', { 'aria-hidden': 'true' });
    this.handle = el('button', 'lg-side__handle lg-contour', { type: 'button', 'aria-controls': this.list.id });
    this.handle.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 4H21V20H3ZM10 4V20M6 8H7M6 12H7"/></svg>';
    this.header.append(this.handle, this.headingNode);
    this.append(this.header, this.list);
    this.items = [];
    this.list.addEventListener('click', e => {
      const item = e.target.closest('button,a');
      if (!this.items.includes(item)) return;
      if (!enabledAction(item)) return e.preventDefault();
      if (this.value === actionValue(item)) return;
      this.value = actionValue(item);
      this.dispatchEvent(new Event('change', { bubbles: true }));
    });
    this.surface = new Surface(this, { bleed: 0, optics: optics(this, { blur: 12, refraction: 15, bezel: .22 }) });
    this.handle.addEventListener('click', () => this.toggle());
    this.list.addEventListener('keydown', e => navigateActions(e, this.items.filter(enabledAction), true));
  }
  refresh() {
    prepareActions(this.list);
    const old = this.items;
    this.items = actionItems(this.list);
    for (const item of this.items) {
      let text = item.querySelector(':scope > .lg-side__text');
      let glyph = item.querySelector(':scope > .lg-side__icon');
      if (!text || !glyph) {
        const icon = item.querySelector(':scope > svg,:scope > img,:scope > [slot=icon]');
        icon?.remove();
        text = el('span', 'lg-side__text');
        text.append(...item.childNodes);
        glyph = el('span', 'lg-side__icon', { 'aria-hidden':'true' });
        if (icon) glyph.append(icon);
        item.append(glyph,text);
      }
      if (!glyph.firstElementChild) glyph.textContent = Array.from(text.textContent.trim())[0] || '·';
    }
    const active = this.items.find(item => item.getAttribute('aria-current') === 'page');
    if (!active && old.some(item => item.getAttribute('aria-current') === 'page') &&
        !this.items.some(item => actionValue(item) === this.value)) this.value = null;
    if (this.value == null && active) this.value = actionValue(active);
    this.sync();
  }
  sync() {
    const label = this.getAttribute('label');
    if (label) this.setAttribute('aria-label', label);
    this.headingNode.textContent = label ?? '';
    this.handle.setAttribute('aria-label', this.getAttribute('collapse-label') || 'Toggle sidebar');
    this.handle.setAttribute('aria-expanded', String(!this.collapsed));
    for (const item of this.items) {
      if (actionValue(item) === this.value) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    }
  }
  attributeChangedCallback(key) {
    if (!this.items) return;
    this.sync();
    if (key === 'collapsed' && this.isConnected)
      this.dispatchEvent(new CustomEvent('toggle', { bubbles: true, detail: { collapsed: this.collapsed } }));
  }
  attach() {
    this.surface.attach();
    this.unwatchItems = watchActions(this, this.list);
  }
  detach() { this.unwatchItems(); this.surface.detach(); }
}

class LgSpeedDial extends LgElement {
  static observedAttributes = ['open', 'disabled', 'label'];
  get open() { return !!this.session; }
  set open(on) { this.toggleAttribute('open', on); }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled', on); }
  toggle() { if (this.open) this.close(); else this.show(); }
  build() {
    const trigger = this.trigger = this.querySelector(':scope > button[slot=trigger]') ?? el('button');
    trigger.remove();
    trigger.type = 'button';
    trigger.classList.add('lg-dial__trigger', 'lg-contour');
    if (!trigger.childNodes.length) {
      const plus = el('span', 'lg-dial__plus', { 'aria-hidden': 'true' });
      plus.textContent = '+';
      trigger.append(plus);
    }
    const menu = this.menu = el('div', 'lg-dial__menu', { id: 'lg-dial-' + ++overlayId, role: 'menu', hidden: '' });
    if (menu.showPopover) menu.setAttribute('popover', 'manual');
    menu.append(...this.childNodes);
    this.items = [];
    this.faces = [];
    menu.addEventListener('click', e => {
      const item = e.target.closest('button,a');
      if (!this.items.includes(item)) return;
      if (!enabledAction(item)) return e.preventDefault();
      this.close();
      emitSelection(this,item);
    });
    trigger.setAttribute('aria-haspopup', 'menu');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', menu.id);
    this.append(trigger, menu);
    this.surface = new Surface(this, { bleed: 4, optics: optics(this, { refraction: 12, blur: 5 }) });
    pressLight(trigger, this.surface.tint);
    trigger.addEventListener('click', () => this.toggle());
    trigger.addEventListener('keydown', e => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      this.show();
    });
    menu.addEventListener('keydown', e => {
      if (e.key === 'Tab') return this.close();
      const enabled = this.items.filter(enabledAction);
      navigateActions(e, this.above ? enabled.reverse() : enabled, true);
    });
    this.effects = [];
    this.configure();
  }
  refresh() {
    const existing = new Map(this.faces.map(face => [face.host,face]));
    prepareActions(this.menu);
    this.items = actionItems(this.menu);
    this.faces = this.items.map(item => {
      const face = existing.get(item);
      if (face && item.contains(face.root) && item.querySelector('.lg-dial__text')) {
        existing.delete(item);
        return face;
      }
      item.setAttribute('role','menuitem');
      item.tabIndex = -1;
      item.classList.add('lg-contour');
      item.querySelector(':scope > .lg-surface')?.remove();
      const text = el('span','lg-dial__text');
      text.append(...item.childNodes);
      item.append(text);
      return new Surface(item, { owner:this, bleed:0, optics:optics(this, { blur:9, refraction:10 }) });
    });
    for (const face of existing.values()) {
      if (face.mode) face.detach();
      face.root.remove();
      const text = face.host.querySelector(':scope > .lg-dial__text');
      if (text && !this.items.includes(face.host)) text.replaceWith(...text.childNodes);
    }
    this.configure();
    if (this.open && this.trigger.disabled) this.close();
    if (this.open) {
      this.faces.forEach(face => { if (!face.mode) face.attach(); });
      this.layout();
    }
  }
  configure() {
    const label = this.getAttribute('label') || this.trigger.getAttribute('aria-label') || (this.trigger.querySelector('.lg-dial__plus') ? 'Actions' : this.trigger.textContent.trim());
    this.trigger.setAttribute('aria-label', label);
    this.menu.setAttribute('aria-label', label);
    this.trigger.disabled = this.disabled || !this.items.some(i => !i.matches(':disabled,[hidden],[aria-disabled=true]'));
  }
  attributeChangedCallback(key) {
    if (!this.menu || !this.isConnected) return;
    if (key !== 'open') this.configure();
    if (this.hasAttribute('open') && !this.trigger.disabled) this.show();
    else this.close();
  }
  layout() {
    if (!this.open) return;
    const a = this.trigger.getBoundingClientRect();
    const menu = this.menu;
    const vw = document.documentElement.clientWidth;
    const vh = window.visualViewport?.height ?? window.innerHeight;
    const up = a.top - 20, down = vh - a.bottom - 20;
    this.above = up >= menu.scrollHeight || up > down;
    menu.toggleAttribute('data-above', this.above);
    const limit = Math.max(44, this.above ? up : down);
    menu.style.maxHeight = limit + 'px';
    menu.toggleAttribute('data-scroll', menu.scrollHeight > limit);
    const x = a.left + (a.width-menu.offsetWidth)/2;
    const y = this.above ? a.top-menu.offsetHeight-10 : a.bottom+10;
    menu.style.left = clamp(x, 8, vw-menu.offsetWidth-8) + 'px';
    menu.style.top = clamp(y, 8, vh-menu.offsetHeight-8) + 'px';
    for (const face of this.faces) if (face.mode === 'copy') face.update();
  }
  show() {
    if (this.open || !this.isConnected || this.trigger.disabled) return;
    const { signal } = this.session = new AbortController();
    this.setAttribute('open', '');
    this.trigger.setAttribute('aria-expanded', 'true');
    this.menu.hidden = false;
    this.menu.showPopover?.();
    this.layout();
    this.faces.forEach(f => { f.attach(); f.update(); });
    const origin = this.trigger.getBoundingClientRect();
    if (!reducedMotion.matches) this.items.forEach((item, i) => {
      const box = item.getBoundingClientRect();
      const dx = origin.left-box.left + (origin.width-box.width)/2;
      const dy = origin.top-box.top + (origin.height-box.height)/2;
      this.effects.push(item.animate([
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.45,.75)', opacity: 0 },
        { transform: 'scale(1.04,.96)', opacity: 1, offset: .76 },
        { transform: 'none', opacity: 1 },
      ], { duration: 290, delay: i*32, easing: 'cubic-bezier(.2,.8,.32,1)', fill: 'backwards' }));
    });
    const outside = e => { if (!this.contains(e.target)) this.close(false); };
    document.addEventListener('pointerdown', outside, { signal, capture: true });
    document.addEventListener('focusin', outside, { signal });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      this.close();
    }, { signal, capture: true });
    window.addEventListener('resize', () => this.layout(), { signal });
    window.addEventListener('scroll', e => { if (e.target !== this.menu) this.layout(); }, { signal, capture: true, passive: true });
    const resize = new ResizeObserver(() => this.layout());
    resize.observe(this.trigger);
    resize.observe(this.menu);
    signal.addEventListener('abort', () => resize.disconnect());
    this.items.find(enabledAction)?.focus({ preventScroll: true });
    this.dispatchEvent(new CustomEvent('open', { bubbles: true }));
  }
  close(restore = true) {
    if (!this.open) return;
    this.session.abort();
    this.session = null;
    this.removeAttribute('open');
    this.trigger.setAttribute('aria-expanded', 'false');
    this.effects.forEach(effect => effect.cancel());
    this.effects = [];
    this.faces.forEach(face => face.detach());
    if (this.menu.hidePopover && this.menu.matches(':popover-open')) this.menu.hidePopover();
    this.menu.hidden = true;
    if (restore && this.isConnected) this.trigger.focus({ preventScroll: true });
    this.dispatchEvent(new CustomEvent('close', { bubbles: true }));
  }
  attach() {
    this.surface.attach();
    this.unwatchItems = watchActions(this, this.menu, this.trigger);
    if (this.hasAttribute('open')) this.show();
  }
  detach() {
    this.unwatchItems();
    this.close(false);
    this.surface.detach();
  }
}

// The displacement map also serves as the decorative layer's alpha mask.
// Siblings stay in normal flow, so the glass bridge cannot intercept input.
class LgGlassGroup extends LgElement {
  static observedAttributes = ['gap', 'merge-distance', 'radius', 'cutout'];
  get mergeDistance() {
    const n = Number(this.getAttribute('merge-distance') ?? 16);
    return Number.isFinite(n) ? Math.max(0, n) : 16;
  }
  set mergeDistance(px) { this.setAttribute('merge-distance', px); }
  build() {
    this.surface = new Surface(this, { bleed: 0, radius: 0,
      optics: optics(this, { refraction: 10, blur: 3, specular: .75, bezel: .42, quality: 'auto' }) });
    this.surface.optics.maskTarget = this.surface.root;
    if (this.hasAttribute('cutout')) applyCutout(this);
    this.surface.optics.suspended = () => this.surface.offscreen;
    this.surface.modeChanged = () => { this.geometry = null; this.schedule(); };
    this.surface.visibilityChanged = visible => {
      if (visible) { this.geometry = null; this.refresh(); }
      else this.clearBounds();
    };
    this.tracked = new Set();
    this.fences = new Map();
    this.animationStart = e => {
      if (e.target.parentElement === this && e.target !== this.surface.root) this.schedule();
    };
    this.schedule = () => {
      if (!this.frame && this.isConnected && !this.surface.offscreen) this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        this.refresh();
      });
    };
    this.watchItems = () => {
      this.clearBounds();
      this.resize.disconnect();
      this.resize.observe(this);
      for (const child of this.children) {
        if (child !== this.surface.root) this.resize.observe(child);
      }
      this.schedule();
    };
  }
  attributeChangedCallback(key) {
    if (key === 'cutout' && this.surface) applyCutout(this);
    if (key === 'gap') {
      const gap = Number(this.getAttribute(key));
      if (this.hasAttribute(key) && Number.isFinite(gap)) this.style.setProperty('--lg-group-gap', Math.max(0, gap) + 'px');
      else this.style.removeProperty('--lg-group-gap');
    }
    this.schedule?.();
  }
  track(animation) {
    if (!this.tracked.has(animation)) {
      this.tracked.add(animation);
      const done = () => { this.tracked.delete(animation); this.schedule(); };
      animation.finished.then(done,done);
    }
    this.schedule();
    return animation;
  }
  clearBounds() {
    for (const observer of this.fences.values()) observer.disconnect();
    this.fences.clear();
  }
  // ResizeObserver excludes transforms. A tight intersection root wakes an
  // idle group for compositor-only translation, even for a paused WAAPI seek.
  watchPosition(child, rect, host) {
    if (typeof IntersectionObserver === 'undefined' || this.fences.has(child) ||
        rect.width < 2 || rect.height < 2 || child.hasAttribute('hidden')) return;
    const margins = [host.top-rect.top,rect.right-host.right,rect.bottom-host.bottom,host.left-rect.left];
    const rootMargin = margins.map(n => Math.ceil(n+1) + 'px').join(' ');
    const observer = new IntersectionObserver(entries => {
      if (this.fences.get(child) !== observer || entries.at(-1).intersectionRatio >= .999) return;
      const current = entries.at(-1).boundingClientRect;
      if (Math.abs(current.left-rect.left) < .5 && Math.abs(current.top-rect.top) < .5 &&
          Math.abs(current.width-rect.width) < .5 && Math.abs(current.height-rect.height) < .5) return;
      observer.disconnect();
      this.fences.delete(child);
      this.schedule();
    }, { root: this, rootMargin, threshold: .999 });
    this.fences.set(child,observer);
    observer.observe(child);
  }
  refresh() {
    if (!this.isConnected || !this.surface?.mode || this.surface.offscreen) return;
    const host = this.getBoundingClientRect();
    const width = this.offsetWidth, height = this.offsetHeight;
    if (!width || !height || !host.width || !host.height) return;
    const transforms = new Map();
    const group = localBox(this,transforms,host);
    if (!group) return;
    const local = group.matrix.inverse();
    const round = n => Math.round(n * 2) / 2;
    const contours = [];
    const radius = radiusOf(this, 20);
    const running = a => a.playState === 'running' || a.pending;
    let moving = [...this.tracked].some(running);
    const bounds = [];
    for (const child of this.children) {
      if (child === this.surface.root || child.hidden) continue;
      const box = child.getBoundingClientRect();
      if (!box.width || !box.height) continue;
      if (child.getAnimations?.().some(a => running(a) && a.effect?.getKeyframes?.().some(frame =>
        'transform' in frame || 'scale' in frame || 'translate' in frame || 'rotate' in frame))) moving = true;
      bounds.push([child,box]);
      const shape = localBox(child,transforms,box);
      if (!shape) continue;
      const transform = affine(local.multiply(shape.matrix));
      const [a,b,c,d,x,y] = transform;
      if (b || c || a !== 1 || d !== 1) {
        contours.push({ x:0, y:0, width:shape.width, height:shape.height, radius, transform });
      } else {
        contours.push({ x:round(x), y:round(y), width:round(shape.width*a), height:round(shape.height*d), radius });
      }
    }
    if (moving) {
      this.clearBounds();
      this.schedule();
    } else {
      if (this.boundsWidth !== width || this.boundsHeight !== height) this.clearBounds();
      this.boundsWidth = width;
      this.boundsHeight = height;
      for (const [child,box] of bounds) this.watchPosition(child,box,host);
    }
    this.surface.root.hidden = !contours.length;
    const mergeDistance = this.mergeDistance;
    const key = JSON.stringify([width, height, contours, mergeDistance]);
    if (!contours.length || key === this.geometry) return;
    this.geometry = key;
    this.surface.update();
    if (this.surface.glass) this.surface.glass.update({ contours, mergeDistance });
    else {
      // Non-Chromium backdrop mode still needs the same continuous outline.
      const scale = Math.min(1, 1536 / Math.max(width,height), Math.sqrt(131072 / (width * height)));
      const { canvas } = renderLensMap({ width, height, contours, mergeDistance, cutouts:this.surface.optics.cutouts }, scale);
      const style = this.surface.root.style;
      style.setProperty('maskImage' in style ? 'mask-image' : '-webkit-mask-image','url("' + canvas.toDataURL() + '")');
    }
  }
  attach() {
    this.geometry = null;
    this.surface.attach();
    this.resize = new ResizeObserver(this.schedule);
    this.changes = new MutationObserver(records => {
      if (records.some(m => m.type === 'childList' && m.target === this)) this.watchItems();
      else if (records.some(m => m.target === this || (m.target.parentElement === this && m.target !== this.surface.root))) this.schedule();
    });
    this.changes.observe(this, { subtree: true, childList: true, attributes: true, attributeFilter: ['class','hidden','style'] });
    for (const name of ['transitionrun','transitionend','transitioncancel','animationstart','animationend','animationcancel'])
      this.addEventListener(name, this.animationStart);
    this.watchItems();
    this.refresh();
  }
  detach() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.changes.disconnect();
    this.resize.disconnect();
    this.clearBounds();
    this.tracked.clear();
    for (const name of ['transitionrun','transitionend','transitioncancel','animationstart','animationend','animationcancel'])
      this.removeEventListener(name, this.animationStart);
    this.surface.detach();
  }
}

// A real textarea keeps native editing, IME, form reset and validity.
class LgTextarea extends Field {
  static observedAttributes = [...fieldAttrs, 'rows', 'max-rows', 'show-count'];
  setup() {
    this.control = this.trigger = el('textarea','lg-field__text');
    const text = [...this.childNodes].filter(n => n !== this.frame);
    const initial = text.map(n => n.textContent).join('');
    text.forEach(n => n.remove());
    this.counter = el('span','lg-area__count', { 'aria-hidden':'true' });
    this.frame.append(this.control,this.counter);
    this.control.addEventListener('input', () => this.sync());
    if (initial && !this.hasAttribute('value')) this.setAttribute('value',initial);
  }
  attributeChangedCallback(name) {
    if (!this.control) return;
    if (name === 'max-rows' || name === 'rows' || name === 'show-count') this.sync();
    else super.attributeChangedCallback(name);
  }
  sync() {
    const area = this.control;
    const rows = clamp(Math.floor(Number(this.getAttribute('rows')) || 3),1,100);
    const limit = clamp(Math.floor(Number(this.getAttribute('max-rows')) || 8),rows,200);
    area.rows = rows;
    this.counter.hidden = !this.hasAttribute('show-count');
    if (!this.counter.hidden) this.counter.textContent = area.value.length + (area.maxLength >= 0 ? ' / ' + area.maxLength : '');
    if (!area.clientWidth) return;
    const line = parseFloat(getComputedStyle(area).lineHeight);
    const top = area.scrollTop;
    area.style.height = '0px';
    const height = clamp(area.scrollHeight,rows*line,limit*line);
    area.style.overflowY = area.scrollHeight > height + 1 ? 'auto' : 'hidden';
    area.style.height = height + 'px';
    if (top) area.scrollTop = top;
  }
  attach() {
    super.attach();
    let width;
    this.resize = new ResizeObserver(([entry]) => {
      if (width === entry.contentRect.width) return;
      width = entry.contentRect.width;
      this.sync();
    });
    this.resize.observe(this);
  }
  detach() {
    this.resize.disconnect();
    super.detach();
  }
}

class LgChip extends LgElement {
  static observedAttributes = ['selected','disabled','name','value','form','removable','remove-label','label'];
  get selected() { return this.control?.checked ?? this.hasAttribute('selected'); }
  set selected(on) {
    if (!this.control) return this.toggleAttribute('selected',on);
    this.control.checked = !!on;
    this.sync();
  }
  get value() { return this.getAttribute('value') ?? 'on'; }
  set value(v) { this.setAttribute('value', v); }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled',on); }
  focus(options) { this.control?.focus(options); }
  build() {
    this.classList.add('lg-contour');
    const label = el('label','lg-chip__label lg-contour');
    this.text = el('span');
    this.text.append(...this.childNodes);
    this.control = el('input','lg-task__status',{type:'checkbox'});
    const check = el('span','lg-chip__check',{'aria-hidden':'true'});
    check.innerHTML = icon('check');
    label.append(this.control, check, this.text);
    this.dismiss = el('button','lg-chip__remove lg-contour',{type:'button'});
    this.dismiss.innerHTML = icon('clear');
    this.append(label,this.dismiss);
    this.surface = new Surface(this,{bleed:3,optics:optics(this,{blur:5,refraction:8})});
    this.control.addEventListener('input',() => this.sync());
    this.control.addEventListener('change',() => this.sync());
    this.control.addEventListener('keydown',e => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        if (!this.dismiss.hidden) this.dismiss.click();
      }
    });
    this.dismiss.addEventListener('click',() => {
      if (this.disabled || this.dismiss.hidden) return;
      const siblings = [...this.parentElement.querySelectorAll(':scope > lg-chip:not([disabled],[hidden])')];
      const i = siblings.indexOf(this);
      const next = siblings[i+1] ?? siblings[i-1];
      const event = new CustomEvent('remove',{bubbles:true,cancelable:true,detail:{value:this.value}});
      if (this.dispatchEvent(event)) {
        this.remove();
        next?.focus({preventScroll:true});
      }
    });
    this.reset = e => {
      if (e.target === this.control.form) queueMicrotask(() => this.sync());
    };
    this.control.defaultChecked = this.hasAttribute('selected');
    this.sync();
  }
  attributeChangedCallback(name) {
    if (!this.control) return;
    if (name === 'selected') this.control.checked = this.control.defaultChecked = this.hasAttribute('selected');
    this.sync();
  }
  sync() {
    this.toggleAttribute('data-selected',this.selected);
    this.control.disabled = this.dismiss.disabled = this.disabled;
    this.control.value = this.value;
    for (const name of ['name','form']) {
      if (this.hasAttribute(name)) this.control.setAttribute(name,this.getAttribute(name));
      else this.control.removeAttribute(name);
    }
    this.dismiss.hidden = !this.hasAttribute('removable');
    const label = this.getAttribute('label') || this.text.textContent.trim();
    this.control.setAttribute('aria-label',label);
    this.dismiss.setAttribute('aria-label', (this.getAttribute('remove-label') || 'Remove') + ' ' + label);
  }
  attach() {
    this.surface.root.hidden = this.parentElement?.localName === 'lg-glass-group';
    if (!this.surface.root.hidden) this.surface.attach();
    document.addEventListener('reset',this.reset,true);
  }
  detach() {
    if (this.surface.mode) this.surface.detach();
    document.removeEventListener('reset',this.reset,true);
  }
}

// Index only enabled options so skipped items cannot become a fling target.
class LgPicker extends WheelPicker {
  static observedAttributes = ['value','name','form','label','disabled','required'];
  build() {
    this.buildWheels('select',[{ type:'option', label:this.getAttribute('label') || 'Picker',
      format:i => this.choices[i]?.label ?? '' }]);
    this.control.addEventListener('invalid',() => this.focus());
  }
  configure(value = this.value) {
    const select = this.control;
    const selected = this.getAttribute('value');
    if (selected != null) {
      const match = [...select.options].find(option => option.value === selected && !option.disabled);
      if (match) for (const option of select.options) option.defaultSelected = option === match;
    }
    for (const key of ['form','name']) {
      if (this.hasAttribute(key)) select.setAttribute(key,this.getAttribute(key));
      else select.removeAttribute(key);
    }
    select.required = this.hasAttribute('required');
    this.choices = [...select.options].filter(o => !o.disabled && !o.hidden && !o.closest('optgroup[disabled]'));
    const w = this.wheels[0];
    w.low = 0;
    w.high = this.choices.length-1;
    w.key = null;
    const label = this.getAttribute('label') || 'Picker';
    this.headers.firstChild.textContent = label;
    w.node.setAttribute('aria-label',label);
    this.setAttribute('aria-label',label);
    this.sync(value);
  }
  sync(value,animate=false) {
    const w = this.wheels[0];
    const i = Math.max(0,this.choices.findIndex(o => o.value === value));
    this.control.selectedIndex = this.choices[i]?.index ?? -1;
    const disabled = this.disabled || !this.choices.length;
    if (this.control.disabled !== disabled) this.control.disabled = disabled;
    this.drawWheel(w,i,animate);
    if (!this.choices.length) {
      w.node.tabIndex = -1;
      w.node.setAttribute('aria-disabled','true');
      w.node.setAttribute('aria-valuemax','0');
    }
  }
  choose(w,position) {
    if (this.control.disabled) return;
    const next = this.choices[clamp(Math.round(position),w.low,w.high)];
    const changed = next.index !== this.control.selectedIndex;
    this.sync(next.value,true);
    if (changed) {
      this.dispatchEvent(new Event('input',{bubbles:true}));
      this.dispatchEvent(new Event('change',{bubbles:true}));
    }
  }
  refresh() {
    const pending = this.querySelectorAll(':scope > option,:scope > optgroup');
    if (pending.length) this.control.append(...pending);
    this.configure(this.value);
  }
  attach() {
    this.refresh();
    super.attach();
    this.optionsObserver = new MutationObserver(records => {
      if (records.some(r => r.target === this || this.control.contains(r.target))) this.refresh();
    });
    this.optionsObserver.observe(this,{childList:true});
    this.optionsObserver.observe(this.control,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['disabled','hidden','label','value']});
  }
  detach() {
    this.optionsObserver.disconnect();
    super.detach();
  }
}

// One open row per list. A long swipe is opt-in and never fires on cancel.
const openRows = new WeakMap();
class LgSwipeActions extends LgElement {
  static observedAttributes = ['disabled','label'];
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled',on); }
  get side() { return this.active ?? null; }
  build() {
    this.setAttribute('role','group');
    if (!this.hasAttribute('tabindex')) this.tabIndex = -1;
    this.front = el('div','lg-swipe__front lg-contour');
    this.content = el('div','lg-swipe__content');
    this.start = el('div','lg-swipe__actions lg-contour');
    this.end = el('div','lg-swipe__actions lg-contour');
    for (const side of ['start','end']) {
      const rail = this[side];
      rail.dataset.side = side;
      rail.id = 'lg-rail-' + ++overlayId;
      rail.inert = true;
      rail.append(...this.querySelectorAll(':scope > [slot="'+side+'"]'));
      prepareActions(rail);
      rail.addEventListener('focusin',e => { this.focusedAction = e.target; });
      rail.addEventListener('focusout',e => {
        if (e.relatedTarget || e.target.isConnected && enabledAction(e.target)) this.focusedAction = null;
      });
      rail.addEventListener('click',e => {
        const item = e.target.closest('button,a');
        if (!item || !rail.contains(item)) return;
        if (!enabledAction(item) || this.disabled) return e.preventDefault();
        const fullSwipe = !!this.executing;
        this.close();
        this.dispatchEvent(new CustomEvent('select',{bubbles:true,detail:{item,side,fullSwipe,value:actionValue(item)}}));
      });
    }
    this.content.append(...this.childNodes);
    this.toggle = el('button','lg-swipe__toggle lg-contour',{type:'button','aria-controls':this.start.id+' '+this.end.id});
    this.toggle.textContent = '…';
    this.front.append(this.content,this.toggle);
    this.status = el('span','lg-task__status',{role:'status','aria-atomic':'true'});
    this.append(this.start,this.end,this.front,this.status);
    this.surface = new Surface(this.front,{owner:this,bleed:0,optics:optics(this,{blur:8,refraction:12})});
    this.motion = createSpring(0,x => {
      this.front.style.transform = 'translateX(' + x + 'px)';
      const rail = x*this.axisSign > 0 ? this.start : this.end;
      const reveal = Math.min(Math.abs(x), this.railWidths?.get(rail) ?? 0);
      this.front.style.setProperty('--lg-shift', Math.sign(x)*this.axisSign*reveal+'px');
      const hide = 'max(0px,100% - ' + Math.abs(x) + 'px)';
      rail.style.clipPath = x > 0 ? 'inset(0 ' + hide + ' 0 0)' : 'inset(0 0 0 ' + hide + ')';
      // Keep a keyboard-opened rail focusable even as a spring crosses zero.
      this.start.style.visibility = this.side === 'start' || x*this.axisSign > 0 ? 'visible' : 'hidden';
      this.end.style.visibility = this.side === 'end' || x*this.axisSign < 0 ? 'visible' : 'hidden';
      if (this.side && this[this.side] !== rail) this[this.side].style.clipPath = 'inset(50%)';
      if (this.surface.mode === 'copy') this.surface.update();
    },{stiffness:420,damping:36});
    this.toggle.addEventListener('click', () => {
      const first = this.available('end') ? 'end' : 'start';
      if (!this.side) this.show(first);
      else if (this.side === 'end' && this.available('start')) this.show('start');
      else this.close();
    });
    this.addEventListener('keydown',e => {
      if (this.side && consumeEscape(e)) {
        this.close();
        this.toggle.focus();
      } else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && e.target === this.toggle) {
        e.preventDefault();
        this.show((e.key === 'ArrowRight' ? 1 : -1)*this.axisSign > 0 ? 'start' : 'end');
      }
    });
    this.cancelDrag = dragGesture(this.front,'x',down => {
      if (this.disabled || this.toggle.disabled || down.target.closest('input,textarea,select,[contenteditable],lg-slider,lg-switch')) return;
      this.axisSign = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
      const initial = this.motion.value*this.axisSign;
      const speed = glide(down,e => e.clientX*this.axisSign);
      const position = e => initial+(e.clientX-down.clientX)*this.axisSign;
      const sideOf = x => x > 0 ? 'start' : 'end';
      const armed = x => this.hasAttribute('full-swipe') && Math.abs(x) >= this.clientWidth*.7;
      // Freeze the candidates before dragging. A mid-drag change must
      // never substitute another action, even on the final pointerup.
      const candidates = this.hasAttribute('full-swipe') && {
        start:actionItems(this.start).find(enabledAction),
        end:actionItems(this.end).find(enabledAction),
      };
      const eligible = side => {
        const item = candidates && candidates[side];
        return item && item.parentElement === this[side] && enabledAction(item) ? item : null;
      };
      return {
        accept:e => !!this.side || !!this.extent(sideOf(position(e))),
        move:e => {
          const x = position(e);
          const side = sideOf(x);
          const w = this.extent(side);
          const extra = Math.max(0,Math.abs(x)-w);
          const limit = this.hasAttribute('full-swipe') ? this.clientWidth : 20;
          this.arm(w && armed(x) ? eligible(side) : null);
          this.motion.set(w ? this.axisSign*Math.sign(x)*(Math.min(Math.abs(x),w)+limit*Math.tanh(extra/limit)) : 0,{immediate:true});
          speed.sample(e);
        },
        end:(e,moved) => {
          const item = this.armedItem;
          this.arm(null);
          if (!moved || !e || this.disabled) return this.settle();
          const x = position(e);
          const side = sideOf(x);
          const w = this.extent(side);
          if (w && item && item === eligible(side) && armed(x) && getComputedStyle(item).visibility === 'visible') {
            this.executing = true;
            try { item.click(); } finally { this.executing = false; }
          } else if (w && Math.sign(x)*(x+speed.distance(e)) > w*.45) this.show(side,false);
          else this.close();
        },
      };
    });
    this.front.addEventListener('click',e => {
      if (this.side && !this.toggle.contains(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        this.close();
      }
    },true);
    this.updateLabel();
  }
  arm(item) {
    if (item === this.armedItem) return;
    this.armedItem?.removeAttribute('data-lg-armed');
    this.armedItem = item;
    item?.setAttribute('data-lg-armed','');
    if (item) {
      // Disabled actions ahead of the candidate may fill a narrow rail.
      const rail = item.parentElement;
      const box = rail.getBoundingClientRect(), r = item.getBoundingClientRect();
      if (r.left < box.left) rail.scrollLeft += r.left-box.left;
      else if (r.right > box.right) rail.scrollLeft += r.right-box.right;
    }
    this.toggleAttribute('data-armed',!!item);
    this.status.textContent = item ? item.getAttribute('aria-label') || item.textContent.trim() : '';
  }
  syncActions() {
    this.cancelDrag();
    for (const side of ['start','end']) {
      this[side].append(...this.querySelectorAll(':scope > [slot="'+side+'"]'));
      prepareActions(this[side]);
    }
    const toggleFocused = document.activeElement === this.toggle;
    const focused = this.focusedAction;
    const restore = focused && (document.activeElement === focused || document.activeElement === document.body) &&
      (!this.contains(focused) || !enabledAction(focused));
    if (this.side && !this.available(this.side)) {
      this.close(false);
      this.motion.set(0,{immediate:true});
    } else { this.updateLabel(); this.settle(); }
    if (restore || toggleFocused && this.toggle.disabled) {
      this.focusedAction = null;
      const next = this.side && actionItems(this[this.side]).find(enabledAction);
      (next || (this.toggle.disabled ? this : this.toggle)).focus({preventScroll:true});
    }
  }
  updateLabel() {
    const label = this.getAttribute('label') || 'Actions';
    this.setAttribute('aria-label',label);
    this.toggle.setAttribute('aria-label',label);
    this.toggle.disabled = this.disabled || (!this.available('start') && !this.available('end'));
    this.toggle.setAttribute('aria-expanded',String(!!this.side));
  }
  attributeChangedCallback() {
    if (!this.toggle) return;
    if (this.disabled) { this.cancelDrag(); this.close(); }
    this.updateLabel();
  }
  available(side) {
    return actionItems(this[side]).some(item => !item.matches(':disabled,[hidden],[aria-disabled=true]'));
  }
  extent(side) { return this.available(side) ? this.railWidths.get(this[side]) : 0; }
  settle() {
    this.axisSign = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    this.railWidths = new Map([[this.start,this.start.offsetWidth+4],[this.end,this.end.offsetWidth+4]]);
    this.motion.set(this.side ? this.axisSign*(this.side === 'start' ? 1 : -1)*this.extent(this.side) : 0);
  }
  show(side = 'end', focus = true) {
    if (!this.isConnected || this.disabled || !['start','end'].includes(side) || !this.available(side)) return;
    const parent = this.parentElement;
    const old = openRows.get(parent);
    if (old && old !== this) old.close();
    openRows.set(parent,this);
    this.parentList = parent;
    this.active = side;
    this.start.inert = side !== 'start';
    this.end.inert = side !== 'end';
    this[side].style.visibility = 'visible';
    this.updateLabel();
    this.settle();
    this.session?.abort();
    const {signal} = this.session = new AbortController();
    const outside = e => { if (!this.contains(e.target)) this.close(false); };
    document.addEventListener('pointerdown',outside,{signal,capture:true});
    document.addEventListener('focusin',outside,{signal});
    if (focus) actionItems(this[side]).find(enabledAction)?.focus({preventScroll:true});
  }
  close(restore = true) {
    this.session?.abort();
    if (this.parentList && openRows.get(this.parentList) === this) openRows.delete(this.parentList);
    if (restore && this.side && this[this.side].contains(document.activeElement)) this.toggle.focus({preventScroll:true});
    this.focusedAction = null;
    this.parentList = this.active = null;
    this.start.inert = this.end.inert = true;
    this.updateLabel();
    if (this.isConnected) this.settle();
  }
  attach() {
    this.surface.attach();
    this.syncActions();
    this.actionsObserver = new MutationObserver(() => this.syncActions());
    this.actionsObserver.observe(this,{childList:true});
    for (const rail of [this.start,this.end]) this.actionsObserver.observe(rail,{
      childList:true,subtree:true,attributeFilter:['disabled','hidden','aria-disabled','href','value'],
    });
    this.resize = new ResizeObserver(() => { this.updateLabel(); this.settle(); });
    this.resize.observe(this);
    this.resize.observe(this.start);
    this.resize.observe(this.end);
  }
  detach() {
    this.actionsObserver.disconnect();
    this.cancelDrag();
    this.close(false);
    this.motion.set(0,{immediate:true});
    this.resize.disconnect();
    this.surface.detach();
  }
}

// Only render the nearby pages. The drag origin stays fixed as the window
// scrolls, so an advancing window never counts the same movement twice.
class LgPageControl extends LgElement {
  static observedAttributes = ['count','index','for','disabled','label','max-visible'];
  get count() { return this.total ?? this.readCount(); }
  set count(n) { this.setAttribute('count',n); }
  get index() { return this.current ?? Math.max(0,Math.round(Number(this.getAttribute('index')) || 0)); }
  set index(n) {
    if (!Number.isFinite(n)) return;
    if (!this.dots || !this.isConnected) this.setAttribute('index',n);
    else this.commit(n,false);
  }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled',on); }
  readCount() {
    const n = Number(this.getAttribute('count'));
    return Number.isSafeInteger(n) && n > 0 ? n : 0;
  }
  build() {
    this.setAttribute('role','slider');
    this.setAttribute('aria-orientation','horizontal');
    this.dots = el('span','lg-pages__dots',{'aria-hidden':'true'});
    this.status = el('span','lg-pages__status',{'aria-hidden':'true',dir:'ltr'});
    this.replaceChildren(this.dots,this.status);
    this.surface = new Surface(this,{bleed:4,optics:optics(this,{blur:6,refraction:10,bezel:.45})});
    this.onCarousel = e => {
      if (e.target !== this.carousel || this.writing) return;
      this.current = this.carousel.index;
      this.cancelDrag();
      this.paint(this.index);
    };
    this.addEventListener('keydown',e => {
      if (this.disabled || this.total < 2 || e.ctrlKey || e.metaKey || e.altKey) return;
      const dir = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
      const i = this.index;
      const dest = {Home:0, End:this.total-1, ArrowLeft:i-dir, ArrowRight:i+dir,
        ArrowUp:i+1, ArrowDown:i-1, PageUp:i+this.visible, PageDown:i-this.visible}[e.key];
      if (typeof dest !== 'number') return;
      e.preventDefault();
      this.commit(dest,true);
    });
    this.cancelDrag = dragGesture(this,'x', down => {
      if (this.total < 2 || this.disabled || !this.dots.contains(down.target)) return;
      this.focus({preventScroll:true});
      const r = this.dots.getBoundingClientRect();
      const start = this.first;
      const rtl = getComputedStyle(this).direction === 'rtl';
      const at = e => clamp(start + Math.floor((rtl ? r.right-e.clientX : e.clientX-r.left) *
        this.visible/Math.max(1,r.width)),0,this.total-1);
      return {
        move: e => {
          const i = at(e);
          if (i === this.preview) return;
          this.paint(i,start);
          this.carousel?.motion.set(i);
          this.dispatchEvent(new CustomEvent('input',{bubbles:true,detail:{index:i}}));
        },
        end: e => {
          if (e) this.commit(at(e),true);
          else {
            this.paint(this.index);
            this.carousel?.motion.set(this.index);
          }
        }
      };
    });
  }
  commit(n,user) {
    const i = clamp(Math.round(n),0,Math.max(0,this.total-1));
    const changed = i !== this.current;
    const input = this.preview !== i;
    this.current = i;
    this.paint(i);
    if (this.carousel) {
      this.writing = true;
      try { this.carousel.goTo(i); } finally { this.writing = false; }
    }
    if (user && input) this.dispatchEvent(new CustomEvent('input',{bubbles:true,detail:{index:i}}));
    if (user && changed) this.dispatchEvent(new CustomEvent('change',{bubbles:true,detail:{index:i}}));
  }
  paint(i,origin) {
    const n = this.total;
    this.preview = i;
    this.first = origin != null && i >= origin && i < origin + this.visible
      ? origin : clamp(i-Math.floor(this.visible/2),0,n-this.visible);
    for (let j=0; j<this.visible; j++) {
      const dot = this.dots.children[j];
      const index = this.first+j;
      dot.toggleAttribute('data-active',index === i);
      dot.toggleAttribute('data-small',(j === 0 && index > 0) || (j === this.visible-1 && index < n-1));
    }
    this.status.textContent = (n ? i+1 : 0) + ' / ' + n;
    this.setAttribute('aria-valuenow',n ? i+1 : 0);
    this.setAttribute('aria-valuetext',this.status.textContent);
  }
  refresh() {
    if (!this.dots) return;
    this.cancelDrag();
    this.carousel?.removeEventListener('change',this.onCarousel);
    const id = this.getAttribute('for');
    const target = id && this.getRootNode().getElementById?.(id);
    this.carousel = target instanceof LgCarousel && target.slides ? target : null;
    this.carousel?.addEventListener('change',this.onCarousel);
    const n = this.total = this.carousel?.slides.length ?? this.readCount();
    this.status.dataset.limit = n + ' / ' + n;
    const limit = clamp(Math.floor(Number(this.getAttribute('max-visible')) || 7),3,11);
    this.visible = Math.min(n,limit);
    if (this.dots.childElementCount !== this.visible)
      this.dots.replaceChildren(...Array.from({length:this.visible},()=>el('span')));
    this.setAttribute('aria-valuemin',n ? 1 : 0);
    this.setAttribute('aria-valuemax',n);
    this.setAttribute('aria-disabled',String(this.disabled || n < 2));
    this.setAttribute('aria-label',this.getAttribute('label') || this.getAttribute('aria-label') || 'Page');
    this.tabIndex = this.disabled || n < 2 ? -1 : 0;
    const index = this.carousel?.index ?? this.index;
    this.current = clamp(Number.isFinite(index) ? index : 0,0,Math.max(0,n-1));
    this.paint(this.current);
  }
  attributeChangedCallback(key) {
    if (!this.dots) return;
    if (!this.isConnected) {
      if (key === 'index') this.current = undefined;
      if (key === 'count') this.total = undefined;
      return;
    }
    if (key === 'index') this.index = Number(this.getAttribute(key));
    else this.refresh();
  }
  attach() {
    this.refresh();
    this.surface.attach();
    if (!this.carousel && this.hasAttribute('for')) queueMicrotask(() => { if (this.isConnected) this.refresh(); });
  }
  detach() {
    this.cancelDrag();
    this.carousel?.removeEventListener('change',this.onCarousel);
    this.carousel = null;
    this.surface.detach();
  }
}

// Top-layer controls can escape a scrollport. Their text anchors must still
// be visible inside every clipping ancestor of the selection.
function selectionViewport(root) {
  const vp = window.visualViewport;
  const left = vp?.offsetLeft ?? 0, top = vp?.offsetTop ?? 0;
  const right = left + (vp?.width ?? innerWidth), bottom = top + (vp?.height ?? innerHeight);
  let x0 = left, x1 = right, y0 = top, y1 = bottom;
  for (let node = root.nodeType === 1 ? root : root.parentElement; node && node !== document.documentElement; node = node.parentElement) {
    const css = getComputedStyle(node);
    if (css.overflowX === 'visible' && css.overflowY === 'visible') continue;
    const box = node.getBoundingClientRect();
    if (css.overflowX !== 'visible') {
      x0 = Math.max(x0,box.left);
      x1 = Math.min(x1,box.right);
    }
    if (css.overflowY !== 'visible') {
      y0 = Math.max(y0,box.top);
      y1 = Math.min(y1,box.bottom);
    }
  }
  const visible = r => x0 < x1 && y0 < y1 && r.width && r.height &&
    r.bottom > y0 && r.top < y1 && r.right > x0 && r.left < x1;
  return {left,top,right,bottom,visible};
}

// For a shared selection, reserve the drag for its magnifier and present the
// edit menu on release. Standalone magnifiers keep their keyboard behavior.
const editMenus = new Set();
const openMagnifiers = new Set();

// Use a scoped DOM range. Leave the native context menu, clipboard and input
// selections to the browser. Only an explicit action exposes the selected text.
class LgEditMenu extends LgElement {
  static observedAttributes = ['for','disabled','label','expand-label'];
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled',on); }
  get open() { return !!this.bar && !this.bar.hidden; }
  get target() {
    const id = this.getAttribute('for');
    return id ? this.getRootNode().getElementById?.(id) : this.querySelector(':scope > [slot=target]');
  }
  build() {
    const bar = this.bar = el('lg-toolbar','lg-edit__bar',{ hidden:'',popover:'manual',backdrop:'none' });
    bar.append(...actionItems(this).filter(item => item.slot !== 'target'));
    this.append(bar);
    // Keep mouse interaction from moving the caret before an action fires.
    bar.addEventListener('mousedown', e => e.preventDefault());
    bar.addEventListener('select',e => {
      if (e.target !== bar || !e.detail) return;
      e.stopPropagation();
      if (!this.open || !this.valid(this.range)) return this.close();
      const range = this.range.cloneRange();
      this.close();
      this.dispatchEvent(new CustomEvent('select',{bubbles:true,detail:{...e.detail,text:range.toString(),range}}));
    });
    this.schedule = () => {
      if (this.open && !this.frame) this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        if (this.open) this.position();
      });
    };
    this.observer = new ResizeObserver(this.schedule);
  }
  valid(range) {
    const target = this.target;
    return target?.isConnected && !target.matches('input,textarea') && !this.disabled && !this.hidden &&
      range && !range.collapsed && target.contains(range.commonAncestorContainer) &&
      !this.bar.contains(range.startContainer) && !this.bar.contains(range.endContainer);
  }
  show() {
    if (!this.isConnected || !this.bar) return;
    const selection = document.getSelection();
    const range = selection?.rangeCount === 1 && selection.getRangeAt(0);
    if (this.selecting != null || !this.valid(range) || document.activeElement?.matches('input,textarea')) return this.close();
    for (const lens of openMagnifiers) if (lens.target?.contains(range.commonAncestorContainer)) lens.close();
    this.range = range.cloneRange();
    if (!this.open) {
      const bar = this.bar;
      bar.hidden = false;
      bar.showPopover?.();
      bar.refresh();
      this.observer.observe(bar);
      this.observer.observe(this.target);
    }
    this.position();
  }
  position() {
    if (!this.valid(this.range)) return this.close();
    const {left,top,right,bottom,visible} = selectionViewport(this.range.commonAncestorContainer);
    const rects = [...this.range.getClientRects()].filter(visible);
    if (!rects.length) return this.close();
    const bar = this.bar;
    bar.style.maxWidth = Math.max(0,right-left-16)+'px';
    const {width,height} = bar.getBoundingClientRect();
    const above = rects[0].top-height-10 >= top+8;
    const r = above ? rects[0] : rects[rects.length-1];
    bar.style.left = clamp((r.left+r.right-width)/2,left+8,Math.max(left+8,right-width-8))+'px';
    bar.style.top = clamp(above ? r.top-height-10 : r.bottom+10,top+8,Math.max(top+8,bottom-height-8))+'px';
  }
  close() {
    if (!this.open) return;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.observer.disconnect();
    const bar = this.bar;
    const restore = bar.contains(document.activeElement);
    this.range = null;
    bar.hidePopover?.();
    bar.hidden = true;
    bar.expanded = false;
    if (restore) this.target?.focus?.({preventScroll:true});
  }
  attributeChangedCallback(name) {
    if (!this.bar) return;
    if (name === 'disabled' || name === 'for') {
      this.selecting = null;
      this.close();
    }
    this.bar.setAttribute('label',this.getAttribute('label') || 'Edit menu');
    this.bar.setAttribute('expand-label',this.getAttribute('expand-label') || 'More actions');
  }
  attach() {
    this.attributeChangedCallback();
    const signal = (this.listeners = new AbortController()).signal;
    editMenus.add(this);
    const inside = e => e.composedPath().includes(this.bar);
    document.addEventListener('selectionchange',() => {
      if (!this.bar.contains(document.activeElement)) this.show();
    },{signal});
    document.addEventListener('pointerdown',e => {
      if (inside(e)) return;
      if (e.isPrimary && !e.button && !this.disabled && e.composedPath().includes(this.target)) this.selecting = e.pointerId;
      this.close();
    },{capture:true,signal});
    const release = e => {
      if (e.pointerId !== this.selecting) return;
      this.selecting = null;
      this.show();
    };
    window.addEventListener('pointerup',release,{capture:true,signal});
    window.addEventListener('pointercancel',release,{capture:true,signal});
    window.addEventListener('blur',() => { this.selecting = null; },{signal});
    document.addEventListener('focusin',e => {
      if (!inside(e) && !e.composedPath().includes(this.target)) this.close();
    },{signal});
    document.addEventListener('keydown',e => {
      if (!this.open || e.defaultPrevented || e.isComposing) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        this.close();
      } else if (e.altKey && e.key === 'F10') {
        e.preventDefault();
        this.bar.querySelector('[tabindex="0"]')?.focus({preventScroll:true});
      }
    },{signal});
    window.addEventListener('scroll',this.schedule,{capture:true,signal});
    window.addEventListener('resize',this.schedule,{signal});
    window.visualViewport?.addEventListener('resize',this.schedule,{signal});
    window.visualViewport?.addEventListener('scroll',this.schedule,{signal});
  }
  detach() {
    this.selecting = null;
    editMenus.delete(this);
    this.listeners.abort();
    this.close();
  }
}

// Translate live rows while previewing. The DOM order only changes on commit,
// so cancellation keeps form controls, focus and application state intact.
class LgReorderList extends LgElement {
  static observedAttributes = ['label','handle-label','disabled'];
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled',on); }
  get values() {
    return (this.rows ?? []).map(({item,content}) =>
      item.dataset.value ?? item.getAttribute('value') ?? content.textContent.trim());
  }
  build() {
    this.rows = [];
    this.setAttribute('role','list');
    this.status = el('span','lg-task__status',{role:'status','aria-atomic':'true'});
    this.append(this.status);
    const rowFor = target => this.rows.find(row => row.handle.contains(target));
    this.abortDrag = dragGesture(this,'y',down => {
      const row = rowFor(down.target);
      if (!row || row.handle.disabled || this.pick) return;
      row.handle.focus({preventScroll:true});
      return {
        hold: () => this.begin(row,down),
        move: e => {
          if (!this.pick) this.begin(row,down);
          this.pointerY = e.clientY;
          this.follow();
        },
        end: (e,moved) => {
          if (!moved || !this.pick?.pointer) return;
          this.finish(!!e);
        },
      };
    });
    // A second handle click places the lifted item without a dragging gesture.
    this.addEventListener('click',e => {
      const row = rowFor(e.target);
      if (!row || row.handle.disabled || this.pick?.pointer) return;
      if (!this.pick) return this.begin(row);
      const to = row === this.pick.row ? this.pick.to : this.rows.indexOf(row);
      this.finish(true,to);
    });
    this.addEventListener('keydown',e => {
      const row = rowFor(e.target);
      if (!row || row.handle.disabled || this.pick?.pointer || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'Escape' && this.pick) {
        e.preventDefault();
        e.stopPropagation();
        return this.cancel();
      }
      const i = this.pick?.to ?? this.rows.indexOf(row);
      const to = {ArrowUp:i-1,ArrowDown:i+1,Home:0,End:this.rows.length-1}[e.key];
      if (typeof to !== 'number') return;
      e.preventDefault();
      if (!this.pick) {
        this.begin(row);
        this.finish(true,clamp(to,this.pick.min,this.pick.max));
      } else {
        this.preview(clamp(to,this.pick.min,this.pick.max));
      }
      row.handle.scrollIntoView({block:'nearest',inline:'nearest'});
    });
    this.addEventListener('focusout',e => {
      if (this.pick && !this.pick.pointer && !rowFor(e.relatedTarget)) this.cancel();
    });
  }
  attributeChangedCallback() {
    if (!this.rows) return;
    if (this.disabled) this.cancel();
    this.sync();
  }
  makeRow(item) {
    item.classList.add('lg-reorder__row','lg-contour');
    if (!item.hasAttribute('role')) item.setAttribute('role','listitem');
    const content = el('div','lg-reorder__content');
    content.append(...item.childNodes);
    const handle = el('button','lg-reorder__handle lg-contour',{type:'button','aria-pressed':'false',
      'aria-keyshortcuts':'ArrowUp ArrowDown Home End Escape'});
    handle.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18"/></svg>';
    item.append(content,handle);
    const surface = new Surface(item,{owner:this,bleed:0,optics:optics(this,{refraction:10,blur:6,bezel:.38})});
    const motion = createSpring(0,dy => {
      if (dy) item.style.setProperty('--lg-row-y',dy+'px');
      else item.style.removeProperty('--lg-row-y');
      if (surface.mode === 'copy') surface.update();
    },{stiffness:430,damping:34});
    return {item,content,handle,surface,motion};
  }
  sync() {
    if (this.hasAttribute('label')) this.setAttribute('aria-label',this.getAttribute('label'));
    this.rows.forEach(({item,content,handle},i) => {
      const name = item.getAttribute('aria-label') || content.textContent.trim();
      handle.disabled = this.disabled || item.hasAttribute('data-fixed') || item.hidden;
      handle.setAttribute('aria-label',(this.getAttribute('handle-label') || 'Move') + ' ' + name);
      item.setAttribute('aria-posinset',i+1);
      item.setAttribute('aria-setsize',this.rows.length);
    });
  }
  refresh() {
    if (!this.rows) return;
    this.cancel();
    const old = new Map(this.rows.map(row => [row.item,row]));
    this.rows = [...this.children].filter(n => n !== this.status).map(item => {
      const row = old.get(item) ?? this.makeRow(item);
      old.delete(item);
      if (this.isConnected && !row.surface.mode) row.surface.attach();
      return row;
    });
    for (const {item,content,handle,surface,motion} of old.values()) {
      if (surface.mode) surface.detach();
      motion.set(0,{immediate:true});
      handle.remove();
      surface.root.remove();
      content.replaceWith(...content.childNodes);
      item.classList.remove('lg-reorder__row','lg-contour');
      item.removeAttribute('aria-posinset');
      item.removeAttribute('aria-setsize');
    }
    this.sync();
  }
  attach() {
    this.refresh();
    this.observer = new MutationObserver(records => {
      if (records.some(r => r.target === this || r.target.parentElement === this && r.type === 'attributes')) this.refresh();
    });
    this.observer.observe(this,{childList:true,subtree:true,attributeFilter:['hidden','data-fixed']});
  }
  detach() {
    this.observer.disconnect();
    this.cancel();
    for (const row of this.rows) {
      row.surface.detach();
      row.motion.set(0,{immediate:true});
    }
  }
  begin(row,down) {
    const from = this.rows.indexOf(row);
    let min = from, max = from;
    while (min > 0 && !this.rows[min-1].handle.disabled) min--;
    while (max+1 < this.rows.length && !this.rows[max+1].handle.disabled) max++;
    const y = row.item.offsetTop, h = row.item.offsetHeight;
    const slots = this.rows.map(({item},i) => item.offsetTop-y + (i > from ? item.offsetHeight-h : 0));
    const gap = parseFloat(getComputedStyle(this).rowGap) || 0;
    const origin = this.getBoundingClientRect().top - this.scrollTop;
    this.pick = {row,from,to:from,min,max,slots,pitch:h+gap,origin,pointer:down?.pointerId != null, start:down?.clientY};
    row.item.setAttribute('data-lg-lift','');
    row.handle.setAttribute('aria-pressed','true');
    if (down) {
      let node = this;
      while (node && !(node.scrollHeight > node.clientHeight && /auto|scroll/.test(getComputedStyle(node).overflowY))) node = node.parentElement;
      this.scroller = node ?? document.scrollingElement;
    }
  }
  follow() {
    if (!this.pick?.pointer) return;
    const {min,max,origin,start,slots} = this.pick;
    const y = this.pointerY;
    const top = this.getBoundingClientRect().top - this.scrollTop;
    const dy = clamp(y-start+origin-top,slots[min],slots[max]);
    let to = min;
    while (to < max && dy > (slots[to]+slots[to+1])/2) to++;
    this.preview(to,dy);
    // Continue scrolling while the pointer rests against either visible edge.
    const node = this.scroller;
    const rect = node === document.scrollingElement ? {top:0,bottom:innerHeight} : node.getBoundingClientRect();
    const low = Math.max(0,rect.top), high = Math.min(innerHeight,rect.bottom);
    const edge = Math.min(44,(high-low)/4);
    const step = clamp(Math.max(0,y-high+edge) - Math.max(0,low+edge-y),-edge,edge);
    if (!step || this.scrollFrame) return;
    this.scrollFrame = requestAnimationFrame(() => {
      this.scrollFrame = 0;
      const before = node.scrollTop;
      node.scrollTop += Math.sign(step)*Math.ceil(Math.abs(step)*.35);
      if (before !== node.scrollTop) this.follow();
    });
  }
  preview(to,dy) {
    const {row,from,slots,pitch} = this.pick;
    row.motion.set(dy ?? slots[to],{immediate:dy != null});
    if (this.pick.to === to) return;
    this.pick.to = to;
    this.rows.forEach(({motion},i) => {
      const shift = i > from && i <= to ? -pitch : i < from && i >= to ? pitch : 0;
      if (i !== from && motion.target !== shift) motion.set(shift);
    });
    this.status.textContent = row.content.textContent.trim() + ' ' + (to+1) + ' / ' + this.rows.length;
  }
  cancel() {
    this.abortDrag?.();
    this.finish(false);
  }
  finish(commit,to = this.pick?.to) {
    if (!this.pick) return;
    const {row,from} = this.pick;
    this.pick = null;
    cancelAnimationFrame(this.scrollFrame);
    this.scrollFrame = 0;
    this.scroller = null;
    row.item.removeAttribute('data-lg-lift');
    row.handle.setAttribute('aria-pressed','false');
    if (!commit || !this.move(from,to)) {
      for (const r of this.rows) if (r.motion.target) r.motion.set(0);
      this.status.textContent = '';
    }
  }
  move(from,to) {
    if (this.disabled || !this.isConnected || !Number.isInteger(from) || !Number.isInteger(to) ||
        from === to || !this.rows[from] || !this.rows[to]) return false;
    if (this.pick) this.cancel();
    if (this.rows.slice(Math.min(from,to),Math.max(from,to)+1).some(r => r.handle.disabled)) return false;
    const row = this.rows[from], dest = this.rows[to].item;
    const focus = row.item.contains(document.activeElement) ? document.activeElement : null;
    const positions = this.rows.map(r => [r,r.item.offsetTop+r.motion.value]);
    const ref = from < to ? dest.nextSibling : dest;
    if (this.moveBefore) this.moveBefore(row.item,ref);
    else this.insertBefore(row.item,ref);
    this.observer.takeRecords();
    this.rows.splice(from,1);
    this.rows.splice(to,0,row);
    this.sync();
    // Invert the reorder so a release partway through a spring stays continuous.
    const shifts = positions.map(([r,y]) => y-r.item.offsetTop);
    positions.forEach(([r],i) => {
      if (!shifts[i] && !r.motion.target) return;
      r.motion.set(shifts[i],{immediate:true});
      r.motion.set(0);
    });
    focus?.focus({preventScroll:true});
    this.status.textContent = row.content.textContent.trim() + ' ' + (to+1) + ' / ' + this.rows.length;
    const detail = {from,to,item:row.item,values:this.values};
    this.dispatchEvent(new CustomEvent('reorder',{bubbles:true,detail}));
    return true;
  }
}

// Commands remain real buttons and links. Filtering changes visibility in place,
// keeping markup, action listeners and form ownership intact.
class LgCommandPalette extends LgDialog {
  static observedAttributes = ['open','disabled','hidden','shortcut','label','placeholder','close-label','empty-label'];
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled',on); }
  build() {
    super.build();
    this.list = el('div','lg-command__list',{ role:'listbox', id:this.panel.id+'-list' });
    this.list.append(...this.body.childNodes);
    const field = el('div','lg-command__field');
    const search = el('span','lg-command__icon',{'aria-hidden':'true'});
    search.innerHTML = icon('search');
    this.input = el('input','lg-command__query',{ type:'text', role:'combobox', autocomplete:'off',
      spellcheck:'false', autofocus:'', 'aria-autocomplete':'list', 'aria-expanded':'false', 'aria-controls':this.list.id });
    this.exit = el('button','lg-command__exit lg-contour',{ type:'button', 'data-lg-close':'' });
    this.exit.innerHTML = icon('clear');
    this.empty = el('div','lg-command__empty',{ role:'status', hidden:'' });
    field.append(search,this.input,this.exit);
    this.body.append(field,this.list,this.empty);
    this.input.addEventListener('select', e => e.stopPropagation());
    this.input.addEventListener('input', e => {
      if (!e.isComposing && !this.composing) this.filter();
    });
    this.input.addEventListener('compositionstart', () => this.composing = true);
    this.input.addEventListener('compositionend', () => { this.composing = false; this.filter(); });
    // Native dialogs also send cancel on Escape, independent of key bubbling.
    this.panel.addEventListener('cancel', e => {
      if (!this.composing) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    }, true);
    this.input.addEventListener('keydown', e => {
      if (e.isComposing || this.composing || e.keyCode === 229) {
        e.stopPropagation();
        return;
      }
      if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        if (this.active && enabledAction(this.active)) this.active.click();
        return;
      }
      const n = this.matchesList.length;
      const i = this.matchesList.indexOf(this.active);
      const next = { ArrowDown:i+1, ArrowUp:i-1, Home:0, End:n-1 }[e.key];
      if (typeof next !== 'number' || !n) return;
      e.preventDefault();
      this.highlight(this.matchesList[(next+n)%n]);
    });
    this.list.addEventListener('pointermove', e => {
      const item = e.target.closest('[role=option]');
      if (e.pointerType !== 'touch' && item !== this.active && this.matchesList.includes(item)) this.highlight(item,false);
    });
    this.list.addEventListener('mousedown', e => { if (e.target.closest('[role=option]')) e.preventDefault(); });
    this.list.addEventListener('click', e => {
      const item = e.target.closest('[role=option]');
      if (!item || enabledAction(item) && this.matchesList.includes(item)) return;
      e.preventDefault();
      e.stopPropagation();
    }, true);
    this.list.addEventListener('click', e => {
      const item = e.target.closest('[role=option]');
      if (!item) return;
      this.close();
      emitSelection(this,item);
    });
    this.onShortcut = e => {
      if (this.open ||
          !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.repeat || e.defaultPrevented || e.isComposing ||
          e.key?.toLowerCase() !== 'k' || document.querySelector('dialog:modal,lg-spotlight[open]')) return;
      const target = e.composedPath()[0];
      if (target.isContentEditable || target.closest?.('input,textarea,select,[role=textbox],[role=combobox]')) return;
      this.show(null);
      if (this.open) e.preventDefault();
    };
    this.refresh();
  }
  attributeChangedCallback(name) {
    if (name === 'open') return super.attributeChangedCallback();
    if (!this.input) return;
    if (name === 'shortcut') return this.bindShortcut();
    if (this.disabled || this.hidden) this.close();
    this.labels();
  }
  labels() {
    const label = this.getAttribute('label') || this.getAttribute('aria-label') || 'Command palette';
    this.panel.setAttribute('aria-label',label);
    this.list.setAttribute('aria-label',label);
    this.input.placeholder = this.getAttribute('placeholder') || 'Search commands';
    this.input.setAttribute('aria-label',this.input.placeholder);
    this.exit.setAttribute('aria-label',this.getAttribute('close-label') || 'Close');
    this.empty.textContent = this.getAttribute('empty-label') || 'No results';
    if (this.trigger?.localName === 'button') {
      if (this.disabled && !this.trigger.disabled) {
        this.trigger.disabled = this.lockedTrigger = true;
      } else if (!this.disabled && this.lockedTrigger) {
        this.trigger.disabled = this.lockedTrigger = false;
      }
    }
  }
  refresh() {
    if (!this.list) return;
    for (const node of [...this.children]) {
      if (node !== this.trigger && node.matches('section,button,a[href]')) this.list.append(node);
    }
    this.labels();
    this.groups = [...this.list.querySelectorAll(':scope > section')];
    for (const group of this.groups) group.setAttribute('role','group');
    for (const root of [this.list,...this.groups]) prepareActions(root);
    this.commands = [...this.list.querySelectorAll(':scope > :is(button,a[href]),:scope > section > :is(button,a[href])')];
    for (const item of this.commands) {
      item.id ||= 'lg-command-' + ++overlayId;
      item.setAttribute('role','option');
      item.classList.add('lg-contour');
      item.tabIndex = -1;
    }
    this.filter();
  }
  filter() {
    const terms = this.input.value.trim().toLowerCase().split(/\s+/);
    // Clear previous filters in one batch before measuring author-hidden items.
    for (const group of this.groups) group.removeAttribute('data-lg-filtered');
    for (const item of this.commands) item.removeAttribute('data-lg-filtered');
    const visible = this.panel.open ? new Set(this.commands.filter(item =>
      item.getClientRects().length && getComputedStyle(item).visibility === 'visible')) : null;
    let count = 0;
    this.matchesList = [];
    for (const item of this.commands) {
      const group = item.parentElement;
      const text = [item.textContent,item.getAttribute('aria-label'),item.dataset.keywords,
        group === this.list ? '' : group.getAttribute('aria-label')].join(' ').toLowerCase();
      const match = !item.hidden && !group.hidden && (!visible || visible.has(item)) && terms.every(word => text.includes(word));
      item.toggleAttribute('data-lg-filtered',!match);
      item.setAttribute('aria-selected','false');
      if (!match) continue;
      count++;
      if (!item.matches(':disabled,[aria-disabled=true]')) this.matchesList.push(item);
    }
    for (const group of this.groups)
      group.toggleAttribute('data-lg-filtered', !group.querySelector('[role=option]:not([data-lg-filtered])'));
    this.empty.hidden = !!count;
    this.list.scrollTop = 0;
    this.highlight(this.matchesList[0]);
  }
  highlight(item, scroll = true) {
    this.active?.setAttribute('aria-selected','false');
    this.active = item;
    if (!item) return this.input.removeAttribute('aria-activedescendant');
    item.setAttribute('aria-selected','true');
    this.input.setAttribute('aria-activedescendant',item.id);
    if (scroll && this.panel.open) item.scrollIntoView({block:'nearest'});
  }
  show(anchor) {
    if (this.open) return;
    if (this.disabled || this.closest('[hidden],[inert]') || getComputedStyle(this).visibility !== 'visible')
      return this.removeAttribute('open');
    for (let node = this; node; node = node.parentElement ?? node.getRootNode().host) {
      if (getComputedStyle(node).display === 'none') return this.removeAttribute('open');
    }
    super.show(anchor);
  }
  layout() {
    const height = window.visualViewport?.height ?? innerHeight;
    const top = Math.min(90, height * .12);
    this.panel.style.top = top + 'px';
    this.body.style.maxHeight = Math.max(48, height - top - 12) + 'px';
  }
  present() {
    if (!this.panel.open) this.input.value = '';
    this.anchor?.setAttribute('aria-expanded','true');
    this.input.setAttribute('aria-expanded','true');
    super.present();
    this.refresh();
  }
  dismiss() {
    this.composing = false;
    this.input.setAttribute('aria-expanded','false');
    this.anchor?.setAttribute('aria-expanded','false');
    super.dismiss();
  }
  bindShortcut() {
    if (this.isConnected && this.hasAttribute('shortcut')) document.addEventListener('keydown',this.onShortcut);
    else document.removeEventListener('keydown',this.onShortcut);
  }
  attach() {
    super.attach();
    this.bindShortcut();
  }
  detach() {
    document.removeEventListener('keydown',this.onShortcut);
    super.detach();
  }
}

// Refresh only a gesture begun at the top of this scrollport. A scroll that
// reaches the top midway through a drag must not turn into a refresh.
class LgPullRefresh extends AsyncControl {
  static observedAttributes = [...AsyncControl.observedAttributes, 'label', 'pending-label', 'error-label'];
  runEvent = 'refresh';

  build() {
    const list = this.scroller = el('lg-scroll-area', 'lg-pull__list');
    list.append(...this.childNodes);
    const button = this.button = el('button', 'lg-pull__button lg-contour', { type: 'button' });
    this.mark = el('span', 'lg-pull__mark', { 'aria-hidden': 'true' });
    this.mark.innerHTML = '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10a8 8 0 1 0 0 5M20 4v6h-6"/></svg>';
    this.spinner = el('lg-spinner', '', { size: '24', role: 'presentation', 'aria-hidden': 'true', hidden: '' });
    this.label = el('span', 'lg-pull__label');
    this.status = el('span', 'lg-task__status', { role: 'status', 'aria-atomic': 'true' });
    const caption = el('span', 'lg-pull__caption');
    caption.append(this.mark, this.spinner, this.label);
    button.append(caption);
    this.append(button, list, this.status);
    this.classList.add('lg-contour');
    this.surface = new Surface(this, { bleed: 0, optics: optics(this, { blur: 8, refraction: 13, bezel: .24 }) });
    this.indicator = new Surface(button, { owner: this, bleed: 0, optics: optics(this, { blur: 4, refraction: 8 }) });
    this.motion = createSpring(0, progress => {
      const shift = reducedMotion.matches ? 0 : 38 * Math.tanh(progress * .75);
      list.style.translate = '0 ' + shift + 'px';
      button.style.translate = '0 ' + shift * .8 + 'px';
      this.mark.style.rotate = (reducedMotion.matches ? 0 : progress * 180) + 'deg';
      if (this.indicator.mode === 'copy') this.indicator.update();
    }, { stiffness: 365, damping: 32 });
    button.addEventListener('click', e => this.refresh(e.detail ? e.clientX : undefined));
    this.cancelDrag = dragGesture(list, 'y', down => {
      if (this.disabled || this.operation || list.scrollTop > 0 ||
          down.target.closest('input,textarea,select,button,a,[contenteditable],[role=spinbutton],[role=slider],[role=button],lg-scroll-area') !== list) return;
      for (let node = down.target; node !== list; node = node.parentElement) {
        if (node.scrollHeight > node.clientHeight && /auto|scroll/.test(getComputedStyle(node).overflowY)) return;
      }
      this.origin = down;
      const rest = this.state;
      const distancePx = Number(this.getAttribute('threshold'));
      const threshold = Number.isFinite(distancePx) && distancePx > 0 ? Math.max(8, distancePx) : 72;
      const distance = e => e.clientY - down.clientY;
      return {
        move: e => {
          if (list.scrollTop > 0 || distance(e) < 0) return this.cancelDrag();
          const progress = distance(e) / threshold;
          const state = progress >= 1 ? 'armed' : 'pulling';
          if (state !== this.state) this.setState(state);
          this.motion.set(Math.min(1.5, progress), { immediate: true });
        },
        end: (e, moved) => {
          this.origin = null;
          if (e && moved && list.scrollTop <= 0 && distance(e) >= threshold) this.refresh(e.clientX);
          else if (this.state !== rest) this.setState(rest);
        },
      };
    });
    // The browser may cancel the PointerEvent sequence as soon as scrolling
    // starts. Claim only one-finger downward pulls inside the list.
    list.addEventListener('touchmove', e => {
      const start = this.origin;
      if (!start) return;
      if (e.touches.length !== 1) return this.cancelDrag();
      const point = e.touches[0];
      if (e.cancelable && point.clientY-start.clientY > Math.abs(point.clientX-start.clientX)) e.preventDefault();
    }, { passive: false });
    this.setState('idle');
  }

  refresh(clientX) { return this.run(clientX); }
  attributeChangedCallback(name) {
    if (!this.button) return;
    if (name === 'sweep') return super.attributeChangedCallback(name);
    if (this.disabled) this.reset();
    else this.setState(this.state);
  }
  setState(state) {
    if (state === 'success') state = 'idle';
    if ((state === 'pulling' || state === 'armed') && this.state === state) return;
    const pending = state === 'pending';
    this.state = this.dataset.state = state;
    const idle = this.getAttribute('label') || 'Refresh';
    const busy = this.getAttribute('pending-label') || 'Refreshing';
    const retry = this.getAttribute('error-label') || 'Retry';
    const labels = [idle,busy,retry].join('\n');
    if (this.button.dataset.labels !== labels) this.button.dataset.labels = labels;
    const label = pending ? busy : state === 'error' ? retry : idle;
    if (this.label.textContent !== label) this.label.textContent = label;
    this.button.disabled = this.disabled;
    this.button.setAttribute('aria-disabled', String(this.disabled || pending));
    this.button.setAttribute('aria-busy', String(pending));
    this.scroller.setAttribute('aria-busy', String(pending));
    this.scroller.setAttribute('role','region');
    this.scroller.setAttribute('aria-label',this.getAttribute('aria-label') || idle);
    this.spinner.hidden = !pending;
    this.mark.hidden = pending;
    this.status.textContent = pending || state === 'error' ? label : '';
    if (state !== 'pulling' && state !== 'armed') this.motion.set(0);
  }
  attach() {
    this.surface.attach();
    this.indicator.attach();
  }
  detach() {
    this.reset();
    this.surface.detach();
    this.indicator.detach();
    this.motion.set(0, { immediate: true });
  }
}

// Magnify the line at the moving end of a native selection. Only copy text
// from the selected text node. No control values, cloned markup or screenshots.
class LgTextMagnifier extends LgElement {
  static observedAttributes = ['disabled','for','zoom'];
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled',on); }
  get open() { return !!this.lens?.isConnected; }
  get zoom() { return clamp(Number(this.getAttribute('zoom')) || 1.8,1.2,3); }
  syncShape() {
    const source = this.closest('[data-lg-shape="classic"],[data-lg-shape="soft"]');
    const preset = source?.dataset.lgShape ?? 'soft';
    if (this.lens.dataset.lgShape !== preset) this.lens.dataset.lgShape = preset;
  }
  set zoom(value) { if (Number.isFinite(value)) this.setAttribute('zoom',value); }
  get target() {
    const id = this.getAttribute('for');
    return id ? this.getRootNode().getElementById?.(id) : this;
  }
  build() {
    this.lens = el('div','lg-mag__lens lg-contour',{'aria-hidden':'true',inert:'',popover:'manual',backdrop:'none'});
    const view = el('div','lg-mag__view lg-contour');
    this.strip = el('span','lg-mag__strip');
    this.selected = el('span','lg-mag__selection');
    view.append(this.strip);
    this.lens.append(view);
    this.surface = new Surface(this.lens,{bleed:0,optics:optics(this,{blur:7,bezel:.35,refraction:12})});
    this.schedule = () => {
      if (!this.frame && !this.disabled) this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        this.show();
      });
    };
    this.observer = new ResizeObserver(this.schedule);
  }
  attributeChangedCallback(key) {
    if (!this.lens) return;
    if (key === 'zoom' && this.open) this.schedule();
    else this.close();
  }
  // Element-boundary selections (Select All, for example) can end between
  // child nodes. Walk inward to the first or last selected text run.
  endpoint(range,back) {
    let node = back ? range.startContainer : range.endContainer;
    let offset = back ? range.startOffset : range.endOffset;
    while (node?.nodeType === 1) {
      node = node.childNodes[back ? offset : offset-1];
      offset = back ? 0 : node?.length ?? node?.childNodes.length;
    }
    if (node?.nodeType !== 3 || !node.length) return;
    const parent = node.parentElement;
    if (parent.closest('input,textarea,select,button,script,style,template,[hidden],[inert],[aria-hidden=true],[role=textbox]')) return;
    const css = getComputedStyle(parent);
    if (css.visibility !== 'visible' || css.userSelect === 'none' || css.webkitUserSelect === 'none' ||
        css.webkitTextSecurity && css.webkitTextSecurity !== 'none' || css.writingMode !== 'horizontal-tb') return;
    return {node,offset,css};
  }
  show() {
    if (!this.isConnected || !this.lens) return;
    const target = this.target;
    const s = document.getSelection();
    const range = s?.rangeCount === 1 && !s.isCollapsed && s.getRangeAt(0);
    if (this.disabled || !range || !target?.contains(range.commonAncestorContainer) ||
        document.activeElement?.matches('input,textarea,select,[role=textbox]')) return this.close();
    for (const menu of editMenus) if (menu.selecting == null && menu.valid(range)) return this.close();
    const back = s.focusNode === range.startContainer && s.focusOffset === range.startOffset;
    const end = this.endpoint(range,back);
    if (!end) return this.close();
    const {node,offset,css} = end;
    const n = node.length;
    const probe = document.createRange();
    const rect = i => {
      probe.setStart(node,i);
      probe.setEnd(node,i+1);
      return probe.getBoundingClientRect();
    };
    const i = clamp(back ? offset : offset-1,0,n-1);
    const anchor = rect(i);
    const {left,top,right,bottom,visible} = selectionViewport(node);
    if (!visible(anchor) || right-left < 48 || bottom-top < 48) return this.close();

    // Bound work independently of the paragraph length. Use browser line
    // geometry, so a wrap at the focus never drags in the next line.
    const sameLine = k => {
      const box = rect(k);
      return Math.abs(box.top-anchor.top) < anchor.height*.5;
    };
    let lo = Math.max(0,i-64), hi = i;
    while (lo < hi) {
      const mid = (lo+hi) >> 1;
      if (sameLine(mid)) hi = mid;
      else lo = mid+1;
    }
    const start = lo;
    lo = i;
    hi = Math.min(n-1,i+64);
    while (lo < hi) {
      const mid = (lo+hi+1) >> 1;
      if (sameLine(mid)) lo = mid;
      else hi = mid-1;
    }
    const stop = hi+1;
    const a = range.startContainer === node ? Math.max(range.startOffset,start) : start;
    const b = range.endContainer === node ? Math.min(range.endOffset,stop) : stop;
    if (a >= b) return this.close();

    const {strip,selected,lens} = this;
    const slice = (from,to) => node.substringData(from,to-from);
    selected.textContent = slice(a,b);
    selected.toggleAttribute('data-back',back);
    strip.replaceChildren(slice(start,a),selected,slice(b,stop));
    for (const prop of ['fontFamily','fontSize','fontStyle','fontWeight','letterSpacing','wordSpacing','direction','textTransform'])
      strip.style[prop] = css[prop];
    strip.style.whiteSpace = /^(pre|pre-wrap|break-spaces)$/.test(css.whiteSpace) ? 'pre' : 'nowrap';
    if (!this.open) {
      openMagnifiers.add(this);
      this.syncShape();
      document.body.append(lens);
      lens.showPopover?.();
      this.observer.observe(target);
      this.listen();
    }
    const zoom = this.zoom;
    const size = parseFloat(css.fontSize)*zoom;
    lens.style.width = Math.min(216,right-left-16)+'px';
    lens.style.height = Math.min(bottom-top-16,Math.max(68,size*1.35+22))+'px';
    const w = lens.offsetWidth, h = lens.offsetHeight;
    const trailing = back === (css.direction === 'rtl');
    const caret = selected.offsetLeft + (trailing ? selected.offsetWidth : 0);
    // Keep context on screen at the ends of a line, with room for the caret.
    const half = w/2-22;
    const length = strip.offsetWidth*zoom;
    const center = length < half*2 ? length/2 : clamp(caret*zoom,half,length-half);
    strip.style.transform = 'translate(' + (-center) + 'px,-50%) scale(' + zoom + ')';
    const x = (trailing ? anchor.right : anchor.left) - w/2;
    let y = anchor.top-h-18;
    if (y < top+8) y = anchor.bottom+18;
    lens.style.left = clamp(x,left+8,right-w-8)+'px';
    lens.style.top = clamp(y,top+8,bottom-h-8)+'px';
    if (!this.surface.mode) this.surface.attach();
  }
  listen() {
    const signal = (this.session = new AbortController()).signal;
    const dismiss = () => this.close();
    window.addEventListener('scroll',this.schedule,{capture:true,signal});
    window.addEventListener('resize',this.schedule,{signal});
    window.visualViewport?.addEventListener('resize',this.schedule,{signal});
    window.visualViewport?.addEventListener('scroll',this.schedule,{signal});
    window.addEventListener('blur',dismiss,{signal});
    document.addEventListener('keydown',e => { if (e.key === 'Escape') dismiss(); },{signal});
    document.addEventListener('pointerdown',dismiss,{capture:true,signal});
    document.addEventListener('focusin',e => { if (!this.target?.contains(e.target)) dismiss(); },{signal});
  }
  close() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    if (!this.session) return;
    this.session.abort();
    this.session = null;
    openMagnifiers.delete(this);
    this.observer.disconnect();
    this.surface.detach();
    this.lens.remove();
    this.strip.replaceChildren();
    this.selected.textContent = '';
  }
  attach() {
    document.addEventListener('selectionchange',this.schedule);
  }
  detach() {
    document.removeEventListener('selectionchange',this.schedule);
    this.close();
  }
}

// A single glass surface spans both states. Measure the in-flight frame before
// cancelling a transition so a rapid reversal starts at the visible bounds.
class LgMorph extends LgElement {
  static observedAttributes = ['open','disabled','label'];
  get open() { return this.hasAttribute('open'); }
  set open(on) { this.toggleAttribute('open',!!on && !this.disabled); }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled',on); }
  show() { this.open = true; }
  close() { this.open = false; }
  toggle() { this.open = !this.open; }

  build() {
    const frame = this.frame = el('div','lg-morph__frame',{'aria-hidden':'true'});
    const body = this.body = el('div','lg-morph__body',{
      id:'lg-morph-' + ++overlayId,role:'group',tabindex:'-1',hidden:'',
    });
    const trigger = this.trigger = this.querySelector(':scope > button[slot="trigger"]') ||
      el('button','',{slot:'trigger'});
    if (!trigger.parentNode) trigger.textContent = this.getAttribute('label') || 'Open';
    trigger.remove();
    trigger.classList.add('lg-contour');
    trigger.type = 'button';
    trigger.setAttribute('aria-controls',body.id);
    body.append(...this.childNodes);
    prepareActions(body);
    // The real controls set the destination layout immediately. Animate only
    // the glass so the controls never stretch or wrap during a transition.
    this.append(frame,trigger,body);
    this.surface = new Surface(frame,{owner:this,bleed:4,optics:optics(this,{blur:7,refraction:14,bezel:.32})});
    trigger.addEventListener('click',() => this.show());
    body.addEventListener('click',e => {
      if (closeRequested(e,body)) this.close();
    });
    body.addEventListener('keydown',e => {
      if (this.open && consumeEscape(e)) this.close();
    });
  }
  cancelMotion() {
    if (!this.motion) return;
    reducedMotion.removeEventListener('change',this.finishMotion);
    this.motion.onfinish = this.motion.oncancel = null;
    this.motion.cancel();
    this.fade?.cancel();
    this.motion = this.fade = this.finishMotion = this.surface.mapSize = null;
  }
  sync(interactive) {
    const {frame,body,trigger} = this;
    body.setAttribute('aria-label',this.getAttribute('label') || trigger.getAttribute('aria-label') || trigger.textContent.trim());
    if (this.disabled && !trigger.disabled) trigger.disabled = this.locked = true;
    else if (!this.disabled && this.locked) trigger.disabled = this.locked = false;
    const open = this.open && !this.disabled;
    trigger.setAttribute('aria-expanded',String(open));
    if (body.hidden === !open) return;
    const first = interactive && !reducedMotion.matches && localBox(frame,new Map());
    this.cancelMotion();
    trigger.hidden = open;
    body.hidden = !open;
    if (!interactive) return;
    const bounds = first && frame.getBoundingClientRect();
    const last = bounds && localBox(frame,new Map(),bounds);
    if (first?.width && first.height && last?.width && last.height) {
      const {e:x,f:y} = last.matrix.inverse().multiply(first.matrix);
      const from = {left:x+'px',top:y+'px',width:first.width+'px',height:first.height+'px'};
      // Leave room for the small spring overshoot and the optical bleed.
      // A flush edge or a wrapping toolbar should settle without overshooting.
      const room = Math.min(bounds.left,document.documentElement.clientWidth-bounds.right);
      const bounce = room > this.surface.bleed + bounds.width*.03 && Math.abs(first.height-last.height) < 24;
      const timing = {duration:open ? 360 : 280,easing:bounce ? 'cubic-bezier(.2,.8,.25,1.12)' : 'cubic-bezier(.2,.8,.25,1)'};
      // The surface observer tracks the real frame edges on each resize.
      // Keep one destination refraction map throughout, including reversals.
      this.surface.mapSize = {width:frame.offsetWidth,height:frame.offsetHeight};
      const motion = this.motion = frame.animate([from,{left:'0px',top:'0px',width:'100%',height:'100%'}],timing);
      const fade = [{opacity:0},{opacity:1}];
      // Reveal the toolbar inside the growing glass. The trigger owns its
      // polygonal clip on fallback engines, including its hover background.
      if (open) {
        const inset = [y,last.width-x-first.width,last.height-y-first.height,x].map(n=>Math.max(0,n)+'px');
        fade[0].clipPath = 'inset('+inset.join(' ')+')';
        fade[1].clipPath = 'inset(0px)';
      }
      this.fade = (open ? body : trigger).animate(fade,timing);
      this.finishMotion = motion.onfinish = motion.oncancel = () => {
        this.cancelMotion();
        this.surface.update();
      };
      reducedMotion.addEventListener('change',this.finishMotion);
    }
    this.surface.update();
    this.surface.glass?.flush();
    let focus = trigger;
    if (open) {
      const targets = [...body.querySelectorAll('button,a[href],input,select,textarea,[tabindex],[contenteditable]')]
        .filter(n => n.tabIndex >= 0 && !n.closest('[inert]') && enabledAction(n));
      focus = targets.find(n => n.hasAttribute('autofocus')) ?? targets[0] ?? body;
    }
    focus.focus({preventScroll:true});
    if (this.open === open) this.dispatchEvent(new CustomEvent(open ? 'open' : 'close',{bubbles:true}));
  }
  attributeChangedCallback() {
    if (!this.frame || !this.isConnected) return;
    if (this.open && this.disabled) return this.close();
    this.sync(true);
  }
  attach() {
    this.sync(false);
    this.surface.attach();
    if (this.disabled) this.close();
  }
  detach() {
    this.cancelMotion();
    this.surface.detach();
  }
}

// The visible hole is padded. Only the exact target can receive pointer
// events, and only when the host explicitly opts into interaction.
let activeSpotlight;
class LgSpotlight extends LgElement {
  static observedAttributes = ['open','for','disabled','hidden','label','close-label','padding','allow-interaction'];
  get open() { return !!this.session; }
  set open(value) { this.toggleAttribute('open',value); }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(value) { this.toggleAttribute('disabled',value); }
  get target() {
    const id = this.getAttribute('for');
    return id ? this.getRootNode().getElementById?.(id) : null;
  }
  get interactive() { return this.hasAttribute('allow-interaction'); }
  build() {
    const layer = this.layer = el('div','lg-spot__layer',{hidden:'',popover:'manual'});
    this.mask = el('div','lg-spot__mask',{'aria-hidden':'true'});
    this.ring = el('div','lg-spot__ring',{'aria-hidden':'true'});
    this.shield = el('div','lg-spot__shield',{'aria-hidden':'true'});
    this.panel = el('div','lg-spot__panel lg-overlay lg-contour',{
      role:'dialog',id:'lg-spot-'+ ++overlayId,tabindex:'-1'
    });
    const body = this.body = el('div','lg-overlay__body',{id:this.panel.id+'-body'});
    const trigger = this.trigger = this.querySelector(':scope > [slot=trigger]');
    body.append(...[...this.childNodes].filter(n => n !== trigger));
    prepareActions(body);
    if (trigger) {
      if (trigger.localName === 'button' && !trigger.hasAttribute('type')) trigger.type = 'button';
      trigger.setAttribute('aria-expanded','false');
      trigger.setAttribute('aria-controls',this.panel.id);
      trigger.setAttribute('aria-haspopup','dialog');
      trigger.addEventListener('click',() => this.show());
    }
    this.exit = el('button','lg-spot__exit lg-contour',{type:'button','data-lg-close':''});
    this.exit.innerHTML = icon('clear');
    this.panel.setAttribute('aria-describedby',body.id);
    this.panel.append(body,this.exit);
    layer.append(this.mask,this.ring,this.shield,this.panel);
    this.append(layer);
    this.surface = new Surface(this.panel,{owner:this,bleed:0,optics:optics(this,{blur:9,refraction:14})});
    layer.addEventListener('click',e => {
      if (e.target === this.shield || closeRequested(e,this.panel)) this.close();
    });
    this.panel.addEventListener('keydown',e => { if (consumeEscape(e)) this.close(); });
    this.tick = () => {
      if (this.open && this.layout()) this.frame = requestAnimationFrame(this.tick);
    };
  }
  labels() {
    this.panel.setAttribute('aria-label',this.getAttribute('label') || 'Spotlight');
    this.panel.setAttribute('aria-modal',String(!this.interactive));
    this.exit.setAttribute('aria-label',this.getAttribute('close-label') || 'Close');
    if (this.trigger?.localName === 'button') {
      if (this.disabled && !this.trigger.disabled) this.trigger.disabled = this.locked = true;
      if (!this.disabled && this.locked) this.trigger.disabled = this.locked = false;
    }
  }
  attributeChangedCallback(name) {
    if (!this.layer || !this.isConnected) return;
    if (name === 'open') return this.hasAttribute('open') ? this.show() : this.close();
    this.labels();
    if (this.disabled || this.hidden) this.close();
    else if (this.open) this.refresh();
  }
  attach() {
    this.labels();
    if (this.hasAttribute('open')) this.show();
  }
  detach() { this.close(false); }
  show(id) {
    if (id != null) this.setAttribute('for',id);
    if (!this.isConnected || this.open) return;
    const target = this.target;
    const modal = document.querySelector('dialog:modal');
    if (this.disabled || this.hidden || !target || !target.getClientRects().length || this.layer.contains(target) ||
        modal && (!modal.contains(this) || !modal.contains(target)))
      return this.removeAttribute('open');
    activeSpotlight?.close(false);
    activeSpotlight = this;
    this.previous = document.activeElement;
    const {signal} = this.session = new AbortController();
    this.setAttribute('open','');
    this.trigger?.setAttribute('aria-expanded','true');
    this.layer.hidden = false;
    this.layer.showPopover?.();
    this.refresh();
    if (!this.open) return;
    this.surface.attach();
    this.frame = requestAnimationFrame(this.tick);
    document.addEventListener('keydown',e => this.navigate(e),{signal});
    document.addEventListener('focusin',e => {
      const path = e.composedPath();
      if (!path.includes(this.layer) && !(this.interactive && path.includes(this.anchor))) this.close(false);
    },{signal});
    // A sibling positioned above the target must not inherit its permission.
    const guard = e => {
      const path = e.composedPath();
      if (path.includes(this.layer) || this.interactive && path.includes(this.anchor)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    document.addEventListener('pointerdown',guard,{capture:true,signal});
    document.addEventListener('click',guard,{capture:true,signal});
    (this.body.querySelector('[autofocus]') ?? this.exit).focus({preventScroll:true});
    this.dispatchEvent(new CustomEvent('open',{bubbles:true}));
  }
  navigate(e) {
    if (e.defaultPrevented || e.isComposing) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      return this.close();
    }
    if (e.key !== 'Tab') return;
    const selector = 'button,a[href],input,textarea,select,[tabindex],[contenteditable]';
    const items = [...this.panel.querySelectorAll(selector)];
    if (this.interactive) items.push(this.anchor,...this.anchor.querySelectorAll(selector));
    const stops = items.filter(n => n.tabIndex >= 0 && !n.matches(':disabled') && !n.closest('[inert]') && n.getClientRects().length);
    const i = stops.indexOf(document.activeElement);
    e.preventDefault();
    stops[(i+(e.shiftKey ? -1 : 1)+stops.length)%stops.length]?.focus({preventScroll:true});
  }
  refresh() {
    if (!this.open) return;
    const target = this.target;
    if (!target || this.layer.contains(target)) return this.close();
    this.clips = [];
    for (let node = target.parentElement; node && node !== document.body; node = node.parentElement) {
      const {overflowX,overflowY} = getComputedStyle(node);
      if (overflowX !== 'visible' || overflowY !== 'visible')
        this.clips.push({node,x:overflowX !== 'visible',y:overflowY !== 'visible'});
    }
    if (this.anchor !== target) {
      this.anchor = target;
      this.from = this.box;
      this.start = performance.now();
      if (!this.bounds() && target.getClientRects().length)
        target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    }
    if (!this.panel.contains(document.activeElement) && !(this.interactive && target.contains(document.activeElement)))
      this.exit.focus({preventScroll:true});
    this.key = '';
    this.layout();
  }
  bounds() {
    let {left,top,right,bottom} = this.anchor.getBoundingClientRect();
    for (const {node,x,y} of this.clips) {
      const r = node.getBoundingClientRect();
      if (x) {
        left = Math.max(left,r.left);
        right = Math.min(right,r.right);
      }
      if (y) {
        top = Math.max(top,r.top);
        bottom = Math.min(bottom,r.bottom);
      }
    }
    if (left < right && top < bottom && left < innerWidth && right > 0 && top < innerHeight && bottom > 0)
      return [left,top,right,bottom];
  }
  layout() {
    // Track transforms and layout shifts too. Only write styles on changed frames.
    const goal = this.bounds();
    if (!goal || !this.layer.getClientRects().length || getComputedStyle(this.anchor).visibility !== 'visible')
      return this.close();
    const vp = window.visualViewport;
    const x = vp?.offsetLeft ?? 0, y = vp?.offsetTop ?? 0;
    const w = vp?.width ?? document.documentElement.clientWidth, h = vp?.height ?? innerHeight;
    const key = [...goal,x,y,w,h,this.panel.offsetWidth,this.panel.offsetHeight].join();
    if (!this.from && key === this.key) return true;
    this.key = key;
    const t = reducedMotion.matches ? 1 : Math.min(1,(performance.now()-this.start)/240);
    if (t >= 1) this.from = null;
    this.box = this.from ? goal.map((v,i) => v+(this.from[i]-v)*(1-t)**3) : goal;
    const padding = this.hasAttribute('padding') ? clamp(Number(this.getAttribute('padding')) || 0,0,80) : 8;
    const [x0,y0,x1,y1] = this.box;
    const left = clamp(x0-padding,x,x+w), top = clamp(y0-padding,y,y+h);
    const right = clamp(x1+padding,x,x+w), bottom = clamp(y1+padding,y,y+h);
    const hole = (x1,y1,x2,y2) => 'polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,' +
      [[x1,y1],[x2,y1],[x2,y2],[x1,y2],[x1,y1]].map(p=>p.join('px ')+'px').join(',')+')';
    this.mask.style.clipPath = hole(left,top,right,bottom);
    this.shield.style.clipPath = this.interactive && !this.from ? hole(...goal) : 'none';
    Object.assign(this.ring.style,{left:left+'px',top:top+'px',width:(right-left)+'px',height:(bottom-top)+'px'});
    const above = top-y > y+h-bottom;
    this.panel.style.maxWidth = Math.max(0,w-24)+'px';
    this.body.style.maxHeight = Math.max(44,(above ? top-y : y+h-bottom)-24)+'px';
    const p = this.panel.getBoundingClientRect();
    if (usePolygon) this.panel.style.setProperty('--_lg-cap',Math.min(p.width,p.height)/2+'px');
    this.panel.style.left = clamp((left+right-p.width)/2,x+12,x+w-p.width-12)+'px';
    this.panel.style.top = clamp(above ? top-p.height-12 : bottom+12,y+12,y+h-p.height-12)+'px';
    if (this.surface.mode === 'copy') this.surface.update();
    return true;
  }
  close(restore = true) {
    if (!this.open) return;
    this.session.abort();
    this.session = activeSpotlight = null;
    cancelAnimationFrame(this.frame);
    this.removeAttribute('open');
    this.trigger?.setAttribute('aria-expanded','false');
    if (this.isConnected) this.layer.hidePopover?.();
    this.layer.hidden = true;
    if (this.surface.mode) this.surface.detach();
    const previous = this.trigger?.isConnected ? this.trigger : this.previous;
    this.previous = this.anchor = this.clips = this.from = this.box = null;
    if (restore && previous?.isConnected) previous.focus({preventScroll:true});
    this.dispatchEvent(new CustomEvent('close',{bubbles:true}));
  }
}

// Two sticky boxes share the same scrollport. The bar pins first, the outer
// track pins 56px later. Their actual offset is the collapse distance, even
// when earlier page content, a top inset or a nested scroller shifts the title.
class LgLargeTitle extends LgElement {
  static observedAttributes = ['label'];
  get progress() { return this.fraction ?? 0; }
  get collapsed() { return this.progress === 1; }
  build() {
    this.setAttribute('role',this.getAttribute('role') || 'navigation');
    const bar = this.bar = el('div','lg-title__bar');
    const heading = this.querySelector(':scope > :is(h1,h2,h3,h4,h5,h6)') || el('h2');
    heading.classList.add('lg-title__heading');
    const actions = this.actions = actionItems(this);
    prepareActions(this);
    if (!heading.parentNode) heading.append(...[...this.childNodes].filter(n => !actions.includes(n)));
    for (const item of actions) item.classList.add('lg-contour');
    bar.append(...actions.filter(a => a.slot === 'start'),heading,...actions.filter(a => a.slot !== 'start'));
    this.append(bar);
    this.surface = new Surface(bar,{owner:this,bleed:0,optics:optics(this,{refraction:13,bezel:.36,blur:8})});
    this.schedule = () => {
      if (!this.frame) this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        this.refresh();
      });
    };
  }
  attributeChangedCallback(name,old,value) {
    if (value != null) this.setAttribute('aria-label',value);
    else if (this.getAttribute('aria-label') === old) this.removeAttribute('aria-label');
  }
  refresh() {
    const bar = this.bar;
    if (!bar || !this.isConnected) return;
    const distance = this.offsetHeight - bar.offsetHeight;
    const progress = distance > 0 ? clamp(bar.offsetTop/distance,0,1) : 0;
    const p = reducedMotion.matches ? Number(progress > 0) : progress;
    const inset = this.actions.reduce((max,a) => Math.max(max,12+a.offsetWidth),14);
    const gap = lerp(14,inset,Math.min(1,p*3));
    if (p === this.fraction && gap === this.gap) return;
    this.fraction = p;
    this.gap = gap;
    bar.style.setProperty('--lg-title-progress',p);
    bar.style.setProperty('--lg-title-gap',gap+'px');
    this.toggleAttribute('data-collapsed',this.collapsed);
  }
  attach() {
    this.surface.attach();
    let root = this.parentElement;
    while (root && root !== document.body && !/auto|scroll|hidden/.test(getComputedStyle(root).overflowY)) root = root.parentElement;
    this.scroller = root && root !== document.body ? root : window;
    this.scroller.addEventListener('scroll',this.schedule,{passive:true});
    reducedMotion.addEventListener?.('change',this.schedule);
    this.observer = new ResizeObserver(this.schedule);
    for (const node of [this,this.bar,...this.actions]) this.observer.observe(node);
    this.refresh();
  }
  detach() {
    this.scroller.removeEventListener('scroll',this.schedule);
    this.scroller = null;
    reducedMotion.removeEventListener?.('change',this.schedule);
    this.observer.disconnect();
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.surface.detach();
  }
}

// Collection fields use native inputs so external forms, reset and repeated
// names work even without ElementInternals.
class CollectionControl extends LgElement {
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled',on); }
  mount(frame = this) {
    this.classList.add('lg-contour');
    this.surface = new Surface(frame,{owner:this,bleed:6,
      optics:optics(this,{refraction:12,blur:6,bezel:.4,specular:.65})});
    this.reset = e => {
      if (this.control.form === e.target) queueMicrotask(() => {
        if (!e.defaultPrevented && this.isConnected) this.restore();
      });
    };
  }
  attach() {
    this.surface.attach();
    document.addEventListener('reset',this.reset,true);
  }
  detach() {
    this.surface.detach();
    document.removeEventListener('reset',this.reset,true);
  }
  notify(commit = true) {
    this.dispatchEvent(new Event('input',{bubbles:true,composed:true}));
    if (commit) this.dispatchEvent(new Event('change',{bubbles:true}));
  }
  entry(value, key = 'name') {
    const input = el('input',null,{type:'hidden',value});
    const name = this.getAttribute(key);
    if (name) input.name = name;
    copyAttribute(this,input,'form');
    input.disabled = this.disabled;
    return input;
  }
}
const tokenParts = text => text.split(/[,，;；\r\n]+/).map(v=>v.trim()).filter(Boolean);

class LgTokenInput extends withOptions(CollectionControl) {
  static observedAttributes = ['disabled','readonly','name','form','value','placeholder','label','aria-label','required','remove-label','list-only'];
  build() {
    this.options = [...this.querySelectorAll(':scope > option')];
    this.tokens = el('span','lg-tokens__items');
    this.frame = el('div','lg-field lg-contour');
    const input = this.trigger = this.control = el('input','lg-field__text',{type:'text',autocomplete:'off'});
    this.frame.append(this.tokens,input);
    this.replaceChildren(this.frame);
    this.mount(this.frame);
    this.frame.addEventListener('click',e=>{ if (!e.target.closest('button')) input.focus(); });
    input.addEventListener('keydown',e=>{
      if (e.isComposing || e.keyCode === 229 || this.locked || e.ctrlKey || e.metaKey || e.altKey) return;
      const prev = getComputedStyle(this).direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
      if (!input.selectionStart && !input.selectionEnd && (e.key === prev || (e.key === 'Backspace' && !input.value))) {
        const last = this.tokens.querySelector('button:last-of-type');
        if (last) { e.preventDefault(); this.close(); last.focus(); }
      } else if ((e.key === 'Enter' || /^[,，;；]$/.test(e.key)) && input.value.trim()) {
        if (e.key === 'Enter' && this.open && this.list.active >= 0) return;
        e.preventDefault();
        this.commit(input.value);
      }
    });
    this.list = new ChoiceList(this,true);
    input.addEventListener('input',e=>{
      e.stopPropagation();
      this.validate();
      if (!e.isComposing) this.show();
    });
    input.addEventListener('change',e=>e.stopPropagation());
    input.addEventListener('compositionend',()=>this.show());
    input.addEventListener('paste',e=>{
      const text = e.clipboardData?.getData('text/plain');
      if (!this.locked && text && /[,，;；\r\n]/.test(text)) {
        e.preventDefault();
        this.commit(input.value.slice(0,input.selectionStart)+text+input.value.slice(input.selectionEnd));
      }
    });
    this.tokens.addEventListener('keydown',e=>{
      const buttons = [...this.tokens.querySelectorAll('button')], i = buttons.indexOf(e.target);
      if (i < 0) return;
      const dir = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
      if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); e.target.click(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        (buttons[Math.max(0,i + (e.key === 'ArrowRight' ? dir : -dir))] ?? input).focus();
      }
    });
    this.restore();
    if (this.initial) { this.values = this.initial; delete this.initial; }
  }
  get locked() { return this.disabled || this.hasAttribute('readonly'); }
  get open() { return !!this.list?.session; }
  get values() { return [...(this.chosen ?? this.initial ?? [])]; }
  set values(values) {
    if (!this.control) { this.initial = Array.from(values,String); return; }
    this.chosen = this.normalize(values);
    this.control.value = '';
    this.close();
    this.sync();
  }
  normalize(values) {
    const result = new Set();
    for (const raw of values) {
      const v = String(raw).trim();
      if (!v) continue;
      const opt = this.options.find(o => o.value === v) ?? this.options.find(o => o.label === v);
      if (opt ? !opt.disabled && opt.value : !this.hasAttribute('list-only')) result.add(opt?.value ?? v);
    }
    return [...result];
  }
  restore() {
    this.values = this.hasAttribute('value') ? tokenParts(this.getAttribute('value')) :
      this.options.filter(o=>o.defaultSelected || o.selected).map(o=>o.value);
  }
  updateOptions(options,append) {
    options.forEach(o=>o.remove());
    this.options = append ? this.options.concat(options) : options;
    this.chosen = this.normalize(this.chosen);
    this.sync();
  }
  attributeChangedCallback(key) {
    if (!this.control) return;
    if (key === 'value') return this.restore();
    if (this.locked) this.close();
    this.chosen = this.normalize(this.chosen);
    this.sync();
  }
  sync() {
    const input = this.control;
    input.disabled = this.disabled;
    input.readOnly = this.locked;
    copyAttribute(this,input,'form');
    input.placeholder = this.getAttribute('placeholder') || '';
    input.setAttribute('aria-label',this.getAttribute('label') || this.getAttribute('aria-label') || input.placeholder || 'Tags');
    this.validate();
    this.tokens.replaceChildren();
    this.chosen.forEach((value,i)=>{
      const label = this.options.find(o=>o.value===value)?.label || value;
      const tag = el('button','lg-token lg-contour',{type:'button','aria-label':(this.getAttribute('remove-label') || 'Remove')+' '+label});
      const text = el('span');
      text.textContent = label;
      tag.append(text);
      tag.insertAdjacentHTML('beforeend',icon('clear'));
      tag.disabled = this.locked;
      tag.onclick = () => {
        if (this.locked || !this.dispatchEvent(new CustomEvent('remove',{bubbles:true,cancelable:true,detail:{value}}))) return;
        this.chosen = this.chosen.filter(v=>v!==value);
        this.close();
        this.sync();
        (this.tokens.querySelectorAll('button')[i] ?? input).focus({preventScroll:true});
        this.notify();
      };
      this.tokens.append(tag,this.entry(value));
    });
  }
  focus(opts) { this.control?.focus(opts); }
  validate() {
    const input = this.control;
    input.required = this.hasAttribute('required') && !this.chosen.length;
    input.setCustomValidity(input.required && input.value ? input.getAttribute('aria-label') : '');
  }
  commit(text) {
    const values = this.normalize(tokenParts(text));
    if (!values.length) return;
    const old = this.chosen.length;
    this.values = this.chosen.concat(values);
    if (this.chosen.length !== old) this.notify();
  }
  choose(option) {
    if (this.locked || option.disabled) return;
    this.values = this.chosen.concat(option.value);
    this.notify();
    this.dispatchEvent(new CustomEvent('pick',{bubbles:true,detail:{value:option.value,option}}));
  }
  show() {
    if (!this.isConnected || this.locked) return;
    const query = this.control.value.trim().toLowerCase();
    const rows = this.options.filter(o=>!this.chosen.includes(o.value) && (o.label+' '+o.value).toLowerCase().includes(query));
    if (!rows.length) return this.close();
    this.list.render(rows, this.hasAttribute('list-only') ? rows.findIndex(o=>!o.disabled) : -1);
  }
  close() { this.list?.close(); }
  detach() { this.close(); super.detach(); }
}

// Date-only arithmetic stays on the Gregorian calendar. Parse ISO strings
// directly so years 0001–0099 are never remapped to the twentieth century.
function civilDay(iso, delta = 0) {
  const date = new Date(iso+'T00:00:00Z');
  date.setUTCDate(date.getUTCDate()+delta);
  return date;
}
function shiftDay(iso, days) {
  const date = civilDay(iso,days);
  return dateString([date.getUTCFullYear(),date.getUTCMonth()+1,date.getUTCDate()]);
}
function shiftMonth(iso, delta) {
  const [year,month,day] = iso.split('-').map(Number);
  const n = clamp(year*12+month-1+delta,12,119999);
  const y = Math.floor(n/12), m = n%12+1;
  return dateString([y,m,Math.min(day,monthLength(y,m))]);
}

class LgCalendar extends CollectionControl {
  static observedAttributes = ['name','end-name','form','disabled','min','max','value','end','range','first-day','disabled-dates','lang','label','previous-label','next-label'];
  get value() { return this.startDate ?? this.initial?.[0] ?? this.getAttribute('value') ?? ''; }
  set value(value) { this.setRange(value,''); }
  get end() { return this.endDate ?? this.initial?.[1] ?? this.getAttribute('end') ?? ''; }
  set end(value) { this.setRange(this.value,value); }
  get range() { return this.hasAttribute('range'); }
  set range(on) { this.toggleAttribute('range',on); }
  build() {
    const head = el('div','lg-cal__head');
    this.heading = el('strong',null,{id:'lg-month-'+ ++overlayId,'aria-live':'polite'});
    const arrow = (text,step) => {
      const button = el('button','lg-contour',{type:'button'});
      button.textContent = text;
      button.onclick = () => this.moveMonth(step);
      return button;
    };
    this.prev = arrow('‹',-1);
    this.next = arrow('›',1);
    head.append(this.heading,this.prev,this.next);
    this.grid = el('div','lg-cal__grid',{role:'grid','aria-labelledby':this.heading.id});
    this.entries = el('span',null,{hidden:''});
    this.replaceChildren(head,this.grid,this.entries);
    this.grid.addEventListener('click',e=>{
      const day = e.target.dataset.date;
      if (day && this.allowed(day)) this.pick(day);
    });
    this.grid.addEventListener('pointerover',e=>{
      if (e.pointerType !== 'touch' && e.target.dataset.date) this.preview(e.target.dataset.date);
    });
    this.grid.addEventListener('pointerleave',()=>this.preview(''));
    this.grid.addEventListener('keydown',e=>this.key(e));
    this.mount();
    this.configure();
    this.restore();
    if (this.initial) { this.setRange(...this.initial); delete this.initial; }
  }
  configure() {
    const iso = (key,fallback) => validDate(this.getAttribute(key)) ? this.getAttribute(key) : fallback;
    this.lo = iso('min','0001-01-01');
    this.hi = iso('max','9999-12-31');
    this.blocked = new Set((this.getAttribute('disabled-dates') || '').split(/[,\s]+/).filter(validDate));
    let lang = this.closest('[lang]')?.lang || navigator.language;
    try { lang = Intl.getCanonicalLocales(lang)[0]; } catch { lang = 'en'; }
    const fmt = opts => new Intl.DateTimeFormat(lang,{timeZone:'UTC',calendar:'gregory',...opts});
    this.caption = fmt({month:'long',year:'numeric'});
    this.dateLabel = fmt({dateStyle:'full'});
    this.weekday = fmt({weekday:'short'});
    this.numeral = new Intl.NumberFormat(lang,{useGrouping:false});
    const locale = new Intl.Locale(lang);
    const first = (locale.getWeekInfo?.() ?? locale.weekInfo)?.firstDay ?? 1;
    this.first = /^[0-6]$/.test(this.getAttribute('first-day')) ? Number(this.getAttribute('first-day')) : first%7;
  }
  allowed(day) {
    return validDate(day) && day>=this.lo && day<=this.hi && !this.blocked.has(day);
  }
  blockedBetween(a,b) {
    for (const day of this.blocked) if (day >= a && day <= b) return true;
    return false;
  }
  bounded(day) {
    return day < this.lo ? this.lo : day > this.hi ? this.hi : day;
  }
  restore() { this.setRange(this.getAttribute('value'),this.getAttribute('end')); }
  setRange(from,to = '') {
    if (!this.grid) { this.initial = [from,to]; return; }
    let a = this.allowed(from) ? from : '', b = this.range && a && this.allowed(to) ? to : '';
    if (b && b < a) [a,b] = [b,a];
    this.startDate = a;
    this.endDate = b && !this.blockedBetween(a,b) ? b : '';
    const now = new Date();
    this.today = dateString([now.getFullYear(),now.getMonth()+1,now.getDate()]);
    this.cursor = this.bounded(a || this.today);
    this.render();
  }
  attributeChangedCallback(key) {
    if (!this.grid) return;
    this.configure();
    if (key === 'value' || key === 'end') this.restore();
    else if (['range','min','max','disabled-dates'].includes(key)) this.setRange(this.value,this.end);
    else this.render();
  }
  pick(day) {
    if (this.disabled) return;
    if (this.range && this.value && !this.end) {
      const [a,b] = [this.value,day].sort();
      const restart = this.blockedBetween(a,b);
      this.startDate = restart ? day : a;
      this.endDate = restart ? '' : b;
    } else {
      this.startDate = day;
      this.endDate = '';
    }
    this.cursor = day;
    this.render(true);
    this.notify(!this.range || !!this.end);
  }
  moveMonth(step, focus = false) {
    if (this.disabled || !Number.isInteger(step)) return;
    this.cursor = this.bounded(shiftMonth(this.cursor,step));
    this.render(focus);
  }
  focus(opts) { this.grid?.querySelector('[tabindex="0"]')?.focus(opts); }
  key(e) {
    const day = e.target.dataset.date;
    if (!day || this.disabled || e.altKey || e.ctrlKey || e.metaKey) return;
    const dir = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    const dow = (civilDay(day).getUTCDay()-this.first+7)%7;
    const step = {ArrowRight:dir,ArrowLeft:-dir,ArrowDown:7,ArrowUp:-7,Home:-dow,End:6-dow}[e.key];
    if (e.key === 'PageDown' || e.key === 'PageUp') {
      e.preventDefault();
      this.cursor = day;
      return this.moveMonth((e.key === 'PageDown' ? 1 : -1)*(e.shiftKey ? 12 : 1),true);
    }
    if (typeof step !== 'number' || !step) return;
    e.preventDefault();
    let next = shiftDay(day,step);
    const sign = Math.sign(step);
    while (this.blocked.has(next)) next = shiftDay(next,sign);
    if (!this.allowed(next)) return;
    this.cursor = next;
    this.render(true);
  }
  preview(day) {
    if (!this.range || !this.value || this.end) return;
    const [a,b] = [this.value,day].sort();
    const valid = this.allowed(day) && !this.blockedBetween(a,b);
    for (const node of this.grid.querySelectorAll('[data-date]')) {
      const date = node.dataset.date;
      node.toggleAttribute('data-preview',valid && date >= a && date <= b && date!==this.value);
    }
  }
  render(focus = false) {
    const month = this.cursor.slice(0,7), first = month+'-01';
    const date = civilDay(first);
    this.heading.textContent = this.caption.format(date);
    this.prev.disabled = this.disabled || month <= this.lo.slice(0,7);
    this.next.disabled = this.disabled || month >= this.hi.slice(0,7);
    for (const [btn,key,delta] of [[this.prev,'previous-label',-1],[this.next,'next-label',1]])
      btn.setAttribute('aria-label',this.getAttribute(key) || this.caption.format(civilDay(shiftMonth(first,delta))));
    const row = () => el('div','lg-cal__row',{role:'row'});
    let week = row();
    this.setAttribute('role','group');
    if (this.hasAttribute('label')) this.setAttribute('aria-label',this.getAttribute('label'));
    this.grid.setAttribute('aria-multiselectable',String(this.range));
    this.grid.replaceChildren(week);
    for (let i=0;i<7;i++) {
      const label = el('span',null,{role:'columnheader'});
      label.textContent = this.weekday.format(civilDay('2024-01-07',i+this.first));
      week.append(label);
    }
    const offset = (date.getUTCDay()-this.first+7)%7;
    const days = monthLength(date.getUTCFullYear(),date.getUTCMonth()+1);
    let firstEnabled, active;
    for (let i=0;i<Math.ceil((days+offset)/7)*7;i++) {
      if (i%7 === 0) { week = row(); this.grid.append(week); }
      const n = i-offset+1;
      const cell = el('div',null,{role:'gridcell'});
      week.append(cell);
      if (n<1 || n>days) continue;
      const iso = month+'-'+String(n).padStart(2,'0');
      const d = civilDay(iso);
      const btn = el('button','lg-contour',{type:'button','data-date':iso,'aria-label':this.dateLabel.format(d),tabindex:'-1'});
      btn.disabled = this.disabled || !this.allowed(iso);
      btn.textContent = this.numeral.format(n);
      const edge = iso === this.value || iso === this.end;
      btn.toggleAttribute('data-edge',edge);
      cell.setAttribute('aria-selected',String(edge || (iso>this.value && iso<this.end)));
      if (iso===this.today) btn.setAttribute('aria-current','date');
      if (!btn.disabled) {
        firstEnabled ??= btn;
        if (iso===this.cursor) active = btn;
      }
      cell.append(btn);
    }
    active ??= firstEnabled;
    if (active) { active.tabIndex = 0; this.cursor = active.dataset.date; }
    this.control = this.entry(this.value);
    this.entries.replaceChildren(this.control);
    if (this.range && this.end) this.entries.append(this.entry(this.end,this.hasAttribute('end-name') ? 'end-name' : 'name'));
    if (focus) {
      if (active) { active.focus({preventScroll:true}); this.preview(this.cursor); }
      else (this.next.disabled ? this.prev : this.next).focus();
    }
  }
}

// Checkboxes stay on their source rows through reorder and form submission.
// The stable value, rather than a mutable row index, anchors a range.
class LgSelectionList extends CollectionControl {
  static observedAttributes = ['name','form','disabled','label','all-label','editable','editing','edit-label','done-label'];
  get editing() { return !this.hasAttribute('editable') || this.hasAttribute('editing'); }
  set editing(on) {
    if (!on) this.setAttribute('editable','');
    this.toggleAttribute('editing',on);
  }
  get values() { return this.rows ? this.rows.filter(r=>r.box.checked && !r.box.disabled).map(r=>r.key) : this.initial ?? []; }
  set values(values) {
    const next = Array.from(values,String);
    if (!this.rows) { this.initial = next; return; }
    this.selected = new Set(next);
    this.sync();
  }
  build() {
    this.known = new WeakMap();
    this.selected = new Set();
    this.head = el('div','lg-bulk__head');
    const label = el('label');
    this.control = el('input','lg-bulk__box',{type:'checkbox'});
    this.allText = el('span');
    this.total = el('output',null,{'aria-live':'polite'});
    this.edit = el('button','lg-contour',{type:'button'});
    label.append(this.control,this.allText);
    this.head.append(label,this.total,this.edit);
    this.prepend(this.head);
    this.mount();
    this.refresh();
    if (this.initial) { this.values = this.initial; delete this.initial; }
    this.edit.onclick = () => { this.editing = !this.editing; };
    this.control.addEventListener('click',()=>this.commit(this.control.checked ? this.enabled() : []));
    const rowFor = node => this.rows.find(r=>r.item.contains(node));
    const excluded = node => !node.matches('.lg-bulk__box') && node.closest('a,button,label,textarea,select,input,[contenteditable],lg-swipe-actions,lg-switch,lg-slider,lg-range-slider,[role=button]');
    // Expose one list-level input/change pair, including when clicking the
    // native checkbox. Its own change still reaches direct listeners.
    for (const name of ['input','change']) this.addEventListener(name,e=>{
      if (e.target.matches('.lg-bulk__box')) e.stopImmediatePropagation();
    });
    this.addEventListener('click',e=>{
      const row = rowFor(e.target);
      if (!row || !this.editing || row.box.disabled || excluded(e.target)) return;
      const on = e.shiftKey && this.anchor ? this.selected.has(this.anchor) : !this.selected.has(row.key);
      const keys = this.enabled();
      const a = e.shiftKey ? keys.indexOf(this.anchor) : -1, b = keys.indexOf(row.key);
      if (a < 0) this.anchor = row.key;
      this.commit(this.span(keys,a < 0 ? b : a,b,on,this.selected));
      row.box.focus({preventScroll:true});
    });
    this.addEventListener('keydown',e=>{
      const row = rowFor(e.target);
      if (!row || row.box!==e.target) return;
      const dir = {ArrowDown:1,ArrowUp:-1}[e.key];
      if (!dir) return;
      e.preventDefault();
      const keys = this.enabled(), i = keys.indexOf(row.key);
      const to = clamp(i+dir,0,keys.length-1);
      if (e.shiftKey) {
        if (!this.rangeBase || !keys.includes(this.anchor)) {
          this.anchor = row.key;
          this.rangeBase = new Set(this.selected);
        }
        this.commit(this.span(keys,keys.indexOf(this.anchor),to,true,this.rangeBase),true);
      } else this.rangeBase = null;
      this.rows.find(r=>r.key===keys[to])?.box.focus();
    });
    this.cancelDrag = dragGesture(this,'y',down=>{
      const row = rowFor(down.target);
      if (!row || !this.editing || row.box.disabled || excluded(down.target)) return;
      if (down.pointerType==='touch' && down.target!==row.box) return;
      const keys = this.enabled(), start = keys.indexOf(row.key);
      const before = new Set(this.selected), on = !before.has(row.key);
      const rows = this.rows.filter(r=>!r.box.disabled);
      const centers = rows.map(({item})=>{ const box=item.getBoundingClientRect(); return box.top+box.height/2; });
      let last = -1;
      return {
        move:e=>{
          let to = 0;
          for (let i=1;i<centers.length;i++)
            if (Math.abs(centers[i]-e.clientY)<Math.abs(centers[to]-e.clientY)) to=i;
          if (to===last) return;
          last = to;
          this.selected = this.span(keys,start,to,on,before);
          this.sync();
        },
        end:(e,moved)=>{
          if (!moved) return;
          const draft = this.selected;
          this.selected = before;
          this.anchor = row.key;
          if (e) this.commit(draft);
          else this.sync();
        }
      };
    });
  }
  span(keys,a,b,on,base) {
    const next = new Set(base);
    for (const key of keys.slice(Math.min(a,b),Math.max(a,b)+1)) {
      if (on) next.add(key);
      else next.delete(key);
    }
    return next;
  }
  commit(keys,extend = false) {
    if (!extend) this.rangeBase = null;
    const next = new Set(keys);
    const changed = next.size!==this.selected.size || [...next].some(v=>!this.selected.has(v));
    this.selected = next;
    this.sync();
    if (changed) this.notify();
  }
  enabled() { return this.rows.filter(r=>!r.box.disabled).map(r=>r.key); }
  selectAll() { if (!this.disabled) this.commit(this.enabled()); }
  clear() { if (!this.disabled) this.commit([]); }
  restore() {
    this.anchor = this.rangeBase = null;
    this.values = this.rows.filter(r=>r.item.hasAttribute('selected')).map(r=>r.key);
  }
  attributeChangedCallback() {
    if (!this.rows) return;
    this.cancelDrag?.();
    this.sync();
  }
  refresh() {
    this.cancelDrag?.();
    const root = this.querySelector(':scope > lg-reorder-list') || this;
    const items = [...root.children].filter(node=>node.hasAttribute('data-value'));
    const old = new Set(this.rows?.map(r=>r.key));
    const keep = new Set(items);
    for (const {item,box} of this.rows ?? []) if (!keep.has(item)) {
      box.remove();
      this.known.delete(item);
      if (!item.querySelector('.lg-bulk__box')) {
        item.classList.remove('lg-bulk__row');
        item.removeAttribute('data-selected');
      }
    }
    this.rows = items.map(item=>{
      const key = item.dataset.value;
      let box = this.known.get(item);
      if (!box) {
        box = el('input','lg-bulk__box',{type:'checkbox'});
        this.known.set(item,box);
        if (!old.has(key) && item.hasAttribute('selected')) this.selected.add(key);
      }
      if (!item.contains(box)) item.prepend(box);
      item.classList.add('lg-bulk__row','lg-contour');
      return {item,key,box};
    });
    const keys = new Set(this.rows.map(r=>r.key));
    for (const key of this.selected) if (!keys.has(key)) this.selected.delete(key);
    this.sync();
  }
  sync() {
    this.setAttribute('role','group');
    if (this.hasAttribute('label')) this.setAttribute('aria-label',this.getAttribute('label'));
    const editing = this.editing;
    for (const {item,key,box} of this.rows) {
      box.disabled = this.disabled || item.matches('[disabled],[aria-disabled=true],[hidden]');
      if (box.disabled && !this.disabled) this.selected.delete(key);
      box.hidden = !editing;
      box.value = key;
      box.checked = this.selected.has(key);
      box.setAttribute('aria-label',item.getAttribute('aria-label') || item.textContent.trim() || key);
      for (const name of ['name','form']) copyAttribute(this,box,name);
      item.toggleAttribute('data-selected',box.checked);
    }
    const count = this.values.length, total = this.enabled().length;
    if (this.anchor && !this.enabled().includes(this.anchor)) this.anchor = this.rangeBase = null;
    this.control.disabled = !total;
    this.control.checked = total > 0 && count===total;
    this.control.indeterminate = count>0 && count<total;
    copyAttribute(this,this.control,'form');
    this.control.parentElement.hidden = !editing;
    this.allText.textContent = this.getAttribute('all-label') || 'Select all';
    this.total.textContent = count+' / '+total;
    this.edit.hidden = !this.hasAttribute('editable');
    this.edit.disabled = this.disabled;
    this.edit.textContent = editing ? this.getAttribute('done-label') || 'Done' : this.getAttribute('edit-label') || 'Edit';
    this.edit.setAttribute('aria-pressed',String(editing));
    for (const toolbar of this.querySelectorAll(':scope > [slot=actions]')) toolbar.hidden = !editing || !count;
  }
  attach() {
    super.attach();
    this.refresh();
    this.watch = new MutationObserver(changes=>{
      if (changes.some(m=>m.target===this || m.target.localName==='lg-reorder-list' ||
        m.type==='attributes' && (m.target.hasAttribute('data-value') || this.known.has(m.target)))) this.refresh();
    });
    this.watch.observe(this,{childList:true,subtree:true,attributeFilter:['data-value','disabled','hidden','aria-disabled','selected']});
  }
  detach() {
    this.watch.disconnect();
    this.cancelDrag();
    super.detach();
  }
}

// Keep the submenu in its parent's DOM for outside-click and focus ownership.
// The manual popover escapes clipping without moving or duplicating controls.
function branchTrigger(branch) {
  if (!branch.trigger) {
    const button = branch.trigger = el('button','lg-sub__trigger lg-contour',{role:'menuitem',type:'button',
      tabindex:'-1','aria-haspopup':'menu','aria-expanded':'false'});
    button.textContent = branch.getAttribute('label') || '';
    button.disabled = branch.hasAttribute('disabled');
    button.branch = branch;
  }
  return branch.trigger;
}

function menuEntries(owner) {
  const entries = [...owner.list.children].map(node=>{
    if (node.localName !== 'lg-submenu') return node;
    node.owner = owner;
    return branchTrigger(node);
  });
  owner.items = entries.filter(node=>node.localName==='button');
  if (!owner.items.some(node=>node.branch)) return entries;
  owner.list.classList.add('lg-hierarchy');
  if (owner.localName==='lg-menu') {
    owner.trigger.classList.add('lg-contour');
    owner.panel.classList.add('lg-contour');
    owner.classList.add('lg-menu--nested');
  }
  const stop = () => clearTimeout(owner.hover);
  const close = () => { stop(); owner.branch?.close(false); };
  owner.closeBranches = close;
  for (const item of owner.items) {
    item.addEventListener('pointerenter',e=>{
      if (e.pointerType==='touch') return;
      stop();
      if (!owner.open || (owner.branch && owner.branch===item.branch)) return;
      // A short grace period lets a pointer cross an adjacent row diagonally.
      owner.hover = setTimeout(()=>{
        if (!owner.open || !item.matches(':hover')) return;
        close();
        if (item.branch && enabledAction(item)) item.branch.show(false);
      }, owner.branch ? 270 : 160);
    });
    item.addEventListener('pointerleave',stop);
    item.addEventListener('focus',()=>{
      if (item.branch !== owner.branch) close();
    });
    if (!item.branch) continue;
    item.addEventListener('click',()=>item.branch.show());
    item.addEventListener('keydown',e=>{
      const forward = getComputedStyle(item).direction==='rtl' ? 'ArrowLeft' : 'ArrowRight';
      if (e.key !== forward) return;
      e.preventDefault();
      e.stopPropagation();
      item.branch.show();
    });
  }
  owner.list.addEventListener('keydown',e=>{
    if (owner.branch?.open && owner.items.includes(e.target) && consumeEscape(e)) owner.branch.close();
  });
  return entries;
}

class LgSubmenu extends LgElement {
  static observedAttributes = ['disabled','label','hidden'];
  get open() { return !!this.events; }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled',on); }
  build() {
    const trigger = branchTrigger(this);
    const panel = this.panel = el('div','lg-sub__panel lg-contour',{role:'menu',hidden:'',id:'lg-branch-'+ ++overlayId});
    if (panel.showPopover) panel.setAttribute('popover','manual');
    trigger.setAttribute('aria-controls',panel.id);
    this.back = el('button','lg-sub__back lg-contour',{type:'button',role:'menuitem',tabindex:'-1'});
    this.back.onclick = () => this.close();
    this.list = el('div','lg-sub__items');
    this.list.append(...this.childNodes);
    menuEntries(this);
    for (const item of this.items) {
      if (item.branch) continue;
      item.type = 'button';
      item.tabIndex = -1;
      item.classList.add('lg-contour');
      item.setAttribute('role','menuitem');
      item.addEventListener('click',()=>{
        if (!this.open || !enabledAction(item)) return;
        const root = this.closest('lg-menu,lg-context-menu');
        if (!root?.open) return;
        root.close();
        root.trigger?.focus({preventScroll:true});
        root.dispatchEvent(new CustomEvent('select',{bubbles:true,detail:{item,value:item.value || item.textContent.trim()}}));
      });
    }
    panel.append(this.back,this.list);
    this.replaceChildren(trigger,panel);
    this.surface = new Surface(panel,{owner:this,bleed:0,optics:optics(this,{refraction:14,blur:8,specular:.6})});
    this.attributeChangedCallback();
    panel.addEventListener('keydown',e=>{
      if (e.key==='Tab') {
        const root = this.closest('lg-menu,lg-context-menu');
        root?.close();
        return;
      }
      const reverse = getComputedStyle(this).direction==='rtl' ? 'ArrowRight' : 'ArrowLeft';
      if (consumeEscape(e) || e.key===reverse) {
        e.preventDefault();
        e.stopPropagation();
        return this.close();
      }
      const items = [this.back,...this.items].filter(enabledAction);
      const i = items.indexOf(e.target), n = items.length;
      const next = {Home:0,End:n-1,ArrowUp:i-1,ArrowDown:i+1}[e.key];
      if (typeof next==='number' || e.key==='ArrowLeft' || e.key==='ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        if (typeof next==='number' && n) items[(next+n)%n].focus();
      }
    });
  }
  attributeChangedCallback() {
    if (!this.panel) return;
    this.trigger.textContent = this.getAttribute('label') || '';
    this.back.textContent = this.trigger.textContent;
    this.panel.setAttribute('aria-label',this.trigger.textContent);
    this.trigger.disabled = this.disabled;
    if (this.disabled || this.hidden) {
      const restore = this.open && (this.contains(document.activeElement) || document.activeElement===document.body);
      this.close(false);
      if (restore) (this.owner.items.find(enabledAction) ?? this.owner.trigger)?.focus({preventScroll:true});
    }
  }
  show(focus = true) {
    if (!this.owner?.open || this.disabled || this.hidden || !this.isConnected ||
        !this.items.some(n=>!n.matches(':disabled,[aria-disabled=true],[hidden]') && !n.branch?.hidden)) return;
    if (!this.open) {
      this.owner.closeBranches();
      this.owner.branch = this;
      const {signal} = this.events = new AbortController();
      this.trigger.setAttribute('aria-expanded','true');
      this.panel.hidden = false;
      this.panel.showPopover?.();
      this.layout();
      this.surface.attach();
      const layout = () => this.layout();
      const observer = new ResizeObserver(layout);
      observer.observe(this.panel);
      observer.observe(this.trigger);
      signal.addEventListener('abort',()=>observer.disconnect());
      window.addEventListener('resize',layout,{signal});
      window.addEventListener('scroll',layout,{capture:true,passive:true,signal});
      window.visualViewport?.addEventListener('resize',layout,{signal});
      if (!reducedMotion.matches) this.panel.animate([{opacity:0},{opacity:1}],{duration:140});
    }
    if (focus) (this.items.find(enabledAction) ?? this.back).focus({preventScroll:true});
  }
  layout() {
    const rect = this.trigger.getBoundingClientRect();
    const parent = this.owner.panel.getBoundingClientRect();
    const vw = document.documentElement.clientWidth, vh = window.visualViewport?.height ?? innerHeight;
    const rtl = getComputedStyle(this).direction==='rtl';
    const panel = this.panel;
    const wide = Math.min(220,vw-24);
    const left = parent.left-6-wide, right = parent.right+6;
    const stack = vw < 520 || (left < 10 && right+wide > vw-10);
    this.back.hidden = !stack;
    const w = stack ? Math.min(parent.width,vw-24) : wide;
    panel.style.width = w+'px';
    panel.style.maxHeight = Math.max(48,vh-24)+'px';
    panel.style.minHeight = (stack ? Math.min(parent.height,vh-24) : 0)+'px';
    const x = stack ? parent.left : (rtl ? left>=10 : right+wide>vw-10) ? left : right;
    panel.style.left = clamp(x,12,vw-w-12)+'px';
    panel.style.top = clamp(stack ? parent.top : rect.top-6,12,vh-panel.offsetHeight-12)+'px';
    if (this.surface.mode==='copy') this.surface.update();
  }
  close(restore = true) {
    if (!this.open) return;
    this.closeBranches?.();
    this.events.abort();
    this.events = null;
    this.owner.branch = null;
    this.trigger.setAttribute('aria-expanded','false');
    if (this.panel.hidePopover && this.panel.matches(':popover-open')) this.panel.hidePopover();
    this.panel.hidden = true;
    this.surface.detach();
    if (restore && this.owner.open) this.trigger.focus({preventScroll:true});
  }
  detach() { this.close(false); }
}

// The divider changes layout within a single glass surface. Each pane owns
// its scrollport, so collapsing a pane never moves or recreates its children.
class LgSplitView extends LgElement {
  static observedAttributes = ['size','min','min-end','breakpoint','active','collapsed','disabled','label','start-label','end-label','dir'];
  number(name, fallback) {
    const raw = this.getAttribute(name)?.trim();
    const n = Number(raw);
    return raw && Number.isFinite(n) && n >= 0 ? Math.round(n) : fallback;
  }
  get compact() { return !!this.narrow; }
  get active() { return this.getAttribute('active') === 'end' ? 'end' : 'start'; }
  set active(side) { this.setAttribute('active',side === 'end' ? 'end' : 'start'); }
  get collapsed() { return this.hasAttribute('collapsed'); }
  set collapsed(on) { this.toggleAttribute('collapsed',on); }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled',on); }
  get size() {
    return this.preview ?? clamp(this.number('size',200),this.lower ?? 0,this.upper ?? Infinity);
  }
  set size(px) {
    if (Number.isFinite(px)) this.setAttribute('size',Math.max(0,Math.round(px)));
  }
  toggle() {
    if (this.compact) this.active = this.active === 'end' ? 'start' : 'end';
    else this.collapsed = !this.collapsed;
  }
  build() {
    this.classList.add('lg-contour');
    const body = this.body = el('div','lg-split__body lg-contour');
    const nav = this.nav = el('div','lg-split__nav',{role:'group'});
    const panes = this.panes = el('div','lg-split__panes');
    const divider = this.divider = el('div','lg-split__divider');
    this.positions = new Map();
    for (const side of ['start','end']) {
      const pane = this[side+'Pane'] = el('div','lg-split__pane',{
        id:'lg-pane-'+ ++overlayId,role:'region',tabindex:'0','data-pane':side,
      });
      // A disconnected scrollport reports zero, so snapshot while connected.
      pane.addEventListener('scroll',()=>{
        if (this.isConnected && !pane.hidden) this.positions.set(pane,[pane.scrollLeft,pane.scrollTop]);
      },{passive:true});
      const btn = this[side+'Button'] = el('button','lg-contour',{type:'button','aria-controls':pane.id});
      btn.onclick = () => {
        if (this.disabled || this.active === side) return;
        this.active = side;
        this.commit();
      };
      nav.append(btn);
    }
    const handle = this.handle = el('div','lg-split__handle',{
      role:'separator','aria-orientation':'vertical','aria-controls':this.startPane.id,
    });
    const fold = this.fold = el('button','lg-split__fold lg-contour',{type:'button','aria-controls':this.startPane.id});
    fold.onclick = handle.ondblclick = () => {
      if (this.disabled || this.compact) return;
      this.toggle();
      this.commit();
    };
    handle.addEventListener('keydown',e=>this.key(e));
    this.cancelDrag = dragGesture(handle,'x',down=>{
      if (this.disabled || this.compact || this.collapsed) return;
      const rect = panes.getBoundingClientRect();
      const sign = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
      const delta = sign*panes.clientWidth/(rect.width || 1);
      const origin = this.size;
      const read = e => clamp(Math.round(origin+(e.clientX-down.clientX)*delta),this.lower,this.upper);
      let next, frame;
      const paint = () => {
        frame = 0;
        if (next === this.size) return;
        this.preview = next;
        this.placeDivider();
        this.emitSplit('input');
      };
      handle.focus({preventScroll:true});
      return {
        move:e=>{
          next = read(e);
          handle.toggleAttribute('data-dragging',true);
          if (!frame) frame = requestAnimationFrame(paint);
        },
        end:(e,moved)=>{
          cancelAnimationFrame(frame);
          handle.removeAttribute('data-dragging');
          if (!moved) return;
          const previous = this.size;
          const final = e ? read(e) : origin;
          this.preview = null;
          if (final !== origin) this.size = final;
          else this.placeDivider();
          if (previous !== final) this.emitSplit('input');
          if (final !== origin) this.emitSplit('change');
        },
      };
    });
    divider.append(handle,fold);
    panes.append(this.startPane,divider,this.endPane);
    body.append(nav,panes);
    this.append(body);
    this.surface = new Surface(this,{bleed:6,optics:optics(this,{refraction:15,blur:8,bezel:.28,specular:.72})});
  }
  distribute() {
    const children = [...this.childNodes].filter(node=>node!==this.body && node!==this.surface.root);
    if (!children.length) return;
    const first = children.find(node=>node.nodeType===1);
    const implicit = !this.startPane.childElementCount && !children.some(node=>node.slot);
    for (const node of children) {
      const start = node.slot === 'start' || (implicit && node === first);
      (start ? this.startPane : this.endPane).append(node);
    }
  }
  key(e) {
    if (this.disabled || this.compact || e.ctrlKey || e.altKey || e.metaKey) return;
    const sign = getComputedStyle(this).direction==='rtl' ? -1 : 1;
    const step = sign*(e.shiftKey ? 1 : 8);
    const next = {Home:this.lower,End:this.upper,ArrowLeft:this.size-step,ArrowRight:this.size+step}[e.key];
    const toggle = e.key==='Enter' || e.key===' ';
    if (!toggle && typeof next!=='number') return;
    e.preventDefault();
    if (this.handle.hasAttribute('data-dragging')) return;
    if (toggle) {
      if (e.repeat) return;
      this.toggle();
    } else {
      const px = clamp(next,this.lower,this.upper);
      if (!this.collapsed && this.size===px) return;
      this.collapsed = false;
      this.size = px;
    }
    this.commit();
  }
  emitSplit(type) {
    const {size,collapsed,active,compact} = this;
    this.dispatchEvent(new CustomEvent(type,{bubbles:true,detail:{size,collapsed,active,compact}}));
  }
  commit() {
    this.emitSplit('input');
    this.emitSplit('change');
  }
  attributeChangedCallback(name,old,value) {
    if (this.body && this.isConnected && old !== value) this.sync();
  }
  sync() {
    this.cancelDrag();
    const width = this.panes.clientWidth;
    this.width = width;
    const available = width-28;
    this.lower = this.number('min',120);
    const max = available-this.number('min-end',160);
    this.narrow = width < this.number('breakpoint',420) || max < this.lower;
    this.upper = this.narrow ? Infinity : max;
    this.toggleAttribute('data-compact',this.compact);
    const focused = document.activeElement;
    const label = this.getAttribute('label') || 'Split view';
    this.handle.setAttribute('aria-label',label);
    this.nav.setAttribute('aria-label',label);
    this.handle.tabIndex = this.disabled ? -1 : 0;
    this.handle.setAttribute('aria-disabled',String(this.disabled));
    this.fold.disabled = this.disabled;
    this.fold.setAttribute('aria-expanded',String(!this.collapsed));
    this.fold.setAttribute('aria-label',this.getAttribute('start-label') || 'First pane');
    this.nav.hidden = !this.compact;
    this.divider.hidden = this.compact;
    let refocus = (this.divider.hidden && this.divider.contains(focused)) || (this.nav.hidden && this.nav.contains(focused));
    for (const side of ['start','end']) {
      const pane = this[side+'Pane'], button = this[side+'Button'];
      const name = this.getAttribute(side+'-label') || (side==='start' ? 'First pane' : 'Second pane');
      if (button.textContent!==name) button.textContent = name;
      button.setAttribute('aria-pressed',String(side===this.active));
      button.disabled = this.disabled;
      pane.setAttribute('aria-label',name);
      const hide = this.compact ? side!==this.active : side==='start' && this.collapsed;
      if (hide && !pane.hidden) {
        if (pane.contains(focused)) refocus = true;
        if (!this.restore.has(pane)) this.positions.set(pane,[pane.scrollLeft,pane.scrollTop]);
      }
      pane.hidden = hide;
    }
    this.placeDivider();
    for (const [pane,position] of this.restore) {
      if (pane.hidden || !pane.clientWidth) continue;
      pane.scrollTo(...position);
      this.restore.delete(pane);
    }
    if (refocus) {
      const visible = this.startPane.hidden ? this.endPane : this.startPane;
      const target = this.compact ? this[this.active+'Button'] : this.handle;
      (this.disabled ? visible : target).focus({preventScroll:true});
    }
  }
  placeDivider() {
    if (!this.compact) {
      const px = this.collapsed ? 0 : this.size;
      this.panes.style.setProperty('--lg-split-start',px+'px');
      this.handle.setAttribute('aria-valuemin',String(this.collapsed ? 0 : this.lower));
      this.handle.setAttribute('aria-valuemax',String(this.upper));
      this.handle.setAttribute('aria-valuenow',String(px));
      this.handle.setAttribute('aria-valuetext',px+' px');
    }
    // Fixed-width controls in the trailing pane move without resizing.
    // Update only their copy geometry in this frame, with shared reads.
    const nested = [...surfaces].filter(s=>s.mode==='copy' && !s.offscreen && this.panes.contains(s.host));
    syncAll(nested,false);
  }
  attach() {
    this.restore = new Map(this.positions);
    this.distribute();
    this.childrenWatch = new MutationObserver(()=>this.distribute());
    this.childrenWatch.observe(this,{childList:true});
    this.surface.attach();
    this.sync();
    this.observer = new ResizeObserver(()=>{
      if (this.panes.clientWidth !== this.width) this.sync();
    });
    this.observer.observe(this.panes);
  }
  detach() {
    this.childrenWatch.disconnect();
    this.observer.disconnect();
    this.cancelDrag();
    this.surface.detach();
  }
}

// Native radios own form submission and validation. Grid movement follows the
// actual wrapped columns, even inside a narrow panel or a right-to-left page.
class LgPalette extends withOptions(LgElement) {
  static observedAttributes = [...choiceAttrs,'columns'];
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled',on); }
  get columns() {
    const n = Number(this.getAttribute('columns'));
    return Number.isInteger(n) && n > 0 ? n : 4;
  }
  set columns(n) { this.setAttribute('columns',n); }
  get value() {
    return this.inputs ? this.inputs.find(i=>i.checked)?.value ?? null : this.getAttribute('value');
  }
  set value(value) {
    if (!this.inputs) {
      if (value == null) this.removeAttribute('value');
      else this.setAttribute('value',value);
      return;
    }
    const selected = this.inputs.find((input,i)=>input.value===value && !this.unavailable(i));
    for (const input of this.inputs) input.checked = input===selected;
    this.sync();
  }
  get selectedLabel() { return this.inputs?.find(i=>i.checked)?.getAttribute('aria-label') ?? ''; }
  focus(options) { this.inputs?.find(i=>i.tabIndex===0)?.focus(options); }
  build() {
    this.classList.add('lg-contour');
    const head = el('div','lg-palette__head');
    this.titleNode = el('strong');
    this.caption = el('span','lg-palette__caption');
    head.append(this.titleNode,this.caption);
    const grid = this.control = el('div','lg-palette__grid',{role:'radiogroup'});
    this.options = [...this.querySelectorAll(':scope > option')];
    this.replaceChildren(head,grid);
    this.surface = new Surface(this,{bleed:6,optics:optics(this,{refraction:12,blur:6,bezel:.4,specular:.7})});
    grid.addEventListener('input',e=>{
      // Radios without a name do not get native mutual exclusion.
      for (const input of this.inputs) if (input!==e.target) input.checked = false;
      this.sync();
    });
    grid.addEventListener('keydown',e=>this.navigate(e));
    this.reset = e=>{
      if (e.target===this.inputs[0]?.form) queueMicrotask(()=>{ if (!e.defaultPrevented) this.sync(); });
    };
    this.updateOptions(this.options,false);
  }
  unavailable(index) {
    return this.options[index].disabled || !this.inputs[index].parentElement.style.backgroundColor;
  }
  updateOptions(nodes,append) {
    const old = this.value;
    const explicit = this.inputs && nodes.find(o=>o.selected && !o.disabled);
    const focused = this.control.contains(document.activeElement);
    this.options = append ? this.options.concat(nodes) : nodes;
    for (const node of nodes) node.remove();
    const tiles = this.options.map(option=>{
      const label = el('label','lg-palette__tile lg-contour',{title:option.label || option.value});
      label.style.backgroundColor = option.value;
      const input = el('input',null,{type:'radio',value:option.value,'aria-label':label.title});
      label.innerHTML = icon('check');
      label.prepend(input);
      return label;
    });
    this.inputs = tiles.map(tile=>tile.firstElementChild);
    this.control.replaceChildren(...tiles);
    this.attributeChangedCallback('value');
    if (explicit) this.value = explicit.value;
    else if (old != null && this.inputs.some((input,i)=>input.value===old && !this.unavailable(i))) this.value = old;
    if (focused) this.focus({preventScroll:true});
  }
  attributeChangedCallback(key) {
    if (!this.inputs) return;
    const title = this.getAttribute('label') || this.getAttribute('aria-label') || '';
    this.titleNode.textContent = title;
    this.control.setAttribute('aria-label',title || 'Palette');
    this.control.style.setProperty('--lg-columns',Math.min(this.columns,this.inputs.length || 1));
    const value = this.getAttribute('value');
    let initial = this.options.findIndex(o=>o.value===value);
    if (initial<0) initial = this.options.findIndex(o=>o.defaultSelected || o.selected);
    this.inputs.forEach((input,i)=>{
      for (const k of ['name','form']) copyAttribute(this,input,k);
      input.disabled = this.disabled || this.unavailable(i);
      if (key==='value') input.defaultChecked = input.checked = i===initial && !this.unavailable(i);
    });
    this.sync();
  }
  sync() {
    this.caption.textContent = this.selectedLabel;
    const active = this.inputs.find(i=>i.checked && !i.disabled) ?? this.inputs.find(i=>!i.disabled);
    for (const input of this.inputs) {
      input.tabIndex = input===active ? 0 : -1;
      input.required = this.hasAttribute('required') && (!!input.name || input===active);
    }
  }
  navigate(e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
    const items = this.inputs, n = items.length, index = items.indexOf(e.target);
    if (index < 0 || !['Home','End','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const rtl = getComputedStyle(this).direction==='rtl';
    const vertical = e.key==='ArrowUp' || e.key==='ArrowDown';
    const columns = vertical ? getComputedStyle(this.control).gridTemplateColumns.split(' ').length : 1;
    const dir = e.key==='ArrowUp' || e.key==='End' || e.key===(rtl?'ArrowRight':'ArrowLeft') ? -1 : 1;
    const col = index%columns, count = Math.ceil((n-col)/columns);
    let row = e.key==='Home' ? -1 : e.key==='End' ? 0 : Math.floor(index/columns);
    for (let i=0;i<count;i++) {
      row = (row+dir+count)%count;
      const input = items[row*columns+col];
      if (input.matches(':disabled')) continue;
      input.focus();
      input.click();
      return;
    }
  }
  attach() {
    super.attach();
    this.surface.attach();
    document.addEventListener('reset',this.reset,true);
  }
  detach() {
    super.detach();
    this.surface.detach();
    document.removeEventListener('reset',this.reset,true);
  }
}

// A local navigation path owns one set of page nodes. Edge previews only
// expose the previous page visually until the gesture actually commits.
class LgNavStack extends LgElement {
  static observedAttributes = ['back-label','label','disabled'];
  get path() { return [...(this.route ?? [])]; }
  get current() { return this.route?.at(-1) ?? ''; }
  get depth() { return this.route?.length ?? 0; }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled',on); }
  build() {
    this.classList.add('lg-contour');
    if (!this.hasAttribute('role')) this.setAttribute('role','group');
    this.route = [];
    this.saved = new WeakMap();
    this.autoLabel = new WeakMap();
    this.lastFocus = new WeakMap();
    this.addEventListener('focusin',e=>{
      const page = this.pages?.get(this.current);
      if (page?.contains(e.target)) this.lastFocus.set(page,e.target);
    });
    const bar = this.bar = el('div','lg-stack__bar');
    this.back = el('button','lg-stack__back lg-contour',{type:'button',hidden:'','aria-haspopup':'menu','aria-expanded':'false'});
    this.back.innerHTML = icon('arrow');
    this.heading = el('strong','lg-stack__title',{'aria-live':'polite','aria-atomic':'true'});
    bar.append(this.back,this.heading);
    this.prepend(bar);
    this.surface = new Surface(this,{bleed:0,optics:optics(this,{refraction:15,bezel:.32,specular:.7,blur:7})});
    this.motion = createSpring(0,(p,v)=>{
      this.style.setProperty('--lg-stack-p',clamp(p,0,1));
      if (v===0 && this.goal===p) this.finish();
      else this.align();
    },{stiffness:400,damping:38});
    this.back.onclick = () => this.historyMenu?.open ? this.historyMenu.close() : this.pop();
    this.back.addEventListener('contextmenu',e=>{
      e.preventDefault();
      this.showHistory();
    });
    this.back.addEventListener('keydown',e=>{
      if (e.key!=='ContextMenu' && !(e.altKey && e.key==='ArrowDown') && !(e.shiftKey && e.key==='F10')) return;
      e.preventDefault();
      this.showHistory();
    });
    this.cancelBack = dragGesture(this.back,'x',()=>{
      if (this.disabled || this.depth<2) return;
      return {hold:()=>this.showHistory(),move(){},end(){}};
    });
    this.addEventListener('click',e=>{
      const action = e.target.closest('[data-push],[data-pop]');
      if (!action || e.defaultPrevented || action.closest('lg-nav-stack')!==this ||
          !this.pages.get(this.current)?.contains(action)) return;
      if (action.localName==='a' && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return;
      e.preventDefault();
      if (!enabledAction(action)) return;
      if (action.hasAttribute('data-push')) this.push(action.dataset.push,action);
      else this.pop();
    });
    this.addEventListener('keydown',e=>{
      if (this.depth>1 && !this.disabled && consumeEscape(e)) this.pop();
    });
    this.cancelDrag = dragGesture(this,'x',down=>{
      if (this.disabled || this.depth<2 || down.target.closest('input,select,textarea,[contenteditable]') ||
          down.target.closest('lg-nav-stack')!==this || this.bar.contains(down.target)) return;
      const rect = this.getBoundingClientRect();
      const dir = getComputedStyle(this).direction==='rtl' ? -1 : 1;
      const inset = dir>0 ? down.clientX-rect.left : rect.right-down.clientX;
      if (!rect.width || inset<0 || inset>Math.min(rect.width/4,32*rect.width/this.offsetWidth)) return;
      const shift = e => (e.clientX-down.clientX)*dir/rect.width;
      const speed = glide(down,shift);
      this.setAttribute('data-lg-swiping','');
      return {
        accept:e=>shift(e)>0,
        move:e=>{
          if (!this.dragging) {
            this.prepare(this.pages.get(this.current),this.pages.get(this.route.at(-2)),true);
            this.dragging = true;
          }
          speed.sample(e);
          this.motion.set(clamp(shift(e),0,1),{immediate:true});
        },
        end:e=>{
          this.removeAttribute('data-lg-swiping');
          if (!this.dragging) return;
          this.dragging = false;
          if (e && shift(e)>.12 && shift(e)+clamp(speed.distance(e),-.2,.2)>=.4 && this.pop()) return;
          this.settle(0);
        }
      };
    });
  }
  attributeChangedCallback(key,old,value) {
    if (key==='label') {
      if (value!=null) this.setAttribute('aria-label',value);
      else if (this.getAttribute('aria-label')===old) this.removeAttribute('aria-label');
    }
    if (this.disabled) {
      this.cancelDrag?.();
      this.cancelBack?.();
      this.historyMenu?.close(false);
    }
    if (this.pages) this.labels();
  }
  showHistory() {
    if (!this.isConnected || this.disabled || this.depth<2 || this.historyMenu?.open) return;
    const menu = this.historyMenu = el('lg-context-menu','lg-stack__history',{label:this.back.getAttribute('aria-label')});
    for (const key of this.route.slice(0,-1).reverse()) {
      const item = el('button','lg-contour',{type:'button',value:key});
      const page = this.pages.get(key);
      item.textContent = page.dataset.title || page.getAttribute('aria-label') || key;
      menu.append(item);
    }
    menu.addEventListener('select',e=>{
      e.stopPropagation();
      this.popTo(e.detail.value);
    });
    menu.addEventListener('close',()=>{
      this.back.removeAttribute('aria-controls');
      this.historyMenu = null;
      menu.remove();
    },{once:true});
    this.bar.append(menu);
    this.back.setAttribute('aria-controls',menu.panel.id);
    menu.show(this.back);
  }
  labels() {
    const page = this.pages.get(this.current);
    this.heading.textContent = page?.dataset.title || page?.getAttribute('aria-label') || this.current;
    this.back.hidden = this.depth<2;
    this.back.disabled = this.disabled;
    this.back.setAttribute('aria-label',this.getAttribute('back-label') || 'Back');
  }
  refresh() {
    if (!this.bar) return;
    this.cancelBack();
    this.historyMenu?.close();
    this.cancelDrag();
    this.finish();
    const previous = this.pages?.get(this.current);
    this.pages = new Map();
    for (const page of this.querySelectorAll(':scope > [data-page]')) {
      const key = page.dataset.page;
      if (!key || this.pages.has(key)) {
        page.hidden = page.inert = true;
        continue;
      }
      this.pages.set(key,page);
      if (!page.hasAttribute('tabindex')) page.tabIndex = -1;
      if (!page.hasAttribute('role')) page.setAttribute('role','group');
      const label = page.getAttribute('aria-label');
      if ((label==null || label===this.autoLabel.get(page)) && !page.hasAttribute('aria-labelledby')) {
        this.autoLabel.set(page,page.dataset.title || key);
        page.setAttribute('aria-label',page.dataset.title || key);
      }
      for (const button of page.querySelectorAll('button[data-push],button[data-pop]')) {
        if (!button.hasAttribute('type')) button.type = 'button';
        button.classList.add('lg-contour');
      }
    }
    this.route = this.route.filter(key=>this.pages.has(key));
    if (!this.depth && this.pages.size) this.route.push(this.pages.keys().next().value);
    for (const [key,page] of this.pages) page.hidden = page.inert = key!==this.current;
    this.labels();
    if (previous && previous!==this.pages.get(this.current) && this.current) {
      const lost = this.lastFocus.has(previous) && (document.activeElement===document.body || previous.contains(document.activeElement));
      this.restore(this.pages.get(this.current),lost);
    }
  }
  push(key,origin) {
    if (!this.pages?.has(key) || this.route.includes(key)) return false;
    return this.navigate([...this.route,key],origin);
  }
  pop() { return this.depth>1 && this.navigate(this.route.slice(0,-1)); }
  popTo(key) {
    const index = this.route?.indexOf(key) ?? -1;
    return index>=0 && index<this.depth-1 && this.navigate(this.route.slice(0,index+1));
  }
  popToRoot() { return this.depth>1 && this.navigate(this.route.slice(0,1)); }
  navigate(next,origin) {
    if (this.disabled || !this.isConnected || this.changing) return false;
    const from = this.current, to = next.at(-1);
    const old = this.pages.get(from), page = this.pages.get(to);
    if (old?.parentNode!==this || page?.parentNode!==this) return false;
    const notify = type => this.dispatchEvent(new CustomEvent(type,{bubbles:true,cancelable:type==='beforechange',
      detail:{from,to,path:[...next]}}));
    this.changing = true;
    try {
      if (!notify('beforechange') || this.disabled || !this.isConnected ||
          old.parentNode!==this || page.parentNode!==this) return false;
      this.cancelBack();
      this.historyMenu?.close(false);
      this.cancelDrag();
      const back = next.length<this.depth;
      this.saved.set(old,{top:old.scrollTop,left:old.scrollLeft,
        focus:origin || this.lastFocus.get(old)});
      this.prepare(old,page,back);
      this.route = next;
      old.inert = true;
      page.inert = false;
      this.labels();
      this.restore(page,true);
      this.settle(back ? 1 : 0);
    } finally { this.changing = false; }
    notify('change');
    return true;
  }
  restore(page,focus) {
    const saved = this.saved.get(page);
    page.scrollTop = saved?.top ?? 0;
    page.scrollLeft = saved?.left ?? 0;
    if (!focus) return;
    const target = saved?.focus ?? page.querySelector('[autofocus]');
    if (target && page.contains(target) && !target.closest('[inert]') && enabledAction(target))
      target.focus({preventScroll:true});
    if (!page.contains(document.activeElement)) page.focus({preventScroll:true});
  }
  prepare(from,to,back) {
    const front = back ? from : to, under = back ? to : from;
    this.goal = null;
    if (this.front===front && this.under===under) return;
    this.finish();
    this.front = front;
    this.under = under;
    front.hidden = under.hidden = false;
    front.setAttribute('data-lg-front','');
    under.setAttribute('data-lg-under','');
    if (back) this.restore(under,false);
    this.moving = [...surfaces].filter(face=>face.mode==='copy' && front.contains(face.host));
    this.motion.set(back ? 0 : 1,{immediate:true});
  }
  align() {
    if (!this.moving?.length) return;
    for (const face of this.moving) if (surfaces.has(face)) dirtyBackdrops.add(face);
    requestSync({type:'backdrop'});
  }
  settle(goal) {
    this.goal = goal;
    this.motion.set(goal,{immediate:!this.isConnected});
  }
  finish() {
    this.motion.stop();
    this.goal = null;
    if (!this.front) return;
    this.front.removeAttribute('data-lg-front');
    this.under.removeAttribute('data-lg-under');
    const current = this.pages.get(this.current);
    this.front.hidden = this.front!==current;
    this.under.hidden = this.under!==current;
    this.style.removeProperty('--lg-stack-p');
    this.align();
    this.front = this.under = this.moving = null;
  }
  attach() {
    this.refresh();
    this.surface.attach();
    this.watch = new MutationObserver(changes=>{
      if (changes.some(m=>m.target===this || m.type==='attributes' && m.target.parentNode===this)) this.refresh();
    });
    this.watch.observe(this,{childList:true,subtree:true,attributeFilter:['data-page','data-title']});
  }
  detach() {
    this.watch.disconnect();
    this.cancelBack();
    this.historyMenu?.close(false);
    this.cancelDrag();
    this.finish();
    this.surface.detach();
  }
}

// The image and controls share the native modal layer. Only the floating
// controls refract a copy of the image, including its current pan and scale.
class LgImageViewer extends Overlay {
  static observedAttributes = ['open','max-zoom','full-src','label','aria-label'];
  modal = true;
  zoom = 1;
  x = 0;
  y = 0;
  points = new Map();
  get maxZoom() {
    const value = Number(this.getAttribute('max-zoom'));
    return Number.isFinite(value) && value >= 1 ? value : 5;
  }
  attributeChangedCallback(name,old,value) {
    if (name==='open') return super.attributeChangedCallback();
    if (!this.panel || old===value) return;
    if (name==='max-zoom') {
      if (this.open) {
        this.cancel();
        this.zoomTo(this.zoom);
      }
    } else this.syncImage();
  }
  build() {
    const trigger = el('button','lg-view__trigger lg-contour',{type:'button',slot:'trigger'});
    const badge = el('span','lg-view__badge lg-contour',{'aria-hidden':'true'});
    badge.innerHTML = icon('search');
    const thumb = this.querySelector(':scope > img,:scope > picture');
    if (thumb) trigger.append(thumb);
    trigger.append(badge);
    trigger.setAttribute('data-lg-backdrop','img');
    this.badge = new Surface(badge,{bleed:0,optics:optics(this,{blur:5,refraction:8,bezel:.45})});
    this.prepend(trigger);
    super.build();
    this.panel.classList.remove('lg-contour');
    this.panel.setAttribute('data-lg-backdrop','.lg-view__image');
    this.image = el('img','lg-view__image',{draggable:'false'});
    this.body.replaceChildren(this.image);
    const bar = el('div','lg-view__bar lg-contour');
    if (this.hasAttribute('lighting')) bar.setAttribute('lighting',this.getAttribute('lighting'));
    this.surface.host = this.surface.owner = bar;
    bar.append(this.surface.root);
    this.panel.append(bar);
    const action = (attr,label,content,fn) => {
      const button = el('button','lg-contour',{type:'button','aria-label':this.getAttribute(attr) || label});
      button.innerHTML = content;
      button.title = button.getAttribute('aria-label');
      button.onclick = fn;
      bar.append(button);
      return button;
    };
    this.less = action('zoom-out-label','Zoom out','−',()=>this.zoomTo(this.zoom/1.5));
    this.percent = action('reset-label','Reset','100%',()=>this.reset());
    this.percent.classList.add('lg-view__percent');
    this.more = action('zoom-in-label','Zoom in','+',()=>this.zoomTo(this.zoom*1.5));
    action('close-label','Close',icon('clear'),()=>this.close());
    this.panel.addEventListener('keydown',e=>this.key(e));
    this.panel.addEventListener('pointerdown',e=>e.stopPropagation());
    this.panel.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
    this.trigger.addEventListener('load',e=>{
      if (e.target===this.thumbnail) this.syncImage();
    },true);
    this.body.onpointerdown = e=>this.start(e);
    this.body.onpointermove = e=>this.move(e);
    this.body.onpointerup = e=>this.end(e);
    this.body.onpointercancel = this.body.onlostpointercapture = e=>{
      if (this.points.has(e.pointerId)) this.cancel();
    };
    this.body.ondblclick = e=>{
      if (!this.points.size && e.timeStamp-this.touchZoom > 400) this.toggleZoom(this.point(e));
    };
    this.body.addEventListener('wheel',e=>{
      if (!e.deltaY || Math.abs(e.deltaX)>Math.abs(e.deltaY) || e.ctrlKey || e.metaKey || this.points.size) return;
      e.preventDefault();
      this.zoomTo(this.zoom*(e.deltaY<0 ? 1.2 : 1/1.2),this.point(e));
    },{passive:false});
  }
  attach() {
    const adopt = () => {
      const next = this.querySelector(':scope > img,:scope > picture');
      if (next) {
        this.trigger.querySelector(':scope > img,:scope > picture')?.remove();
        this.trigger.prepend(next);
      }
      const img = this.trigger.querySelector(':scope > img,:scope > picture img');
      this.thumbnail = img;
      if (this.badge.source!==img) {
        if (this.badge.mode) this.badge.detach();
        if (img) this.badge.attach();
      }
      this.trigger.disabled = !img;
      this.syncImage();
      if (!img && this.open) this.close();
    };
    adopt();
    this.observe = new MutationObserver(changes=>{
      if (changes.some(m=>!this.badge.host.contains(m.target))) adopt();
    });
    this.observe.observe(this,{childList:true});
    this.observe.observe(this.trigger,{childList:true,subtree:true,attributeFilter:['alt','src','srcset','sizes','referrerpolicy']});
    super.attach();
  }
  detach() {
    this.observe.disconnect();
    if (this.badge.mode) this.badge.detach();
    super.detach();
  }
  syncImage() {
    const thumb = this.thumbnail;
    const label = this.getAttribute('label') || this.getAttribute('aria-label') || thumb?.alt || 'image-viewer';
    this.trigger.setAttribute('aria-label',label);
    this.panel.setAttribute('aria-label',label);
    if (!this.open) return;
    this.image.alt = thumb?.alt || '';
    if (thumb) this.image.referrerPolicy = thumb.referrerPolicy;
    this.fallback = thumb?.currentSrc || thumb?.src;
    const src = this.getAttribute('full-src') || this.fallback;
    if (src===this.sourceURL) return;
    this.sourceURL = src;
    if (src) this.image.src = src;
    else this.image.removeAttribute('src');
  }
  present(signal) {
    this.image.addEventListener('load',()=>this.layout(),{signal});
    this.image.addEventListener('error',()=>{
      if (this.fallback && this.image.src!==this.fallback) this.image.src = this.fallback;
    },{signal});
    this.syncImage();
    this.touchZoom = -Infinity;
    if (!this.panel.open) this.panel.showModal();
    this.layout();
    window.addEventListener('blur',()=>this.cancel(),{signal});
    if (!reducedMotion.matches && !this.hasAttribute('materialize')) this.animation = this.panel.animate([{opacity:0},{opacity:1}],{duration:160});
  }
  close(restore=true) {
    if (!this.open) return;
    super.close(restore);
    if (!restore || !this.isConnected || this.open ||
        (document.activeElement!==document.body && !this.panel.contains(document.activeElement))) return;
    // The trigger can become inert if the application changed slides while open.
    const carousel = this.closest('lg-carousel');
    const slide = carousel?.slides?.[carousel.index];
    const target = slide?.querySelector('button:enabled,a[href],input:enabled,[tabindex="0"]');
    target?.focus({preventScroll:true});
    if (carousel && !slide?.contains(document.activeElement)) {
      if (!carousel.hasAttribute('tabindex')) carousel.tabIndex = -1;
      carousel.focus({preventScroll:true});
    }
  }
  dismiss() {
    this.animation?.cancel();
    this.cancel();
    this.tap = null;
    this.zoom = 1;
    this.x = this.y = 0;
    if (this.panel.open) this.panel.close();
    this.sourceURL = null;
    this.image.removeAttribute('src');
  }
  layout() {
    this.cancel();
    const box = this.box = this.body.getBoundingClientRect();
    const {naturalWidth:w,naturalHeight:h} = this.image;
    const fit = w && h ? Math.min(box.width/w,box.height/h) : 0;
    this.fitWidth = w*fit;
    this.fitHeight = h*fit;
    this.paint(this.zoom,this.x,this.y);
  }
  paint(zoom,x,y,pull=0) {
    const dx = Math.max(0,(this.fitWidth*zoom-this.box.width)/2);
    const dy = Math.max(0,(this.fitHeight*zoom-this.box.height)/2);
    x = clamp(x,-dx,dx);
    y = clamp(y,-dy,dy);
    const changed = this.zoom!==zoom || this.x!==x || this.y!==y;
    this.zoom = zoom;
    this.x = x;
    this.y = y;
    this.image.style.transform = 'translate(' + x + 'px,' + (y+pull) + 'px) scale(' + zoom + ')';
    this.panel.style.setProperty('--lg-view-shade',String(1-Math.min(.65,pull/Math.max(this.box.height,1))));
    this.body.style.cursor = zoom>1 ? 'grab' : 'zoom-in';
    if ((zoom<=1 && document.activeElement===this.less) || (zoom>=this.maxZoom && document.activeElement===this.more))
      this.percent.focus({preventScroll:true});
    this.less.disabled = zoom<=1;
    this.more.disabled = zoom>=this.maxZoom;
    const percent = Math.round(zoom*100)+'%';
    if (this.percent.textContent!==percent) this.percent.textContent = percent;
    if (changed) this.dispatchEvent(new CustomEvent('zoom',{bubbles:true,detail:{zoom,x,y}}));
  }
  zoomTo(value,center={x:0,y:0}) {
    if (!this.open || !Number.isFinite(value) || this.points.size) return;
    const zoom = clamp(value,1,this.maxZoom);
    const ratio = zoom/this.zoom;
    this.paint(zoom,center.x+(this.x-center.x)*ratio,center.y+(this.y-center.y)*ratio);
  }
  reset() { this.zoomTo(1); }
  toggleZoom(center) { this.zoomTo(this.zoom>1 ? 1 : 2,center); }
  key(e) {
    if (e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || this.points.size) return;
    const step = e.shiftKey ? 100 : 40;
    if (e.key==='+' || e.key==='=') this.more.click();
    else if (e.key==='-') this.less.click();
    else if (e.key==='0') this.reset();
    else if (e.key==='ArrowLeft') this.paint(this.zoom,this.x+step,this.y);
    else if (e.key==='ArrowRight') this.paint(this.zoom,this.x-step,this.y);
    else if (e.key==='ArrowUp') this.paint(this.zoom,this.x,this.y+step);
    else if (e.key==='ArrowDown') this.paint(this.zoom,this.x,this.y-step);
    else return;
    e.preventDefault();
    e.stopPropagation();
  }
  point(e) {
    const b = this.box;
    return {x:e.clientX-b.left-b.width/2,y:e.clientY-b.top-b.height/2};
  }
  span() {
    const [a,b] = this.points.values();
    return b ? {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(b.x-a.x,b.y-a.y)} : {...a,d:0};
  }
  start(e) {
    if (!this.open || e.button || this.points.size>=2) return;
    if (!this.points.size) {
      this.originView = [this.zoom,this.x,this.y];
      this.single = true;
      this.downTime = e.timeStamp;
      this.down = this.point(e);
    } else {
      this.single = false;
      this.tap = null;
      this.paint(this.zoom,this.x,this.y);
    }
    this.points.set(e.pointerId,this.point(e));
    this.last = this.span();
    if (this.body.hasPointerCapture(e.pointerId)) return;
    try { this.body.setPointerCapture(e.pointerId); } catch {}
  }
  move(e) {
    if (!this.points.has(e.pointerId)) return;
    this.points.set(e.pointerId,this.point(e));
    const a = this.last, b = this.span();
    if (this.single && this.originView[0]===1) {
      const dy = b.y-a.y;
      this.pull = dy>Math.abs(b.x-a.x) ? dy : 0;
      this.paint(1,0,0,this.pull);
    } else {
      // Keep the image point under the pinch centroid fixed as it moves.
      const zoom = a.d ? clamp(this.zoom*b.d/a.d,1,this.maxZoom) : this.zoom;
      const ratio = zoom/this.zoom;
      this.last = b;
      this.paint(zoom,b.x+(this.x-a.x)*ratio,b.y+(this.y-a.y)*ratio);
    }
  }
  end(e) {
    if (!this.points.has(e.pointerId)) return;
    const p = this.point(e), from = this.down;
    this.move(e);
    this.points.delete(e.pointerId);
    if (this.points.size) {
      this.last = this.span();
      return;
    }
    if (this.single && this.pull>Math.min(120,this.box.height*.18)) return this.close();
    if (this.pull) this.paint(this.zoom,this.x,this.y);
    this.pull = 0;
    if (this.single && e.pointerType==='touch' && e.timeStamp-this.downTime<300 && Math.hypot(p.x-from.x,p.y-from.y)<8) {
      if (this.tap && e.timeStamp-this.tap.time<320 && Math.hypot(p.x-this.tap.x,p.y-this.tap.y)<32) {
        this.touchZoom = e.timeStamp;
        this.toggleZoom(p);
        this.tap = null;
      } else this.tap = {...p,time:e.timeStamp};
    } else this.tap = null;
  }
  cancel() {
    this.pull = 0;
    this.tap = null;
    if (!this.points.size) return;
    const ids = [...this.points.keys()];
    this.points.clear();
    for (const id of ids) if (this.body.hasPointerCapture(id)) this.body.releasePointerCapture(id);
    if (this.open) this.paint(...this.originView);
  }
}

// A switch property can change without an event or an attribute mutation.
const centerSwitches = new WeakMap();
// A native range property write is silent and does not reflect into the
// attribute. Forward only unmodified setters on this particular range,
// relinquishing them on disconnect or when a framework takes ownership.
function watchCenterRange(input,sync) {
  if (!input?.matches('input[type=range]') || !Object.isExtensible(input)) return;
  const release = [];
  for (const key of ['value','valueAsNumber']) {
    const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input),key);
    if (Object.hasOwn(input,key) || !descriptor?.set) continue;
    const set = function(value) {
      descriptor.set.call(this,value);
      sync();
    };
    Object.defineProperty(input,key,{get:descriptor.get,set,configurable:true});
    release.push(()=>{if (Object.getOwnPropertyDescriptor(input,key)?.set===set) delete input[key];});
  }
  return ()=>release.forEach(fn=>fn());
}
const centerIcons = new Map([
  ['wifi','M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M8.5 16a6 6 0 0 1 7 0M12 20h.01'],
  ['bluetooth','M6 6l12 11-6 5V2l6 5L6 18'],
  ['brightness','M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5'],
  ['sound','M3 9h4l6-5v16l-6-5H3ZM17 9q3 3 0 6'],
  ['volume','M3 9h4l6-5v16l-6-5H3ZM17 9q3 3 0 6m3-9q5 6 0 12'],
]);

// Controls stay in their original panels so that focus, listeners and native
// form membership survive switching between units. Only the tiles are generated.
class LgControlCenter extends LgElement {
  static observedAttributes = ['label','expanded','disabled','on-label','off-label'];
  get expanded() { return this.getAttribute('expanded') || null; }
  set expanded(key) { if (key) this.setAttribute('expanded',key); else this.removeAttribute('expanded'); }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(value) { this.toggleAttribute('disabled',value); }
  build() {
    this.classList.add('lg-contour');
    if (!this.hasAttribute('role')) this.setAttribute('role','group');
    this.units = new Map();
    this.tiles = el('div','lg-center__tiles',{role:'toolbar'});
    this.tiles.addEventListener('focusin',e=>this.tabStop(e.target));
    this.prepend(this.tiles);
    this.surface = new Surface(this,{bleed:6,optics:optics(this,{blur:7,refraction:15,bezel:.36,specular:.7})});
    this.updateTiles = () => this.sync();
    this.addEventListener('input',this.updateTiles);
    this.addEventListener('change',this.updateTiles);
    this.afterReset = e => {
      if (e.target.contains(this)) queueMicrotask(this.updateTiles);
    };
    this.tiles.addEventListener('click',e=>{
      const tile = e.target.closest('button');
      if (tile && !e.defaultPrevented && this.toggle(tile.dataset.for)) tile.focus({preventScroll:true});
    });
    this.addEventListener('keydown',e=>{
      if (this.expanded && consumeEscape(e)) {
        const item = this.units.get(this.expanded);
        if (this.collapse()) item?.tile.focus({preventScroll:true});
        return;
      }
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.target.parentNode!==this.tiles) return;
      const tiles = [...this.tiles.children];
      const dir = getComputedStyle(this).direction==='rtl' ? -1 : 1;
      const cols = getComputedStyle(this.tiles).gridTemplateColumns.split(' ').length;
      const step = {ArrowRight:dir,ArrowLeft:-dir,ArrowUp:-cols,ArrowDown:cols,Home:1,End:-1}[e.key];
      if (typeof step!=='number') return;
      e.preventDefault();
      let i = e.key==='Home' ? -1 : e.key==='End' ? tiles.length : tiles.indexOf(e.target);
      for (let n=0;n<tiles.length;n++) {
        i = (i+step+tiles.length)%tiles.length;
        if (!tiles[i].disabled) {
          tiles[i].focus();
          break;
        }
      }
    });
  }
  tabStop(tile) {
    for (const button of this.tiles.children) button.tabIndex = button===tile ? 0 : -1;
  }
  expand(key) { return this.switchTo(key); }
  collapse() { return this.switchTo(null); }
  toggle(key) { return key===this.expanded ? this.collapse() : this.expand(key); }
  switchTo(key) {
    if (!this.isConnected || this.disabled || this.changing || key===this.expanded) return false;
    const previous = this.expanded, item = this.units.get(key);
    if (key!==null && (!item || item.tile.disabled)) return false;
    const emit = type => this.dispatchEvent(new CustomEvent(type,{bubbles:true,cancelable:type==='beforetoggle',
      detail:{previous,expanded:key}}));
    this.changing = true;
    try {
      if (!emit('beforetoggle') || !this.isConnected || this.disabled || previous!==this.expanded ||
          (item && (item.tile.disabled || item.panel.parentElement!==this))) return false;
      this.expanded = key;
      if (this.expanded!==key) return false;
      const target = item?.panel || this.units.get(previous)?.tile;
      if (target && !reducedMotion.matches) {
        this.motion = target.animate(item ?
          [{opacity:.25,translate:'0 -8px',scale:'.96'},{opacity:1,translate:'0 0',scale:'1'}] :
          [{scale:'.95'},{scale:'1'}],{duration:230,easing:'cubic-bezier(.2,.88,.3,1.14)'});
      }
      emit('toggle');
      return true;
    } finally { this.changing = false; }
  }
  makeTile(panel,key) {
    const id = 'lg-center-' + ++overlayId;
    panel.classList.add('lg-contour');
    panel.id ||= id;
    if (!panel.hasAttribute('role')) panel.setAttribute('role','region');
    const tile = el('button','lg-center__tile lg-contour',{type:'button','data-for':key,'aria-controls':panel.id});
    const title = el('span','lg-center__title',{id:id+'-title'});
    panel.setAttribute('aria-labelledby',title.id);
    const value = el('span','lg-center__value');
    const mark = el('span','lg-center__icon',{'aria-hidden':'true'});
    const arrow = el('span','lg-center__arrow',{'aria-hidden':'true'});
    arrow.innerHTML = icon('chevron');
    tile.append(mark,arrow,title,value);
    return {panel,tile,mark,title,value};
  }
  releaseControls() {
    for (const {control,release} of this.units.values()) {
      release?.();
      if (centerSwitches.get(control)===this.updateTiles) centerSwitches.delete(control);
    }
  }
  refresh() {
    if (!this.tiles || !this.isConnected) return;
    this.releaseControls();
    const units = new Map();
    for (const panel of this.querySelectorAll(':scope > [data-unit]')) {
      const key = panel.dataset.unit;
      if (!key || units.has(key)) { panel.hidden = true; continue; }
      const old = this.units.get(key);
      const item = old?.panel===panel ? old : this.makeTile(panel,key);
      item.control = panel.querySelector('[data-primary]') ||
        panel.querySelector('lg-switch,lg-slider,lg-range-slider,lg-checkbox,lg-palette,input[type=checkbox],input[type=range],select');
      if (item.control?.closest('lg-control-center')!==this) item.control = null;
      if (item.control?.localName==='lg-switch') centerSwitches.set(item.control,this.updateTiles);
      item.release = watchCenterRange(item.control,this.updateTiles);
      const title = panel.dataset.title || key;
      if (item.title.textContent!==title) item.title.textContent = title;
      const svg = panel.querySelector(':scope > svg[slot=icon]');
      if (svg) item.mark.replaceChildren(svg.cloneNode(true));
      else if (!item.mark.firstChild || item.mark.firstChild.hasAttribute('slot')) {
        const path = centerIcons.get(key) || 'M12 3v9M6 6a9 9 0 1 0 12 0';
        item.mark.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
      }
      const before = this.tiles.children[units.size];
      if (before!==item.tile) this.tiles.insertBefore(item.tile,before || null);
      units.set(key,item);
    }
    for (const [key,item] of this.units) {
      if (units.get(key)===item) continue;
      item.tile.remove();
      if (item.panel.parentElement===this && !item.panel.hasAttribute('data-unit')) {
        item.panel.hidden = false;
        item.panel.removeAttribute('aria-labelledby');
      }
    }
    this.units = units;
    this.sync();
  }
  sync() {
    if (!this.tiles || !this.isConnected) return;
    this.tiles.setAttribute('aria-label',this.getAttribute('label') || this.getAttribute('aria-label') || 'Control center');
    for (const {tile,panel,control,value} of this.units.values()) {
      const {requires,suffix} = panel.dataset;
      const primary = this.units.get(requires)?.control;
      tile.disabled = this.disabled || panel.hasAttribute('disabled') || !!(requires && !primary?.checked);
      const binary = !!control?.matches('lg-switch,lg-checkbox,input[type=checkbox],input[type=radio]');
      tile.toggleAttribute('data-on',binary && control.checked);
      const display = control?.matches('lg-slider,lg-range-slider') && control.values?.length>1
        ? control.values.join('–') : control?.selectedLabel || control?.value;
      const text = binary ? control.checked ? this.getAttribute('on-label') || 'On' : this.getAttribute('off-label') || 'Off' :
        display!=null && !control.matches('input[type=password]') ? display + (suffix || '') : '';
      if (value.textContent!==text) value.textContent = text;
    }
    const active = this.units.get(this.expanded);
    if (this.expanded && (!active || active.tile.disabled)) {
      this.expanded = null;
      return;
    }
    const prev = this.active;
    this.active = active;
    if (active!==prev) {
      this.motion?.cancel();
      if (prev && (prev.panel.contains(document.activeElement) || prev.tile===document.activeElement)) {
        const fallback = active || (!prev.tile.disabled && prev.tile.isConnected ? prev :
          this.units.get(prev.panel.dataset.requires) || [...this.units.values()].find(i=>!i.tile.disabled));
        fallback?.tile.focus({preventScroll:true});
      }
    }
    const current = this.tiles.querySelector('button:enabled[tabindex="0"]');
    if (!current || active!==prev) this.tabStop(active?.tile || current || this.tiles.querySelector('button:enabled'));
    for (const item of this.units.values()) {
      item.panel.hidden = item!==active;
      item.tile.setAttribute('aria-expanded',String(item===active));
    }
    if (active!==prev) requestSync();
  }
  attributeChangedCallback() { this.sync(); }
  attach() {
    this.surface.attach();
    this.refresh();
    this.watch = new MutationObserver(list=>{
      if (list.some(m=>m.target===this || (m.target.closest('lg-control-center')===this &&
          !this.tiles.contains(m.target) && (m.attributeName==='data-unit' || m.target.closest('[data-unit]'))))) this.refresh();
    });
    this.watch.observe(this,{childList:true,subtree:true,attributeFilter:['data-unit','data-title','data-primary','data-requires','data-suffix','slot','disabled','checked','type','value','end','min','max','step']});
    this.ownerDocument.addEventListener('reset',this.afterReset,true);
  }
  detach() {
    this.watch.disconnect();
    this.releaseControls();
    this.motion?.cancel();
    this.surface.detach();
    this.ownerDocument.removeEventListener('reset',this.afterReset,true);
  }
}

// Positions are CSS pixels relative to the stage centre. The opposite corner
// anchors a resize, and two touches transform around their moving midpoint.
class LgTransformBox extends LgElement {
  static observedAttributes = ['x','y','scale','rotation','min-scale','max-scale','label','scale-label','rotate-label','disabled'];
  number(name,fallback) {
    const v = this.getAttribute(name)?.trim();
    return v && Number.isFinite(Number(v)) ? Number(v) : fallback;
  }
  defaults() {
    return {x:this.number('x',0),y:this.number('y',0),scale:this.number('scale',1),rotation:this.number('rotation',0)};
  }
  get value() { return {...(this.pose || this.defaults())}; }
  get x() { return this.value.x; }
  get y() { return this.value.y; }
  get scale() { return this.value.scale; }
  get rotation() { return this.value.rotation; }
  set x(x) { this.setTransform({x}); }
  set y(y) { this.setTransform({y}); }
  set scale(scale) { this.setTransform({scale}); }
  set rotation(rotation) { this.setTransform({rotation}); }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled',on); }
  setTransform(patch) {
    this.cancel?.();
    const next = {...(this.intent ?? this.value)};
    for (const key of Object.keys(next)) if (Number.isFinite(patch[key])) next[key] = patch[key];
    this.intent = next;
    this.showPose(next);
  }
  reset() { this.setTransform(this.defaults()); }
  build() {
    this.classList.add('lg-contour');
    this.stage = el('div','lg-tx__stage lg-contour');
    this.frame = el('div','lg-tx__frame',{role:'group'});
    this.content = el('div','lg-tx__content');
    this.frame.append(this.content);
    // The four equivalent corners share one slider in the tab order.
    for (const x of [-1,1]) for (const y of [-1,1]) {
      const grip = el('span','lg-tx__grip',{'data-x':x,'data-y':y});
      if (x===1 && y===1) {
        this.zoom = grip;
        grip.setAttribute('role','slider');
      } else grip.setAttribute('aria-hidden','true');
      grip.append(el('span','lg-contour'));
      this.frame.append(grip);
    }
    this.turn = el('span','lg-tx__grip lg-tx__turn',{role:'slider','aria-valuemin':-180,'aria-valuemax':180});
    const glyph = el('span','lg-contour');
    glyph.innerHTML = '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true"><path d="M4 5v6h6M4 11a8 8 0 1 1 2 6"/></svg>';
    this.turn.append(glyph);
    this.frame.append(this.turn);
    this.stage.append(this.frame);
    this.append(this.stage);
    this.surface = new Surface(this,{bleed:6,optics:optics(this,{refraction:16,bezel:.3,blur:6,specular:.7})});
    this.frame.addEventListener('dragstart',e=>e.preventDefault());
    // A real drag ends with a compatibility click, even after pointer
    // capture. Never consume a keyboard click or a subsequent pointer tap.
    this.addEventListener('pointerdown',()=>{this.blockClick=false;},true);
    this.addEventListener('click',e=>{
      if (!this.blockClick || !e.detail) return;
      this.blockClick = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    },true);
    this.stage.addEventListener('pointerdown',e=>this.begin(e));
    this.frame.addEventListener('keydown',e=>this.key(e));
  }
  attributeChangedCallback(name,old,value) {
    if (old===value) return;
    const defaults = this.defaults();
    if (name in defaults) this.setTransform({[name]:defaults[name]});
    else if (this.stage) this.layout();
  }
  layout() {
    this.cancel?.();
    const {frame,zoom,turn,stage} = this;
    this.w = frame.offsetWidth;
    this.h = frame.offsetHeight;
    this.width = stage.clientWidth;
    this.height = stage.clientHeight;
    frame.setAttribute('aria-label',this.getAttribute('label') || 'Move');
    zoom.setAttribute('aria-label',this.getAttribute('scale-label') || 'Scale');
    turn.setAttribute('aria-label',this.getAttribute('rotate-label') || 'Rotate');
    frame.tabIndex = zoom.tabIndex = turn.tabIndex = this.disabled ? -1 : 0;
    frame.setAttribute('aria-disabled',String(this.disabled));
    // A narrow viewport only projects the saved transform into a smaller
    // space. Preserve the authored/user pose until a new edit commits.
    this.showPose(this.intent ?? this.value);
  }
  // Project the half extents onto each axis. The rotation grip extends beyond
  // one edge, so each axis can have different lower and upper limits.
  limits(angle) {
    const s = Math.sin(angle), c = Math.cos(angle);
    const X = Math.max(1,this.width/2-20), Y = Math.max(1,this.height/2-20);
    const stem = Math.min(34,X,Y);
    const u = (Math.abs(c)*this.w+Math.abs(s)*this.h)/2;
    const v = (Math.abs(s)*this.w+Math.abs(c)*this.h)/2;
    const min = Math.max(.01,this.number('min-scale',.25));
    const fit = (space,r,k) => Math.min(space/r,(2*space-k*stem)/(r+k*this.h/2));
    const max = Math.min(Math.max(min,this.number('max-scale',4)),fit(X,u,Math.abs(s)),fit(Y,v,Math.abs(c)));
    const bound = (pos,space,r,k,scale) => {
      const offset = k*(scale*this.h/2+stem);
      return clamp(pos,Math.max(r*scale,-offset)-space,space-Math.max(r*scale,offset));
    };
    return {stem,min:Math.min(min,max),max,
      x:(x,z)=>bound(x,X,u,s,z),y:(y,z)=>bound(y,Y,v,-c,z)};
  }
  showPose(next,notify=false) {
    const old = this.value;
    const rotation = ((next.rotation%360+540)%360)-180;
    this.pose = {...next,rotation};
    if (!this.w || !this.h || !this.width || !this.height) return;
    const limit = this.limits(rotation*Math.PI/180);
    const scale = clamp(next.scale,limit.min,limit.max);
    const x = limit.x(next.x,scale), y = limit.y(next.y,scale);
    this.pose = {x,y,scale,rotation};
    this.frame.style.transform = 'translate(-50%,-50%) translate('+x+'px,'+y+'px) rotate('+rotation+'deg) scale('+scale+')';
    syncMovedGlass(this.frame);
    this.frame.style.setProperty('--lg-inv',1/scale);
    this.frame.style.setProperty('--lg-stem',limit.stem+'px');
    this.frame.style.setProperty('--lg-hit',Math.max(16,Math.min(36,scale*Math.min(this.w,this.h)*.72))+'px');
    this.zoom.setAttribute('aria-valuemin',String(Math.round(limit.min*100)));
    this.zoom.setAttribute('aria-valuemax',String(Math.round(limit.max*100)));
    this.zoom.setAttribute('aria-valuenow',String(Math.round(scale*100)));
    this.zoom.setAttribute('aria-valuetext',Math.round(scale*100)+'%');
    this.turn.setAttribute('aria-valuenow',String(Math.round(rotation)));
    this.turn.setAttribute('aria-valuetext',Math.round(rotation)+'°');
    if (notify && this.differs(old)) this.emitPose('input');
  }
  differs(old) { return Object.keys(old).some(k=>Math.abs(this.pose[k]-old[k])>1e-6); }
  emitPose(type) { this.dispatchEvent(new CustomEvent(type,{bubbles:true,detail:this.value})); }
  key(e) {
    if (this.disabled || this.cancel || e.ctrlKey || e.altKey || e.metaKey || e.isComposing ||
        ![this.frame,this.zoom,this.turn].includes(e.target)) return;
    const old = this.value;
    const next = this.value;
    const dx = Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft');
    const dy = Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp');
    const sign = dx-dy;
    if (e.key==='Home') Object.assign(next,this.defaults());
    else if (e.key==='+' || e.key==='=' || e.key==='-' || (sign && e.target===this.zoom))
      next.scale += (sign || (e.key==='-' ? -1 : 1))*(e.shiftKey ? .01 : .1);
    else if (e.key==='[' || e.key===']' || (sign && e.target===this.turn))
      next.rotation += (sign || (e.key==='[' ? -1 : 1))*(e.shiftKey ? 1 : 5);
    else if (sign) {
      next.x += dx*(e.shiftKey ? 1 : 8);
      next.y += dy*(e.shiftKey ? 1 : 8);
    } else return;
    e.preventDefault();
    this.showPose(next,true);
    if (this.differs(old)) this.commitPose();
  }
  commitPose() {
    this.intent = this.value;
    this.emitPose('change');
  }
  snapAngle(angle) {
    if (!this.hasAttribute('snap-angle')) return angle;
    const step = this.number('snap-angle',15);
    if (step<=0) return angle;
    const snapped = Math.round(angle/step)*step;
    return Math.abs(snapped-angle)<=Math.min(4,step/3) ? snapped : angle;
  }
  snapEdges(next) {
    if (!this.hasAttribute('snap-edges')) return;
    const threshold = this.number('snap-edges',6);
    const bounds = this.limits(next.rotation*Math.PI/180);
    for (const axis of ['x','y']) {
      const lo = bounds[axis](-Infinity,next.scale), hi = bounds[axis](Infinity,next.scale);
      const near = next[axis]-lo < hi-next[axis] ? lo : hi;
      if (Math.abs(next[axis]-near)<=threshold) next[axis] = near;
    }
  }
  begin(e) {
    if (this.disabled || e.button!==0 || !this.w || !this.h || e.target.closest('lg-transform-box')!==this) return;
    if (this.addTouch) return this.addTouch(e);
    if (!this.frame.contains(e.target) || e.target.closest('button,a,input,textarea,select,[contenteditable]')) return;
    const stage = localBox(this.stage,new Map());
    if (!stage) return;
    const inverse = stage.matrix.translate(stage.width/2,stage.height/2).inverse();
    const point = p=>inverse.transformPoint({x:p.clientX,y:p.clientY});
    const grip = e.target.closest('.lg-tx__grip');
    const initial = this.value, points = new Map();
    const controller = new AbortController();
    const opts = {capture:true,signal:controller.signal};
    const center = (a,b) => ({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
    const angle = (a,b) => Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
    const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
    let start, a, b, drag = grip, moved = false;
    const rebase = () => {
      start = this.value;
      [a,b] = points.values();
    };
    const move = p => {
      if (!points.has(p.pointerId)) return;
      points.set(p.pointerId,point(p));
      const [u,v] = points.values();
      if (!moved && !v && distance(u,a)<4) return;
      moved = true;
      this.blockClick = true;
      const next = {...start};
      const fine = p.shiftKey ? .2 : 1;
      if (v) {
        const from = center(a,b), to = center(u,v);
        next.rotation += angle(u,v)-angle(a,b);
        if (!p.shiftKey) next.rotation = this.snapAngle(next.rotation);
        const lim = this.limits(next.rotation*Math.PI/180);
        next.scale = clamp(start.scale*distance(u,v)/Math.max(1,distance(a,b)),lim.min,lim.max);
        const t = new DOMMatrix().translate(to.x,to.y).rotate(next.rotation-start.rotation)
          .scale(next.scale/start.scale).translate(-from.x,-from.y).transformPoint(start);
        next.x = t.x;
        next.y = t.y;
      } else if (drag===this.turn) {
        const delta = angle(start,u)-angle(start,a);
        next.rotation += ((delta+540)%360-180)*fine;
        if (!p.shiftKey) next.rotation = this.snapAngle(next.rotation);
      } else if (drag) {
        const corner = new DOMMatrix().rotate(start.rotation).transformPoint({
          x:this.w*Number(drag.dataset.x)/2,y:this.h*Number(drag.dataset.y)/2});
        const delta = ((u.x-a.x)*corner.x+(u.y-a.y)*corner.y)/(2*(corner.x**2+corner.y**2));
        const lim = this.limits(start.rotation*Math.PI/180);
        next.scale = clamp(start.scale+delta*fine,lim.min,lim.max);
        next.x += corner.x*(next.scale-start.scale);
        next.y += corner.y*(next.scale-start.scale);
      } else {
        next.x += (u.x-a.x)*fine;
        next.y += (u.y-a.y)*fine;
        if (!p.shiftKey) this.snapEdges(next);
      }
      this.showPose(next,true);
    };
    const end = commit => {
      controller.abort();
      this.cancel = this.addTouch = null;
      for (const id of points.keys()) if (this.frame.hasPointerCapture(id)) this.frame.releasePointerCapture(id);
      if (!commit) this.showPose(initial,true);
      else if (this.differs(initial)) this.commitPose();
    };
    this.cancel = () => end(false);
    this.addTouch = p => {
      if (p!==e && (points.size===2 || e.pointerType!=='touch' || p.pointerType!=='touch')) return;
      p.preventDefault();
      p.stopPropagation();
      points.set(p.pointerId,point(p));
      if (p!==e) {
        this.blockClick = moved = true;
        drag = null;
      }
      if (p.isTrusted) this.frame.setPointerCapture(p.pointerId);
      rebase();
    };
    window.addEventListener('pointermove',move,opts);
    window.addEventListener('pointerup',p=>{
      if (!points.has(p.pointerId)) return;
      move(p);
      if (controller.signal.aborted) return;
      points.delete(p.pointerId);
      if (!points.size) end(true);
      else rebase();
    },opts);
    const abort = p=>{ if (points.has(p.pointerId)) end(false); };
    window.addEventListener('pointercancel',abort,opts);
    this.frame.addEventListener('lostpointercapture',p=>{if (p.target===this.frame) abort(p);},opts);
    window.addEventListener('blur',this.cancel,{signal:opts.signal});
    window.addEventListener('keydown',p=>{if (consumeEscape(p)) end(false);},opts);
    this.addTouch(e);
    (grip ? grip===this.turn ? grip : this.zoom : this.frame).focus({preventScroll:true});
  }
  attach() {
    const collect = () => {
      for (const n of [...this.childNodes]) if (n!==this.stage && n!==this.surface.root) this.content.append(n);
    };
    collect();
    this.watch = new MutationObserver(collect);
    this.watch.observe(this,{childList:true});
    this.surface.attach();
    this.layout();
    this.resize = new ResizeObserver(()=>{
      if (this.w!==this.frame.offsetWidth || this.h!==this.frame.offsetHeight ||
          this.width!==this.stage.clientWidth || this.height!==this.stage.clientHeight) this.layout();
    });
    this.resize.observe(this.stage);
    this.resize.observe(this.frame);
  }
  detach() {
    this.cancel?.();
    this.resize.disconnect();
    this.watch.disconnect();
    this.surface.detach();
  }
}

// A single lens per row. Only the final destination changes the map size;
// the spring changes geometry without remounting labels or moving hit areas.
class ChoiceLens {
  constructor(owner, row) {
    const node = this.node = el('span', 'lg-choice-glass', {'aria-hidden':'true'});
    node.hidden = true;
    row.prepend(node);
    this.face = new Surface(node, {owner, radius:14, bleed:5,
      optics:optics(owner,{refraction:10,blur:2,chroma:.04,specular:.65,bezel:.45})});
    this.spring = createSpring(1,p=>{
      const {from,to} = this;
      const x = lerp(from.x,to.x,p);
      const w = lerp(from.w,to.w,p);
      this.box = {x,w};
      node.style.transform = 'translateX('+x+'px)';
      this.face.setDelta({w:w-to.w});
    },{stiffness:500,damping:36});
  }
  move(item, immediate=false) {
    if (!item?.offsetWidth) {
      this.spring.stop();
      this.node.hidden = true;
      this.box = this.to = null;
      return;
    }
    const x = item.offsetLeft, w = item.offsetWidth, y = item.offsetTop, h = item.offsetHeight;
    if (!immediate && x===this.to?.x && w===this.to.w && y===this.to.y && h===this.to.h) return;
    this.to = {x,w,y,h};
    this.from = this.box || this.to;
    this.node.hidden = false;
    Object.assign(this.node.style,{top:y+'px',width:w+'px',height:h+'px'});
    if (!this.face.mode) this.face.attach();
    if (!immediate && this.box && !reducedMotion.matches) {
      this.spring.set(0,{immediate:true});
      this.spring.set(1);
    } else this.spring.set(1,{immediate:true});
  }
  detach() {
    this.move(null);
    if (this.face.mode) this.face.detach();
  }
}

// One real input owns text selection, form association, autofill and validity.
// The visible boxes never introduce a second tab stop or read out the code twice.
class LgPinInput extends LgElement {
  static observedAttributes = ['length','name','form','required','readonly','disabled','value','autocomplete','label','aria-label','aria-describedby'];
  get length() { return clamp(parseInt(this.getAttribute('length'),10) || 6,1,12); }
  set length(n) { this.setAttribute('length',n); }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled',!!on); }
  get readOnly() { return this.hasAttribute('readonly'); }
  set readOnly(on) { this.toggleAttribute('readonly',!!on); }
  get required() { return this.hasAttribute('required'); }
  set required(on) { this.toggleAttribute('required',!!on); }
  get value() { return this.control?.value ?? this.clean(this.initial ?? this.getAttribute('value')); }
  set value(v) {
    if (!this.control) { this.initial = v ?? ''; return; }
    this.control.value = this.clean(v);
    this.sync();
  }
  clean(value) {
    return String(value ?? '').replace(/[０-９٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)).replace(/[^0-9]/g,'').slice(0,this.length);
  }
  focus(options) { this.control?.focus(options); }
  clear() {
    if (!this.value || this.disabled || this.readOnly) return;
    if (!this.control) { this.initial=''; return; }
    this.control.value = '';
    this.control.dispatchEvent(new Event('input',{bubbles:true}));
    this.control.dispatchEvent(new Event('change',{bubbles:true}));
  }
  build() {
    const row = this.row = el('div','lg-verify');
    const field = this.control = el('input','lg-verify__input',{type:'text',inputmode:'numeric',dir:'ltr',spellcheck:'false'});
    row.append(field);
    this.append(row);
    this.cursor = new ChoiceLens(this,row);
    for (const name of LgPinInput.observedAttributes) this.attributeChangedCallback(name);
    if (this.initial!=null) { this.value = this.initial; delete this.initial; }
    for (const event of ['focus','blur','click','keyup','select','selectionchange'])
      field.addEventListener(event,()=>this.sync());
    field.addEventListener('input',e=>{ if (!e.isComposing) this.edit(); });
    field.addEventListener('compositionend',()=>this.edit());
    // setRangeText doesn't schedule a native change on blur. Preserve the
    // field's normal commit timing and avoid a duplicate after mixed input.
    field.addEventListener('change',()=>{ this.pasted = null; });
    field.addEventListener('blur',()=>{
      if (this.pasted!=null && this.pasted===field.value) field.dispatchEvent(new Event('change',{bubbles:true}));
      this.pasted = null;
    });
    field.addEventListener('paste',e=>{
      if (!e.clipboardData || field.matches(':disabled') || field.readOnly) return;
      const text = this.clean(e.clipboardData.getData('text/plain'));
      e.preventDefault();
      if (!text) return;
      const all = text.length===this.length;
      const start = all ? 0 : field.selectionStart;
      const end = all ? field.value.length : field.selectionEnd;
      const insert = text.slice(0,this.length-field.value.length+end-start);
      if (!insert) return;
      const before = field.value;
      field.setRangeText(insert,start,end,'end');
      if (before===field.value) return;
      this.pasted = field.value;
      field.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertFromPaste',data:insert}));
    });
    this.resetField = e=>{
      if (e.target===field.form) queueMicrotask(()=>{
        if (!e.defaultPrevented) {
          this.pasted = null;
          this.sync();
        }
      });
    };
  }
  attributeChangedCallback(name) {
    const field = this.control;
    if (!field) return;
    const attr = key=>this.getAttribute(key);
    if (name==='length') {
      this.style.setProperty('--lg-digits',this.length);
      field.maxLength = this.length;
      field.pattern = '[0-9]{'+this.length+'}';
      for (const cell of this.cells ?? []) cell.remove();
      this.cells = Array.from({length:this.length},()=>{
        const cell = el('span','lg-verify__digit lg-contour',{'aria-hidden':'true'});
        this.row.append(cell);
        return cell;
      });
      field.defaultValue = this.clean(attr('value'));
      if (field.value.length>this.length) field.value=this.clean(field.value);
    } else if (name==='value') field.defaultValue = this.clean(attr(name));
    else if (name==='label' || name==='aria-label') field.setAttribute('aria-label',attr('label') || attr('aria-label') || 'Verification code');
    else if (name==='autocomplete') field.autocomplete = attr(name) || 'one-time-code';
    else if (attr(name)==null) field.removeAttribute(name);
    else field.setAttribute(name,attr(name));
    this.sync(true);
  }
  edit() {
    const f = this.control;
    const value = this.clean(f.value);
    if (value!==f.value) {
      const pos = this.clean(f.value.slice(0,f.selectionStart)).length;
      f.value = value;
      f.setSelectionRange(pos,pos);
    }
    const complete = value.length===this.length && this.lastValue!==value;
    this.sync();
    if (complete) queueMicrotask(()=>{
      if (this.isConnected && this.value===value) this.dispatchEvent(new CustomEvent('complete',{bubbles:true,detail:{value}}));
    });
  }
  sync(immediate=false) {
    const field = this.control;
    const {selectionStart:start,selectionEnd:end,value} = field;
    this.lastValue = value;
    const focused = field===document.activeElement;
    const current = focused ? Math.min(field.selectionDirection==='backward'?start:end,this.length-1) : -1;
    this.cells.forEach((cell,i)=>{
      if (cell.textContent!==(value[i] || '')) cell.textContent = value[i] || '';
      cell.toggleAttribute('data-selected',focused && i>=start && i<end);
      cell.toggleAttribute('data-current',i===current);
    });
    if (this.isConnected) this.cursor.move(this.cells[current],immediate);
  }
  attach() {
    this.resize = new ResizeObserver(()=>{
      const step = this.length>1 ? this.cells[1].offsetLeft-this.cells[0].offsetLeft : this.row.offsetWidth;
      if (usePolygon) this.row.style.setProperty('--_lg-cell-cap',this.cells[0].offsetWidth/2+'px');
      this.row.style.setProperty('--lg-step',step+'px');
      this.sync(true);
    });
    this.resize.observe(this.row);
    document.addEventListener('reset',this.resetField,true);
    this.sync(true);
  }
  detach() {
    this.resize.disconnect();
    document.removeEventListener('reset',this.resetField,true);
    this.cursor.detach();
  }
}

// The action and disclosure are separate native buttons on one surface.
// The menu reuses the popover's top layer, placement and outside dismissal.
class LgSplitButton extends LgPopover {
  static observedAttributes = ['open','disabled','label','menu-label','type','name','value','form'];
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled',!!on); }
  focus(options) { this.primary?.focus(options); }
  build() {
    const trigger = el('button','lg-split-action__trigger',{type:'button',slot:'trigger'});
    this.prepend(trigger);
    super.build();
    trigger.removeAttribute('slot');
    trigger.innerHTML = '<svg aria-hidden="true" viewBox="0 0 20 20"><path fill="none" stroke="currentColor" stroke-width="2.4" d="m4 7 6 6 6-6"/></svg>';
    const wrap = this.wrap = el('div','lg-split-action lg-contour');
    const primary = this.primary = el('button','lg-split-action__primary');
    wrap.append(primary,trigger);
    this.prepend(wrap);
    this.face = new Surface(wrap,{owner:this,bleed:6,radius:20,transformPress:true,
      optics:optics(this,{refraction:15,bezel:.5,blur:2,chroma:.08,specular:.8})});
    this.panel.setAttribute('role','menu');
    this.items = [];
    this.press = pressSpring(wrap,p=>this.face.setDelta({x:-2*p,y:p,w:4*p,h:-2*p}));
    this.updateButtons();

    // Touch uses implicit pointer capture. The click can still target the
    // first button after a release over the other one or outside the control.
    wrap.addEventListener('pointerdown',e=>{
      if (e.isPrimary && !e.button) this.pressed = e.target.closest('button');
    });
    wrap.addEventListener('pointercancel',()=>{ this.pressed = null; });
    wrap.addEventListener('click',e=>{
      const down = this.pressed;
      this.pressed = null;
      if (this.disabled || (down && e.detail && (!down.contains(e.target) ||
          !down.contains(document.elementFromPoint(e.clientX,e.clientY))))) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },true);
    primary.addEventListener('click',e=>{
      if (e.defaultPrevented) return;
      if (!this.dispatchEvent(new CustomEvent('primary',{bubbles:true,cancelable:true,
          detail:{item:primary,value:actionValue(primary)}}))) e.preventDefault();
    });
    wrap.addEventListener('keydown',e=>{
      if (e.key!=='ArrowDown' || (e.target!==trigger && !e.altKey)) return;
      e.preventDefault();
      e.stopPropagation();
      this.show();
      if (this.open) this.restoreTo = e.target;
    });
    this.body.addEventListener('click',e=>{
      const item = e.target.closest('button');
      if (!this.open || e.defaultPrevented || !this.items.includes(item) || !enabledAction(item)) return;
      this.close();
      emitSelection(this,item);
    });
    this.panel.addEventListener('keydown',e=>{
      if (e.key==='Tab') this.close();
      else navigateActions(e,this.items.filter(enabledAction),true);
    });
  }
  attributeChangedCallback(name) {
    if (name==='open') super.attributeChangedCallback();
    else if (this.primary) this.updateButtons();
  }
  updateButtons() {
    const label = this.getAttribute('menu-label') || 'More options';
    this.primary.textContent = this.getAttribute('label') || 'Save';
    this.primary.type = this.getAttribute('type')==='submit'?'submit':'button';
    for (const name of ['name','value','form']) {
      if (this.hasAttribute(name)) this.primary.setAttribute(name,this.getAttribute(name));
      else this.primary.removeAttribute(name);
    }
    this.trigger.setAttribute('aria-label',label);
    this.panel.setAttribute('aria-label',label);
    this.primary.disabled = this.disabled;
    this.trigger.disabled = this.disabled || !this.items.some(b=>!b.matches('[disabled],[hidden],[aria-disabled=true]'));
    if (this.open && this.trigger.disabled) this.close(false);
  }
  refresh() {
    this.items = [...this.body.querySelectorAll(':scope > button')];
    for (const item of this.items) {
      item.type = 'button';
      item.classList.add('lg-contour');
      item.setAttribute('role','menuitem');
      item.tabIndex = -1;
    }
    this.updateButtons();
    if (this.open) this.layout();
  }
  attach() {
    this.unwatch = watchActions(this,this.body,this.trigger);
    this.face.attach();
    super.attach();
    this.trigger.setAttribute('aria-haspopup','menu');
  }
  show() {
    if (!this.trigger || this.trigger.matches(':disabled') || this.open) {
      if (!this.open) this.removeAttribute('open');
      return;
    }
    this.restoreTo = this.trigger;
    super.show(this.trigger);
    if (this.open) this.items.find(enabledAction)?.focus({preventScroll:true});
  }
  close(restore=true) {
    if (!this.open) return;
    const target = this.restoreTo;
    this.restoreTo = null;
    super.close(false);
    if (restore && target?.isConnected) target.focus({preventScroll:true});
  }
  detach() {
    this.unwatch();
    this.pressed = null;
    this.press.set(0,{immediate:true});
    this.face.detach();
    super.detach();
  }
}

// Each authored button addresses one direct data-panel. Neither the panels
// nor their descendants move when selection changes, including nested tabs.
class LgTabs extends LgElement {
  static observedAttributes = ['value','activation','label','aria-label','dir'];
  get value() { return this.list ? this.active?.value ?? null : this.getAttribute('value'); }
  set value(v) {
    if (!this.list) this.setAttribute('value',String(v));
    else this.select(this.options.find(b=>b.value===String(v)));
  }
  get activation() { return this.getAttribute('activation')==='manual'?'manual':'auto'; }
  set activation(v) { this.setAttribute('activation',v); }
  focus(options) { this.active?.focus(options); }
  build() {
    this.list = el('div','lg-tabs__list lg-contour',{role:'tablist'});
    this.prepend(this.list);
    this.lens = new ChoiceLens(this,this.list);
    this.options = [];
    this.list.addEventListener('click',e=>{
      if (!e.defaultPrevented) this.select(e.target.closest('button'),true);
    });
    this.list.addEventListener('focusin',e=>{
      if (!this.options.includes(e.target)) return;
      this.focused = e.target;
      if (this.activation==='auto') this.select(e.target,true);
      else {
        // Tabbing out from a preview must not stop on the selected tab again.
        for (const tab of this.buttons) tab.tabIndex = tab===e.target ? 0 : -1;
        this.reveal(e.target);
      }
    });
    this.list.addEventListener('focusout',e=>{
      if (!this.list.contains(e.relatedTarget)) {
        if (e.relatedTarget) this.focused = null;
        for (const tab of this.buttons) tab.tabIndex = tab===this.active ? 0 : -1;
      }
    });
    this.list.addEventListener('keydown',e=>navigateActions(e,this.options,false));
  }
  attributeChangedCallback(name) {
    if (!this.list) return;
    if (name==='value') this.value=this.getAttribute(name);
    else if (name==='dir') this.lens.move(this.active,true);
    else this.list.setAttribute('aria-label',this.getAttribute('label') || this.getAttribute('aria-label') || 'Tabs');
  }
  reveal(button) {
    const list = this.list;
    const left = button.offsetLeft-list.scrollLeft;
    if (left<0) list.scrollLeft += left;
    else if (left+button.offsetWidth>list.clientWidth) list.scrollLeft += left+button.offsetWidth-list.clientWidth;
  }
  select(button,emit=false) {
    if (!this.options.includes(button) || button===this.active) return;
    this.active = button;
    this.render(false);
    if (emit) this.dispatchEvent(new CustomEvent('change',{bubbles:true,detail:{value:this.value}}));
  }
  render(immediate) {
    for (const tab of this.buttons) {
      tab.setAttribute('aria-selected',String(tab===this.active));
      tab.tabIndex = tab===this.active ? 0 : -1;
    }
    for (const panel of this.panels) panel.hidden = panel.id!==this.active?.getAttribute('aria-controls');
    this.lens.move(this.active,immediate);
    if (this.active) this.reveal(this.active);
  }
  refresh() {
    if (!this.list) return;
    this.watch?.disconnect();
    this.resize?.disconnect();
    const leading = [];
    for (const button of this.querySelectorAll(':scope > button')) {
      if (button.compareDocumentPosition(this.list) & Node.DOCUMENT_POSITION_FOLLOWING) leading.push(button);
      else this.list.append(button);
    }
    if (leading.length) this.list.prepend(...leading);
    this.attributeChangedCallback('label');
    const before = this.options.indexOf(this.active);
    const panels = new Map();
    this.panels = [...this.querySelectorAll(':scope > [data-panel]')];
    for (const panel of this.panels) {
      panel.id ||= 'lg-panel-'+ ++overlayId;
      panel.setAttribute('role','tabpanel');
      if (!panel.hasAttribute('tabindex')) panel.tabIndex = 0;
      panel.removeAttribute('aria-labelledby');
      if (!panels.has(panel.dataset.panel)) panels.set(panel.dataset.panel,panel);
      this.watch?.observe(panel,{attributeFilter:['data-panel','id']});
    }
    this.buttons = [...this.list.querySelectorAll(':scope > button')];
    this.options = [];
    for (const button of this.buttons) {
      button.id ||= 'lg-tab-'+ ++overlayId;
      button.type = 'button';
      button.setAttribute('role','tab');
      button.classList.add('lg-contour');
      const panel = panels.get(button.value);
      if (panel) {
        panels.delete(button.value);
        button.setAttribute('aria-controls',panel.id);
        panel.setAttribute('aria-labelledby',button.id);
        if (button.hasAttribute('data-orphan')) {
          button.removeAttribute('aria-disabled');
          button.removeAttribute('data-orphan');
        }
        if (!button.matches('[hidden],[disabled],[aria-disabled=true]')) this.options.push(button);
      } else {
        button.removeAttribute('aria-controls');
        if (!button.hasAttribute('aria-disabled')) {
          button.setAttribute('data-orphan','');
          button.setAttribute('aria-disabled','true');
        }
      }
      this.resize?.observe(button);
      this.watch?.observe(button,{attributeFilter:['disabled','hidden','aria-disabled','id','value']});
    }
    if (!this.options.includes(this.active)) {
      this.active = before<0 ? this.options.find(b=>b.value===this.getAttribute('value')) : null;
      this.active ??= this.options[clamp(before,0,this.options.length-1)];
    }
    const restore = (this.focused && !this.options.includes(this.focused) &&
      (document.activeElement===document.body || document.activeElement===this.focused)) ||
      this.panels.some(p=>p.contains(document.activeElement) && p.id!==this.active?.getAttribute('aria-controls'));
    this.render(true);
    if (restore) {
      this.focused = null;
      this.focus({preventScroll:true});
    }
    this.watch?.observe(this,{childList:true});
    this.watch?.observe(this.list,{childList:true});
    this.resize?.observe(this.list);
  }
  attach() {
    this.watch = new MutationObserver(()=>this.refresh());
    this.resize = new ResizeObserver(()=>this.lens.move(this.active,true));
    this.refresh();
  }
  detach() {
    this.watch.disconnect();
    this.resize.disconnect();
    this.watch = this.resize = this.focused = null;
    this.lens.detach();
  }
}

// The player owns decoding, buffering and playback. Only read media state,
// never the video frames, even for cross-origin media.
const mediaLabels = {
  en:'Media controls|Play|Pause|Seek|Mute|Unmute|Volume|Playback speed|Live|Playback failed',
  zh:'媒体控制|播放|暂停|播放进度|静音|取消静音|音量|播放速度|直播|播放失败',
  'zh-tw':'媒體控制|播放|暫停|播放進度|靜音|取消靜音|音量|播放速度|直播|播放失敗',
  ja:'メディア操作|再生|一時停止|再生位置|ミュート|ミュート解除|音量|再生速度|ライブ|再生できません',
  ko:'미디어 컨트롤|재생|일시 정지|재생 위치|음소거|음소거 해제|음량|재생 속도|라이브|재생 실패',
  de:'Mediensteuerung|Abspielen|Pause|Wiedergabeposition|Stummschalten|Ton einschalten|Lautstärke|Geschwindigkeit|Live|Wiedergabe fehlgeschlagen',
  es:'Controles multimedia|Reproducir|Pausar|Posición|Silenciar|Activar sonido|Volumen|Velocidad|En directo|Error de reproducción',
  fr:'Commandes multimédias|Lire|Mettre en pause|Position|Couper le son|Activer le son|Volume|Vitesse|En direct|Échec de la lecture',
  it:'Controlli multimediali|Riproduci|Pausa|Posizione|Disattiva audio|Attiva audio|Volume|Velocità|In diretta|Riproduzione non riuscita',
  pt:'Controles de mídia|Reproduzir|Pausar|Posição|Silenciar|Ativar som|Volume|Velocidade|Ao vivo|Falha na reprodução'
};
const mediaAttrs = ['label','play-label','pause-label','seek-label','mute-label','unmute-label','volume-label','speed-label','live-label','error-label'];
function mediaTime(seconds) {
  if (!Number.isFinite(seconds)) return '–:––';
  const clock = Math.floor(Math.max(0,seconds));
  const pad = n=>String(n).padStart(2,'0');
  const minutes = Math.floor(clock/60);
  return (minutes>=60 ? Math.floor(minutes/60)+':'+pad(minutes%60) : minutes)+':'+pad(clock%60);
}
class LgMediaControls extends LgElement {
  static observedAttributes = ['for','lang','auto-hide',...mediaAttrs];
  get htmlFor() { return this.getAttribute('for') || ''; }
  set htmlFor(id) { this.setAttribute('for',id); }
  get media() { return this.targetMedia ?? null; }

  build() {
    const bar = this.bar = el('div','lg-media lg-contour',{role:'group'});
    const play = this.playButton = el('button','lg-media__play lg-contour',{type:'button'});
    const mute = this.muteButton = el('button','lg-media__mute lg-contour',{type:'button'});
    const seek = this.seek = el('lg-slider','lg-media__seek',{min:0,max:1,step:.01,value:0});
    const volume = this.volume = el('lg-slider','lg-media__volume',{min:0,max:100,value:100});
    const clock = el('span','lg-media__time',{'aria-hidden':'true'});
    this.now = el('span');
    this.total = el('span','lg-media__duration');
    clock.append(this.now,this.total);
    const speed = this.speed = el('select','lg-media__speed lg-contour');
    for (const rate of [.5,.75,1,1.25,1.5,1.75,2]) speed.add(new Option(rate+'×',rate));
    this.status = el('span','lg-media__status',{role:'status'});
    bar.append(play,seek,clock,mute,volume,speed,this.status);
    this.replaceChildren(bar);
    this.surface = new Surface(bar,{owner:this,radius:22,bleed:8,
      optics:optics(this,{refraction:16,bezel:.48,chroma:.12,specular:.85,blur:3})});

    play.addEventListener('click',()=>this.togglePlay());
    mute.addEventListener('click',()=>{
      const m = this.media;
      if (!m) return;
      if (!m.volume) { m.volume = 1; m.muted = false; }
      else m.muted = !m.muted;
      this.syncAudio();
    });
    volume.addEventListener('input',()=>{
      const m = this.media;
      if (!m) return;
      m.volume = volume.value/100;
      if (volume.value>0) m.muted = false;
      this.syncAudio();
    });
    speed.addEventListener('change',()=>{
      if (this.media) this.media.playbackRate = Number(speed.value);
    });
    // A drag previews time without continuously seeking (or resuming paused media).
    seek.addEventListener('input',()=>{
      if (seek.input.disabled || this.staleDrag) return;
      this.preview = true;
      this.syncTime();
    });
    seek.addEventListener('change',()=>{
      if (!this.preview || !this.media || seek.input.disabled) return;
      this.preview = false;
      this.media.currentTime = Math.min(this.media.duration,seek.value);
      this.syncTime();
    });
    this.addEventListener('pointerdown',e=>{
      if (!e.isPrimary || e.button) return;
      this.pointer = e.pointerId;
      this.staleDrag = false;
      this.show();
    });
    for (const name of ['focusin','pointermove','keydown']) this.addEventListener(name,()=>this.show());
    this.addEventListener('focusout',()=>queueMicrotask(()=>this.show()));
    this.release = e=>{
      if (e.type==='blur' && e.target!==window) return;
      if (this.pointer==null || (e.pointerId!=null && this.pointer!==e.pointerId)) return;
      this.pointer = null;
      // Native range change may follow pointerup. Also clear cancelled touch previews.
      clearTimeout(this.releaseTimer);
      this.releaseTimer = setTimeout(()=>{
        if (this.pointer!=null) return;
        this.preview = this.staleDrag = false;
        this.syncTime();
        this.show();
      },0);
    };
    this.watcher = new MutationObserver(()=>{
      if (this.resolveMedia()!==this.media) this.refresh();
    });
  }

  resolveMedia() {
    const node = this.getRootNode().getElementById?.(this.htmlFor);
    return node instanceof HTMLMediaElement ? node : null;
  }
  attributeChangedCallback() { if (this.connected) this.refresh(); }
  attach() {
    this.connected = true;
    this.surface.attach();
    for (const name of ['pointerup','pointercancel','blur']) window.addEventListener(name,this.release,true);
    this.refresh();
  }
  detach() {
    this.connected = false;
    this.watcher.disconnect();
    this.binding?.abort();
    for (const name of ['pointerup','pointercancel','blur']) window.removeEventListener(name,this.release,true);
    clearTimeout(this.releaseTimer);
    clearTimeout(this.hideTimer);
    this.targetMedia = this.pointer = this.attempt = null;
    this.preview = this.staleDrag = false;
    this.surface.detach();
  }

  refresh() {
    if (!this.connected) return;
    const m = this.resolveMedia();
    this.watcher.disconnect();
    // Watch siblings and direct replacements, not the entire page on every frame.
    for (const parent of new Set([this.parentNode,m?.parentNode,this.media?.parentNode])) {
      if (parent) this.watcher.observe(parent,{childList:true});
    }
    if (m!==this.media) {
      this.binding?.abort();
      this.targetMedia = m;
      this.resetMedia();
      if (m) {
        this.binding = new AbortController();
        const watch = (names,callback)=>{
          for (const name of names.split(' ')) m.addEventListener(name,callback,{signal:this.binding.signal});
        };
        watch('pointerdown pointermove',()=>this.show());
        watch('timeupdate seeking seeked',()=>this.syncTime());
        watch('volumechange ratechange',()=>this.syncAudio());
        watch('progress',()=>this.syncBuffer());
        watch('loadedmetadata durationchange emptied loadstart error play playing pause ended',e=>{
          if (e.type==='emptied') this.resetMedia();
          if (['playing','loadstart'].includes(e.type)) this.failed = false;
          if (e.type==='pause') this.attempt = null;
          this.syncState();
        });
      }
    }
    const lang = (this.closest('[lang]')?.lang || 'en').toLowerCase();
    const defaults = (mediaLabels[lang] ?? mediaLabels[lang.split('-')[0]] ?? mediaLabels.en).split('|');
    const words = this.words = mediaAttrs.map((a,i)=>this.getAttribute(a)||defaults[i]);
    this.bar.setAttribute('aria-label',words[0]);
    this.seek.input.setAttribute('aria-label',words[3]);
    this.volume.input.setAttribute('aria-label',words[6]);
    this.speed.setAttribute('aria-label',words[7]);
    this.syncState();
  }
  resetMedia() {
    this.failed = this.preview = false;
    this.attempt = null;
    if (this.pointer!=null) this.staleDrag = true;
  }
  async togglePlay() {
    const m = this.media;
    if (!m) return;
    if (!m.paused && !m.ended) {
      this.attempt = null;
      m.pause();
      return;
    }
    const request = this.attempt = {};
    try { await m.play(); }
    catch (error) {
      if (request!==this.attempt) return;
      this.failed = true;
      this.syncState();
      this.dispatchEvent(new CustomEvent('playerror',{bubbles:true,detail:{error}}));
    }
  }

  show() {
    if (!this.connected) return;
    clearTimeout(this.hideTimer);
    this.bar.removeAttribute('data-idle');
    const delay = Number(this.getAttribute('auto-hide'));
    const m = this.media;
    if (!(delay>0) || !m || m.paused || m.ended || this.pointer!=null || this.status.textContent) return;
    this.hideTimer = setTimeout(()=>{
      if (!this.matches(':focus-within') && this.pointer==null) this.bar.setAttribute('data-idle','');
    },delay);
  }
  syncState() {
    const m = this.media, playing = m && !m.paused && !m.ended;
    this.playButton.disabled = this.muteButton.disabled = this.speed.disabled = !m;
    this.volume.toggleAttribute('disabled',!m);
    const canSeek = !!m && Number.isFinite(m.duration) && m.duration>0 && !m.error;
    if (!canSeek) this.preview = false;
    this.seek.toggleAttribute('disabled',!canSeek);
    const max = canSeek ? m.duration : 1;
    if (Number(this.seek.getAttribute('max'))!==max) this.seek.setAttribute('max',max);
    this.setIcon(this.playButton,playing?this.words[2]:this.words[1],
      playing ? 'M5 3h5v18H5zm9 0h5v18h-5z' : 'M6 3v18l15-9z');
    const error = this.failed || m?.error ? this.words[9] : '';
    if (this.status.textContent!==error) this.status.textContent = error;
    this.syncTime();
    this.syncBuffer();
    this.syncAudio();
    this.show();
  }
  setIcon(button,label,path) {
    button.setAttribute('aria-label',label);
    if (button.firstChild?.firstChild?.getAttribute('d')!==path)
      button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="'+path+'"/></svg>';
  }
  syncAudio() {
    const m = this.media;
    const muted = !!m && (m.muted || !m.volume);
    this.setIcon(this.muteButton,muted?this.words[5]:this.words[4],
      'M2 9h4l6-5v16l-6-5H2z '+(muted
        ? 'M15 9l1.4-1.4 2.6 3L21.6 8 23 9.4 20.4 12l2.6 2.6-1.4 1.4-2.6-2.6-2.6 3-1.4-1.4 2.6-3z'
        : 'M15 8q4 4 0 8l-1.4-1.4q2.6-2.6 0-5.2zM18.5 4q8 8 0 16l-1.4-1.4q6.6-6.6 0-13.2z'));
    const level = Math.round((m?.volume ?? 1)*100);
    if (this.volume.value!==level) this.volume.value = level;
    this.volume.input.setAttribute('aria-valuetext',level+'%');
    const rate = String(m?.playbackRate ?? 1);
    const custom = this.speed.querySelector('[data-custom]');
    if (custom && custom.value!==rate) custom.remove();
    if (![...this.speed.options].some(o=>o.value===rate)) {
      const option = new Option(rate+'×',rate);
      option.setAttribute('data-custom','');
      this.speed.add(option);
    }
    this.speed.value = rate;
  }
  syncTime() {
    const m = this.media;
    const t = this.preview ? this.seek.value : m?.currentTime ?? 0;
    if (!this.preview && !this.staleDrag) {
      const next = this.seek.input.disabled ? 0 : Math.round(t*100)/100;
      if (next!==this.seek.value) this.seek.value = next;
    }
    const live = m?.duration===Infinity;
    const now = live ? this.words[8] : mediaTime(t);
    const total = live ? '' : ' / '+mediaTime(m?.duration);
    if (now!==this.now.textContent || total!==this.total.textContent) {
      this.now.textContent = now;
      this.total.textContent = total;
      this.seek.input.setAttribute('aria-valuetext',now+total);
    }
  }
  syncBuffer() {
    const m = this.media, fills = [];
    if (m && !this.seek.input.disabled) {
      const ranges = m.buffered;
      const at = s=>'calc(18px + (100% - 36px) * '+clamp(s/m.duration,0,1)+')';
      for (let i=0;i<ranges.length;i++) {
        const a = at(ranges.start(i)), b = at(ranges.end(i));
        fills.push('linear-gradient(to right,transparent '+a+',rgb(255 255 255 / .36) '+a+' '+b+',transparent '+b+')');
      }
    }
    this.seek.style.setProperty('--lg-buffer',fills.join(',') || 'none');
  }
}

// Notifications keep their original bodies, form state and listeners. Only
// the uncovered cards have a Surface; the folded stack is two CSS edges.
class LgNotificationStack extends LgElement {
  static observedAttributes = ['label','archive-label','undo-label','expanded'];
  build() {
    this.groups = new Map();
    this.records = new Map();
    this.history = [];
    this.seen = new WeakSet();
    this.setAttribute('role','group');
    this.status = el('span','lg-task__status',{role:'status','aria-atomic':'true'});
    this.undoButton = el('button','lg-notes__undo lg-contour',{type:'button',hidden:''});
    this.undoButton.addEventListener('click',()=>this.undo());
  }
  attributeChangedCallback(name) {
    if (!this.watch) return;
    if (name==='expanded') for (const group of this.groups.values()) group.expanded = this.hasAttribute(name);
    this.refresh();
  }
  makeGroup(name) {
    const root = el('section','lg-notes__group');
    const list = el('div','lg-notes__rows lg-contour',{id:'lg-notes-'+ ++overlayId});
    const heading = el('button','lg-notes__heading lg-contour',{type:'button','aria-controls':list.id});
    heading.innerHTML = icon('bell')+'<span></span><span class="lg-contour"></span>'+icon('chevron');
    const [label,count] = heading.querySelectorAll('span');
    label.textContent = name;
    heading.addEventListener('click',()=>this.toggleGroup(name));
    root.append(heading,list);
    return {name,root,list,heading,count,expanded:this.hasAttribute('expanded')};
  }
  makeRecord(item) {
    const row = el('div','lg-notes__row lg-contour');
    const rail = el('div','lg-notes__rail',{'aria-hidden':'true'});
    const card = el('div','lg-notes__card lg-contour');
    const bar = el('div','lg-notes__bar');
    const body = el('div','lg-notes__body',{id:'lg-note-'+ ++overlayId});
    const button = el('button','lg-notes__title lg-contour',{type:'button','aria-controls':body.id});
    const archive = el('button','lg-notes__archive lg-contour',{type:'button'});
    const title = el('span'), time = el('span'), preview = el('span','lg-notes__preview');
    button.innerHTML = icon('chevron');
    button.prepend(title,time);
    button.append(preview);
    archive.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 4h18v4H3zM5 8v12h14V8M10 12h4"/></svg>';
    rail.innerHTML = archive.innerHTML.repeat(2);
    bar.append(button,archive);
    body.append(item);
    card.append(bar,body);
    row.append(rail,card);
    const rec = {item,row,body,card,button,title,time,preview,archive};
    button.addEventListener('click',()=>this.toggleItem(item));
    button.addEventListener('keydown',e=>{
      if (e.key!=='Delete' || e.repeat || e.defaultPrevented) return;
      e.preventDefault();
      this.archive(item);
    });
    archive.addEventListener('click',()=>this.archive(item));
    card.addEventListener('keydown',e=>{
      if (item.hasAttribute('data-open') && consumeEscape(e)) this.toggleItem(item,false);
    });
    rec.slide = createSpring(0,x=>{
      card.style.transform = x ? 'translateX('+x+'px)' : '';
      const rest = 'max(0px,100% - '+Math.abs(x)+'px)';
      rail.style.clipPath = !x ? '' : x>0 ? 'inset(0 '+rest+' 0 0)' : 'inset(0 0 0 '+rest+')';
      if (rec.surface?.mode==='copy') rec.surface.update();
    },{stiffness:420,damping:36});
    rec.cancel = dragGesture(card,'x',down=>{
      if (archive.contains(down.target) || down.target.closest('a,input,select,textarea,[contenteditable],lg-slider,lg-switch') ||
          body.contains(down.target) && down.target.closest('button')) return;
      const box = row.getBoundingClientRect(), w = row.clientWidth;
      if (!w || !box.width) return;
      const distance = e => (e.clientX-down.clientX)*w/box.width;
      const armed = e => Math.abs(distance(e))>=w*.45;
      const group = rec.group;
      return {
        move:e=>{
          rail.toggleAttribute('data-armed',armed(e));
          rec.slide.set(clamp(distance(e),-w,w),{immediate:true});
        },
        end:(e,moved)=>{
          rail.removeAttribute('data-armed');
          rec.slide.set(0);
          if (e && moved && armed(e) && rec.group===group && !row.hidden) this.archive(item);
        },
      };
    });
    return rec;
  }
  toggleGroup(name,expanded) {
    const group = this.groups?.get(name);
    if (!group) return;
    group.expanded = expanded ?? !group.expanded;
    if (!group.expanded && group.list.contains(document.activeElement)) group.heading.focus({preventScroll:true});
    this.render();
  }
  toggleItem(item,expanded) {
    const rec = this.records?.get(item);
    if (!rec || item.hasAttribute('data-archived')) return;
    expanded ??= !item.hasAttribute('data-open');
    if (expanded && rec.row.hidden) rec.group.expanded = true;
    if (!expanded && rec.body.contains(document.activeElement)) rec.button.focus({preventScroll:true});
    item.toggleAttribute('data-open',expanded);
    this.render();
  }
  allow(type,rec) {
    const detail = {item:rec.item,group:rec.group.name};
    return this.dispatchEvent(new CustomEvent(type,{bubbles:true,cancelable:true,detail})) &&
      this.isConnected && this.contains(rec.item);
  }
  archive(item) {
    const rec = this.records?.get(item);
    if (!rec || item.hasAttribute('data-archived') || !this.allow('archive',rec)) return false;
    const restore = rec.card.contains(document.activeElement);
    this.history.push(item);
    item.setAttribute('data-archived','');
    this.render();
    if (restore) this.undoButton.focus({preventScroll:true});
    return true;
  }
  undo() {
    const item = this.history?.at(-1), rec = this.records?.get(item);
    if (!rec || !this.allow('undo',rec)) return null;
    const restore = this.undoButton===document.activeElement;
    this.history.pop();
    item.removeAttribute('data-archived');
    if (rec.group.entries.find(r=>!r.item.hasAttribute('data-archived'))!==rec) rec.group.expanded = true;
    this.render();
    if (restore) rec.button.focus();
    return item;
  }
  hide(rec) {
    rec.cancel();
    rec.slide.set(0,{immediate:true});
    rec.surface?.detach();
    rec.surface?.root.remove();
    rec.surface = null;
  }
  render() {
    if (!this.watch) return;
    // Do not lose a simultaneous insertion when an action redraws the stack.
    if (this.watch.takeRecords().some(m=>m.attributeName!=='data-open' && m.attributeName!=='data-archived')) return this.refresh();
    this.watch.disconnect();
    this.undoButton.hidden = !this.history.length;
    for (const group of this.groups.values()) {
      const {root,heading,list,entries,count,expanded} = group;
      const visible = entries.filter(rec=>!rec.item.hasAttribute('data-archived'));
      const n = visible.length, fold = !expanded && n>1;
      root.hidden = !n;
      heading.disabled = n<=1;
      heading.setAttribute('aria-expanded',String(!fold));
      count.textContent = String(n);
      if (fold) list.dataset.fold = String(Math.min(2,n-1));
      else delete list.dataset.fold;
      for (const rec of entries) {
        const {item,row,button,body,card,preview} = rec;
        row.hidden = item.hasAttribute('data-archived') || fold && rec!==visible[0];
        const open = item.hasAttribute('data-open');
        button.setAttribute('aria-expanded',String(open));
        body.hidden = !open;
        preview.hidden = open || !preview.textContent;
        if (row.hidden) {
          if (rec.surface) this.hide(rec);
        } else if (!rec.surface) {
          rec.surface = new Surface(card,{owner:this,bleed:0,optics:optics(this,{blur:7,refraction:12,bezel:.46})});
          rec.surface.attach();
        }
        this.watch.observe(body,{childList:true});
        this.watch.observe(item,{attributeFilter:['data-title','data-time','data-group','data-open','data-archived'],
          childList:true,characterData:true,subtree:true});
      }
      this.watch.observe(list,{childList:true});
    }
    this.watch.observe(this,{childList:true});
    requestSync();
  }
  refresh() {
    if (!this.watch) return;
    this.watch.disconnect();
    const label = this.getAttribute('label') || 'Notifications';
    this.setAttribute('aria-label',label);
    this.undoButton.textContent = this.getAttribute('undo-label') || 'Undo';
    const archive = this.getAttribute('archive-label') || 'Archive';
    // Authors may prepend, append, regroup or remove the original nodes.
    const previous = new Map([...this.groups.values()].map(g=>[g.root,g.entries]));
    const items = [];
    for (const child of this.children) {
      if (child.matches('article,[data-title]')) items.push(child);
      else for (const rec of previous.get(child) ?? []) {
        if (child.contains(rec.body) && rec.item.parentElement===rec.body) items.push(rec.item);
      }
    }
    const groups = new Map(), records = new Map(), arrivals = [];
    for (const item of items) {
      const name = item.dataset.group || label;
      const group = groups.get(name) ?? this.groups.get(name) ?? this.makeGroup(name);
      if (!groups.has(name)) {
        group.entries = [];
        groups.set(name,group);
      }
      const rec = this.records.get(item) ?? this.makeRecord(item);
      if (item.parentElement!==rec.body) rec.body.append(item);
      rec.group = group;
      const title = item.dataset.title || name;
      rec.title.textContent = title;
      rec.time.textContent = item.dataset.time || '';
      rec.preview.textContent = [...item.childNodes].filter(n=>!n.matches?.('button,input,select,textarea,[hidden],[aria-hidden=true]'))
        .map(n=>n.textContent).join(' ').trim().replace(/\s+/g,' ');
      rec.archive.title = archive;
      rec.archive.setAttribute('aria-label',archive+' '+title);
      records.set(item,rec);
      group.entries.push(rec);
      if (!this.seen.has(item)) {
        this.seen.add(item);
        if (this.live && !item.hasAttribute('data-archived')) arrivals.push(name+' · '+title);
      }
    }
    for (const [item,rec] of this.records) if (!records.has(item)) {
      this.hide(rec);
      rec.row.remove();
    }
    for (const [name,group] of this.groups) if (!groups.has(name)) group.root.remove();
    this.groups = groups;
    this.records = records;
    this.history = this.history.filter(item=>records.has(item) && item.hasAttribute('data-archived'));
    let before = this.firstElementChild;
    for (const group of groups.values()) {
      const {root,list,entries} = group;
      const selected = entries.find(r=>r.card.contains(document.activeElement));
      if (selected && !selected.item.hasAttribute('data-archived') &&
          entries.find(r=>!r.item.hasAttribute('data-archived'))!==selected) group.expanded = true;
      if (root!==before) this.insertBefore(root,before);
      before = root.nextElementSibling;
      let next = list.firstElementChild;
      for (const {row} of entries) {
        if (row!==next) list.insertBefore(row,next);
        next = row.nextElementSibling;
      }
    }
    if (this.undoButton.parentElement!==this || this.status.parentElement!==this) this.append(this.undoButton,this.status);
    if (arrivals.length) this.status.textContent = arrivals.join(', ');
    this.render();
    this.live = true;
  }
  attach() {
    this.watch = new MutationObserver(()=>this.refresh());
    this.refresh();
  }
  detach() {
    this.watch.disconnect();
    this.watch = null;
    this.live = false;
    this.status.textContent = '';
    for (const rec of this.records.values()) this.hide(rec);
  }
}

// A rotary view of a native range. Keep the last wrapped step below max so
// keyboard users and assistive technology encounter only one copy of zero.
class LgDial extends LgElement {
  static observedAttributes = ['min','max','step','wrap','value','name','form','disabled','label','aria-label','suffix'];
  get value() { return this.control?.valueAsNumber ?? Number(this.getAttribute('value') ?? this.getAttribute('min')); }
  set value(v) {
    if (!this.control) return this.setAttribute('value',v);
    this.control.value = this.snap(Number(v));
    this.render();
  }
  get wrap() { return this.hasAttribute('wrap'); }
  set wrap(on) { this.toggleAttribute('wrap',on); }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(on) { this.toggleAttribute('disabled',on); }
  focus(options) { this.control?.focus(options); }
  build() {
    this.classList.add('lg-contour');
    this.control = el('input','lg-rotary__range',{type:'range'});
    const face = el('span','lg-rotary__face',{'aria-hidden':'true'});
    face.innerHTML = '<svg viewBox="-76 -76 152 152" fill="none" focusable="false">'+
      '<path class="lg-rotary__marks"/><path class="lg-rotary__major"/>'+
      '<path class="lg-rotary__track" pathLength="1"/><path class="lg-rotary__arc" pathLength="1"/>'+
      '<path class="lg-rotary__needle" d="M0-69V-42"/></svg>';
    this.reading = el('span','lg-rotary__reading');
    this.caption = el('span','lg-rotary__caption');
    face.append(this.reading,this.caption);
    [this.marks,this.major,this.track,this.arc,this.needle] = face.querySelectorAll('path');
    this.replaceChildren(this.control,face);
    this.surface = new Surface(this,{bleed:6,radius:48,optics:optics(this,{refraction:16,blur:3,bezel:.3,specular:.72})});
    this.control.addEventListener('input',()=>this.render());
    this.control.addEventListener('keydown',e=>this.key(e));
    this.cancelDrag = dragGesture(this,'both',e=>this.turn(e));
    this.reset = e=>{
      if (e.target!==this.control.form) return;
      this.cancelDrag();
      queueMicrotask(()=>this.render());
    };
    for (const name of ['name','form','disabled','value']) this.attributeChangedCallback(name);
  }
  attach() {
    this.surface.attach();
    this.render();
    document.addEventListener('reset',this.reset,true);
  }
  detach() {
    document.removeEventListener('reset',this.reset,true);
    this.cancelDrag();
    this.surface.detach();
  }
  attributeChangedCallback(name) {
    const input = this.control;
    if (!input) return;
    if (name==='disabled' || name==='name' || name==='form') {
      if (name==='disabled' && this.disabled) this.cancelDrag();
      copyAttribute(this,input,name);
      return;
    }
    const label = this.getAttribute('label') || '';
    input.setAttribute('aria-label',this.getAttribute('aria-label') || label || 'Value');
    this.caption.textContent = label;
    if (['min','max','step','wrap','value'].includes(name)) {
      if (name!=='value') this.cancelDrag();
      const previous = this.value;
      const number = (key,fallback)=>{
        const raw = this.getAttribute(key)?.trim();
        return raw && Number.isFinite(+raw) ? +raw : fallback;
      };
      this.start = number('min',0);
      const size = number('step',1);
      this.tick = size>0 ? size : 1;
      this.span = Math.max(0,number('max',100)-this.start);
      const n = Number((this.span/this.tick).toPrecision(14));
      this.last = Math.max(0,this.wrap ? Math.ceil(n)-1 : Math.floor(n));
      input.min = this.start;
      input.max = this.at(this.last);
      input.step = this.tick;
      input.defaultValue = this.snap(number('value',this.start));
      input.value = name==='value' ? input.defaultValue : this.snap(previous);
      if (this.cyclic!==this.wrap) this.drawScale();
    }
    this.render();
  }
  at(index) {
    const value = this.start+index*this.tick;
    return Math.abs(value)<=2*Number.EPSILON*Math.abs(this.start) ? 0 : Number(value.toPrecision(14));
  }
  snap(value) {
    if (!Number.isFinite(value) || !this.last) return this.start;
    let offset = value-this.start;
    if (this.wrap) {
      offset %= this.span;
      if (offset<0) offset += this.span;
      // Even when the range is not a multiple of step, round to the nearer
      // endpoint on either side of the seam.
      if (offset>=(this.span+this.last*this.tick)/2) return this.start;
    }
    return this.at(clamp(Math.round(Number((offset/this.tick).toPrecision(14))),0,this.last));
  }
  drawScale() {
    this.cyclic = this.wrap;
    this.sweep = this.wrap ? 360 : 270;
    this.origin = this.wrap ? 0 : -135;
    const point = (index,r)=>{
      const a = (this.origin+index*6)*Math.PI/180;
      return [Math.sin(a)*r,-Math.cos(a)*r].map(n=>n.toFixed(2)).join(' ');
    };
    const minor = [], major = [];
    for (let i=0;i<(this.wrap?60:46);i++) {
      const bold = i%5===0;
      (bold?major:minor).push('M'+point(i,65)+'L'+point(i,bold?54:59));
    }
    this.marks.setAttribute('d',minor.join(''));
    this.major.setAttribute('d',major.join(''));
    const path = this.wrap ? 'M0 -48A48 48 0 1 1 0 48A48 48 0 1 1 0 -48' :
      'M'+point(0,48)+'A48 48 0 1 1 '+point(45,48);
    this.track.setAttribute('d',path);
    this.arc.setAttribute('d',path);
  }
  render() {
    const range = this.wrap ? this.span : this.last*this.tick;
    const part = clamp((this.value-this.start)/(range || 1),0,1);
    this.arc.setAttribute('stroke-dasharray',part+' 1');
    this.needle.setAttribute('transform','rotate('+(this.origin+part*this.sweep)+')');
    const text = this.control.value+(this.getAttribute('suffix') || '');
    this.reading.textContent = text;
    this.reading.style.fontSize = Math.min(18,72/text.length)+'cqi';
    this.control.setAttribute('aria-valuetext',text);
  }
  preview(value) {
    const old = this.value;
    const next = this.snap(value);
    if (old===next) return;
    this.control.value = next;
    this.control.dispatchEvent(new Event('input',{bubbles:true,composed:true}));
  }
  commit(before) {
    if (this.value!==before) this.control.dispatchEvent(new Event('change',{bubbles:true}));
  }
  key(e) {
    if (e.defaultPrevented || e.isComposing || e.altKey || e.metaKey || e.ctrlKey) return;
    const delta = {ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,PageUp:10,PageDown:-10}[e.key];
    if (!delta && e.key!=='Home' && e.key!=='End') return;
    e.preventDefault();
    e.stopPropagation();
    if (this.control.matches(':disabled') || this.hasAttribute('data-turning')) return;
    const before = this.value;
    let i = Math.round((before-this.start)/this.tick);
    if (!delta) i = e.key==='Home' ? 0 : this.last;
    else if (this.wrap) i = ((i+delta)%(this.last+1)+this.last+1)%(this.last+1);
    else i = clamp(i+delta,0,this.last);
    this.preview(this.at(i));
    this.commit(before);
  }
  turn(down) {
    if (this.control.matches(':disabled') || !this.last) return;
    const box = localBox(this,new Map());
    if (!box || !box.width || !box.height) return;
    const inverse = box.matrix.inverse();
    const sample = e=>{
      const p = inverse.transformPoint({x:e.clientX,y:e.clientY});
      const x = 2*p.x/box.width-1, y = 2*p.y/box.height-1;
      return {angle:Math.atan2(x,-y)*180/Math.PI,r:Math.hypot(x,y),y,t:e.timeStamp};
    };
    const before = this.value;
    const range = this.wrap ? this.span : this.last*this.tick;
    let last = sample(down), raw = before;
    const center = last.r<.45;
    // The box around a dial can be a separate freely movable object.
    down.stopPropagation();
    this.focus({preventScroll:true});
    this.setAttribute('data-turning','');
    const move = e=>{
      const p = sample(e);
      // Track incremental angles to cross the atan2 seam without a full turn.
      // Near the hub the angle is undefined. Start there for a vertical scrub.
      let change = 0, gain = 1;
      if (center) {
        change = (last.y-p.y)/2;
        const speed = Math.abs(change)*box.height/Math.max(1,p.t-last.t);
        gain = clamp(speed/.1,.1,1);
      } else if (p.r>.25 && last.r>.25) {
        change = ((p.angle-last.angle+540)%360-180)/this.sweep;
        gain = clamp(1/(p.r*p.r),.1,1);
      }
      raw += range*change*(e.shiftKey ? .1 : gain);
      if (!this.wrap) raw = clamp(raw,this.start,this.at(this.last));
      last = p;
      this.preview(raw);
    };
    return {move,end:(e,moved)=>{
      this.removeAttribute('data-turning');
      if (!e || this.control.matches(':disabled')) return this.preview(before);
      if (moved) move(e);
      else if (!center && last.r<=1)
        this.preview(this.start+range*(last.angle-this.origin)/this.sweep);
      this.commit(before);
    }};
  }
}

const ELEMENTS = {
  'lg-pin-input': LgPinInput,
  'lg-split-button': LgSplitButton,
  'lg-tabs': LgTabs,
  'lg-split-view': LgSplitView,
  'lg-palette': LgPalette,
  'lg-nav-stack': LgNavStack,
  'lg-token-input': LgTokenInput,
  'lg-calendar': LgCalendar,
  'lg-submenu': LgSubmenu,
  'lg-selection-list': LgSelectionList,
  'lg-swipe-actions': LgSwipeActions,
  'lg-chip': LgChip,
  'lg-textarea': LgTextarea,
  'lg-picker': LgPicker,
  'lg-checkbox': LgCheckbox,
  'lg-radio-group': LgRadioGroup,
  'lg-range-slider': LgRangeSlider,
  'lg-timepicker': LgTimepicker,
  'lg-tooltip': LgTooltip,
  'lg-spinner': LgSpinner,

  'lg-scroll-area': LgScrollArea,
  'lg-context-menu': LgContextMenu,
  'lg-stepper': LgStepper,
  'lg-progress': LgProgress,

  'lg-datepicker': LgDatepicker,
  'lg-carousel': LgCarousel,
  'lg-accordion': LgAccordion,
  'lg-input': LgInput,
  'lg-search': LgSearch,
  'lg-select': LgSelect,
  'lg-dialog': LgDialog,
  'lg-tabbar': LgTabbar,
  'lg-action-button': LgActionButton,
  'lg-slide-confirm': LgSlideConfirm,
  'lg-sheet': LgSheet,
  'lg-popover': LgPopover,
  'lg-switch': LgSwitch,
  'lg-slider': LgSlider,
  'lg-segmented': LgSegmented,
  'lg-button': LgButton,
  'lg-counter': LgCounter,
  'lg-badge': LgBadge,
  'lg-toolbar': LgToolbar,
  'lg-sidebar': LgSidebar,
  'lg-speed-dial': LgSpeedDial,
  'lg-glass-group': LgGlassGroup,
  'lg-panel': LgPanel,
  'lg-navbar': LgNavbar,
  'lg-menubar': LgMenubar,
  'lg-menu': LgMenu,
  'lg-toast': LgToast,
  'lg-dock': LgDock,
  'lg-lens': LgLens,
  'lg-text-magnifier': LgTextMagnifier,
  'lg-morph': LgMorph,
  'lg-spotlight': LgSpotlight,
  'lg-large-title': LgLargeTitle,
  'lg-page-control': LgPageControl,
  'lg-edit-menu': LgEditMenu,
  'lg-reorder-list': LgReorderList,
  'lg-command-palette': LgCommandPalette,
  'lg-image-viewer': LgImageViewer,
  'lg-control-center': LgControlCenter,
  'lg-transform-box': LgTransformBox,
  'lg-pull-refresh': LgPullRefresh,
  'lg-media-controls': LgMediaControls,
  'lg-notification-stack': LgNotificationStack,
  'lg-dial': LgDial,
};
if (typeof customElements !== 'undefined') {
  for (const [name, ctor] of Object.entries(ELEMENTS)) if (!customElements.get(name)) customElements.define(name, ctor);
}

export { LgMediaControls, LgNotificationStack, LgDial, LgPinInput, LgSplitButton, LgTabs, LgImageViewer, LgControlCenter, LgTransformBox, LgSplitView, LgPalette, LgNavStack, LgTokenInput, LgCalendar, LgSubmenu, LgSelectionList, LgTextMagnifier, LgMorph, LgSpotlight, LgLargeTitle, LgPageControl, LgEditMenu, LgReorderList, LgCommandPalette, LgPullRefresh, LgSwipeActions, LgChip, LgTextarea, LgPicker, LgCounter, LgBadge, LgToolbar, LgSidebar, LgSpeedDial, LgGlassGroup, LgCheckbox, LgRadioGroup, LgRangeSlider, LgTimepicker, LgTooltip, LgSpinner, LgScrollArea, LgContextMenu, LgStepper, LgProgress, LgDatepicker, LgCarousel, LgAccordion, LgInput, LgSearch, LgSelect, LgDialog, LgTabbar, LgActionButton, LgSlideConfirm, LgSheet, LgPopover, LgSwitch, LgSlider, LgSegmented, LgButton, LgPanel, LgNavbar, LgMenubar, LgMenu, LgToast, LgDock, LgLens, Surface };
