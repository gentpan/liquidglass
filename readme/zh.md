# Liquid Glass for the Web

[English](../README.md) · **简体中文** · [繁體中文](zh-TW.md) · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

用 11 个零依赖的 Web 组件为网页添加液态玻璃菜单、开关和透镜。在 Chrome、Safari 或 Firefox 中实时调整折射效果，复制生成的 HTML 即可使用。

[首页](https://liquidglass.dev/zh-CN/) · [调参](https://liquidglass.dev/zh-CN/#playground) · [文档](https://liquidglass.dev/zh-CN/docs/) · [核心 API](https://liquidglass.dev/zh-CN/docs/#api)

[![演示中的玻璃透镜让 Glass 字样和雪山轮廓看起来发生了弯曲。](../images/alpine-social.jpg)](https://liquidglass.dev/zh-CN/)

## 安装

每页只需引入一次，可选压缩版 `components.min.js` 或未压缩版 `components.js`。两者都会自动启用所有 `lg-*` 元素。

```html
<script type="module" src="https://liquidglass.dev/lib/components.min.js"></script>
<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="音量"></lg-slider>
```

## 在图片上叠加玻璃效果

按钮、面板、导航栏、菜单、轻提示和 Dock 都可以折射背景。请在外层容器上设置 `data-lg-backdrop`。留空时使用容器的 CSS 背景，填入选择器时使用容器内匹配的图片。也可以在单个组件上用 `backdrop` 直接指定图片选择器。

```html
<div data-lg-backdrop="img" style="position:relative;padding:2rem">
  <img src="photo.jpg" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
  <lg-navbar>
    <a href="/" aria-current="page">首页</a>
    <a href="/docs/">文档</a>
  </lg-navbar>
</div>
```

## 组件

- [`lg-switch`](https://liquidglass.dev/zh-CN/docs/#switch) — 开关基于原生复选框实现。滑钮静止时为纯白色，按住开关时会变成透明玻璃，呈现下方轨道的折射效果。
- [`lg-slider`](https://liquidglass.dev/zh-CN/docs/#slider) — 滑块基于原生范围输入控件实现。玻璃滑钮只对轨道的填充部分产生轻微折射，方便判断当前值。
- [`lg-segmented`](https://liquidglass.dev/zh-CN/docs/#segmented) — 分段控件是一组单选按钮。标示选中项的玻璃透镜在选项间弹性滑动，移动越快，拉伸越明显。可用方向键切换选项。
- [`lg-button`](https://liquidglass.dev/zh-CN/docs/#button) — 胶囊形玻璃按钮，按下时会轻微变形。设置 `href` 后，组件会渲染为链接。
- [`lg-panel`](https://liquidglass.dev/zh-CN/docs/#panel) — 磨砂玻璃面板可容纳任意内容。建议为面板内的控件设置 `--lg-surface: transparent`。
- [`lg-navbar`](https://liquidglass.dev/zh-CN/docs/#navbar) — 导航栏由链接或按钮组成。玻璃指示器跟随指针移动，指针离开后回到当前项（`aria-current="page"`）。
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/zh-CN/docs/#menubar) — 悬浮菜单栏中的菜单以磨砂玻璃面板展开，高亮效果随选中项滑动。可用方向键、回车键和 Esc 键操作菜单。
- [`lg-toast` / `toast()`](https://liquidglass.dev/zh-CN/docs/#toast) — 轻提示从顶部滑入，带有弹性拉伸效果，默认会自动消失。提示区域设置了 `aria-live="polite"`，屏幕阅读器会在当前内容朗读完后播报提示。
- [`lg-dock`](https://liquidglass.dev/zh-CN/docs/#dock) — Dock 是放置图标按钮的玻璃工具栏。放大镜随指针或键盘焦点在图标间移动。
- [`lg-lens`](https://liquidglass.dev/zh-CN/docs/#lens) — 用此元素包裹需要折射的内容，透镜会跟随指针移动。透镜外保留原始 DOM，文字仍可选中，链接仍可点击。请为内容设置不透明背景。

## 核心 API

`createGlass(element, options)` 为指定元素添加透镜，通过移动元素自身的像素模拟折射。移动透镜时会复用位移贴图。更改透镜形状或光学参数时可能需要生成新贴图。

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js'

const target = document.querySelector('[data-lg-backdrop]')
const lens = createGlass(target, { x: 24, y: 12, width: 120, height: 72, radius: 36 })
lens.update({ x: 96 })
target.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

[光学属性](https://liquidglass.dev/zh-CN/docs/#optics) · [主题设置](https://liquidglass.dev/zh-CN/docs/#theming) · [WebGL](https://liquidglass.dev/zh-CN/docs/#webgl) · [TypeScript](https://github.com/gentpan/liquidglass/tree/main/lib)

## 浏览器支持

在 Chrome、Safari 和 Firefox 中，用 `data-lg-backdrop` 指定背景图片即可获得折射效果。对于组件背后的任意页面内容，只有 Chromium 支持折射，其他浏览器会显示磨砂模糊效果。

请控制滤镜的作用范围。WebKit 对滤镜的输入尺寸有限制，区域过大时可能出现分块现象。

## AI 编程助手技能

仓库提供适用于 Claude Code 和 Codex 的 `liquid-glass-web` 技能，介绍折射原理、浏览器适配方法和组件用法。附带的 macOS 脚本可在 Chrome、WebKit 和 Firefox 中截图，便于对比渲染效果。安装脚本会检测本机的工具目录。

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

## 致谢与许可证

MIT 开源。渲染思路受 Aave Labs 的《Building Glass for the Web》启发，代码为独立实现。演示用壁纸版权归各自所有者。

[MIT](../LICENSE) · [Lucide](https://lucide.dev) · [Aave Labs](https://aave.com/design/building-glass-for-the-web)
