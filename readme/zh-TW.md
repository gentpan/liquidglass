# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · **繁體中文** · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

使用 11 個無須額外套件的 Web 元件，為網頁加入液態玻璃選單、開關與透鏡。在 Chrome、Safari 或 Firefox 中即時調整折射效果，再複製產生的 HTML。

[首頁](https://liquidglass.dev/zh-TW/) · [調整](https://liquidglass.dev/zh-TW/#playground) · [文件](https://liquidglass.dev/zh-TW/docs/) · [核心 API](https://liquidglass.dev/zh-TW/docs/#api)

[![透過玻璃透鏡觀看時，Glass 字樣與雪山稜線看起來略微彎曲。](../images/alpine-social.jpg)](https://liquidglass.dev/zh-TW/)

## 安裝

每頁只需引入一次，可選壓縮版 `components.min.js` 或未壓縮版 `components.js`。兩者都會自動啟用所有 `lg-*` 元素。

```html
<script type="module" src="https://liquidglass.dev/lib/components.min.js"></script>
<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="音量"></lg-slider>
```

## 在圖片上疊加玻璃效果

按鈕、面板、導覽列、選單、提示訊息和 Dock 都可以折射背景。請在外層容器上設定 `data-lg-backdrop`。留空時使用容器的 CSS 背景，填入選擇器時使用容器內符合條件的圖片。也可以在單一元件上用 `backdrop` 直接指定圖片選擇器。

```html
<div data-lg-backdrop="img" style="position:relative;padding:2rem">
  <img src="photo.jpg" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
  <lg-navbar>
    <a href="/" aria-current="page">首頁</a>
    <a href="/docs/">文件</a>
  </lg-navbar>
</div>
```

## 元件

- [`lg-switch`](https://liquidglass.dev/zh-TW/docs/#switch) — 開關基於原生核取方塊實現。滑鈕靜止時為純白色，按住開關時會變成透明玻璃，呈現下方軌道的折射效果。
- [`lg-slider`](https://liquidglass.dev/zh-TW/docs/#slider) — 滑桿基於原生範圍輸入控制元件實現。玻璃滑鈕只對軌道的填充部分產生輕微折射，方便判斷目前值。
- [`lg-segmented`](https://liquidglass.dev/zh-TW/docs/#segmented) — 分段控制元件是一組單選按鈕。標示選取項的玻璃透鏡在選項間彈性滑動，移動越快，拉伸越明顯。可用方向鍵切換選項。
- [`lg-button`](https://liquidglass.dev/zh-TW/docs/#button) — 膠囊形玻璃按鈕，按下時會輕微變形。設定 `href` 後，元件會算繪為連結。
- [`lg-panel`](https://liquidglass.dev/zh-TW/docs/#panel) — 磨砂玻璃面板可容納任意內容。建議為面板內的控制元件設定 `--lg-surface: transparent`。
- [`lg-navbar`](https://liquidglass.dev/zh-TW/docs/#navbar) — 導覽列由連結或按鈕組成。玻璃指示器跟隨指標移動，指標離開後回到目前項（`aria-current="page"`）。
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/zh-TW/docs/#menubar) — 懸浮選單列中的選單以磨砂玻璃面板展開，反白效果隨選取項滑動。可用方向鍵、回車鍵和 Esc 鍵操作選單。
- [`lg-toast` / `toast()`](https://liquidglass.dev/zh-TW/docs/#toast) — 提示訊息從頂部滑入，帶有彈性拉伸效果，預設會自動消失。提示區域設定了 `aria-live="polite"`，螢幕閱讀器會在目前內容朗讀完後播報提示。
- [`lg-dock`](https://liquidglass.dev/zh-TW/docs/#dock) — Dock 是放置圖示按鈕的玻璃工具欄。放大鏡隨指標或鍵盤焦點在圖示間移動。
- [`lg-lens`](https://liquidglass.dev/zh-TW/docs/#lens) — 用此元素包裹需要折射的內容，透鏡會跟隨指標移動。透鏡外保留原始 DOM，文字仍可選取，連結仍可點選。請為內容設定不透明背景。

## 核心 API

`createGlass(element, options)` 為指定元素新增透鏡，透過移動元素自身的像素模擬折射。移動透鏡時會複用位移貼圖。更改透鏡形狀或光學參數時可能需要生成新貼圖。

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js'

const target = document.querySelector('[data-lg-backdrop]')
const lens = createGlass(target, { x: 24, y: 12, width: 120, height: 72, radius: 36 })
lens.update({ x: 96 })
target.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

[光學屬性](https://liquidglass.dev/zh-TW/docs/#optics) · [佈景主題設定](https://liquidglass.dev/zh-TW/docs/#theming) · [WebGL](https://liquidglass.dev/zh-TW/docs/#webgl) · [TypeScript](https://github.com/gentpan/liquidglass/tree/main/lib)

## 瀏覽器支援

在 Chrome、Safari 和 Firefox 中，用 `data-lg-backdrop` 指定背景圖片就能呈現折射效果。只有 Chromium 能折射元件後方的任意 DOM 內容，其他瀏覽器會顯示霧面玻璃效果。

請控制濾鏡的作用範圍。WebKit 對濾鏡的輸入尺寸有限制，區域過大時可能出現分塊現象。

## AI 程式設計助手技能

儲存庫提供適用於 Claude Code 和 Codex 的 `liquid-glass-web` 技能，介紹折射原理、瀏覽器相容性調整方式和元件用法。附帶的 macOS 腳本可在 Chrome、WebKit 和 Firefox 中截圖，便於對比算繪效果。安裝腳本會檢測本機的工具目錄。

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

## 致謝與授權條款

MIT 開源。算繪思路受 Aave Labs 的《Building Glass for the Web》啟發，程式碼為獨立實現。示範用桌布版權歸各自所有者。

[MIT](../LICENSE) · [Lucide](https://lucide.dev) · [Aave Labs](https://aave.com/design/building-glass-for-the-web)
