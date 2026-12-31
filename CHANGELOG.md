# Changelog

## Unreleased

- Added four zero-dependency elements for async actions, slide confirmation, modal sheets and anchored popovers.
- Added continuous segment and navbar dragging, acceleration-sensitive deformation, local press highlights and image-based automatic contrast.
- WebGL now applies blur, supports vertical blur gradients and can blend a pair of superellipses. Optional adaptive quality reduces sustained rendering cost.
- Added localized examples and TypeScript declarations. Default switch accents are blue. New controls use continuous corners where supported and square edges elsewhere.

## 1.0.1

### Fixed
- Closing a toast immediately cancels its pending entrance animation and dismissal timer.
- Image-backed surfaces follow the browser's selected image, including lazy images and changes to `<picture>`.
- Switches submit explicit empty values and sliders use the native midpoint when no value is provided.
- WebGL image loading no longer accumulates listeners or draws after source replacement or teardown.
- `<lg-switch>`: setting `el.checked` now always applies. After a click it could be ignored, because the attribute and the input disagreed.
- `<lg-segmented>`: setting `el.value` before the element is connected no longer throws.
- Importing the library on a server (Next.js, Nuxt and other SSR setups) no longer throws `HTMLElement is not defined`.
- `<lg-menu>`: `data-shortcut` is inserted as text, not HTML.
- `<lg-slider>`: `min`, `max` and `step` changes after creation are applied.
- Engine: `curvature` below 1 and `ior` at or below 1 are clamped instead of producing a broken map.

### Added
- Standalone `lib/components.min.js` bundles the components and engine into one ES module (about 16 KB gzipped).
- Live refraction adjustment on the homepage, shareable playground settings and mobile navigation for both the site and documentation.
- Form-Associated Custom Elements (FACE) integration for `<lg-switch>` and `<lg-slider>` (`ElementInternals`, native `<form>` submit, `FormData`, and form reset lifecycle).
- WebGL 2.0 with WebGL 1.0 fallback, plus dynamic source dirty-checking and `markSourceDirty()` / `setSource()` to eliminate redundant texture uploads on static sources.
- CSS `@property` registered custom properties and `oklch` color transitions via progressive enhancement.
- `package.json` (npm-ready), TypeScript declarations for every module, smoke tests and CI.
- Pinned CDN URLs through jsDelivr and git tags (see README).
- `install-skill.sh`: `LG_REF=<tag>` pins a release; an existing copy is kept as `liquid-glass-web.bak`.

### Docs
- Working React/Next.js and Vue (Vite) examples.
- Toast `tone` options, text contrast and screen-reader fixes on the site.

## 1.0.0

First release.
