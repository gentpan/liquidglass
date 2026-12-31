# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · **繁體中文** · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

使用 15 個無須額外套件的 Web 元件，為網頁加入液態玻璃選單、開關與透鏡。線上調整折射、模糊與反光，即時預覽效果，再複製產生的 HTML 或分享設定連結。

[首頁](https://liquidglass.dev/zh-TW/) · [元件展示](https://liquidglass.dev/zh-TW/#components) · [調整](https://liquidglass.dev/zh-TW/#playground) · [文件](https://liquidglass.dev/zh-TW/docs/) · [核心 API](https://liquidglass.dev/zh-TW/docs/#api) · [AI 程式設計助手技能](../skill/liquid-glass-web/SKILL.md)

[![透過玻璃透鏡觀看時，Glass 字樣與雪山稜線看起來略微彎曲。](../images/alpine-social.jpg)](https://liquidglass.dev/zh-TW/)

## 安裝

將下方程式碼存成 HTML 檔案，再用瀏覽器開啟。按住開關時，白色滑鈕會放大並變成玻璃透鏡，讓下方的軌道呈現折射效果。

```html
<!doctype html>
<html lang="zh-TW">
<meta charset="utf-8">
<title>Liquid Glass</title>
<script type="module" src="https://liquidglass.dev/lib/components.min.js?v=controls-1"></script>

<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="音量"></lg-slider>
<lg-segmented value="week" label="時間範圍">
  <button value="day">日</button>
  <button value="week">週</button>
</lg-segmented>
```

[親手調整玻璃效果](https://liquidglass.dev/zh-TW/#playground) — 調整透鏡後，可以複製 HTML 並換成自己的圖片，也可以透過連結分享目前的設定。

## 該載入哪個檔案？

每頁只需引入一次，可選壓縮版 `components.min.js` 或未壓縮版 `components.js`。兩者都會自動啟用所有 `lg-*` 元素。

若要自行託管，只需下載 [components.min.js](../lib/components.min.js)，其中已包含折射引擎。若使用未壓縮的原始碼，請將 [liquid-glass.js](../lib/liquid-glass.js) 和 [components.js](../lib/components.js) 放在同一目錄，再引入 `components.js`。本站託管的檔案支援跨域匯入。

官網提供的檔案會隨部署更新。若要固定版本，請自行託管特定提交中的檔案。若應用程式採用伺服器端算繪，請在用戶端載入元件。

檢視 TypeScript 型別宣告：[元件](../lib/components.d.ts)、[核心 API](../lib/liquid-glass.d.ts) 和 [WebGL 算繪器](../lib/glass-webgl.d.ts)。

## 在圖片上疊加玻璃效果

按鈕、面板、導覽列、選單、提示訊息和 Dock 都可以折射背景。請在外層容器上設定 `data-lg-backdrop`。留空時使用容器的 CSS 背景，填入選擇器時使用容器內符合條件的圖片。也可以在單一元件上用 `backdrop` 直接指定圖片選擇器。

將這段程式碼加在第一個範例下方，並將 `photo.jpg` 換成自己的圖片網址。

```html
<style>
  .hero { position: relative; padding: 3rem; }
  .hero > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
</style>
<div class="hero" data-lg-backdrop="img">
  <img src="photo.jpg" alt="">
  <lg-navbar>
    <a href="https://liquidglass.dev/zh-TW/" aria-current="page">首頁</a>
    <a href="https://liquidglass.dev/zh-TW/docs/">文件</a>
  </lg-navbar>
</div>
```

![雪山背景上的玻璃選單列、展開的「編輯」選單與 Dock](../.github/menubar.jpg)

## 元件

- [`lg-switch`](https://liquidglass.dev/zh-TW/docs/#switch) — 開關使用原生核取方塊。按住開關時，白色滑鈕會變成玻璃透鏡，折射下方的軌道。
- [`lg-slider`](https://liquidglass.dev/zh-TW/docs/#slider) — 滑桿使用原生範圍輸入元件。按住時，玻璃滑鈕下方的軌道會略微折射，仍可看清填色範圍。
- [`lg-segmented`](https://liquidglass.dev/zh-TW/docs/#segmented) — 一組單選按鈕，可用方向鍵切換選項。玻璃透鏡會滑向選取的項目，移動得越快，拉伸幅度越大。
- [`lg-button`](https://liquidglass.dev/zh-TW/docs/#button) — 膠囊形玻璃按鈕，按下時會輕微變形。設定 `href` 後，元件會算繪為連結。
- [`lg-action-button`](https://liquidglass.dev/zh-TW/docs/#action-button) — 按下按鈕後，箭頭會融入按鈕。範例模擬儲存過程，完成後自動重設。
- [`lg-slide-confirm`](https://liquidglass.dev/zh-TW/docs/#slide-confirm) — 從箭頭拖到末端後放開即可確認，途中放開則取消。也可按 Enter 或空白鍵確認。
- [`lg-sheet`](https://liquidglass.dev/zh-TW/docs/#sheet) — 拖曳頂端橫條或按上下方向鍵切換高度。向下拖曳或按 Esc 關閉。
- [`lg-popover`](https://liquidglass.dev/zh-TW/docs/#popover) — 視窗從按鈕展開，下方空間不足時會往上展開。按一下外部或按 Esc 關閉。
- [`lg-panel`](https://liquidglass.dev/zh-TW/docs/#panel) — 磨砂玻璃面板可容納任意內容。建議為面板內的控制元件設定 `--lg-surface: transparent`。
- [`lg-navbar`](https://liquidglass.dev/zh-TW/docs/#navbar) — 導覽列由連結或按鈕組成。玻璃指示器會跟著指標移動，指標離開後就會回到目前的項目（`aria-current="page"`）。
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/zh-TW/docs/#menubar) — 選單列中的選單會以霧面玻璃面板展開，反白區域會在選項間滑動。可用方向鍵、Enter 和 Esc 操作。
- [`lg-toast` / `toast()`](https://liquidglass.dev/zh-TW/docs/#toast) — 提示訊息從上方滑入，停下時會輕輕回彈，預設會自動消失。提示區域設有 `aria-live="polite"`，螢幕閱讀器可以在讀完目前的內容後再讀出提示。
- [`lg-dock`](https://liquidglass.dev/zh-TW/docs/#dock) — 放置圖示按鈕的玻璃工具列。放大鏡會跟著指標或鍵盤焦點在圖示間移動。
- [`lg-lens`](https://liquidglass.dev/zh-TW/docs/#lens) — 用此元素包裹需要折射的內容，透鏡會跟隨指標移動。透鏡外保留原始 DOM，文字仍可選取，連結仍可點選。請為內容設定不透明背景。

[光學屬性](https://liquidglass.dev/zh-TW/docs/#optics) · [佈景主題設定](https://liquidglass.dev/zh-TW/docs/#theming) · [無障礙](https://liquidglass.dev/zh-TW/docs/#a11y)

## 核心 API

元件透過 CSS 的 `filter` 屬性套用 SVG 濾鏡。濾鏡中的 `feDisplacementMap` 會依照位移貼圖移動像素。

`createGlass(element, options)` 為指定元素新增透鏡，透過移動元素自身的像素模擬折射。移動透鏡時會複用位移貼圖。更改透鏡形狀或光學參數時可能需要生成新貼圖。

在圖片範例後方加入 `<script type="module">`，將下方程式碼放在這個標籤內。透鏡會移至 `x = 120` 的位置。按兩下圖片即可移除透鏡。

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js?v=controls-1'

const photo = document.querySelector('.hero > img')
const lens = createGlass(photo, { x: 40, y: 20, width: 160, height: 96, radius: 48 })
lens.update({ x: 120 })
photo.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

- `mapWidth`, `mapHeight` — 快取貼圖的寬度與高度，單位為 CSS 像素。兩者預設為 0，分別跟隨透鏡的寬度與高度。固定貼圖尺寸後，拉伸透鏡時就能重複使用貼圖。
- `mapRadius` — 快取貼圖的圓角半徑，單位為 CSS 像素。預設值 −1 表示沿用透鏡的圓角半徑。
- `mapScale` — 每個 CSS 像素對應的貼圖像素數。預設值 0 表示依裝置像素比自動設定，上限為 2。面積較大或邊長較長時會進一步降低上限。

`renderLensMap(options, scale, encoding)` 返回 `{ canvas, width, height, scale }`。兩個算繪器都使用 `canvas` 中的位移貼圖。執行環境沒有 `document` 時，畫布為 `null`。`engine` 的值可能是 `blink`、`webkit`、`gecko` 或 `unknown`。

`scale` 預設為 1。將 `options.squircle` 設為 `true`，即可讓貼圖的角落輪廓符合四次超橢圓。

第三個參數可省略，兩個選項預設為 `false`。`opaque` 會以不透明的中性灰填滿透鏡外部。`normalizedSpecular` 會將正規化的反光值寫入藍色通道，讓算繪器直接調整反光強度，無須重新產生貼圖。

## [WebGL](https://liquidglass.dev/zh-TW/docs/#webgl)

要對正在播放的 `<video>` 或畫布內容應用折射效果，請使用 [glass-webgl.js](../lib/glass-webgl.js)。它使用與 SVG 算繪器相同的位移貼圖，透過 WebGL 繪製透鏡。請讓輸出畫布與源畫面的寬高比保持一致，避免畫面拉伸。

將 `glass-webgl.js` 與 `liquid-glass.js` 放在同一個目錄，從前者匯入 `createGlassRenderer`。呼叫 `renderer.start()` 可連續算繪，`renderer.render()` 則只繪製一個影格。重繪來源畫布後，請在下一個影格前呼叫 `renderer.markSourceDirty()`。用 `renderer.setSource(next)` 切換來源，用 `renderer.destroy()` 釋放資源。

## 瀏覽器支援

在 Chrome、Edge 等基於 Chromium 的瀏覽器、macOS 和 iOS 上的 Safari 以及 Firefox 中，控制元件、透鏡和指定了背景的玻璃元件都支援折射效果。

未指定背景時，元件在 Chromium 中透過 `backdrop-filter` 折射下方的頁面內容，在其他瀏覽器中預設顯示磨砂模糊效果。

請控制濾鏡的作用範圍。WebKit 對濾鏡的輸入尺寸有限制，區域過大時可能出現分塊現象。

[`lg-panel`](https://liquidglass.dev/zh-TW/docs/#panel) — 折射模式的預設模糊半徑為 2 px，設定 `blur="0"` 即可關閉模糊效果。未指定背景時，Safari 和 Firefox 會改用 `--lg-fallback`，將它設為 `none` 即可關閉備用濾鏡。玻璃疊色由 `--lg-tint` 另行控制。

## AI 程式設計助手技能

儲存庫提供適用於 Claude Code 和 Codex 的 `liquid-glass-web` 技能，介紹折射原理、瀏覽器相容性調整方式和元件用法。附帶的 macOS 腳本可在 Chrome、WebKit 和 Firefox 中截圖，便於對比算繪效果。安裝腳本會檢測本機的工具目錄。

執行前請先檢閱[安裝指令碼](../install-skill.sh)。也可以將[技能目錄](../skill/liquid-glass-web)複製到程式設計助手的 `skills` 目錄。

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

可以這樣請助手操作：「在首頁主圖上加入玻璃導覽列，並確認使用鍵盤就能逐一選取及開啟連結。」

## 本機開發

```sh
npm ci
npx playwright install chromium
npm run build
npm test
python3 skill/liquid-glass-web/scripts/serve.py . 4180
```

[繁體中文](http://localhost:4180/zh-TW/) · [文件](http://localhost:4180/zh-TW/docs/)

在 `assets/locales/` 編輯網站譯文，在 `scripts/languages.mjs` 編輯搜尋摘要。README 專用的譯文放在 `scripts/readme.mjs`，範本則在 `scripts/guides.mjs`。執行 `npm run build` 重新產生網頁和指南，再用 `npm run check:build` 檢查產生的檔案是否為最新版本。

修改程式庫後，請執行 `scripts/sync-skill.sh` 更新技能目錄中的副本。提交前請執行 `npm run check:sync` 和 `npm run check:types`。

## 致謝與授權條款

本程式庫採用 [MIT](../LICENSE) 授權條款。Aave Labs 在 [Building Glass for the Web](https://aave.com/design/building-glass-for-the-web) 一文中介紹了用位移貼圖對即時 DOM 內容實現折射的方法。本程式庫獨立實現了這一效果。圖示來自 [Lucide](https://lucide.dev) (ISC)。

示範用桌布的著作權屬於各自的權利人，程式碼的 MIT 授權條款不適用於這些桌布。
