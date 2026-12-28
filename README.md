# Liquid Glass for the Web

**English** · [简体中文](readme/zh.md) · [繁體中文](readme/zh-TW.md) · [日本語](readme/ja.md) · [한국어](readme/ko.md) · [Español](readme/es.md) · [Français](readme/fr.md) · [Deutsch](readme/de.md) · [Português](readme/pt.md) · [Italiano](readme/it.md)

**Liquid Glass** is a JavaScript library with 11 dependency-free Web Components. Move a lens over text, press a switch or open a menu over a photo to see how the glass refracts the content beneath it.

[Live demos](https://liquidglass.dev/#components) · [Tune a lens](https://liquidglass.dev/#playground) · [Installation](https://liquidglass.dev/docs/#install) · [API reference](https://liquidglass.dev/docs/#api) · [Agent skill](skill/liquid-glass-web/SKILL.md)

[![A glass lens refracts lettering and a snow-covered ridge](images/alpine-social.jpg)](https://liquidglass.dev/)

## Try it in HTML

Save this example as an HTML file and open it in a browser. Press and hold the switch. The white thumb expands into a glass lens that refracts the track beneath it.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Liquid Glass controls</title>
<script type="module" src="https://liquidglass.dev/lib/components.min.js"></script>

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
| Add all 11 components with a single script | [`components.min.js`](lib/components.min.js) includes the refraction engine |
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
| Form controls | [`lg-switch`](https://liquidglass.dev/docs/#switch), [`lg-slider`](https://liquidglass.dev/docs/#slider), [`lg-segmented`](https://liquidglass.dev/docs/#segmented) |
| Actions and surfaces | [`lg-button`](https://liquidglass.dev/docs/#button), [`lg-panel`](https://liquidglass.dev/docs/#panel), [`lg-toast` and `toast()`](https://liquidglass.dev/docs/#toast) |
| Navigation | [`lg-navbar`](https://liquidglass.dev/docs/#navbar), [`lg-menubar` and `lg-menu`](https://liquidglass.dev/docs/#menubar), [`lg-dock`](https://liquidglass.dev/docs/#dock) |
| Interactive magnification | [`lg-lens`](https://liquidglass.dev/docs/#lens) |

See [optical parameters](https://liquidglass.dev/docs/#optics), [CSS theme variables](https://liquidglass.dev/docs/#theming) and [accessibility](https://liquidglass.dev/docs/#a11y).

## How does refraction work?

The engine computes a displacement map from the lens shape. The SVG `feDisplacementMap` filter shifts the element’s own pixels to simulate refraction. Moving the lens reuses the map. Changing its shape or the width of the rim highlight can require a new one.

Run this code in a `<script type="module">` block after the photo example. It moves the lens to `x = 120`. Double-click the photo to remove the lens.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js'

const photo = document.querySelector('.hero > img')
const lens = createGlass(photo, { x: 40, y: 20, width: 160, height: 96, radius: 48 })
lens.update({ x: 120 })
photo.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

## WebGL

Use the [WebGL renderer](https://liquidglass.dev/docs/#webgl) for video and canvas content. Match the output canvas’s aspect ratio to the source to avoid stretching.

Use `renderer.start()` for continuous rendering or `renderer.render()` for a single frame. After redrawing the source canvas, call `renderer.markSourceDirty()` before the next frame. Use `renderer.setSource(next)` to replace the source and `renderer.destroy()` to release resources.

## Does it work in Safari and Firefox?

Controls, lenses and glass over a specified image support refraction in Chrome, Edge, Safari and Firefox. Without a specified backdrop, the library uses `backdrop-filter` to refract page content in Chromium and applies a frosted blur in other engines. Keep filtered areas small to avoid visible tiles when WebKit reaches its filter input size limit.

## Codex and Claude Code

The [liquid-glass-web skill](skill/liquid-glass-web/SKILL.md) includes component examples, browser-specific rendering notes and macOS scripts for taking screenshots in Chrome, system WebKit and Firefox. Review the [installer](install-skill.sh) before running it, or copy the skill directory into your agent’s skills folder.

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

Try asking your agent to “add a glass navbar over the hero image and verify that the links still work with a keyboard.”

## Development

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
