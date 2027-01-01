# Liquid Glass for the Web

**English** · [简体中文](readme/zh.md) · [繁體中文](readme/zh-TW.md) · [日本語](readme/ja.md) · [한국어](readme/ko.md) · [Español](readme/es.md) · [Français](readme/fr.md) · [Deutsch](readme/de.md) · [Português](readme/pt.md) · [Italiano](readme/it.md)

**Liquid Glass** is a JavaScript library with 68 dependency-free Web Components. Move a lens over text, press a switch or open a menu over a photo to see how the glass refracts the content beneath it.

[Live demos](https://liquidglass.dev/#components) · [Tune a lens](https://liquidglass.dev/#playground) · [Installation](https://liquidglass.dev/docs/#install) · [API reference](https://liquidglass.dev/docs/#api) · [Agent skill](skill/liquid-glass-web/SKILL.md)

[![A glass lens refracts lettering and a snow-covered ridge](images/alpine-social.jpg)](https://liquidglass.dev/)

## Try it in HTML

Save this example as an HTML file and open it in a browser. Press and hold the switch. The white thumb expands into a glass lens that refracts the track beneath it.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Liquid Glass controls</title>
<script type="module" src="https://liquidglass.dev/lib/components.min.js?v=contours-20"></script>

<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="Volume"></lg-slider>
<lg-segmented value="week" label="Time range">
  <button value="day">Day</button>
  <button value="week">Week</button>
</lg-segmented>
```

The [playground](https://liquidglass.dev/#playground) lets you compare refraction, blur and edge highlights on the same image. Copy the generated HTML or share a link with your settings.

## Which file should I use?

| Goal | Entry point |
| --- | --- |
| Add all 68 components with a single script | [`components.min.js`](lib/components.min.js) includes the refraction engine |
| Read or modify the source | Keep [`components.js`](lib/components.js) and [`liquid-glass.js`](lib/liquid-glass.js) together and import `components.js` |
| Apply a lens to an existing DOM element | Import `createGlass` from [`liquid-glass.js`](lib/liquid-glass.js) |
| Render glass over video or canvas content | Import `createGlassRenderer` from [`glass-webgl.js`](lib/glass-webgl.js). Keep `liquid-glass.js` in the same directory. |

Load just one component entry point per page. The hosted files change with each deployment. To pin a version, serve the files from a specific commit yourself. In server-rendered apps, load the components on the client.

TypeScript declarations are available for the [components](lib/components.d.ts), [core API](lib/liquid-glass.d.ts) and [WebGL renderer](lib/glass-webgl.d.ts).

## Glass over a photo

Add this example below the first one and replace `photo.jpg` with your image URL. With `data-lg-backdrop="img"`, the navigation bar refracts an aligned copy of the first matching image inside the container. Leave the attribute empty to use the container’s CSS background. To target an image for a single component, set its `backdrop` attribute to a CSS selector.

```html
<style>
  .hero { position: relative; padding: 3rem; }
  .hero > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
</style>
<div class="hero" data-lg-backdrop="img">
  <img src="photo.jpg" alt="">
  <lg-navbar>
    <a href="https://liquidglass.dev/" aria-current="page">Home</a>
    <a href="https://liquidglass.dev/docs/">Docs</a>
  </lg-navbar>
</div>
```

![A menu and Dock over the mountain backdrop](.github/menubar.jpg)

## Component guide

| UI | Elements and helpers |
| --- | --- |
| Text and choices | [`lg-search`](https://liquidglass.dev/docs/#search), [`lg-input`](https://liquidglass.dev/docs/#input), [`lg-select`](https://liquidglass.dev/docs/#select) |
| Date and browsing | [`lg-datepicker`](https://liquidglass.dev/docs/#datepicker), [`lg-carousel`](https://liquidglass.dev/docs/#carousel), [`lg-accordion`](https://liquidglass.dev/docs/#accordion) |
| Scrolling and feedback | [`lg-scroll-area`](https://liquidglass.dev/docs/#scroll-area), [`lg-context-menu`](https://liquidglass.dev/docs/#context-menu), [`lg-stepper`](https://liquidglass.dev/docs/#stepper), [`lg-progress`](https://liquidglass.dev/docs/#progress) |
| Selection, time and feedback | [`lg-checkbox`](https://liquidglass.dev/docs/#checkbox), [`lg-radio-group`](https://liquidglass.dev/docs/#radio-group), [`lg-range-slider`](https://liquidglass.dev/docs/#range-slider), [`lg-timepicker`](https://liquidglass.dev/docs/#timepicker), [`lg-tooltip`](https://liquidglass.dev/docs/#tooltip), [`lg-spinner`](https://liquidglass.dev/docs/#spinner) |
| Numbers, navigation and grouping | [`lg-counter`](https://liquidglass.dev/docs/#counter), [`lg-badge`](https://liquidglass.dev/docs/#badge), [`lg-toolbar`](https://liquidglass.dev/docs/#toolbar), [`lg-sidebar`](https://liquidglass.dev/docs/#sidebar), [`lg-speed-dial`](https://liquidglass.dev/docs/#speed-dial), [`lg-glass-group`](https://liquidglass.dev/docs/#glass-group) |
| List actions and input | [`lg-swipe-actions`](https://liquidglass.dev/docs/#swipe-actions), [`lg-chip`](https://liquidglass.dev/docs/#chip), [`lg-textarea`](https://liquidglass.dev/docs/#textarea), [`lg-picker`](https://liquidglass.dev/docs/#picker) |
| Lists, navigation and editing | [`lg-reorder-list`](https://liquidglass.dev/docs/#reorder-list), [`lg-page-control`](https://liquidglass.dev/docs/#page-control), [`lg-command-palette`](https://liquidglass.dev/docs/#command-palette), [`lg-pull-refresh`](https://liquidglass.dev/docs/#pull-refresh), [`lg-edit-menu`](https://liquidglass.dev/docs/#edit-menu) |
| Playback, notification history and precision input | [`lg-media-controls`](https://liquidglass.dev/docs/#media-controls), [`lg-notification-stack`](https://liquidglass.dev/docs/#notification-stack), [`lg-dial`](https://liquidglass.dev/docs/#dial) |
| Verification, actions and content tabs | [`lg-pin-input`](https://liquidglass.dev/docs/#pin-input), [`lg-split-button`](https://liquidglass.dev/docs/#split-button), [`lg-tabs`](https://liquidglass.dev/docs/#tabs) |
| Image and control interactions | [`lg-image-viewer`](https://liquidglass.dev/docs/#image-viewer), [`lg-control-center`](https://liquidglass.dev/docs/#control-center), [`lg-transform-box`](https://liquidglass.dev/docs/#transform-box) |
| Layout, colours and local navigation | [`lg-split-view`](https://liquidglass.dev/docs/#split-view), [`lg-palette`](https://liquidglass.dev/docs/#palette), [`lg-nav-stack`](https://liquidglass.dev/docs/#nav-stack) |
| Input, dates and collections | [`lg-token-input`](https://liquidglass.dev/docs/#token-input), [`lg-calendar`](https://liquidglass.dev/docs/#calendar), [`lg-submenu`](https://liquidglass.dev/docs/#submenu), [`lg-selection-list`](https://liquidglass.dev/docs/#selection-list) |
| Transitions and guidance | [`lg-morph`](https://liquidglass.dev/docs/#morph), [`lg-spotlight`](https://liquidglass.dev/docs/#spotlight), [`lg-large-title`](https://liquidglass.dev/docs/#large-title), [`lg-text-magnifier`](https://liquidglass.dev/docs/#text-magnifier) |
| Form controls | [`lg-switch`](https://liquidglass.dev/docs/#switch), [`lg-slider`](https://liquidglass.dev/docs/#slider), [`lg-segmented`](https://liquidglass.dev/docs/#segmented) |
| Actions and surfaces | [`lg-button`](https://liquidglass.dev/docs/#button), [`lg-panel`](https://liquidglass.dev/docs/#panel), [`lg-toast` and `toast()`](https://liquidglass.dev/docs/#toast) |
| Navigation | [`lg-tabbar`](https://liquidglass.dev/docs/#tabbar), [`lg-navbar`](https://liquidglass.dev/docs/#navbar), [`lg-menubar` and `lg-menu`](https://liquidglass.dev/docs/#menubar), [`lg-dock`](https://liquidglass.dev/docs/#dock) |
| Async actions | [`lg-action-button`](https://liquidglass.dev/docs/#action-button), [`lg-slide-confirm`](https://liquidglass.dev/docs/#slide-confirm) |
| Overlays | [`lg-dialog`](https://liquidglass.dev/docs/#dialog), [`lg-sheet`](https://liquidglass.dev/docs/#sheet), [`lg-popover`](https://liquidglass.dev/docs/#popover) |
| Interactive magnification | [`lg-lens`](https://liquidglass.dev/docs/#lens) |

See [optical parameters](https://liquidglass.dev/docs/#optics), [CSS theme variables](https://liquidglass.dev/docs/#theming) and [accessibility](https://liquidglass.dev/docs/#a11y).

## Continuous corners

The default `soft` preset matches the live homepage. The glass, tint, shadow and moving indicator share their outline. The shape can be changed on a component or inherited from any ancestor, including `<html>`.

| Controls | CSS superellipse K |
| --- | --- |
| `lg-switch`, `lg-slider`, `lg-segmented`, `lg-button`, `lg-action-button`, `lg-search` | 1.16 |
| `lg-navbar`, `lg-tabbar`, `lg-tabs`, `lg-toolbar`, `lg-dock` | 1.34 |
| `lg-panel` | 1.46 |

Another 50 components use these curves on selected parts. For example, `lg-sheet` softens the top corners and `lg-split-button` keeps its divider straight. In all, 62 of the 68 components support both presets.

<details>
<summary>Where the presets apply in 10 components</summary>

- [`lg-page-control`](https://liquidglass.dev/docs/#page-control) — Frame around the page markers and page count
- [`lg-pull-refresh`](https://liquidglass.dev/docs/#pull-refresh) — List panel and refresh button
- [`lg-morph`](https://liquidglass.dev/docs/#morph) — Button when closed and toolbar when open
- [`lg-counter`](https://liquidglass.dev/docs/#counter) — Frame around the rolling digits
- [`lg-progress`](https://liquidglass.dev/docs/#progress) — Track and fill, including short fills
- [`lg-badge`](https://liquidglass.dev/docs/#badge) — Number badge only. The dot keeps its shape.
- [`lg-pin-input`](https://liquidglass.dev/docs/#pin-input) — Digit cells and the moving focus indicator
- [`lg-spotlight`](https://liquidglass.dev/docs/#spotlight) — Guide panel and close button. The cutout follows the target.
- [`lg-text-magnifier`](https://liquidglass.dev/docs/#text-magnifier) — Lens frame and the magnified text area
- [`lg-transform-box`](https://liquidglass.dev/docs/#transform-box) — Outer panel and viewport. The selection frame and handles keep their shape.

</details>

<details>
<summary>6 components that keep their original shape</summary>

`lg-checkbox`, `lg-dial`, `lg-glass-group`, `lg-lens`, `lg-scroll-area`, `lg-spinner`

</details>

Set `data-lg-shape="classic"` to restore the previous geometry. Use `data-lg-shape="soft"` on a child to opt back in. Explicit standalone radius overrides remain supported. Browsers without native continuous corners use a polygonal approximation on the decorative layers.

## How does refraction work?

The engine computes a displacement map from the lens shape. The SVG `feDisplacementMap` filter shifts the element’s own pixels to simulate refraction. Moving the lens reuses the map. Changing its shape or the width of the rim highlight can require a new one.

Run this code in a `<script type="module">` block after the photo example. It moves the lens to `x = 120`. Double-click the photo to remove the lens.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js?v=contours-20'

const photo = document.querySelector('.hero > img')
const lens = createGlass(photo, { x: 40, y: 20, width: 160, height: 96, radius: 48 })
lens.update({ x: 120 })
photo.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

- `mapWidth`, `mapHeight` — Cached map dimensions in CSS pixels. Each defaults to 0 to follow the lens. Fix the dimensions to reuse the map while stretching the lens.
- `mapRadius` — Corner radius of the cached map in CSS pixels. The default of −1 follows the lens radius.
- `mapScale` — Map pixels per CSS pixel. The default of 0 uses the device pixel ratio, capped at 2 and reduced further for large surfaces.

[`renderLensMap(options, scale, encoding)`](https://liquidglass.dev/docs/#render-lens-map) returns `{ canvas, width, height, scale }`. Without a DOM, `canvas` is `null`. The default `scale` is 1. Use `cornerK` from 1 to 2 for the outline. It uses the CSS exponent 2^K and takes precedence over `squircle`. The legacy `squircle: true` is equivalent to `cornerK: 2`. The `curvature` option controls the cross section of the refracting rim. SVG and WebGL also accept per-lens values in a merged shape. Each cutout has its own independent value.

The optional third argument accepts two flags, both `false` by default. `opaque` fills the area outside the lens with opaque neutral grey. `normalizedSpecular` stores a normalized highlight in the blue channel so the renderer can adjust its intensity without rebuilding the map.

## Fields and navigation

```html
<form>
  <lg-search name="q" label="Find a view" placeholder="Find a view">
    <option data-scope="Nature">Mountain</option>
    <option data-scope="Nature">Sea</option>
    <option data-scope="Travel">City</option>
  </lg-search>
  <lg-input name="project" label="Project name" required value="Glass"></lg-input>
  <lg-select name="range" label="Time range">
    <option value="day">Day</option>
    <option value="week" selected>Week</option>
  </lg-select>
  <button type="reset">Reset</button>
</form>

<lg-tabbar aria-label="Views">
  <button value="mountain" aria-current="page">Mountain</button>
  <button value="sea">Sea</button>
</lg-tabbar>
```

- Fields expose `value`, `disabled`, `focus()` and a native `control` for validation and selection. Provide a `label` and a `name` for form submission. Listen for bubbling `input` and `change`. A clear button appears on editable, nonempty text fields. Its `clear()` action also emits `clear`.
- Search filters option labels locally by default. Add `data-scope` to show a scope picker. Listen for `scopechange` and `pick` to receive `detail.scope` or `detail.value`. Selecting a result inserts its option value. Translate the UI with `scope-label`, `all-label`, `empty-label` and `clear-label`. Search and single-select lists support `show()`, `close()` and `open`. Arrow keys preview results, Enter commits and Escape cancels.
- A tab bar accepts links or buttons. Read `value` on `change`, set it programmatically or call `setCurrent(index)`. Add `fixed` to pin it above the bottom safe area and leave space for it in your page.

## Dates, slides and disclosures

```html
<lg-datepicker name="date" label="Date" value="2028-02-29"
  min="2020-01-01" max="2040-12-31"></lg-datepicker>

<lg-carousel label="Landscape photos">
  <img src="mountain.jpg" alt="Mountain">
  <img src="sea.jpg" alt="Sea">
</lg-carousel>

<lg-accordion>
  <details open><summary>Display</summary>Adjust the brightness.</details>
  <details><summary>Audio</summary><lg-slider label="Volume"></lg-slider></details>
</lg-accordion>
```

- The date picker displays localized Gregorian calendar wheels and submits a native date input. Use `YYYY-MM-DD` for `value`, `min` and `max`. The default is today in local time, clamped to the allowed range. Switching to a shorter month clamps the day. Drag, scroll, tap a row or use arrow keys, Page Up, Page Down, Home and End. Listen for `input` and `change`. Override column headings with `year-label`, `month-label` and `day-label`.
- Put one element per slide inside the carousel. By default, its zero-based `index` stops at the first and last slides. Use the buttons, swipe, or call `previous()`, `next()` and `goTo(index)`. Listen for `change` and read `index`. Use `previous-label` and `next-label` to translate the controls. The fixed glass viewport accepts optical attributes such as `refraction` and `bezel`.
- Use native `details` and `summary` for the accordion. Add `multiple` to keep more than one section open. Use `open(index)`, `close(index)` or `toggle(index)` and read `openIndices`. The accordion emits `change` with `detail.index` and `detail.expanded` for each section that changes.

## Actions and floating panels

```html
<lg-action-button id="save" pending-label="Saving…" success-label="Saved"
  error-label="Retry" reset-after="1800">Save changes</lg-action-button>
<lg-slide-confirm id="confirm">Slide to confirm</lg-slide-confirm>
<lg-sheet snap-points="0.4 0.8" label="Settings">
  <button slot="trigger">Settings</button>
  <lg-switch checked>Wi-Fi</lg-switch>
  <button data-lg-close>Close</button>
</lg-sheet>
<lg-dialog label="Rename">
  <button slot="trigger">Rename</button>
  <form method="dialog">
    <lg-input label="Project name" required value="Glass"></lg-input>
    <button type="button" data-lg-close>Cancel</button>
    <button value="save">Save</button>
  </form>
</lg-dialog>
<lg-popover label="More options">
  <button slot="trigger">More</button>
  <button data-lg-close>Close</button>
</lg-popover>
<script type="module">
  const simulateSave = () => new Promise(resolve => setTimeout(resolve, 900))
  document.querySelector('#save').action = simulateSave
  document.querySelector('#confirm').addEventListener('confirm', event => {
    event.detail.waitUntil(simulateSave())
  })
</script>
```

- Use the `action(signal)` callback or listen for `action` on the button and `confirm` on the slider. Call `detail.waitUntil(promise)` during the event. Use `preventDefault()` to cancel. With no work registered, the operation succeeds immediately. These controls do not submit a form automatically.
- Both controls expose `state` (`idle`, `pending`, `success`, `error`), `disabled`, `run()` and `reset()`. Listen for `success` or `actionerror`. A rejection enables retry. Reset or removal aborts the supplied signal and ignores late results. Success persists until reset unless `reset-after` specifies a positive delay in milliseconds. Slide from the arrow and release at the end, or focus the button and press Space or Enter.
- A centered `lg-dialog` uses a modal native dialog. Listen for `close` and read `returnValue` to identify the submit button of a `method="dialog"` form. Escape and outside clicks dismiss it without submitting.
- Overlays accept a native button with `slot="trigger"` or a selector in `trigger`. Call `show(anchor?)`, `close()` or set `open`. A popover needs an anchor. Use `data-lg-close` on a dismissal control. Sheets use a modal dialog. Their sorted `snap-points` are fractions of the viewport height, defaulting to 0.45 and 0.85. Drag the handle, use the arrow keys or call `snapTo(index)`. The `snapchange` event reports `detail.index`. Use `handle-label` to localize the handle.
- Drag across a segmented control or navbar to preview, then release to commit. For buttons, panels and navbars over an explicit, readable image, `tone="auto"` samples local brightness to adjust text and tint. Unreadable images keep the normal theme.

## Media controls, notifications and precision dials

```html
<audio id="recording" src="take.mp3" preload="metadata"></audio>
<lg-media-controls for="recording" label="Recording"></lg-media-controls>

<lg-notification-stack label="Updates">
  <article data-group="Studio" data-title="Mix ready" data-time="09:42">
    Listen to the new ending.
  </article>
  <article data-group="Studio" data-title="Take saved" data-time="09:18">
    Take 03 is in your library.
  </article>
</lg-notification-stack>

<lg-dial name="gain" label="Gain" min="-12" max="12" step="0.5" value="2" suffix=" dB"></lg-dial>
<lg-dial name="angle" label="Angle" max="360" value="42" suffix="°" wrap></lg-dial>
```

- Set `for` to the ID of a native audio or video element. The bar reads playback state and buffered ranges without sampling frames. Drag to preview a time and release to seek. Streams with infinite duration show a live label and disable seeking. Use a media server with byte-range support for seeking in audio files. Set `auto-hide="2500"` to hide the bar after 2.5 seconds of playback inactivity. Focus or dragging keeps it visible. Call `show()` to reveal the bar and `refresh()` after moving the target into another container. The `playerror` event exposes a rejected play request in `detail.error`.
- Add an article for each notification. The first item in each group stays visible when folded. Set `expanded` on the stack to start with all groups visible or `data-open` on an article to show its full contents. Use `toggleGroup(name, expanded?)` and `toggleItem(article, expanded?)` to control disclosure. Swipe, press Delete on a title or activate its archive button. The original article keeps its state and gains `data-archived`. Call `archive(article)` or `undo()` to archive or restore the latest item. Both `archive` and `undo` events include `detail.item` and `detail.group`. Call `preventDefault()` to handle the update in your data store. Localize actions with `archive-label` and `undo-label`.
- A dial uses a native range input for form submission, reset and accessible values. Defaults are `min="0"`, `max="100"` and `step="1"`. With `wrap`, the maximum maps back to the minimum, so 359° advances to 0°. Drag the rim to rotate, drag vertically near the centre or hold Shift for fine control. Esc cancels the gesture. Arrow keys move one step, Page Up and Page Down move ten, and Home and End jump to the first and last steps. Listen for `input` during preview and `change` on commit. Style with `--lg-dial-size` and `--lg-accent`.

## Verification codes, split buttons and content tabs

```html
<lg-pin-input label="Verification code" name="code" length="6" required></lg-pin-input>

<lg-split-button label="Save" menu-label="More save options" value="save">
  <button value="copy">Save a copy</button>
  <button value="export">Export</button>
</lg-split-button>

<lg-tabs label="Document" value="overview" activation="manual">
  <button value="overview">Overview</button>
  <button value="notes">Notes</button>
  <div data-panel="overview">Document details</div>
  <div data-panel="notes"><textarea aria-label="Notes"></textarea></div>
</lg-tabs>
```

- `lg-pin-input` uses one native text input for all digits. It preserves leading zeros, accepts pasted codes and defaults to `autocomplete="one-time-code"`. Set `length` from 1 to 12 (default 6). Use `name`, `form`, `value`, `required`, `readonly` and `disabled` as on a native field. Listen for `input` or `change`, or read `event.detail.value` on `complete` when the user fills the code. Access the input via `.control`, call `.focus()` or `.clear()`, and verify submitted codes on the server.
- `lg-split-button` has two focusable buttons, `.primary` and `.trigger`. Only the primary button submits a form when you set `type="submit"`. It accepts `name`, `value` and `form`. Cancel the `primary` event to prevent submission. Menu choices emit `select`. Both events expose `detail.item` and `detail.value`. Use Alt+Down to open the menu, arrows to move and Escape to return. The host supports `disabled`, `open`, `.show()` and `.close()`.
- Pair each direct button in `lg-tabs` with a direct `data-panel` child using the same unique value. Inactive panels stay mounted, preserving edits and scroll positions. Left and Right follow the writing direction. Home and End move to the first and last available tabs. Activation follows focus by default. With `activation="manual"`, use Enter or Space to select. Set `.value` in code and listen for user changes on `change` (`detail.value`). When panels contain form controls, check `event.target === tabs` to distinguish tab selection from a child field change.

## Viewing photos, editing objects and linking controls

```html
<lg-image-viewer label="Image viewer" full-src="original.jpg" max-zoom="5">
  <img src="preview.jpg" alt="Mountain">
</lg-image-viewer>

<lg-transform-box label="Move" scale-label="Scale" rotate-label="Rotate" rotation="-8">
  <img src="city.jpg" alt="City">
</lg-transform-box>

<lg-control-center label="Audio" on-label="On" off-label="Off">
  <div data-unit="sound" data-title="Sounds">
    <lg-switch checked>Sounds</lg-switch>
  </div>
  <div data-unit="volume" data-title="Volume" data-suffix="%" data-requires="sound">
    <lg-slider label="Volume" value="45"></lg-slider>
  </div>
</lg-control-center>
```

- Give `lg-image-viewer` an `img` or `picture` child. The thumbnail opens a full-viewport dialog. The optional `full-src` loads when opened. Pinch, double-tap or use + and − to zoom. Pan by dragging or pressing arrow keys. Press 0 to fit, Escape to close, or swipe down at fit size. Use `show()`, `close()`, `zoomTo(factor)` and `reset()`. Listen for `zoom` to read `detail.zoom`, `detail.x` and `detail.y`.
- Set the height of `lg-transform-box` in CSS. Move the content with a drag, scale it with a corner, or rotate it with the top handle. Two fingers combine all three gestures. The arrow keys move the frame, + and − change scale, and [ and ] rotate it. Escape cancels a drag. Home and `reset()` restore the attribute values. Read `value` or pass a partial object to `setTransform({x, y, scale, rotation})`. Offsets use CSS pixels from the centre, rotation uses degrees. The box keeps the handles reachable. Listen for `input` to preview and `change` to save a gesture.
- Each direct child of `lg-control-center` needs a unique `data-unit`. Use `data-title` for its label, `data-suffix` for units and `data-primary` to choose the control whose value appears on a tile. An optional `svg` with `slot="icon"` replaces the default icon. Set `data-requires` to the key of a switch tile to gate expansion while preserving the linked value. The example only controls the local panel. Use `expand(key)`, `collapse()`, `toggle(key)` or `refresh()`. Cancel `beforetoggle` to prevent a user or method request. Read `detail.previous` and `detail.expanded` on `toggle`.

## Split layouts, colour choices and local navigation

```html
<lg-split-view size="200" min="120" min-end="160" breakpoint="420"
  label="Resize panes" start-label="Albums" end-label="Preview">
  <div slot="start">Albums</div>
  <div slot="end">Preview</div>
</lg-split-view>

<lg-palette name="ink" columns="3" label="Ink" value="#065fe5">
  <option value="#111111">Black</option>
  <option value="#065fe5">Blue</option>
  <option value="#ffffff">White</option>
</lg-palette>

<lg-nav-stack label="Settings" back-label="Back">
  <div data-page="home" data-title="Settings">
    <button type="button" data-push="alerts">Notifications</button>
  </div>
  <div data-page="alerts" data-title="Notifications">
    <lg-switch checked>Sounds</lg-switch>
  </div>
</lg-nav-stack>
```

- Set the height of `lg-split-view` in CSS. Drag the separator or use Left and Right to change the first pane's width in pixels. Hold Shift for single-pixel steps. Enter or a double click toggles collapse. Below the breakpoint, set `active` to `start` or `end` to show one pane. User changes emit `input` and `change` with `{size, collapsed, compact, active}` in `detail`.
- Give each palette option a CSS colour value and a readable label. Native radios support `form`, `required`, reset and validation. Read `value` and `selectedLabel` on change. Use `setOptions()` to replace the choices. Arrow keys follow the rendered grid.
- Use unique `data-page` keys on direct children of `lg-nav-stack`. Navigate with `data-push`, `data-pop`, `push(key)`, `pop()` or `popToRoot()`. The stack preserves focus and scroll position without changing browser history. Escape and a swipe from the leading edge go back. Cancel `beforechange` to block navigation, or read `{from, to, path}` from the stack's `change` event. Check `event.target` when nested controls also emit changes.

## Tags, calendars, nested menus and bulk selection

```html
<lg-token-input name="tags" placeholder="Add a tag" required>
  <option value="design" selected>Design</option>
  <option value="review">Review</option>
</lg-token-input>

<lg-calendar range name="from" end-name="to"
  value="2028-02-29" end="2028-03-03" first-day="1"
  min="2028-02-01" max="2028-12-31" disabled-dates="2028-03-10,2028-03-11">
</lg-calendar>

<lg-menu label="File">
  <lg-submenu label="Export">
    <button value="pdf">PDF</button>
    <button value="svg">SVG</button>
  </lg-submenu>
  <button value="close">Close</button>
</lg-menu>

<lg-selection-list name="files" label="Files" all-label="Select all">
  <div data-value="draft" selected>Draft</div>
  <div data-value="print">Print</div>
  <div data-value="locked" disabled>Locked</div>
  <lg-toolbar slot="actions" label="File actions">
    <button value="archive">Archive</button>
  </lg-toolbar>
</lg-selection-list>
```

- **Token input.** Press Enter to confirm text, use the arrow keys to navigate suggestions or paste comma-, semicolon- or newline-separated tags. Set `list-only` to restrict entries to enabled options. Backspace in an empty field focuses the last tag. Press again to remove it. The `remove` event is cancelable. Use `setOptions(items)` to update choices, `values` for confirmed tags and `control.value` for the draft. Only confirmed values submit.
- **Calendar.** Dates use Gregorian `YYYY-MM-DD` strings. The language determines the headings and week start unless `first-day` is set (0 Sunday to 6 Saturday). Arrow keys move by day or week. Home and End jump to week boundaries. Page Up and Page Down move by month, or by year with Shift. In range mode the second pick completes the interval, even in reverse order. Picking across a blocked date starts a new range. Use `setRange(start, end)` and `moveMonth(delta)`. Listen for `input` on a pick and `change` on completion. Without `end-name`, both dates submit under `name`.
- **Submenu.** Place inside `lg-menu`, `lg-context-menu` or another submenu. Hover, click or press the forward arrow to open. The reverse arrow and Escape return one level. Narrow layouts show a back button in the same space. Listen for one `select` on the root menu and read `event.detail.item` and `event.detail.value`.
- **Selection list.** Give each row a unique, stable `data-value`. Shift-click, Shift with up/down, or drag along the checkboxes to select a range. The master checkbox skips disabled or hidden rows. Wrap links and swipe controls in rows to preserve their gestures. Use `editable` to offer an Edit button and `editing` to start in selection mode. Customize `edit-label` and `done-label` as needed. Optional `slot="actions"` content appears for a nonempty selection in edit mode. Use `selectAll()`, `clear()` and `values`. Read `FormData.getAll(name)` for both tags and selected rows.

## Transitions and guidance

```html
<lg-morph label="Photo tools" lighting="dynamic">
  <button slot="trigger">Photo tools</button>
  <a data-lg-close href="https://liquidglass.dev/docs/#lens">Lens guide</a>
  <button data-lg-close>Close</button>
</lg-morph>

<button type="button" id="photo-tools">Edit photo</button>
<lg-spotlight for="photo-tools" label="Quick tour" close-label="Close">
  <button slot="trigger">Start tour</button>
  <span>Use this button to edit a photo.</span>
</lg-spotlight>

<lg-large-title label="Photos">
  <h1>Photos</h1>
  <button slot="end">Edit</button>
</lg-large-title>
<lg-text-magnifier zoom="2">
  <p>The lake reflects every peak and cloud.</p>
</lg-text-magnifier>
```

- **Shared element.** The trigger and its expanded controls share one glass surface. Call `show()`, `close()` or `toggle()`, or set `open`. A `data-lg-close` action or Escape restores the button and its focus. The `open` and `close` events report state changes. Reduced motion switches states immediately.
- **Spotlight.** Set `for` to the ID of a visible target in the same document. Use `show('another-id')` to move the opening to the next target. `padding` adjusts the visual gap in pixels. The target stays blocked unless you add `allow-interaction`, which enables only the target and its descendants. The close button, Escape and a click outside dismiss the guide. Use `refresh()` after changing clipping ancestors.
- **Large title.** Place the heading and optional `slot="start"` and `slot="end"` actions at the start of the page or a scrollable container. Keep its parent tall enough for sticky positioning. One heading moves into the glass bar as you scroll. Read `progress` (0–1) or `collapsed`, and set `--lg-title-top` to leave space above the bar.
- **Text magnifier.** Wrap selectable, horizontal text or point `for` at a text container ID. The lens magnifies the line at the moving end of a native selection, within the focused text node. Set `zoom` from 1.2 to 3 (default 1.8). `show()` uses the current selection. `close()` and Escape leave that selection intact. Form controls and password fields are excluded. Rich layouts, images and vertical writing are outside the scope of the lens.

## Lists, navigation and editing

```html
<lg-reorder-list label="Photos" handle-label="Move">
  <div data-value="sea">Sea</div>
  <div data-value="city">City</div>
  <div data-value="cover" data-fixed>Cover</div>
</lg-reorder-list>

<lg-carousel id="photos" label="Photos">
  <div>Sea</div>
  <div>City</div>
</lg-carousel>
<lg-page-control for="photos" label="Photo"></lg-page-control>

<lg-command-palette label="Commands" placeholder="Search commands" shortcut>
  <button slot="trigger">Commands</button>
  <section aria-label="Photos">
    <button value="next" data-keywords="forward">Next photo</button>
    <a href="https://liquidglass.dev/docs/#carousel">Carousel guide</a>
  </section>
</lg-command-palette>

<lg-pull-refresh label="Refresh" threshold="72">
  <div>First update</div>
  <div>Second update</div>
</lg-pull-refresh>

<lg-edit-menu label="Edit selection">
  <p slot="target" tabindex="0">Select some of this text.</p>
  <button value="highlight">Highlight</button>
  <button value="all" data-extra>Select all</button>
</lg-edit-menu>
```

```js
const list = document.querySelector('lg-reorder-list')
list.addEventListener('reorder', ({ detail }) => console.log(detail.values))

const palette = document.querySelector('lg-command-palette')
palette.addEventListener('select', ({ detail }) => {
  if (detail.value === 'next') document.getElementById('photos').next()
})

const feed = document.querySelector('lg-pull-refresh')
feed.action = async signal => {
  const response = await fetch('/updates.json', { signal })
  if (!response.ok) throw Error(response.statusText)
  const titles = await response.json()
  if (signal.aborted) return
  feed.scroller.replaceChildren(...titles.map(title => {
    const row = document.createElement('div')
    row.textContent = title
    return row
  }))
}

const menu = document.querySelector('lg-edit-menu')
menu.addEventListener('select', ({ detail: { value, range } }) => {
  if (value === 'highlight') {
    const mark = document.createElement('mark')
    mark.append(range.extractContents())
    range.insertNode(mark)
    getSelection().removeAllRanges()
  } else if (value === 'all') {
    getSelection().selectAllChildren(menu.target)
    menu.show()
  }
})
```

- **Reorder.** Give each row a stable `data-value`. Drag or hold its handle, click two handles in order, or use ↑ and ↓. Space lifts a row for keyboard preview, Space drops it and Escape cancels. Fixed rows are boundaries. Wrap interactive controls such as `lg-swipe-actions` inside a row. `move(from, to)` uses zero-based indices. A committed move emits `reorder` with `from`, `to`, `item` and `values`.
- **Page control.** Use `count` and a zero-based `index` for standalone navigation. With `for`, the linked carousel supplies both. Call `refresh()` after replacing the carousel. Drag to preview, release to commit or press Escape to restore. Read `detail.index` on `input` for previews and `change` for user commits. `max-visible` limits the marker window to 3–11 slots, default 7.
- **Commands.** Add `shortcut` to opt into ⌘K or Ctrl+K outside editors. Type to filter labels, groups and `data-keywords`. Use ↑, ↓ and Enter or activate a button or link directly. The `select` event includes `item` and `value`. Call `refresh()` after changing commands in an open panel.
- **Refresh.** The example expects a JSON array of titles. Set `--lg-pull-height` to size the internal scroll area. Pull from the top or activate the button. Return a promise from `action(signal)` or call `event.detail.waitUntil(promise)` synchronously in a `refresh` listener. While pending, duplicate requests are ignored. Rejection allows retry. `reset()` and removal abort the signal.
- **Editing.** Use `slot="target"` or point `for` at an element ID. The menu follows a DOM text selection within that element and leaves the native context menu available. Input and textarea selections are excluded. Alt+F10 focuses the toolbar. Put secondary actions behind `data-extra`. Handle `select` with `item`, `value`, `text` and a cloned DOM `range`. The component never touches the clipboard itself.

## List actions and input

```html
<lg-swipe-actions label="Message actions" lighting="dynamic">
  <button slot="start" value="pin">Pin</button>
  Team update
  <button slot="end" value="archive">Archive</button>
</lg-swipe-actions>
<form>
  <lg-chip name="region" value="north" selected>North</lg-chip>
  <lg-chip name="region" value="west" removable>West</lg-chip>
  <lg-textarea name="notes" label="Notes" rows="3" max-rows="5"
    maxlength="240" show-count></lg-textarea>
  <lg-picker name="unit" label="Time unit" value="m">
    <option value="s">Seconds</option>
    <option value="m">Minutes</option>
    <option value="h">Hours</option>
  </lg-picker>
</form>
```

- Swipe a row or use its menu button and arrow keys. Call `show('start')`, `show('end')` or `close()`. Only one sibling stays open. The `select` event exposes `detail.item`, `value`, `side` and `fullSwipe`. Add `full-swipe` to click the first enabled action after dragging across 70% of the row. Leave it off for destructive actions. The application owns data changes and undo.
- Chips use native checkboxes. Read or write `selected`, listen for `change` and cancel `remove` with `event.preventDefault()` to keep a removable chip. Delete and Backspace also request removal. Use `remove-label` to translate the verb.
- Text areas use a native textarea and grow from `rows` to `max-rows` (defaults 3 and 8). `show-count` follows the native maxlength unit. Use `required`, `readonly`, `maxlength` and `form` as usual.
- The single-column picker uses a native select and the same seven recycled rows as the date and time wheels. Give each option a unique value. Disabled and hidden options are skipped. Use arrow keys, Home/End, drag, click or wheel. Use `value` for programmatic changes and `change` for commits.

## Glass cutouts and popup motion

Use `cutout="x y width height radius"` on `lg-panel` or `lg-glass-group`. Coordinates are local CSS pixels with the origin at the top left. The optional radius controls the inner superellipse. Both the glass and pointer hit area have an opening, so a button behind it stays clickable. Keep interactive descendants outside the opening.

```html
<lg-panel class="squircle" cutout="12 12 56 56 22" materialize>
  <div style="padding: 28px 20px 28px 84px">Playback</div>
</lg-panel>
<lg-popover liquid-bridge materialize>
  <button slot="trigger" type="button">Options</button>
  <lg-switch checked>Repeat</lg-switch>
  <button type="button" data-lg-close>Done</button>
</lg-popover>
```

- Add `liquid-bridge` to `lg-popover`, `lg-menu`, `lg-select` or `lg-split-button` for a temporary glass connection across a short vertical gap. The decoration ignores pointer input and disappears when the page scrolls. Browsers without the Popover API skip the connector.
- Add `materialize` to a panel, popover, sheet or dialog for a reversible glass and content transition. Call `panel.reveal(false)` and `panel.reveal()` to hide and restore an existing panel. Reduced motion skips the transition.
- With `lg-sheet`, `fade-from="1"` starts dimming as the sheet moves from its first stop to its second. Stops are zero-indexed. `scroll-lock` sets the delay in milliseconds after touch scrolling (default 100). With `dismissible="false"`, provide a visible `data-lg-close` button. Escape, backdrop clicks and pulling down will leave the sheet open.
- Long-press the Back button in `lg-nav-stack` or use Alt+ArrowDown to select an ancestor. Call `popTo(key)` to return to it directly. On `lg-transform-box`, enable `snap-edges="6"` for a six-pixel threshold or `snap-angle="15"` for fifteen-degree steps. Shift bypasses snapping while dragging.
- Set `lighting`, `refraction`, `blur` or `quality` directly on a mounted glass surface to update it. Automatic ink accounts for visibility and the brightness, contrast and grayscale filters on selected layers. Offscreen surfaces defer map encoding until they approach the viewport.

## Backgrounds, motion and rendering cost

- Keep one owner for each drag. A swipe inside a carousel leaves the carousel on its current page. When a full swipe is enabled, the highlighted action is the action that can run. Disabling or removing that action cancels the commit. Keep full swipe off for destructive actions.
- Escape cancels active reordering or dismisses the innermost open panel first. When an edit menu and a magnifier target the same selection, the magnifier follows a drag and the menu appears after release.
- Add `strict` to `lg-slide-confirm` to cancel if a drag leaves the track. Add `sweep` to `lg-action-button`, `lg-slide-confirm` or `lg-pull-refresh` for one local highlight on success. Both attributes are opt-in. Reduced motion suppresses the sweep.
- Tune `depth`, `dispersion` and `specular-secondary` on glass surfaces from 0 to 1. The JavaScript options are `depth`, `dispersion` and `specularSecondary` (defaults 0, 0, 0.4). The WebGL option `reflection` mixes bright surroundings into dark rims. It defaults to 0 and is skipped at low quality.
- Use `glass.flush()` after a same-size change to the CSS `cornerFrame`. Setting `lightAngle` or `specularSecondary` at creation prepares the reusable lighting map up front. Otherwise the first dynamic change can allocate it. Later direction changes reuse the map.
- WebGL tracks decoded video frames where supported. Lens-only motion reuses the current texture. Automatic quality considers active rendering pressure, then restores the full resolution after settling. The optional renderer stays separate from the component bundle.

- With an explicit image backdrop, `tone="auto"` samples brightness, contrast, highlights and fine detail to select ink and extra blur. Unreadable cross-origin photos retain the fallback tint. Class, inline style, load and size changes on the source update attached copies. For ancestor theme changes or external animation, import `invalidateBackdrop` from the components entry and call it with the source element.
- Use `backdrop-layers="#photo, #texture"` for aligned image and CSS background layers, in document order. Set this on the glass host. Automatic ink samples readable images and solid colours in layer order with opacity. CSS gradients render in the copy but are omitted from the brightness estimate. Changing the source selectors or removing automatic tone updates live surfaces. For a live canvas or video, use the separate WebGL renderer.
- Add `lighting="ambient"` for a rim highlight or `lighting="dynamic"` to follow pointer motion on a glass surface. The directional effect respects reduced motion. Set `quality="auto"` on a surface for adaptive SVG map resolution, `low` for a fixed lower resolution, or `high` for normal resolution. Glass groups default to auto. An explicit map scale overrides automatic sampling.
- Glass groups follow CSS transforms as they animate. For a programmatic animation call `group.track(child.animate(keyframes, timing))`. Call `refresh()` after custom layout changes. Tracking follows two-dimensional affine transforms, including rotation and scale. Perspective transforms are outside this model. Paused offscreen groups synchronize when they approach the viewport.
- Set `drag-select` on a toolbar or context menu to preview actions and release over one to activate it. Set `edge-blur` on a scroll area to add progressive blur to the existing fade. Adjust it with `--lg-edge-blur`.


## Numbers, navigation and grouping

```html
<lg-counter id="total" value="999" digits="0" label="Downloads"></lg-counter>
<lg-badge value="128" max="99" label="Unread" hide-zero></lg-badge>
<lg-toolbar label="Editor" expand-label="More tools">
  <button value="edit">Edit</button>
  <button data-extra value="save">Save</button>
</lg-toolbar>
<lg-sidebar label="Library" value="all">
  <button value="all">All files</button>
  <button value="starred">Starred</button>
</lg-sidebar>
<lg-speed-dial label="Create" fixed>
  <button value="note">Note</button>
  <button value="folder">Folder</button>
</lg-speed-dial>
<lg-glass-group gap="8" merge-distance="16">
  <button type="button">Day</button>
  <button type="button">Week</button>
</lg-glass-group>
```

- Set `value` on either number component. The counter also accepts `increment(by)` with a default step of 1. Formatting uses `lang` and `digits`. A capped badge announces the full count. For a text badge, supply text inside the element and omit `value`. Use `dot` with a descriptive `label` for a status indicator.
- Toolbars and speed dials accept buttons or links. Listen for `select` and read `event.detail.item` and `event.detail.value`. Set `fixed` for floating placement. A toolbar reveals `data-extra` actions when `expanded` is set. A dial accepts a custom `<button slot="trigger">` and exposes `show()`, `close()` and `toggle()`.
- The sidebar updates `value` and emits `change` on selection. Set `collapsed` to show only icons. Add an SVG, image or element with `slot="icon"` to each item, or let the first letter serve as its icon. Use `--lg-sidebar-height` and `--lg-sidebar-width` to size it.
- A glass group draws one shared surface behind its direct children. Direct `lg-button` and `lg-chip` children automatically reuse that surface. Keep other child backgrounds transparent to reveal it. Set `gap` and `merge-distance` in CSS pixels. A merge distance of zero disables blending. Resizing and adding or removing children update the outline automatically. Call `refresh()` after moving children with custom transforms.


## Selection, time and feedback

```html
<form>
  <lg-checkbox select-all="places">All</lg-checkbox>
  <lg-checkbox name="places" value="city" checked>City</lg-checkbox>
  <lg-checkbox name="places" value="sea">Sea</lg-checkbox>

  <lg-radio-group name="period" label="Period" value="week" required>
    <option value="day">Day</option>
    <option value="week">Week</option>
  </lg-radio-group>

  <lg-range-slider name="price" value="20" end="75" step="5"
    start-label="Minimum" end-label="Maximum" show-value></lg-range-slider>
  <lg-timepicker name="meeting" label="Time" value="09:30"
    min="08:00" max="18:00"></lg-timepicker>
</form>

<lg-tooltip>
  <button type="button" slot="trigger">Details</button>
  File size and modification date
</lg-tooltip>
<lg-spinner label="Loading" size="48"></lg-spinner>
```

- Set a checkbox’s `checked` and `indeterminate` properties independently. A master with `select-all="places"` follows enabled checkboxes named `places` in the same form or parent. The master can remain unnamed. Read the checked values with `FormData.getAll('places')`.
- Supply one `option` per radio choice. Set `value` on the group or mark an option `selected`. The selection lens follows long labels across multiple lines. Arrow keys skip disabled options. Home and End jump to the first and last available choices.
- Read and write the range slider’s `values` pair. The endpoints default to the minimum and maximum. Both submit under the same name. Even when the two lenses merge, the handles remain independently focusable.
- The time picker accepts 24-hour `HH:mm` values within a single day. It starts at the minimum or `00:00` when no value is supplied. Set `hour-label` and `minute-label` to override localized headings. Drag, scroll, tap, use arrow keys or type digits to adjust the wheels.
- A tooltip uses a slotted trigger or an external CSS selector such as `trigger="#details"`. Set `delay` in milliseconds for pointer hover. Keyboard focus shows the hint immediately. Long press shows it until release. Escape dismisses it. Use a popover for interactive content.
- Set the spinner’s `label` to describe the pending task. Set its size in pixels with `size` or use `--lg-spinner-size`. The highlight stays still when reduced motion is enabled. Use `lg-progress` for measurable progress.


## Scroll areas, context menus and numeric controls

```html
<lg-scroll-area label="Documents">
  <lg-context-menu label="Document actions">
    <button slot="trigger">Report</button>
    <button value="rename">Rename</button>
    <button value="duplicate">Duplicate</button>
  </lg-context-menu>
</lg-scroll-area>
<lg-stepper label="Quantity" name="quantity" min="0" max="10" step="0.5" value="2"></lg-stepper>
<lg-progress label="Export" max="100" value="60"></lg-progress>
```

- `lg-scroll-area` keeps native scrolling and fades only edges that hide more content. Set `--lg-scroll-height`, `--lg-fade-top` and `--lg-fade-bottom`. Call `refresh()` after layout changes that leave the observed boxes unchanged.
- Use right-click, a long press or Shift+F10 on the trigger to open `lg-context-menu`. Use `trigger="#target"` for an external anchor or call `showAt(clientX, clientY)`. The `select` event contains `detail.item` and `detail.value`. Escape restores focus. Text fields keep their native context menus.
- `lg-stepper` uses a native number input. Hold a button to repeat, type a value or use the arrow keys. Set `increase-label` and `decrease-label` for translated button names.
- `lg-progress` has a native progress element with a default maximum of 1. Omit `value` or set the property to `null` for an indeterminate task. Add `progress` to `lg-action-button` to show the bar while pending, or pass a fraction as the `progress` option to `toast()`.

## Optional interactions

Set the mode attributes in the initial markup. Existing single-value controls keep their defaults.

- Add `range value="20" end="80" step="5" show-value` to `lg-slider`. Give the handles separate `start-label` and `end-label` attributes. Read or set `values` as a pair. Use `FormData.getAll(name)` to read both values.
- Add `mode="month"` to `lg-datepicker` for `YYYY-MM` values. Add `time="09:30" time-name="meeting"` for hour and minute wheels and separate time submission. Type digits into a focused wheel in the displayed column order.
- Add `loop` to `lg-carousel` to wrap at the ends. Horizontal trackpad gestures change slides. Vertical gestures still scroll the page.
- Add `collapse-on-scroll` to `lg-tabbar` to follow the window, or pass a scroll container selector. Reversing direction or focusing the bar expands it.
- Append native options or call `setOptions(items)` on `lg-search` and `lg-select`. Items can be strings, option nodes or objects with `value`, `label`, `disabled`, `selected` and `scope`. Add `searchable` and/or `multiple` to a select. Read `values` for all selected values.
- Assign `search.provider` to load suggestions on demand. The provider receives the current query, scope and abort signal. It should return an array or a promise of one. The list drops stale responses and emits `loaderror` for failed requests.
- A sheet snaps using drag distance and release speed. Start a downward pull at the top of the content to move the sheet. A popover can reverse its closing animation if reopened.
- Each toast region shows three notifications before queuing more. Expand the queue with the count button. Hover and focus pause the timer. Swipe sideways or press Escape to dismiss. Use an action button to offer undo.

```js
const search = document.querySelector('lg-search');
search.provider = async (query, { signal, scope }) => {
  const params = new URLSearchParams({ query, scope });
  const response = await fetch('/suggestions?' + params, { signal });
  if (!response.ok) throw new Error(response.statusText);
  return response.json();
};
```


## WebGL

Use the [WebGL renderer](https://liquidglass.dev/docs/#webgl) for video and canvas content. Match the output canvas’s aspect ratio to the source to avoid stretching.

Use `renderer.start()` to redraw on lens, video or size changes. Static scenes sleep between updates. Pass `{ continuous: true }` at creation for a continuous visible loop or use `renderer.render()` for a single frame. After redrawing the source canvas, call `renderer.markSourceDirty()` before the next frame. Use `renderer.setSource(next)` to replace the source and `renderer.destroy()` to release resources.

Source transparency is preserved by default. Set `opaque: true` on a lens to force an opaque interior. During extended WebGL context loss the renderer attempts to show a still of the source until it can rebuild its textures. This requires a readable source and permission for blob images. Listen for `webglrestoreerror` on the canvas if rebuilding fails.

Set `blur` in CSS pixels for uniform frost. Add `blurGradient: 'top'` or `'bottom'` for a stronger blur at that edge. The renderer's `quality` option defaults to `'high'`. Use `'low'` for a smaller sampling kernel and at most 1× pixel density, or `'auto'` for frame-time adaptation during `start()`.

With two or more lenses, a positive `mergeDistance` in CSS pixels joins their superellipse contours, using the first lens’s optical settings. Call `renderer.setMergeDistance(0)` to return to independent maps. For the previous two-lens threshold, halve the old WebGL distance. Use `squircle: true` on independent lenses for consistent corners. The [WebGL demo](https://liquidglass.dev/docs/#webgl) loads only when requested.

## Does it work in Safari and Firefox?

Controls, lenses and glass over a specified image support refraction in Chrome, Edge, Safari and Firefox. Without a specified backdrop, the library uses `backdrop-filter` to refract page content in Chromium and applies a frosted blur in other engines. Keep filtered areas small to avoid visible tiles when WebKit reaches its filter input size limit.

[`lg-panel`](https://liquidglass.dev/docs/#panel) applies a 2 px blur by default in refraction mode. Set `blur="0"` to disable it. Without a marked backdrop, Safari and Firefox use `--lg-fallback`. Set it to `none` to turn off that filter. Adjust the tint separately with `--lg-tint`.

## Codex and Claude Code

The [liquid-glass-web skill](skill/liquid-glass-web/SKILL.md) includes component examples, browser-specific rendering notes and macOS scripts for taking screenshots in Chrome, system WebKit and Firefox. Review the [installer](install-skill.sh) before running it, or copy the skill directory into your agent’s skills folder.

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

Try asking your agent to “add a glass navbar over the hero image and verify that the links still work with a keyboard.”

## Development

The default tests run in Playwright Chromium. With local Chrome and the Playwright WebKit and Firefox binaries installed, run `npm run test:browsers` to repeat the interaction, sampling, rendering and collection suites across all three engines.

```sh
npm ci
npx playwright install chromium
npm run build
npm test
python3 skill/liquid-glass-web/scripts/serve.py . 4180
```

Open [the local site](http://localhost:4180/) or try `/zh-CN/`, `/zh-TW/` or `/ja-JP/docs/`. Edit the English HTML, shared templates in `scripts/partials/`, translations in `assets/locales/` and search metadata in `scripts/languages.mjs`. Edit the English README directly. The translated guides in `readme/` are generated from `scripts/guides.mjs`, `scripts/readme.mjs` and the site translations. Run `npm run build` to regenerate the pages, guides and sitemap, then `npm run check:build` to check for stale output.

After editing the library, run `scripts/sync-skill.sh` to update the skill’s copies. Run `npm run check:sync` and `npm run check:types` before submitting a change.

## Credits and license

Code is licensed under [MIT](LICENSE). This independent implementation draws on the displacement-map technique described by Aave Labs in [Building Glass for the Web](https://aave.com/design/building-glass-for-the-web). Icons come from [Lucide](https://lucide.dev) (ISC). The demo wallpapers belong to their respective owners and are excluded from the code license.
