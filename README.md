# Liquid Glass for the Web

**English** · [简体中文](readme/zh.md) · [繁體中文](readme/zh-TW.md) · [日本語](readme/ja.md) · [한국어](readme/ko.md) · [Español](readme/es.md) · [Français](readme/fr.md) · [Deutsch](readme/de.md) · [Português](readme/pt.md) · [Italiano](readme/it.md)

**Liquid Glass** is a dependency-free JavaScript library for building refractive interfaces with 11 Web Components. Drag a lens across text, press a switch, or open a menu over a photo. The glass bends the pixels underneath as it moves.

[Live demos](https://liquidglass.dev/#components) · [Tune a lens](https://liquidglass.dev/#playground) · [Installation](https://liquidglass.dev/docs/#install) · [API reference](https://liquidglass.dev/docs/#api) · [Agent skill](skill/liquid-glass-web/SKILL.md)

[![A glass lens refracts lettering and a snow-covered ridge](images/alpine-social.jpg)](https://liquidglass.dev/)

## Try it in HTML

Save this as an HTML file and open it in a browser. Press and hold the switch to see the glass thumb refract the track.

```html
<!doctype html>
<meta charset="utf-8">
<title>Liquid Glass controls</title>
<script type="module" src="https://liquidglass.dev/lib/components.min.js"></script>

<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="Volume"></lg-slider>
<lg-segmented value="week">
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
| Render glass on video or canvas | Use [`glass-webgl.js`](lib/glass-webgl.js) with the engine |

Choose one component entry point per page. The hosted URLs follow the deployed build. To pin a production build, self-host the files from a specific commit. Each module ships with TypeScript declarations. In server-rendered apps, load the module on the client.

## Glass over a photo

Set `data-lg-backdrop="img"` on the container so the navbar can sample an aligned copy of the image. Use an empty `data-lg-backdrop` attribute to sample the container’s CSS background.

```html
<style>
  .hero { position: relative; padding: 3rem; }
  .hero > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
</style>
<div class="hero" data-lg-backdrop="img">
  <img src="photo.jpg" alt="">
  <lg-navbar>
    <a href="/" aria-current="page">Home</a>
    <a href="/docs/">Docs</a>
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

The engine computes a displacement map from the lens shape. An SVG `feDisplacementMap` filter moves pixels near the rim while keeping text outside the lens selectable. Moving a lens shifts the filter region. Changing its shape can require a new map.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js'

const card = document.querySelector('.hero')
const lens = createGlass(card, { x: 40, y: 20, width: 160, height: 96, radius: 48 })
lens.update({ x: 120 })
card.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

For the [WebGL renderer](https://liquidglass.dev/docs/#webgl), call `markSourceDirty()` after drawing to a cached canvas. Use `setSource(next)` to replace the source, `render()` to draw a frame, and `destroy()` to release resources.

## Does it work in Safari and Firefox?

Controls, lens content and marked image backgrounds support refraction in Chrome, Edge, Safari and Firefox. Glass over arbitrary DOM behind an element uses a separate Chromium path. Other engines fall back to frosted blur for that case. Mark the backdrop explicitly when you need refraction across browsers.

## Codex and Claude Code

The [liquid-glass-web skill](skill/liquid-glass-web/SKILL.md) includes component patterns, browser-specific rendering notes and screenshot scripts for Chromium, WebKit and Firefox. Review the [installer](install-skill.sh) or copy the skill directory into your agent’s skills folder.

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

English lives at `/` and `/docs/`. Open `/zh-CN/`, `/zh-TW/` or `/ja-JP/docs/` to test a translation. Edit the English HTML, shared templates in `scripts/partials/`, translations in `assets/locales/`, and search metadata in `scripts/languages.mjs`. Rebuild to generate the localized pages, README guides, sitemap and machine-readable guides. Run `npm run check:build` to catch stale output.

After editing the library, run `scripts/sync-skill.sh` to update the skill’s copies. Run `npm run check:sync` and `npm run check:types` before submitting a change.

## Credits and license

Code is licensed under [MIT](LICENSE). This independent implementation draws on the displacement-map technique described by Aave Labs in [Building Glass for the Web](https://aave.com/design/building-glass-for-the-web). Icons come from [Lucide](https://lucide.dev) (ISC). The demo wallpapers belong to their respective owners and are excluded from the code license.
