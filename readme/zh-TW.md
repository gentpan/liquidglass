# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · **繁體中文** · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

使用 68 個無須額外套件的 Web 元件，為網頁加入液態玻璃選單、開關與透鏡。線上調整折射、模糊與反光，即時預覽效果，再複製產生的 HTML 或分享設定連結。

[首頁](https://liquidglass.dev/zh-TW/) · [元件展示](https://liquidglass.dev/zh-TW/#components) · [調整](https://liquidglass.dev/zh-TW/#playground) · [文件](https://liquidglass.dev/zh-TW/docs/) · [核心 API](https://liquidglass.dev/zh-TW/docs/#api) · [AI 程式設計助手技能](../skill/liquid-glass-web/SKILL.md)

[![透過玻璃透鏡觀看時，Glass 字樣與雪山稜線看起來略微彎曲。](../images/alpine-social.jpg)](https://liquidglass.dev/zh-TW/)

## 安裝

將下方程式碼存成 HTML 檔案，再用瀏覽器開啟。按住開關時，白色滑鈕會放大並變成玻璃透鏡，讓下方的軌道呈現折射效果。

```html
<!doctype html>
<html lang="zh-TW">
<meta charset="utf-8">
<title>Liquid Glass</title>
<script type="module" src="https://liquidglass.dev/lib/components.min.js?v=contours-20"></script>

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
- [`lg-input`](https://liquidglass.dev/zh-TW/docs/#input) — 輸入內容後，清除按鈕會從右側分離。清空後游標仍在輸入框內。
- [`lg-search`](https://liquidglass.dev/zh-TW/docs/#search) — 選擇搜尋範圍，輸入關鍵字篩選結果。使用方向鍵移動，按 Enter 選取。
- [`lg-select`](https://liquidglass.dev/zh-TW/docs/#select) — 使用方向鍵預覽選項，按 Enter 確認或 Esc 取消。
- [`lg-dialog`](https://liquidglass.dev/zh-TW/docs/#dialog) — 開啟對話框編輯名稱，背景會漸層模糊。關閉後焦點會回到觸發按鈕。
- [`lg-tabbar`](https://liquidglass.dev/zh-TW/docs/#tabbar) — 沿底部導覽列拖曳玻璃透鏡，放開即可切換畫面。
- [`lg-datepicker`](https://liquidglass.dev/zh-TW/docs/#datepicker) — 拖曳年月日或使用方向鍵。滾輪會慣性滑動並吸附，遇到較短的月份會自動調整日期。
- [`lg-carousel`](https://liquidglass.dev/zh-TW/docs/#carousel) — 左右滑動或點選箭頭切換相片，觀察畫面經過玻璃邊緣時的折射。
- [`lg-accordion`](https://liquidglass.dev/zh-TW/docs/#accordion) — 點選標題，下方會展開獨立的玻璃面板。加上 multiple 屬性即可同時展開多個項目。
- [`lg-scroll-area`](https://liquidglass.dev/zh-TW/docs/#scroll-area) — 捲動清單時，邊緣淡出表示該方向還有內容。到達頂端或底部時，對應的淡出效果會消失。
- [`lg-context-menu`](https://liquidglass.dev/zh-TW/docs/#context-menu) — 按右鍵、長按或按 Shift+F10 開啟功能表。按 Escape 將焦點移回觸發按鈕。
- [`lg-stepper`](https://liquidglass.dev/zh-TW/docs/#stepper) — 長按加減鍵連續調整，也可以直接輸入數值。
- [`lg-progress`](https://liquidglass.dev/zh-TW/docs/#progress) — 用步進器調整進度。省略 value 時顯示等待動畫。
- [`lg-checkbox`](https://liquidglass.dev/zh-TW/docs/#checkbox) — 可全選或逐一勾選。橫線表示只選取了部分項目。
- [`lg-radio-group`](https://liquidglass.dev/zh-TW/docs/#radio-group) — 點選選項或用方向鍵切換，玻璃透鏡會跟著選取的項目移動。
- [`lg-range-slider`](https://liquidglass.dev/zh-TW/docs/#range-slider) — 拖曳兩端調整範圍。透鏡靠近時融合，拉開時分離。
- [`lg-timepicker`](https://liquidglass.dev/zh-TW/docs/#timepicker) — 滑動時、分滾輪，或使用方向鍵和數字鍵設定時間。
- [`lg-tooltip`](https://liquidglass.dev/zh-TW/docs/#tooltip) — 將游標停在按鈕上、用鍵盤聚焦或在觸控螢幕上長按即可查看提示。按 Escape 關閉。
- [`lg-spinner`](https://liquidglass.dev/zh-TW/docs/#spinner) — 流動的高光表示工作正在進行。啟用減少動態效果後，指示器會保持靜止。
- [`lg-counter`](https://liquidglass.dev/zh-TW/docs/#counter) — 點選加減按鈕，觀察鏡片後的數字逐位向上或向下捲動。
- [`lg-badge`](https://liquidglass.dev/zh-TW/docs/#badge) — 將計數加到 100，徽章會顯示 99+，螢幕閱讀器仍可讀出完整數字。
- [`lg-toolbar`](https://liquidglass.dev/zh-TW/docs/#toolbar) — 展開更多工具，使用左右方向鍵切換工具。
- [`lg-sidebar`](https://liquidglass.dev/zh-TW/docs/#sidebar) — 收合側邊欄只保留圖示，捲動時可看到邊緣淡出。
- [`lg-speed-dial`](https://liquidglass.dev/zh-TW/docs/#speed-dial) — 點選主按鈕展開各項操作，按 Esc 收合並將焦點移回主按鈕。
- [`lg-glass-group`](https://liquidglass.dev/zh-TW/docs/#glass-group) — 拖曳間距滑桿，觀察三塊玻璃靠近時融合、拉遠時分開。
- [`lg-swipe-actions`](https://liquidglass.dev/zh-TW/docs/#swipe-actions) — 向左或向右滑動查看操作，也可點選更多按鈕或使用方向鍵。
- [`lg-chip`](https://liquidglass.dev/zh-TW/docs/#chip) — 可選取多個篩選條件，點選 × 移除標籤，點選重設還原清單。
- [`lg-textarea`](https://liquidglass.dev/zh-TW/docs/#textarea) — 輸入便箋內容，輸入框會自動增高至五行並顯示字數。
- [`lg-picker`](https://liquidglass.dev/zh-TW/docs/#picker) — 拖曳、捲動或使用方向鍵選取時間單位。
- [`lg-reorder-list`](https://liquidglass.dev/zh-TW/docs/#reorder-list) — 拖曳把手調整順序，或聚焦把手後按 ↑ ↓ 移動。按 Esc 取消拖曳。
- [`lg-page-control`](https://liquidglass.dev/zh-TW/docs/#page-control) — 滑過標記預覽頁面，放開即可切換。也可以用方向鍵翻頁。
- [`lg-command-palette`](https://liquidglass.dev/zh-TW/docs/#command-palette) — 搜尋元件，按 Enter 開啟對應的文件。在輸入欄位外按 ⌘K 或 Ctrl+K 也能開啟面板。
- [`lg-pull-refresh`](https://liquidglass.dev/zh-TW/docs/#pull-refresh) — 從清單頂端往下拉，等按鈕變藍後放開，或直接按更新。
- [`lg-edit-menu`](https://liquidglass.dev/zh-TW/docs/#edit-menu) — 選取文字後可以複製或標示。按 Alt+F10 將焦點移到選單。
- [`lg-morph`](https://liquidglass.dev/zh-TW/docs/#morph) — 點選「字級」，按鈕會展開為工具列。調整範例文字大小後，點選關閉或按 Esc 收合。
- [`lg-spotlight`](https://liquidglass.dev/zh-TW/docs/#spotlight) — 開始導覽後，每次會標示一個景色。可以選擇目前的景色，或切換到下一個。
- [`lg-large-title`](https://liquidglass.dev/zh-TW/docs/#large-title) — 捲動清單，大標題會逐漸縮小並融入玻璃導覽列。點選箭頭可跳到清單頂端或底端。
- [`lg-text-magnifier`](https://liquidglass.dev/zh-TW/docs/#text-magnifier) — 拖曳選取文字，放大鏡會跟著選取範圍的末端移動。按 Esc 隱藏。
- [`lg-token-input`](https://liquidglass.dev/zh-TW/docs/#token-input) — 選取建議項目或輸入標籤後按 Enter。貼上以逗號分隔的文字可一次新增多個標籤。
- [`lg-calendar`](https://liquidglass.dev/zh-TW/docs/#calendar) — 依序選取兩個日期即可設定範圍，可跨月選取。按 Page Up 或 Page Down 切換月份。
- [`lg-submenu`](https://liquidglass.dev/zh-TW/docs/#submenu) — 開啟檔案選單並選取移動目的地。使用方向鍵切換項目，按 Esc 返回上一層。
- [`lg-selection-list`](https://liquidglass.dev/zh-TW/docs/#selection-list) — 沿著核取方塊上下拖曳或按住 Shift 連續選取。上方會顯示選取數量。
- [`lg-split-view`](https://liquidglass.dev/zh-TW/docs/#split-view) — 拖曳分隔線或按方向鍵調整欄寬。窄螢幕可在相簿與預覽之間切換。
- [`lg-palette`](https://liquidglass.dev/zh-TW/docs/#palette) — 點選色塊或用方向鍵選色。勾選標記與顏色名稱會隨選取更新。
- [`lg-nav-stack`](https://liquidglass.dev/zh-TW/docs/#nav-stack) — 開啟設定子頁，從左側邊緣向內滑動或按 Esc 返回。每一頁都會保留捲動位置。
- [`lg-image-viewer`](https://liquidglass.dev/zh-TW/docs/#image-viewer) — 點選圖片以全螢幕檢視。雙指開合或點兩下可縮放，放大後拖曳可平移。恢復原始大小後，往下滑即可關閉。
- [`lg-control-center`](https://liquidglass.dev/zh-TW/docs/#control-center) — 點選控制項展開設定。關閉聲音後，音量調整會停用。重新開啟聲音時，音量會保留先前的設定。
- [`lg-transform-box`](https://liquidglass.dev/zh-TW/docs/#transform-box) — 拖曳圖片可移動位置，拖曳四角可縮放，拖曳頂部控制點可旋轉。重設即可還原初始位置、比例和角度。
- [`lg-pin-input`](https://liquidglass.dev/zh-TW/docs/#pin-input) — 輸入或貼上六位數字。玻璃焦點會跟著游標移動，單一輸入框會保留開頭的零。
- [`lg-split-button`](https://liquidglass.dev/zh-TW/docs/#split-button) — 按主按鈕儲存。按箭頭或按 Alt 和向下鍵查看更多操作。
- [`lg-tabs`](https://liquidglass.dev/zh-TW/docs/#tabs) — 按方向鍵切換面板。切換後再回來，每個面板都會保留原本的設定。
- [`lg-media-controls`](https://liquidglass.dev/zh-TW/docs/#media-controls) — 播放音訊，拖曳進度列預覽時間，調整音量和播放速度。同一組控制項也能控制影片。
- [`lg-notification-stack`](https://liquidglass.dev/zh-TW/docs/#notification-stack) — 展開群組，點選通知查看詳情。側滑或按下封存按鈕即可移除通知，復原可取回最近一則。
- [`lg-dial`](https://liquidglass.dev/zh-TW/docs/#dial) — 音量旋鈕有上下限，角度旋鈕可以連續轉過 360°。按住 Shift 微調，按 Esc 取消這次拖曳。
- [`lg-panel`](https://liquidglass.dev/zh-TW/docs/#panel) — 磨砂玻璃面板可容納任意內容。建議為面板內的控制元件設定 `--lg-surface: transparent`。
- [`lg-navbar`](https://liquidglass.dev/zh-TW/docs/#navbar) — 導覽列由連結或按鈕組成。玻璃指示器會跟著指標移動，指標離開後就會回到目前的項目（`aria-current="page"`）。
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/zh-TW/docs/#menubar) — 選單列中的選單會以霧面玻璃面板展開，反白區域會在選項間滑動。可用方向鍵、Enter 和 Esc 操作。
- [`lg-toast` / `toast()`](https://liquidglass.dev/zh-TW/docs/#toast) — 提示訊息從上方滑入，停下時會輕輕回彈，預設會自動消失。提示區域設有 `aria-live="polite"`，螢幕閱讀器可以在讀完目前的內容後再讀出提示。
- [`lg-dock`](https://liquidglass.dev/zh-TW/docs/#dock) — 放置圖示按鈕的玻璃工具列。放大鏡會跟著指標或鍵盤焦點在圖示間移動。
- [`lg-lens`](https://liquidglass.dev/zh-TW/docs/#lens) — 用此元素包裹需要折射的內容，透鏡會跟隨指標移動。透鏡外保留原始 DOM，文字仍可選取，連結仍可點選。請為內容設定不透明背景。

[光學屬性](https://liquidglass.dev/zh-TW/docs/#optics) · [佈景主題設定](https://liquidglass.dev/zh-TW/docs/#theming) · [無障礙](https://liquidglass.dev/zh-TW/docs/#a11y)

## 佈景主題設定

以下 12 個元件預設採用較柔和的超橢圓轉角。外框、折射和陰影沿用同一條曲線。

- 小型控制項 (K = 1.16) · `lg-switch`, `lg-slider`, `lg-segmented`, `lg-button`, `lg-action-button`, `lg-search`
- 導覽與工具列 (K = 1.34) · `lg-navbar`, `lg-tabbar`, `lg-tabs`, `lg-toolbar`, `lg-dock`
- 面板 (K = 1.46) · `lg-panel`

另有 50 個元件僅在部分位置採用柔和曲線。例如，`lg-sheet` 只調整上方兩角，`lg-split-button` 讓兩端更圓滑，並保留筆直的分隔線。68 個元件中有 62 個支援切換弧度。

<details>
<summary>10 個元件的弧度調整範圍</summary>

- [`lg-page-control`](https://liquidglass.dev/zh-TW/docs/#page-control) — 頁碼指示點和頁數周圍的外框
- [`lg-pull-refresh`](https://liquidglass.dev/zh-TW/docs/#pull-refresh) — 清單面板和重新整理按鈕
- [`lg-morph`](https://liquidglass.dev/zh-TW/docs/#morph) — 收合時的按鈕和展開後的工具列
- [`lg-counter`](https://liquidglass.dev/zh-TW/docs/#counter) — 捲動數字的外框
- [`lg-progress`](https://liquidglass.dev/zh-TW/docs/#progress) — 軌道和填滿區域，即使進度很小也保留兩端的弧度
- [`lg-badge`](https://liquidglass.dev/zh-TW/docs/#badge) — 只調整數字徽章，狀態點維持原樣
- [`lg-pin-input`](https://liquidglass.dev/zh-TW/docs/#pin-input) — 各個數字格和隨焦點移動的外框
- [`lg-spotlight`](https://liquidglass.dev/zh-TW/docs/#spotlight) — 導覽面板和關閉按鈕，醒目提示區域仍與目標對齊
- [`lg-text-magnifier`](https://liquidglass.dev/zh-TW/docs/#text-magnifier) — 放大鏡外框和放大文字的顯示區域
- [`lg-transform-box`](https://liquidglass.dev/zh-TW/docs/#transform-box) — 外層面板和可視區域，選取框與操作控點維持原樣

</details>

<details>
<summary>保留原有輪廓的 6 個元件</summary>

`lg-checkbox`, `lg-dial`, `lg-glass-group`, `lg-lens`, `lg-scroll-area`, `lg-spinner`

</details>

瀏覽器不支援原生超橢圓時，元件會用多邊形裁切裝飾層，模擬這條曲線。

在元件或任一祖先元素上設定 `data-lg-shape="classic"` 即可還原原有弧度。在後代元素上設定 `data-lg-shape="soft"` 可覆寫繼承的設定，單獨使用新版弧度。

在 SVG 和 WebGL 中，`cornerK` 依照 CSS `superellipse(K)` 定義輪廓，K 限制在 1 到 2 之間。這個設定優先於 `squircle`。`curvature` 控制折射邊緣的截面形狀。

## 核心 API

元件透過 CSS 的 `filter` 屬性套用 SVG 濾鏡。濾鏡中的 `feDisplacementMap` 會依照位移貼圖移動像素。

`createGlass(element, options)` 為指定元素新增透鏡，透過移動元素自身的像素模擬折射。移動透鏡時會複用位移貼圖。更改透鏡形狀或光學參數時可能需要生成新貼圖。

在圖片範例後方加入 `<script type="module">`，將下方程式碼放在這個標籤內。透鏡會移至 `x = 120` 的位置。按兩下圖片即可移除透鏡。

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js?v=contours-20'

const photo = document.querySelector('.hero > img')
const lens = createGlass(photo, { x: 40, y: 20, width: 160, height: 96, radius: 48 })
lens.update({ x: 120 })
photo.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

- `mapWidth`, `mapHeight` — 快取貼圖的寬度與高度，單位為 CSS 像素。兩者預設為 0，分別跟隨透鏡的寬度與高度。固定貼圖尺寸後，拉伸透鏡時就能重複使用貼圖。
- `mapRadius` — 快取貼圖的圓角半徑，單位為 CSS 像素。預設值 −1 表示沿用透鏡的圓角半徑。
- `mapScale` — 每個 CSS 像素對應的貼圖像素數。預設值 0 表示依裝置像素比自動設定，上限為 2。面積較大或邊長較長時會進一步降低上限。

`renderLensMap(options, scale, encoding)` 返回 `{ canvas, width, height, scale }`。兩個算繪器都使用 `canvas` 中的位移貼圖。執行環境沒有 `document` 時，畫布為 `null`。`engine` 的值可能是 `blink`、`webkit`、`gecko` 或 `unknown`。

`scale` 預設為 1。對於單一透鏡，`cornerK: 2` 和 `squircle: true` 都會產生四次超橢圓輪廓。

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
