# Liquid Glass for the Web

[English](../README.md) · **简体中文** · [繁體中文](zh-TW.md) · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

用 68 个零依赖的 Web 组件为网页添加液态玻璃菜单、开关和透镜。在线调整折射、模糊和高光，实时预览效果，复制生成的 HTML 或分享设置链接。

[首页](https://liquidglass.dev/zh-CN/) · [组件展示](https://liquidglass.dev/zh-CN/#components) · [调参](https://liquidglass.dev/zh-CN/#playground) · [文档](https://liquidglass.dev/zh-CN/docs/) · [核心 API](https://liquidglass.dev/zh-CN/docs/#api) · [AI 编程助手技能](../skill/liquid-glass-web/SKILL.md)

[![演示中的玻璃透镜让 Glass 字样和雪山轮廓看起来发生了弯曲。](../images/alpine-social.jpg)](https://liquidglass.dev/zh-CN/)

## 安装

将下面的代码保存为 HTML 文件，用浏览器打开。按住开关，白色滑钮就会放大并变成玻璃透镜，折射下方的轨道。

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>Liquid Glass</title>
<script type="module" src="https://liquidglass.dev/lib/components.min.js?v=contours-20"></script>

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
- [`lg-input`](https://liquidglass.dev/zh-CN/docs/#input) — 输入内容后，清除按钮会从右侧分离。清空后光标仍在输入框内。
- [`lg-search`](https://liquidglass.dev/zh-CN/docs/#search) — 选择搜索范围，输入关键词筛选结果。用方向键移动，按回车选中。
- [`lg-select`](https://liquidglass.dev/zh-CN/docs/#select) — 用方向键预览选项，按回车确定，按 Esc 取消。
- [`lg-dialog`](https://liquidglass.dev/zh-CN/docs/#dialog) — 打开对话框编辑名称，背景会渐变模糊。关闭后焦点回到触发按钮。
- [`lg-tabbar`](https://liquidglass.dev/zh-CN/docs/#tabbar) — 沿底栏拖动玻璃透镜，松手切换画面。
- [`lg-datepicker`](https://liquidglass.dev/zh-CN/docs/#datepicker) — 拖动年月日或使用方向键。滚轮会惯性滑动并吸附，遇到短月份自动调整日期。
- [`lg-carousel`](https://liquidglass.dev/zh-CN/docs/#carousel) — 左右滑动或点击箭头切换照片，观察画面经过玻璃边缘时的折射。
- [`lg-accordion`](https://liquidglass.dev/zh-CN/docs/#accordion) — 点击标题，内容会从下方弹出形成独立的玻璃面板。添加 multiple 属性可同时展开多项。
- [`lg-scroll-area`](https://liquidglass.dev/zh-CN/docs/#scroll-area) — 滚动列表时，边缘渐隐表示该方向还有内容。到达顶部或底部时，对应的渐隐效果会消失。
- [`lg-context-menu`](https://liquidglass.dev/zh-CN/docs/#context-menu) — 右键、长按或按 Shift+F10 打开菜单，按 Escape 将焦点移回触发器。
- [`lg-stepper`](https://liquidglass.dev/zh-CN/docs/#stepper) — 长按加减键连续调整，也可以直接输入数值。
- [`lg-progress`](https://liquidglass.dev/zh-CN/docs/#progress) — 用步进器调整进度。省略 value 时显示等待动画。
- [`lg-checkbox`](https://liquidglass.dev/zh-CN/docs/#checkbox) — 可以全选，也可以逐项勾选。横线表示只选中了部分选项。
- [`lg-radio-group`](https://liquidglass.dev/zh-CN/docs/#radio-group) — 点击选项或使用方向键切换，玻璃透镜会跟随选中项移动。
- [`lg-range-slider`](https://liquidglass.dev/zh-CN/docs/#range-slider) — 拖动两端调整范围。透镜靠近时融合，拉开时分离。
- [`lg-timepicker`](https://liquidglass.dev/zh-CN/docs/#timepicker) — 滑动时、分滚轮，或用方向键和数字键设置时间。
- [`lg-tooltip`](https://liquidglass.dev/zh-CN/docs/#tooltip) — 悬停、键盘聚焦或在触屏上长按按钮即可查看提示，按 Escape 关闭。
- [`lg-spinner`](https://liquidglass.dev/zh-CN/docs/#spinner) — 流动的高光表示任务正在进行。启用减少动态效果后，指示器保持静止。
- [`lg-counter`](https://liquidglass.dev/zh-CN/docs/#counter) — 点击加减按钮，观察镜片后的数字逐位向上或向下滚动。
- [`lg-badge`](https://liquidglass.dev/zh-CN/docs/#badge) — 将计数加到 100，徽标会显示 99+，读屏软件仍能读出完整数字。
- [`lg-toolbar`](https://liquidglass.dev/zh-CN/docs/#toolbar) — 展开更多工具，用左右方向键在工具之间切换。
- [`lg-sidebar`](https://liquidglass.dev/zh-CN/docs/#sidebar) — 收起侧边栏只保留图标，滚动时可以看到边缘渐隐。
- [`lg-speed-dial`](https://liquidglass.dev/zh-CN/docs/#speed-dial) — 点击主按钮展开独立操作，按 Esc 收起并将焦点移回主按钮。
- [`lg-glass-group`](https://liquidglass.dev/zh-CN/docs/#glass-group) — 拖动间距滑块，观察三块玻璃靠近时融合、拉远时分开。
- [`lg-swipe-actions`](https://liquidglass.dev/zh-CN/docs/#swipe-actions) — 向左或向右滑动查看操作，也可点击更多按钮或使用方向键。
- [`lg-chip`](https://liquidglass.dev/zh-CN/docs/#chip) — 可同时选择多个筛选条件，点击 × 移除标签，点击重置恢复列表。
- [`lg-textarea`](https://liquidglass.dev/zh-CN/docs/#textarea) — 输入便签内容，输入框会自动增高至五行并显示实时字数。
- [`lg-picker`](https://liquidglass.dev/zh-CN/docs/#picker) — 拖动、滚动或使用方向键选择时间单位。
- [`lg-reorder-list`](https://liquidglass.dev/zh-CN/docs/#reorder-list) — 拖动手柄调整顺序，或聚焦手柄后按 ↑ ↓ 移动。按 Esc 取消拖动。
- [`lg-page-control`](https://liquidglass.dev/zh-CN/docs/#page-control) — 滑过标记预览页面，松手切换。也可以用方向键翻页。
- [`lg-command-palette`](https://liquidglass.dev/zh-CN/docs/#command-palette) — 搜索组件，按回车打开对应文档。在输入框外按 ⌘K 或 Ctrl+K 也能打开面板。
- [`lg-pull-refresh`](https://liquidglass.dev/zh-CN/docs/#pull-refresh) — 在列表顶部下拉，等按钮变蓝后松手，或直接点刷新。
- [`lg-edit-menu`](https://liquidglass.dev/zh-CN/docs/#edit-menu) — 选中文字后可以复制或高亮。按 Alt+F10 将焦点移到菜单。
- [`lg-morph`](https://liquidglass.dev/zh-CN/docs/#morph) — 点开“字号”，按钮会展开成工具栏。调节示例文字大小后，点关闭或按 Esc 收起。
- [`lg-spotlight`](https://liquidglass.dev/zh-CN/docs/#spotlight) — 开始引导后，每次高亮一个景色。可以直接选择当前景色，也可以切换到下一个。
- [`lg-large-title`](https://liquidglass.dev/zh-CN/docs/#large-title) — 滚动列表，大标题会逐渐缩小并融入玻璃导航栏。点箭头可跳到列表顶部或底部。
- [`lg-text-magnifier`](https://liquidglass.dev/zh-CN/docs/#text-magnifier) — 在文字上拖动选择，放大镜会跟随选区末端移动。按 Esc 隐藏。
- [`lg-token-input`](https://liquidglass.dev/zh-CN/docs/#token-input) — 从候选列表选择，或输入标签后按回车。粘贴用逗号隔开的内容可一次添加多个标签。
- [`lg-calendar`](https://liquidglass.dev/zh-CN/docs/#calendar) — 先后选择两个日期即可设置范围，支持跨月选择。按 Page Up 或 Page Down 切换月份。
- [`lg-submenu`](https://liquidglass.dev/zh-CN/docs/#submenu) — 打开文件菜单，选择移动目标。用方向键切换条目，按 Esc 返回上一级。
- [`lg-selection-list`](https://liquidglass.dev/zh-CN/docs/#selection-list) — 沿复选框上下拖动或按住 Shift 连选。顶部显示已选数量。
- [`lg-split-view`](https://liquidglass.dev/zh-CN/docs/#split-view) — 拖动分隔线或按方向键调整栏宽。窄屏下可以在相册和预览之间切换。
- [`lg-palette`](https://liquidglass.dev/zh-CN/docs/#palette) — 点击色块或用方向键选色。勾选标记和颜色名称会随选择更新。
- [`lg-nav-stack`](https://liquidglass.dev/zh-CN/docs/#nav-stack) — 打开设置子页，从左边缘向内滑动或按 Esc 返回。每一页都会保留滚动位置。
- [`lg-image-viewer`](https://liquidglass.dev/zh-CN/docs/#image-viewer) — 点击图片全屏查看。双指开合或双击缩放，放大后拖动平移。恢复原始大小后，下滑即可关闭。
- [`lg-control-center`](https://liquidglass.dev/zh-CN/docs/#control-center) — 点击控制单元展开设置。关闭声音后，音量调节会停用。重新开启声音时，音量保留之前的设置。
- [`lg-transform-box`](https://liquidglass.dev/zh-CN/docs/#transform-box) — 拖动图片移动位置，拖动四角调整大小，拖动顶部控制点旋转。点击重置可恢复初始位置、缩放比例和角度。
- [`lg-pin-input`](https://liquidglass.dev/zh-CN/docs/#pin-input) — 输入或粘贴六位数字。玻璃焦点随光标移动，单个输入框会保留开头的零。
- [`lg-split-button`](https://liquidglass.dev/zh-CN/docs/#split-button) — 点击主按钮保存。点击箭头或按 Alt 和下方向键查看更多操作。
- [`lg-tabs`](https://liquidglass.dev/zh-CN/docs/#tabs) — 按方向键切换面板。切换后再回来，每个面板都会保留之前的设置。
- [`lg-media-controls`](https://liquidglass.dev/zh-CN/docs/#media-controls) — 播放音频，拖动进度条预览时间，调节音量和倍速。也可以用同一套控件控制视频。
- [`lg-notification-stack`](https://liquidglass.dev/zh-CN/docs/#notification-stack) — 展开分组，点开通知查看详情。侧滑或点击归档按钮移除通知，撤销可恢复最近一条。
- [`lg-dial`](https://liquidglass.dev/zh-CN/docs/#dial) — 音量旋钮有上下限，角度旋钮可以连续转过 360°。按住 Shift 微调，按 Esc 取消本次拖动。
- [`lg-panel`](https://liquidglass.dev/zh-CN/docs/#panel) — 磨砂玻璃面板可容纳任意内容。建议为面板内的控件设置 `--lg-surface: transparent`。
- [`lg-navbar`](https://liquidglass.dev/zh-CN/docs/#navbar) — 导航栏由链接或按钮组成。玻璃指示器跟随指针移动，指针离开后回到当前项（`aria-current="page"`）。
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/zh-CN/docs/#menubar) — 菜单栏中的菜单以磨砂玻璃面板展开，高亮区域在菜单项之间滑动。可用方向键、Enter 和 Esc 操作。
- [`lg-toast` / `toast()`](https://liquidglass.dev/zh-CN/docs/#toast) — 轻提示从顶部滑入，带有弹性拉伸效果，默认会自动消失。提示区域设置了 `aria-live="polite"`，屏幕阅读器会在当前内容朗读完后播报提示。
- [`lg-dock`](https://liquidglass.dev/zh-CN/docs/#dock) — Dock 是放置图标按钮的玻璃工具栏。放大镜随指针或键盘焦点在图标间移动。
- [`lg-lens`](https://liquidglass.dev/zh-CN/docs/#lens) — 用此元素包裹需要折射的内容，透镜会跟随指针移动。透镜外保留原始 DOM，文字仍可选中，链接仍可点击。请为内容设置不透明背景。

[光学属性](https://liquidglass.dev/zh-CN/docs/#optics) · [主题设置](https://liquidglass.dev/zh-CN/docs/#theming) · [无障碍](https://liquidglass.dev/zh-CN/docs/#a11y)

## 主题设置

以下 12 个组件默认使用更柔和的超椭圆转角。外框、折射和阴影沿用同一条曲线。

- 小型控件 (K = 1.16) · `lg-switch`, `lg-slider`, `lg-segmented`, `lg-button`, `lg-action-button`, `lg-search`
- 导航与工具栏 (K = 1.34) · `lg-navbar`, `lg-tabbar`, `lg-tabs`, `lg-toolbar`, `lg-dock`
- 面板 (K = 1.46) · `lg-panel`

另有 50 个组件仅在局部采用柔和曲线。例如，`lg-sheet` 只调整顶部两角，`lg-split-button` 柔化两端并保留笔直的分隔线。68 个组件中有 62 个支持切换弧度。

<details>
<summary>10 个组件的弧度调整范围</summary>

- [`lg-page-control`](https://liquidglass.dev/zh-CN/docs/#page-control) — 页码指示点和页数周围的外框
- [`lg-pull-refresh`](https://liquidglass.dev/zh-CN/docs/#pull-refresh) — 列表面板和刷新按钮
- [`lg-morph`](https://liquidglass.dev/zh-CN/docs/#morph) — 收起时的按钮和展开后的工具栏
- [`lg-counter`](https://liquidglass.dev/zh-CN/docs/#counter) — 滚动数字的外框
- [`lg-progress`](https://liquidglass.dev/zh-CN/docs/#progress) — 轨道和填充条，进度很小时也保留端部弧度
- [`lg-badge`](https://liquidglass.dev/zh-CN/docs/#badge) — 只调整数字徽标，状态点保持原样
- [`lg-pin-input`](https://liquidglass.dev/zh-CN/docs/#pin-input) — 各个数字格和移动的焦点框
- [`lg-spotlight`](https://liquidglass.dev/zh-CN/docs/#spotlight) — 引导面板和关闭按钮，高亮区域仍与目标对齐
- [`lg-text-magnifier`](https://liquidglass.dev/zh-CN/docs/#text-magnifier) — 放大镜外框和放大文字的显示区域
- [`lg-transform-box`](https://liquidglass.dev/zh-CN/docs/#transform-box) — 外层面板和视口，选框与操作手柄保持原样

</details>

<details>
<summary>保留原有轮廓的 6 个组件</summary>

`lg-checkbox`, `lg-dial`, `lg-glass-group`, `lg-lens`, `lg-scroll-area`, `lg-spinner`

</details>

浏览器不支持原生超椭圆时，组件会用多边形裁剪装饰层来近似这条曲线。

在组件或任意祖先元素上设置 `data-lg-shape="classic"` 可恢复原有弧度。在后代元素上设置 `data-lg-shape="soft"` 可覆盖继承的设置，单独使用新版弧度。

在 SVG 和 WebGL 中，`cornerK` 按 CSS `superellipse(K)` 定义轮廓，K 限定在 1 到 2 之间。它优先于 `squircle`。`curvature` 控制折射边缘的截面形状。

## 核心 API

组件通过 CSS 的 `filter` 属性应用 SVG 滤镜。滤镜中的 `feDisplacementMap` 根据位移贴图移动像素。

`createGlass(element, options)` 为指定元素添加透镜，通过移动元素自身的像素模拟折射。移动透镜时会复用位移贴图。更改透镜形状或光学参数时可能需要生成新贴图。

在图片示例后添加一对 `<script type="module">` 和 `</script>` 标签，将下面的代码放在标签之间。透镜会移到 `x = 120` 的位置。双击图片即可移除透镜。

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js?v=contours-20'

const photo = document.querySelector('.hero > img')
const lens = createGlass(photo, { x: 40, y: 20, width: 160, height: 96, radius: 48 })
lens.update({ x: 120 })
photo.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

- `mapWidth`, `mapHeight` — 缓存贴图的宽度和高度，单位为 CSS 像素。两者默认为 0，分别跟随透镜的宽度和高度。固定贴图尺寸后，拉伸透镜时可以复用贴图。
- `mapRadius` — 缓存贴图的圆角半径，单位为 CSS 像素。默认值为 −1，表示跟随透镜的圆角半径。
- `mapScale` — 每个 CSS 像素对应的贴图像素数。默认值 0 表示按设备像素比自动设置，上限为 2。面积较大或边长较长时会进一步降低上限。

`renderLensMap(options, scale, encoding)` 返回 `{ canvas, width, height, scale }`。两个渲染器都使用 `canvas` 中的位移贴图。运行环境没有 `document` 时，画布为 `null`。`engine` 的值可能是 `blink`、`webkit`、`gecko` 或 `unknown`。

`scale` 默认为 1。对于单个透镜，`cornerK: 2` 和 `squircle: true` 都会生成四次超椭圆轮廓。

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
