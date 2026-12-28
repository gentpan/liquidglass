# Liquid Glass for the Web

[English](../README.md) · **简体中文** · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

用一行脚本为网页添加液态玻璃导航栏、开关和放大镜。11 个 Web 组件无需运行时依赖，支持在 Chrome、Safari 和 Firefox 中调节折射并复制 HTML。

[首页](https://liquidglass.dev/zh/) · [调参](https://liquidglass.dev/zh/#playground) · [文档](https://liquidglass.dev/zh/docs/) · [核心 API](https://liquidglass.dev/zh/docs/#api)

[![演示中的玻璃透镜让 Glass 字样和雪山轮廓发生折射。](../images/alpine-social.jpg)](https://liquidglass.dev/zh/)

## 安装

每页只需引入一次，可选压缩版 `components.min.js` 或未压缩版 `components.js`。两者都会自动启用所有 `lg-*` 元素。

```html
<script type="module" src="https://liquidglass.dev/lib/components.min.js"></script>
<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="音量"></lg-slider>
```

## 照片上的玻璃

按钮、面板、导航栏、菜单、Toast 和 Dock 会折射它们身后的内容。用容器上的 `data-lg-backdrop` 告诉它们身后是什么：值为空表示容器自己的 CSS 背景，值为选择器则指向容器里的一张图片。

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

- [`lg-switch`](https://liquidglass.dev/zh/docs/#switch) — 一个原生复选框加上玻璃拇指。静止时拇指是实心白色，按住后会变成玻璃，弯折下面的轨道。
- [`lg-slider`](https://liquidglass.dev/zh/docs/#slider) — 一个原生 range 输入。玻璃拇指只轻微弯折填充条，下面的数值始终读得清。
- [`lg-segmented`](https://liquidglass.dev/zh/docs/#segmented) — 一个单选组，选中指示器是一块玻璃透镜，在选项之间弹簧移动，速度越快拉得越长。方向键可以切换选项。
- [`lg-button`](https://liquidglass.dev/zh/docs/#button) — 浮在背景上的玻璃胶囊，按下时会被挤压。设置 `href` 时渲染成链接。
- [`lg-panel`](https://liquidglass.dev/zh/docs/#panel) — 磨砂玻璃卡片，里面可以放任何内容；放在面板里的控件要设 `--lg-surface: transparent`。
- [`lg-navbar`](https://liquidglass.dev/zh/docs/#navbar) — 由链接或按钮组成的玻璃胶囊，玻璃指示器跟随指针，并停在当前项（`aria-current="page"`）上。
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/zh/docs/#menubar) — 悬浮的玻璃菜单栏，菜单展开为磨砂玻璃面板，高亮本身是一块在菜单项之间滑动的玻璃。方向键、回车、Esc 的行为和桌面菜单栏一致。
- [`lg-toast` / `toast()`](https://liquidglass.dev/zh/docs/#toast) — Toast 带着弹簧从顶部落下，落地时被拉伸，到时间自动离开；会通过礼貌型的 live region 播报给读屏软件。
- [`lg-dock`](https://liquidglass.dev/zh/docs/#dock) — 放图标按钮的玻璃托盘，一块放大透镜跟随指针（或键盘焦点）在图标上移动。
- [`lg-lens`](https://liquidglass.dev/zh/docs/#lens) — 包住任意内容，用跟随指针的透镜去折射它。透镜以外是原始 DOM：文字可选中、链接可点击。内容要有不透明的背景。

## 核心 API

`createGlass(element, options)` 可以给任意元素加一块透镜，弯折这个元素自己的像素。移动透镜开销很小，只有形状或光学参数变化时才重新生成位移贴图。

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js'

const target = document.querySelector('[data-lg-backdrop]')
const lens = createGlass(target, { x: 24, y: 12, width: 120, height: 72, radius: 36 })
lens.update({ x: 96 })
target.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

[光学属性](https://liquidglass.dev/zh/docs/#optics) · [主题](https://liquidglass.dev/zh/docs/#theming) · [WebGL](https://liquidglass.dev/zh/docs/#webgl) · [TypeScript](https://github.com/gentpan/liquidglass/tree/main/lib)

## 浏览器支持

在 Chrome、Safari 和 Firefox 中，用 `data-lg-backdrop` 指定背景图片即可获得折射效果。对于组件背后的任意页面内容，只有 Chromium 支持折射，其他浏览器会显示磨砂模糊效果。

被滤镜处理的区域不要太大：WebKit 对滤镜输入尺寸有上限，特别大的玻璃可能碎成块。

## AI 编程 skill

仓库里附带 `liquid-glass-web` 这个 skill，可用于 Claude Code 和 Codex。它会教 AI：这套技术、让效果在 Safari 和 Firefox 里也成立的各引擎修正、各种组件写法，以及一个在 Chrome、WebKit、Firefox 里分别截图的脚本，让 AI 能自己检查做出来的效果。

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

## 致谢与许可

MIT 开源。渲染思路受 Aave Labs 的《Building Glass for the Web》启发，代码为独立实现。演示用壁纸版权归各自所有者。

[MIT](../LICENSE) · [Lucide](https://lucide.dev) · [Aave Labs](https://aave.com/design/building-glass-for-the-web)
