# Changelog

## Unreleased

- Extended `soft` and `classic` to page controls, pull-to-refresh panels, morphing controls, counters, progress bars, numeric badges, PIN inputs, spotlights, text magnifiers and transform boxes. In all, 62 of the 68 components support both presets.
- Stabilised the page count when the number of digits changes and kept corners from stretching during morph transitions. Corrected percentage radii in the dial’s optical map and improved rendering in browsers without native superellipse support.

- Kept the action button's end curves intact as the arrow merges. Action and refresh buttons now reserve space for their status labels, and selecting a chip no longer moves its neighbours.
- Preserved progress fill corners at low values and centred indeterminate progress in both text directions. Fixed stuck keyboard press feedback on split buttons, checkboxes and radio groups.

- Extended `data-lg-shape` to selected parts of 40 more components, including the top corners of sheets and the outer edges of split buttons.

- Aligned the optical edges and shadows of twelve controls with the homepage. Set `data-lg-shape="classic"` on an element or a container to keep the previous corners. Use `soft` to opt back in.
- Added `cornerK` to SVG and WebGL lenses, including merged contours and cutouts. Added a polygon fallback for browsers without native superellipse corners. No runtime dependencies were added.

- Added media playback controls, a grouped notification stack with undo and a precision dial with bounded and cyclic input. The library now registers 68 components with zero runtime dependencies.
- Added interactive examples in all ten languages and support for seeking through the demo recording on the local preview server.

- Added verification code entry, split buttons and accessible content tabs. The library now registers 65 components with zero runtime dependencies.
- Fixed scroll cancellation and RTL range input, disabled link activation, wheel events escaping the image viewer and clicks after transform gestures.
- Added refractive cutouts, temporary glass connections and reversible material transitions. Improved sheet dismissal, tab and segment resistance, navigation history, control summaries, viewer updates and transform snapping.
- Corrected SVG edge coverage and style cleanup. Kept glass aligned through layer changes and transforms, delayed offscreen map generation, and stabilized WebGL blur groups, texture restarts and spring scheduling.

- Added a full-screen image viewer with pinch zoom, a transform box with drag, resize and rotation handles, and a control centre with linked tiles. The library now provides 62 custom elements.
- Added a resizable split view, a form-ready colour palette and a navigation stack with interactive swipe-back.
- Added token input, a month grid with range selection, cascading menus and a bulk selection list.
- Fixed nested swipes, mismatched full-swipe targets, disabled actions, stacked dismissal, and overlap between text tools. Added optional strict slide confirmation and a success sweep.
- Aligned transformed surfaces and contours, preserved layer opacity, supported live backdrop changes, and deduplicated identical ink samples. Improved cropping and contrast decisions.
- Stabilized merged lens gradients, highlights, spacing and clipping. Reused lighting maps and video frames, updated automatic resolution recovery and refreshed same-size CSS contours.
- Added optical depth, edge dispersion, secondary highlights and optional WebGL environment reflections. No runtime dependencies were added.

- Added reversible shared-element transitions, guided spotlights, collapsing navigation titles and text selection magnifiers.

- Added reorderable lists, page controls with carousel previews, searchable command palettes, pull-to-refresh lists and selection-based edit menus.

- Added swipe actions, selectable and removable chips, auto-growing text areas and single-column wheel pickers.
- Unified SVG and WebGL merge distances and support for groups of two or more. Halve legacy WebGL merge distances to reproduce the old threshold. Added overlap suppression, animated bounds tracking and offscreen suspension.
- Added layered backdrops, adaptive image frost, ambient and pointer lighting and automatic SVG quality control.
- Fixed uneven segment drags, disabled choices, live navigation updates, background crop changes and sheet handoff. Added optional drag selection and scroll-edge blur.

- Added rolling counters, compact badges, expandable toolbars, collapsible sidebars, speed dials and glass groups with a shared refraction map.

- Added tri-state checkboxes with group selection, radio groups with a sliding lens, range sliders with merging handles, time pickers, tooltips and reduced-motion-aware spinners.

- Fixed responsive backdrop alignment, transparent WebGL sources and context restoration. Shared lens maps and multiscale blur buffers now support demand-driven rendering.
- Added scroll areas, context menus, numeric steppers and progress bars. Added range sliders, optional time wheels, looped carousels, cancellable search, multi-select, notification queues and velocity-aware sheet gestures.

- Added a localized wheel date picker, a swipeable carousel with edge refraction and an accordion that separates into glass panels.

- Added searchable suggestions with scopes, clearable inputs, single-select lists, modal dialogs and draggable bottom navigation. All five elements use native browser APIs.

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
