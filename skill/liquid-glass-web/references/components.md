# liquidglass.dev web components

`assets/components.js` (also hosted at `https://liquidglass.dev/lib/components.js`) defines 68 light-DOM custom elements on top of the engine. They need `liquid-glass.js` in the same directory. Styles are injected once; theme them with the `--lg-*` custom properties below. Full docs with live demos: https://liquidglass.dev/docs/.

Contents: loading · backdrops · theming · each element · optics attributes

## Loading

```html
<script type="module" src="https://liquidglass.dev/lib/components.js"></script>
<!-- or self-host: copy components.js and liquid-glass.js side by side -->
```

The module also re-exports `createGlass`, `createSpring`, `renderLensMap`, `engine`, `DEFAULTS`, and exports `toast`. React: import it in a client-side `useEffect`; Vue: set `compilerOptions.isCustomElement = (t) => t.startsWith('lg-')`.

## Backdrops (glass over images)

Button, panel, navbar, menu bar, menus, toast and dock refract what is behind them. Mark it:

```html
<div class="stage" data-lg-backdrop="img">      <!-- empty value = the container's own CSS background -->
  <img src="photo.jpg" alt="">
  <lg-panel radius="24">…</lg-panel>
</div>
<lg-button backdrop="#wallpaper">Continue</lg-button>   <!-- or point one element at a selector -->
```

With a marked backdrop every engine refracts (an aligned copy is bent). With none, Chromium refracts via `backdrop-filter` and WebKit/Gecko fall back to `--lg-fallback` (frosted blur). The copy follows scroll/resize and `transform: translate()`; don't scale glass with `transform: scale()`.

### Interaction and overlays

- Dragging a segmented control or navbar previews a selection. Releasing commits it. Buttons, panels and navbars can set `tone="auto"` over a readable image.
- Set `lg-action-button.action` or `lg-slide-confirm.action` to a function accepting an AbortSignal and returning the operation's promise. Alternatively listen for `action` or `confirm` and register the promise via `event.detail.waitUntil()`. Use `pending-label`, `success-label`, `error-label` and `reset-after` (milliseconds). Call `reset()` to cancel or retry. The slider accepts Enter and Space.
- Put a native button with `slot="trigger"` and a close button with `data-lg-close` inside `lg-sheet` or `lg-popover`. Both provide `show()`, `close()` and `open`. Sheet heights are viewport fractions, e.g. `snap-points="0.4 0.8"`. Use `snapTo(1)` to expand.
- The optional WebGL renderer accepts `quality: 'auto'` and `mergeDistance` for two or more lenses. Set `blurGradient: 'top'` or `'bottom'` on a lens to taper its blur.

### Fields and bottom navigation

- Use `<lg-input label="Project" name="project" required></lg-input>` for a clearable field. Set `value` or call `clear()`. Fields expose their native `control`, participate in forms and emit native input and change events.
- Put `<option data-scope="Places">City</option>` inside `lg-search` to enable local scoped suggestions. Listen for `scopechange` and `pick`. Set `clear-label`, `scope-label`, `all-label` and `empty-label` to translate the controls.
- Use `lg-select` with direct native options for one or more choices. Both list controls support `show()`, `close()`, `open` and keyboard navigation.
- Use `lg-dialog` for a centered modal with a slotted trigger. A nested `form method="dialog"` sets `returnValue` before the host fires `close`.
- Put native links or buttons in `lg-tabbar`, with `aria-current="page"` on the initial destination. Read `value` on `change`. Use `fixed` to pin it above the bottom safe area.

### Dates, carousels and accordions

- `<lg-datepicker name="date" label="Date" value="2028-02-29"></lg-datepicker>` shows localized Gregorian wheels backed by a native date input. Use ISO dates for value, min and max. Listen for input and change.
- Give `lg-carousel` one child per slide. Use zero-based `index`, `goTo(i)`, `previous()` and `next()`. Provide a label and localized previous-label and next-label. Refraction applies to the stationary viewport.
- Use direct `details` children with `summary` headings in `lg-accordion`. Add multiple for independent sections. Read openIndices and call open(i), close(i) or toggle(i). A change event reports detail.index and detail.expanded.

### Media controls, notifications and precision dials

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

### Verification codes, split buttons and content tabs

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

### Viewing photos, editing objects and linking controls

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

### Split layouts, colour choices and local navigation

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

### Tags, calendars, nested menus and bulk selection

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

### Transitions and guidance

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

### Lists, navigation and editing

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

### List actions and input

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

### Glass cutouts and popup motion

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

### Backgrounds, motion and rendering cost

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


### Numbers, navigation and grouping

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


### Selection, time and feedback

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


### Scroll areas, context menus and numeric controls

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

### Optional interactions

Set the mode attributes in the initial markup. Existing single-value controls keep their defaults.

- Add `range value="20" end="80" step="5" show-value` to `lg-slider`. Give the handles separate `start-label` and `end-label` attributes. Read or set `values` as a pair. Use `FormData.getAll(name)` to read both values.
- Add `mode="month"` to `lg-datepicker` for `YYYY-MM` values. Add `time="09:30" time-name="meeting"` for hour and minute wheels and separate time submission. Type digits into a focused wheel in the displayed column order.
- Add `loop` to `lg-carousel` to wrap at the ends. Horizontal trackpad gestures change slides. Vertical gestures still scroll the page.
- Add `collapse-on-scroll` to `lg-tabbar` to follow the window, or pass a scroll container selector. Reversing direction or focusing the bar expands it.
- Append native options or call `setOptions(items)` on `lg-search` and `lg-select`. Items can be strings, option nodes or objects with `value`, `label`, `disabled`, `selected` and `scope`. Add `searchable` and/or `multiple` to a select. Read `values` for all selected values.
- Assign `search.provider` to load suggestions on demand. The provider receives the current query, scope and abort signal. It should return an array or a promise of one. The list drops stale responses and emits `loaderror` for failed requests.
- A sheet snaps using drag distance and release speed. Start a downward pull at the top of the content to move the sheet. A popover can reverse its closing animation if reopened.
- Each toast region shows three notifications before queuing more. Expand the queue with the count button. Hover and focus pause the timer. Swipe sideways or press Escape to dismiss. Use an action button to offer undo.

## Theming

Continuous corners use the `soft` preset by default. The small controls (`lg-switch`, `lg-slider`, `lg-segmented`, `lg-button`, `lg-action-button`, `lg-search`) use CSS superellipse K = 1.16. Navigation and tools (`lg-navbar`, `lg-tabbar`, `lg-tabs`, `lg-toolbar`, `lg-dock`) use 1.34. A floating `lg-panel` uses 1.46. The library coordinates optical and decorative layers and uses a polygon fallback where native corner shapes are unavailable.

Another 50 components use these curves on selected parts. For example, `lg-sheet` softens the top corners and `lg-split-button` keeps its divider straight. In all, 62 of the 68 components support both presets.

- `lg-page-control` — Frame around the page markers and page count
- `lg-pull-refresh` — List panel and refresh button
- `lg-morph` — Button when closed and toolbar when open
- `lg-counter` — Frame around the rolling digits
- `lg-progress` — Track and fill, including short fills
- `lg-badge` — Number badge only. The dot keeps its shape.
- `lg-pin-input` — Digit cells and the moving focus indicator
- `lg-spotlight` — Guide panel and close button. The cutout follows the target.
- `lg-text-magnifier` — Lens frame and the magnified text area
- `lg-transform-box` — Outer panel and viewport. The selection frame and handles keep their shape.

6 components that keep their original shape · `lg-checkbox`, `lg-dial`, `lg-glass-group`, `lg-lens`, `lg-scroll-area`, `lg-spinner`.

Set `data-lg-shape="classic"` on a component, container or document root to keep the previous outline. Set `data-lg-shape="soft"` on a descendant to opt it back in. A live attribute change also updates the optical maps. Leave off the standalone `radius` override to use the preset.

```html
<section data-lg-shape="classic">
  <lg-switch checked>Wi-Fi</lg-switch>
  <lg-button data-lg-shape="soft">Connect</lg-button>
</section>
```

| Property | Default | Used for |
|---|---|---|
| `--lg-accent` | #0a84ff | slider fill, selected labels, menu highlight |
| `--lg-on` | #075ce5 | switch track when on |
| `--lg-surface` | #ffffff | colour behind a control; `transparent` on glass or photos (chroma then turns off) |
| `--lg-track`, `--lg-track-off` | #e5e7eb, #d1d5db | slider/segmented track, switch off |
| `--lg-tint` | rgb(255 255 255 / .14) | colour over glass; use a dark tint (e.g. rgb(17 24 39 / .32)) under white text |
| `--lg-tint-strong` | rgb(255 255 255 / .5) | tint for `tone="light"` |
| `--lg-indicator` | rgb(255 255 255 / .6) | navbar selection pill |
| `--lg-text`, `--lg-on-glass` | #111827, #fff | text on light / dark glass |
| `--lg-shadow-1`, `--lg-shadow-2` | — | thumb and glass shadows |
| `--lg-fallback` | blur(16px) saturate(1.6) | backdrop-filter where refraction is impossible |
| `--lg-toast-top` | 16px | toast offset from the top of its container |

## Elements

**`<lg-switch checked disabled name value aria-label>Label</lg-switch>`** — native checkbox; thumb is solid white at rest and turns to glass while pressed. `checked` property; bubbling `change` from the input.

**`<lg-slider min max step value name label disabled>`** — native range input; gentle bend so the fill reads as a value. `value` property (number); `input`/`change` bubble.

**`<lg-segmented value label>` with `<button value>` children** — radio group, glass indicator springs between options, arrow keys move it. `value` property, `change` event (`detail.value`, `detail.index`), `refresh()` after relabelling.

**`<lg-button tone="clear|tinted|light" href target type disabled radius backdrop>`** — glass capsule that squishes on press; `href` renders a link.

**`<lg-panel tone="light" radius backdrop>`** — frosted card (default blur 2; `blur="0"` for clear glass). Controls inside it should use `--lg-surface: transparent`.

**`<lg-navbar tone="light">` with `<a>` or `<button>` children** — glass capsule; indicator follows the pointer and rests on `aria-current="page"`. `setCurrent(i)`, `refresh()`.

**`<lg-menubar>` with `<lg-menu label="File">` children** — floating glass-rod bar; menus open as frosted panels with a sliding glass highlight. Items are `<button>` (optional `data-shortcut`, `value`) and `<hr>`. `select` event on `lg-menu` (bubbles; `detail.item`, `detail.value`); `show()`, `close()`; arrow keys, Enter, Escape.

**`toast(message, { icon, duration, container, tone, backdrop })`** — drops in on a spring and stretches as it lands; polite live region. `icon`: `check | info | alert | bell | '<svg…>' | null`; `duration` ms (0 = sticky; click dismisses); `container` defaults to `document.body` (fixed). Returns `{ close(), element }`.

**`<lg-dock>` with icon `<button>` children** — glass shelf; a magnifying dome lens follows the pointer or keyboard focus.

**`<lg-lens width height size radius x y>` wrapping content** — lens follows the pointer, rests at `x`/`y` (%). Content needs an opaque background. `configure({ width, height, radius, refraction, … })`, `moveTo(x, y)`.

## Optics attributes

Every glass element accepts `refraction`, `bezel`, `curvature`, `ior`, `chroma`, `blur`, `specular`, `specular-width`, `light-angle` to override its defaults (meaning in optics.md).
