# Liquid Glass for the Web

[English](../README.md) · **简体中文** · [繁體中文](zh-TW.md) · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

用 15 个零依赖的 Web 组件为网页添加液态玻璃菜单、开关和透镜。在线调整折射、模糊和高光，实时预览效果，复制生成的 HTML 或分享设置链接。

[首页](https://liquidglass.dev/zh-CN/) · [组件展示](https://liquidglass.dev/zh-CN/#components) · [调参](https://liquidglass.dev/zh-CN/#playground) · [文档](https://liquidglass.dev/zh-CN/docs/) · [核心 API](https://liquidglass.dev/zh-CN/docs/#api) · [AI 编程助手技能](../skill/liquid-glass-web/SKILL.md)

[![演示中的玻璃透镜让 Glass 字样和雪山轮廓看起来发生了弯曲。](../images/alpine-social.jpg)](https://liquidglass.dev/zh-CN/)

## 安装

将下面的代码保存为 HTML 文件，用浏览器打开。按住开关，白色滑钮就会放大并变成玻璃透镜，折射下方的轨道。

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>Liquid Glass</title>
<script type="module" src="https://liquidglass.dev/lib/components.min.js?v=controls-1"></script>

<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="音量"></lg-slider>
<lg-segmented value="week" label="时间范围">
  <button value="day">日</button>
  <button value="week">周</button>
</lg-segmented>
```

[调整玻璃效果](https://liquidglass.dev/zh-CN/#playground) — 调整透镜参数后，可以复制 HTML 并换成自己的图片，也可以用链接分享当前设置。

## 如何选择引入的文件

每页只需引入一次，可选压缩版 `components.min.js` 或未压缩版 `components.js`。两者都会自动启用所有 `lg-*` 元素。

自托管只需下载 [components.min.js](../lib/components.min.js)，其中已包含折射引擎。若使用未压缩的源码，请将 [liquid-glass.js](../lib/liquid-glass.js) 和 [components.js](../lib/components.js) 放在同一目录，再引入 `components.js`。本站托管的文件支持跨域导入。

官网托管的文件会随部署更新。要固定版本，请自行托管某次提交中的文件。如果应用使用服务端渲染，请在客户端加载组件。

查看 TypeScript 类型声明：[组件](../lib/components.d.ts)、[核心 API](../lib/liquid-glass.d.ts) 和 [WebGL 渲染器](../lib/glass-webgl.d.ts)。

## 在图片上叠加玻璃效果

按钮、面板、导航栏、菜单、轻提示和 Dock 都可以折射背景。请在外层容器上设置 `data-lg-backdrop`。留空时使用容器的 CSS 背景，填入选择器时使用容器内匹配的图片。也可以在单个组件上用 `backdrop` 直接指定图片选择器。

将这段代码添加到第一个示例下方，把 `photo.jpg` 换成自己的图片地址。

```html
<style>
  .hero { position: relative; padding: 3rem; }
  .hero > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
</style>
<div class="hero" data-lg-backdrop="img">
  <img src="photo.jpg" alt="">
  <lg-navbar>
    <a href="https://liquidglass.dev/zh-CN/" aria-current="page">首页</a>
    <a href="https://liquidglass.dev/zh-CN/docs/">文档</a>
  </lg-navbar>
</div>
```

![雪山背景上的玻璃菜单栏、展开的“编辑”菜单和 Dock](../.github/menubar.jpg)

## 组件

- [`lg-switch`](https://liquidglass.dev/zh-CN/docs/#switch) — 开关基于原生复选框实现。滑钮静止时为纯白色，按住开关时会变成透明玻璃，呈现下方轨道的折射效果。
- [`lg-slider`](https://liquidglass.dev/zh-CN/docs/#slider) — 滑块使用原生范围输入控件。按住时，玻璃滑钮会轻微折射下方的轨道，仍能看清填充部分的边界。
- [`lg-segmented`](https://liquidglass.dev/zh-CN/docs/#segmented) — 分段控件是一组单选按钮。标示选中项的玻璃透镜在选项间弹性滑动，移动越快，拉伸越明显。可用方向键切换选项。
- [`lg-button`](https://liquidglass.dev/zh-CN/docs/#button) — 胶囊形玻璃按钮，按下时会轻微变形。设置 `href` 后，组件会渲染为链接。
- [`lg-action-button`](https://liquidglass.dev/zh-CN/docs/#action-button) — 点击后，箭头会融入按钮。示例模拟保存过程，完成后自动复位。
- [`lg-slide-confirm`](https://liquidglass.dev/zh-CN/docs/#slide-confirm) — 从箭头拖至末端并松手确认，中途松手取消。也可用回车键或空格键确认。
- [`lg-sheet`](https://liquidglass.dev/zh-CN/docs/#sheet) — 拖动顶部横条或按上下方向键切换高度。向下拖动或按 Esc 关闭。
- [`lg-popover`](https://liquidglass.dev/zh-CN/docs/#popover) — 弹层从按钮处展开，下方空间不足时改为向上展开。点击外部或按 Esc 关闭。
- [`lg-panel`](https://liquidglass.dev/zh-CN/docs/#panel) — 磨砂玻璃面板可容纳任意内容。建议为面板内的控件设置 `--lg-surface: transparent`。
- [`lg-navbar`](https://liquidglass.dev/zh-CN/docs/#navbar) — 导航栏由链接或按钮组成。玻璃指示器跟随指针移动，指针离开后回到当前项（`aria-current="page"`）。
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/zh-CN/docs/#menubar) — 菜单栏中的菜单以磨砂玻璃面板展开，高亮区域在菜单项之间滑动。可用方向键、Enter 和 Esc 操作。
- [`lg-toast` / `toast()`](https://liquidglass.dev/zh-CN/docs/#toast) — 轻提示从顶部滑入，带有弹性拉伸效果，默认会自动消失。提示区域设置了 `aria-live="polite"`，屏幕阅读器会在当前内容朗读完后播报提示。
- [`lg-dock`](https://liquidglass.dev/zh-CN/docs/#dock) — Dock 是放置图标按钮的玻璃工具栏。放大镜随指针或键盘焦点在图标间移动。
- [`lg-lens`](https://liquidglass.dev/zh-CN/docs/#lens) — 用此元素包裹需要折射的内容，透镜会跟随指针移动。透镜外保留原始 DOM，文字仍可选中，链接仍可点击。请为内容设置不透明背景。

[光学属性](https://liquidglass.dev/zh-CN/docs/#optics) · [主题设置](https://liquidglass.dev/zh-CN/docs/#theming) · [无障碍](https://liquidglass.dev/zh-CN/docs/#a11y)

## 核心 API

组件通过 CSS 的 `filter` 属性应用 SVG 滤镜。滤镜中的 `feDisplacementMap` 根据位移贴图移动像素。

`createGlass(element, options)` 为指定元素添加透镜，通过移动元素自身的像素模拟折射。移动透镜时会复用位移贴图。更改透镜形状或光学参数时可能需要生成新贴图。

在图片示例后添加一对 `<script type="module">` 和 `</script>` 标签，将下面的代码放在标签之间。透镜会移到 `x = 120` 的位置。双击图片即可移除透镜。

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js?v=controls-1'

const photo = document.querySelector('.hero > img')
const lens = createGlass(photo, { x: 40, y: 20, width: 160, height: 96, radius: 48 })
lens.update({ x: 120 })
photo.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

- `mapWidth`, `mapHeight` — 缓存贴图的宽度和高度，单位为 CSS 像素。两者默认为 0，分别跟随透镜的宽度和高度。固定贴图尺寸后，拉伸透镜时可以复用贴图。
- `mapRadius` — 缓存贴图的圆角半径，单位为 CSS 像素。默认值为 −1，表示跟随透镜的圆角半径。
- `mapScale` — 每个 CSS 像素对应的贴图像素数。默认值 0 表示按设备像素比自动设置，上限为 2。面积较大或边长较长时会进一步降低上限。

`renderLensMap(options, scale, encoding)` 返回 `{ canvas, width, height, scale }`。两个渲染器都使用 `canvas` 中的位移贴图。运行环境没有 `document` 时，画布为 `null`。`engine` 的值可能是 `blink`、`webkit`、`gecko` 或 `unknown`。

`scale` 默认为 1。将 `options.squircle` 设为 `true`，贴图的角部轮廓就会与四次超椭圆匹配。

第三个参数可省略，两个选项默认为 `false`。`opaque` 用不透明的中性灰填充透镜外部。`normalizedSpecular` 将归一化的高光写入蓝色通道，渲染器可直接调整高光强度，无需重新生成贴图。

## [WebGL](https://liquidglass.dev/zh-CN/docs/#webgl)

要对正在播放的 `<video>` 或画布内容应用折射效果，请使用 [glass-webgl.js](../lib/glass-webgl.js)。它使用与 SVG 渲染器相同的位移贴图，通过 WebGL 绘制透镜。请让输出画布与源画面的宽高比保持一致，避免画面拉伸。

将 `glass-webgl.js` 和 `liquid-glass.js` 放在同一目录，从前者导入 `createGlassRenderer`。调用 `renderer.start()` 连续渲染，或用 `renderer.render()` 绘制单帧。重绘源画布后，请在下一帧前调用 `renderer.markSourceDirty()`。用 `renderer.setSource(next)` 切换来源，用 `renderer.destroy()` 释放资源。

## 浏览器支持

在 Chrome、Edge 等基于 Chromium 的浏览器、macOS 和 iOS 上的 Safari 以及 Firefox 中，控件、透镜和指定了背景的玻璃组件都支持折射效果。

未指定背景时，组件在 Chromium 中通过 `backdrop-filter` 折射下方的页面内容，在其他浏览器中默认显示磨砂模糊效果。

请控制滤镜的作用范围。WebKit 对滤镜的输入尺寸有限制，区域过大时可能出现分块现象。

[`lg-panel`](https://liquidglass.dev/zh-CN/docs/#panel) — 折射模式下，默认模糊半径为 2 px，设置 `blur="0"` 可关闭模糊。未指定背景时，Safari 和 Firefox 使用 `--lg-fallback`，将它设为 `none` 可关闭备用滤镜。玻璃叠色由 `--lg-tint` 单独控制。

## AI 编程助手技能

仓库提供适用于 Claude Code 和 Codex 的 `liquid-glass-web` 技能，介绍折射原理、浏览器适配方法和组件用法。附带的 macOS 脚本可在 Chrome、WebKit 和 Firefox 中截图，便于对比渲染效果。安装脚本会检测本机的工具目录。

运行前请查看[安装脚本](../install-skill.sh)。也可以将[技能目录](../skill/liquid-glass-web)复制到编程助手的 `skills` 目录。

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

试着请助手在首屏图片上添加一个玻璃导航栏，并检查能否只用键盘选中并打开每个链接。

## 本地开发

```sh
npm ci
npx playwright install chromium
npm run build
npm test
python3 skill/liquid-glass-web/scripts/serve.py . 4180
```

[简体中文](http://localhost:4180/zh-CN/) · [文档](http://localhost:4180/zh-CN/docs/)

在 `assets/locales/` 修改网站译文，在 `scripts/languages.mjs` 修改搜索摘要。修改 README 译文请编辑 `scripts/readme.mjs`，调整模板请编辑 `scripts/guides.mjs`。运行 `npm run build` 重新生成页面和指南，再用 `npm run check:build` 检查生成的文件是否最新。

修改组件库后，运行 `scripts/sync-skill.sh` 同步技能目录中的副本。提交前运行 `npm run check:sync` 和 `npm run check:types`。

## 致谢与许可证

本库采用 [MIT](../LICENSE) 许可证。Aave Labs 在 [Building Glass for the Web](https://aave.com/design/building-glass-for-the-web) 一文中介绍了用位移贴图对实时 DOM 内容实现折射的方法。本库独立实现了这一效果。图标来自 [Lucide](https://lucide.dev) (ISC)。

演示壁纸的版权归各自权利人所有，不在代码的 MIT 许可范围内。
