# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [繁體中文](zh-TW.md) · **日本語** · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

外部ライブラリ不要の 68 個の Web コンポーネントで、ガラスのようなメニューやスイッチ、レンズを作成できます。屈折やぼかしをリアルタイムで調整し、生成された HTML をコピーして使えます。

[ホーム](https://liquidglass.dev/ja-JP/) · [作例](https://liquidglass.dev/ja-JP/#components) · [実験室](https://liquidglass.dev/ja-JP/#playground) · [ドキュメント](https://liquidglass.dev/ja-JP/docs/) · [コア API](https://liquidglass.dev/ja-JP/docs/#api) · [AI エージェントのスキル](../skill/liquid-glass-web/SKILL.md)

[![ガラスのレンズを通して Glass の文字と雪山の稜線が曲がって見えるデモ。](../images/alpine-social.jpg)](https://liquidglass.dev/ja-JP/)

## インストール

次のコードを HTML ファイルとして保存し、ブラウザーで開きます。スイッチを押し続けると、白いつまみが大きくなってガラスのレンズに変わり、下のトラックが屈折して見えます。

```html
<!doctype html>
<html lang="ja-JP">
<meta charset="utf-8">
<title>Liquid Glass</title>
<script type="module" src="https://liquidglass.dev/lib/components.min.js?v=contours-20"></script>

<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="音量"></lg-slider>
<lg-segmented value="week" label="期間">
  <button value="day">日</button>
  <button value="week">週</button>
</lg-segmented>
```

[ガラスをデザイン](https://liquidglass.dev/ja-JP/#playground) — レンズを調整して HTML をコピーするか、設定をリンクで共有できます。HTML 内のデモ画像はお好きな画像に差し替えられます。

## 読み込むファイルの選び方

圧縮版の `components.min.js` または非圧縮版の `components.js` のどちらか一方をページで一度読み込むと、すべての `lg-*` 要素が自動で有効になります。

自分で配信するには、エンジンを含む [components.min.js](../lib/components.min.js) をダウンロードします。非圧縮版を使う場合は、[liquid-glass.js](../lib/liquid-glass.js) と [components.js](../lib/components.js) を同じフォルダーに保存し、`components.js` を読み込みます。配信版はクロスオリジンでの読み込みにも対応しています。

公式サイトのファイルはデプロイのたびに更新されます。バージョンを固定する場合は、特定のコミットから取得したファイルを自分のサーバーで配信してください。サーバーサイドレンダリングを使う場合は、クライアント側でコンポーネントを読み込みます。

[コンポーネント](../lib/components.d.ts)、[コア API](../lib/liquid-glass.d.ts)、[WebGL レンダラー](../lib/glass-webgl.d.ts)の TypeScript 型定義を参照できます。

## 画像にガラス効果を重ねる

ボタン、パネル、ナビゲーションバー、メニュー、トースト、Dock の背景は、親コンテナの `data-lg-backdrop` で指定します。空にするとコンテナの CSS 背景が使われます。セレクターを指定すると、コンテナ内の画像が使われます。個別の要素には `backdrop` で画像のセレクターを指定できます。

最初の例の下に次のコードを追加し、`photo.jpg` を使いたい画像の URL に置き換えます。

```html
<style>
  .hero { position: relative; padding: 3rem; }
  .hero > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
</style>
<div class="hero" data-lg-backdrop="img">
  <img src="photo.jpg" alt="">
  <lg-navbar>
    <a href="https://liquidglass.dev/ja-JP/" aria-current="page">ホーム</a>
    <a href="https://liquidglass.dev/ja-JP/docs/">ドキュメント</a>
  </lg-navbar>
</div>
```

![雪山を背景にしたガラスのメニューバー、開いた「編集」メニュー、Dock](../.github/menubar.jpg)

## コンポーネント

- [`lg-switch`](https://liquidglass.dev/ja-JP/docs/#switch) — 標準のチェックボックスを使ったスイッチです。押している間は白いつまみがガラスに変わり、下のトラックが屈折して見えます。
- [`lg-slider`](https://liquidglass.dev/ja-JP/docs/#slider) — 標準の範囲入力を使ったスライダーです。押している間、ガラスのつまみの下でトラックがわずかに屈折します。塗りつぶしの境界で現在の値を確認できます。
- [`lg-segmented`](https://liquidglass.dev/ja-JP/docs/#segmented) — ラジオグループです。矢印キーで選択すると、ガラスのレンズが速度に応じて伸びながら移動します。
- [`lg-button`](https://liquidglass.dev/ja-JP/docs/#button) — 押すと縮むガラスのボタンです。`href` を指定するとリンクになります。
- [`lg-action-button`](https://liquidglass.dev/ja-JP/docs/#action-button) — 押すと矢印がボタンに溶け込みます。保存のデモが終わると元に戻ります。
- [`lg-slide-confirm`](https://liquidglass.dev/ja-JP/docs/#slide-confirm) — 矢印を端までドラッグして離すと確定します。途中で離すとキャンセルできます。Enter またはスペースキーでも確定できます。
- [`lg-sheet`](https://liquidglass.dev/ja-JP/docs/#sheet) — ハンドルをドラッグするか上下キーで高さを切り替えます。下へドラッグするか Esc で閉じます。
- [`lg-popover`](https://liquidglass.dev/ja-JP/docs/#popover) — ボタンから展開し、下に余白がない場合は上に開きます。外側をクリックするか Esc で閉じます。
- [`lg-input`](https://liquidglass.dev/ja-JP/docs/#input) — 入力するとクリアボタンが右に分かれます。消去後も入力欄にカーソルが残ります。
- [`lg-search`](https://liquidglass.dev/ja-JP/docs/#search) — 範囲を選んで入力すると結果を絞り込めます。矢印キーで移動し、Enter で選択します。
- [`lg-select`](https://liquidglass.dev/ja-JP/docs/#select) — 矢印キーで候補を確認し、Enter で決定、Esc でキャンセルします。
- [`lg-dialog`](https://liquidglass.dev/ja-JP/docs/#dialog) — ダイアログで名前を編集できます。背景がぼやけ、閉じるとボタンにフォーカスが戻ります。
- [`lg-tabbar`](https://liquidglass.dev/ja-JP/docs/#tabbar) — 下部のバーでレンズをドラッグし、離すと表示が切り替わります。
- [`lg-datepicker`](https://liquidglass.dev/ja-JP/docs/#datepicker) — 列をドラッグするか矢印キーで操作します。慣性で回転し、月の日数に合わせて日付を調整します。
- [`lg-carousel`](https://liquidglass.dev/ja-JP/docs/#carousel) — スワイプまたは矢印で写真を切り替えると、ガラスの縁で画像が屈折します。
- [`lg-accordion`](https://liquidglass.dev/ja-JP/docs/#accordion) — 見出しを押すと、別のガラスパネルが開きます。multiple 属性で複数の項目を開けます。
- [`lg-scroll-area`](https://liquidglass.dev/ja-JP/docs/#scroll-area) — リストをスクロールすると、続きがある側だけがフェードします。
- [`lg-context-menu`](https://liquidglass.dev/ja-JP/docs/#context-menu) — 右クリック、長押し、または Shift+F10 で開きます。Escape で元のボタンにフォーカスが戻ります。
- [`lg-stepper`](https://liquidglass.dev/ja-JP/docs/#stepper) — ボタンを長押しして連続で調整したり、数値を直接入力したりできます。
- [`lg-progress`](https://liquidglass.dev/ja-JP/docs/#progress) — ステッパーで進捗を調整します。value を省略すると待機アニメーションが表示されます。
- [`lg-checkbox`](https://liquidglass.dev/ja-JP/docs/#checkbox) — すべて選ぶことも個別に選ぶこともできます。一部だけ選ぶと横線が表示されます。
- [`lg-radio-group`](https://liquidglass.dev/ja-JP/docs/#radio-group) — クリックまたは矢印キーで選択すると、レンズが選択項目に移動します。
- [`lg-range-slider`](https://liquidglass.dev/ja-JP/docs/#range-slider) — 両端をドラッグして範囲を調整します。レンズは近づくと一体になり、離すと分かれます。
- [`lg-timepicker`](https://liquidglass.dev/ja-JP/docs/#timepicker) — 時と分のホイールを動かすか、矢印キーや数字キーで時刻を設定します。
- [`lg-tooltip`](https://liquidglass.dev/ja-JP/docs/#tooltip) — ボタンにカーソルを合わせるか、フォーカスするか、長押しするとヒントが表示されます。Escape で閉じます。
- [`lg-spinner`](https://liquidglass.dev/ja-JP/docs/#spinner) — 光の動きで処理中であることを示します。視差効果を減らす設定では静止します。
- [`lg-counter`](https://liquidglass.dev/ja-JP/docs/#counter) — 値を変えるとレンズの奥で数字が上下に回転します。
- [`lg-badge`](https://liquidglass.dev/ja-JP/docs/#badge) — 99 を超えると 99+ と表示し、読み上げでは実際の数を伝えます。
- [`lg-toolbar`](https://liquidglass.dev/ja-JP/docs/#toolbar) — ツールを展開し、左右キーで移動できます。
- [`lg-sidebar`](https://liquidglass.dev/ja-JP/docs/#sidebar) — アイコンだけに折りたためます。スクロールすると端がぼかされます。
- [`lg-speed-dial`](https://liquidglass.dev/ja-JP/docs/#speed-dial) — 操作を展開し、Esc キーでメインボタンにフォーカスを戻します。
- [`lg-glass-group`](https://liquidglass.dev/ja-JP/docs/#glass-group) — 間隔を変えると、3 つのガラスがつながったり離れたりします。
- [`lg-swipe-actions`](https://liquidglass.dev/ja-JP/docs/#swipe-actions) — 左右のスワイプ、メニューボタン、方向キーで操作を表示します。
- [`lg-chip`](https://liquidglass.dev/ja-JP/docs/#chip) — 複数の条件を選択し、× で削除できます。リセットで一覧を戻します。
- [`lg-textarea`](https://liquidglass.dev/ja-JP/docs/#textarea) — メモの長さに合わせて最大 5 行まで広がり、文字数を表示します。
- [`lg-picker`](https://liquidglass.dev/ja-JP/docs/#picker) — ドラッグ、スクロール、方向キーで時間単位を選択します。
- [`lg-reorder-list`](https://liquidglass.dev/ja-JP/docs/#reorder-list) — ハンドルをドラッグするか、フォーカスして ↑ ↓ で移動します。Esc でドラッグを取り消せます。
- [`lg-page-control`](https://liquidglass.dev/ja-JP/docs/#page-control) — マーカーをなぞってプレビューし、指を離して切り替えます。矢印キーも使えます。
- [`lg-command-palette`](https://liquidglass.dev/ja-JP/docs/#command-palette) — コンポーネントを検索し、Enter で該当する資料を開きます。入力欄の外では ⌘K または Ctrl+K で開けます。
- [`lg-pull-refresh`](https://liquidglass.dev/ja-JP/docs/#pull-refresh) — リストの先頭で下に引き、ボタンが青くなったら離します。更新ボタンも使えます。
- [`lg-edit-menu`](https://liquidglass.dev/ja-JP/docs/#edit-menu) — テキストを選択してコピーや強調表示ができます。Alt+F10 でメニューに移動します。
- [`lg-morph`](https://liquidglass.dev/ja-JP/docs/#morph) — 文字サイズを押すとボタンがツールバーに変わります。サイズを調整し、閉じるか Esc で戻します。
- [`lg-spotlight`](https://liquidglass.dev/ja-JP/docs/#spotlight) — ガイドを開始すると、景色が順番に強調されます。強調された景色を選ぶか、次へ進みます。
- [`lg-large-title`](https://liquidglass.dev/ja-JP/docs/#large-title) — リストをスクロールすると見出しが縮み、ガラスのナビゲーションバーに収まります。矢印で先頭や末尾に移動できます。
- [`lg-text-magnifier`](https://liquidglass.dev/ja-JP/docs/#text-magnifier) — ドラッグして文字を選択すると、拡大鏡が選択範囲の端を追います。Esc で隠します。
- [`lg-token-input`](https://liquidglass.dev/ja-JP/docs/#token-input) — 候補から選ぶか、タグを入力して Enter を押します。カンマ区切りで貼り付けると複数追加できます。
- [`lg-calendar`](https://liquidglass.dev/ja-JP/docs/#calendar) — 2 つの日付を選んで期間を指定します。Page Up と Page Down で月を移動できます。
- [`lg-submenu`](https://liquidglass.dev/ja-JP/docs/#submenu) — ファイルメニューを開いて移動先を選びます。矢印キーで移動し、Esc でひとつ上に戻ります。
- [`lg-selection-list`](https://liquidglass.dev/ja-JP/docs/#selection-list) — チェックボックスを縦にドラッグするか、Shift を押したまま範囲を選択します。上部に件数が表示されます。
- [`lg-split-view`](https://liquidglass.dev/ja-JP/docs/#split-view) — 仕切りをドラッグするか矢印キーで幅を変更します。画面が狭いときはアルバムとプレビューを切り替えられます。
- [`lg-palette`](https://liquidglass.dev/ja-JP/docs/#palette) — 色をクリックするか矢印キーで選びます。チェックマークと色名で選択した色がわかります。
- [`lg-nav-stack`](https://liquidglass.dev/ja-JP/docs/#nav-stack) — 設定を開き、左端からスワイプするか Esc を押して戻ります。ページごとにスクロール位置を記憶します。
- [`lg-image-viewer`](https://liquidglass.dev/ja-JP/docs/#image-viewer) — 写真を全画面で開きます。ピンチまたはダブルクリックで拡大・縮小し、拡大後はドラッグで移動できます。元のサイズで下にスワイプすると閉じます。
- [`lg-control-center`](https://liquidglass.dev/ja-JP/docs/#control-center) — タイルを開いて設定を変更します。サウンドをオフにすると音量調整が無効になり、オンに戻すと前の音量が復元されます。
- [`lg-transform-box`](https://liquidglass.dev/ja-JP/docs/#transform-box) — 写真をドラッグして移動し、四隅でサイズを変更し、上のハンドルで回転します。リセットすると位置、倍率、角度が元に戻ります。
- [`lg-pin-input`](https://liquidglass.dev/ja-JP/docs/#pin-input) — 6 桁の数字を入力するか貼り付けます。ガラスがカーソルに追従し、先頭のゼロもそのまま残ります。
- [`lg-split-button`](https://liquidglass.dev/ja-JP/docs/#split-button) — メインボタンで保存します。矢印を押すか、Alt と下矢印キーで他の操作を表示します。
- [`lg-tabs`](https://liquidglass.dev/ja-JP/docs/#tabs) — 矢印キーでパネルを切り替えます。別のパネルに移動しても設定は保持されます。
- [`lg-media-controls`](https://liquidglass.dev/ja-JP/docs/#media-controls) — 音声を再生し、ドラッグして再生位置を確認できます。音量や速度も調整できます。動画にも対応しています。
- [`lg-notification-stack`](https://liquidglass.dev/ja-JP/docs/#notification-stack) — グループを開き、通知を選んで詳細を確認します。スワイプかボタンでアーカイブし、直前の操作を取り消せます。
- [`lg-dial`](https://liquidglass.dev/ja-JP/docs/#dial) — 音量には上下限があり、角度は 360° を超えて回せます。Shift を押しながら微調整し、Esc でドラッグを取り消せます。
- [`lg-panel`](https://liquidglass.dev/ja-JP/docs/#panel) — 任意の内容を置けるすりガラスのカード。内部のコントロールには `--lg-surface: transparent` を指定します。
- [`lg-navbar`](https://liquidglass.dev/ja-JP/docs/#navbar) — リンクやボタンが並ぶナビゲーションバーです。ガラスのインジケーターはポインターを追い、バーから離れると現在の項目（`aria-current="page"`）に戻ります。
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/ja-JP/docs/#menubar) — メニューバーの各メニューがすりガラスのパネルとして開き、項目の間をハイライトが滑らかに移動します。矢印キー、Enter キー、Esc キーで操作できます。
- [`lg-toast` / `toast()`](https://liquidglass.dev/ja-JP/docs/#toast) — トーストは上から滑り込み、弾むように伸び縮みします。既定では自動的に消えます。通知領域に `aria-live="polite"` を指定しているため、スクリーンリーダーは読み上げを中断せずに通知できます。
- [`lg-dock`](https://liquidglass.dev/ja-JP/docs/#dock) — アイコンボタンを並べるガラスのバーです。拡大レンズがポインターやキーボードフォーカスに合わせて移動します。
- [`lg-lens`](https://liquidglass.dev/ja-JP/docs/#lens) — 不透明な背景のコンテンツを囲みます。レンズはポインターを追い、外側の DOM では文字の選択やリンクの操作ができます。

[光学属性](https://liquidglass.dev/ja-JP/docs/#optics) · [テーマ](https://liquidglass.dev/ja-JP/docs/#theming) · [アクセシビリティ](https://liquidglass.dev/ja-JP/docs/#a11y)

## テーマ

以下の 12 個のコンポーネントでは、角に緩やかな超楕円曲線を使うのが既定の設定です。輪郭、屈折、影に同じ曲線を適用します。

- 小型コントロール (K = 1.16) · `lg-switch`, `lg-slider`, `lg-segmented`, `lg-button`, `lg-action-button`, `lg-search`
- ナビゲーションとツールバー (K = 1.34) · `lg-navbar`, `lg-tabbar`, `lg-tabs`, `lg-toolbar`, `lg-dock`
- パネル (K = 1.46) · `lg-panel`

ほかの 50 個のコンポーネントでは、特定の部分にこの曲線を使います。例えば、`lg-sheet` は上の 2 つの角だけを丸め、`lg-split-button` は両端を丸めても区切り線は直線のままです。全 68 個のうち 62 個で角の形を切り替えられます。

<details>
<summary>10 個のコンポーネントで曲線が適用される部分</summary>

- [`lg-page-control`](https://liquidglass.dev/ja-JP/docs/#page-control) — ページの目印とページ数を囲む枠
- [`lg-pull-refresh`](https://liquidglass.dev/ja-JP/docs/#pull-refresh) — リストのパネルと更新ボタン
- [`lg-morph`](https://liquidglass.dev/ja-JP/docs/#morph) — 閉じた状態のボタンと展開時のツールバー
- [`lg-counter`](https://liquidglass.dev/ja-JP/docs/#counter) — スクロールする数字を囲む枠
- [`lg-progress`](https://liquidglass.dev/ja-JP/docs/#progress) — トラックと進捗バー。進捗がわずかでも両端の曲線を保ちます。
- [`lg-badge`](https://liquidglass.dev/ja-JP/docs/#badge) — 数字のバッジのみ。ドットの形は変わりません。
- [`lg-pin-input`](https://liquidglass.dev/ja-JP/docs/#pin-input) — 各桁の入力欄と移動するフォーカス枠
- [`lg-spotlight`](https://liquidglass.dev/ja-JP/docs/#spotlight) — ガイドパネルと閉じるボタン。切り抜きは対象に合わせて動きます。
- [`lg-text-magnifier`](https://liquidglass.dev/ja-JP/docs/#text-magnifier) — レンズの枠と拡大したテキストの表示領域
- [`lg-transform-box`](https://liquidglass.dev/ja-JP/docs/#transform-box) — 外側のパネルと表示領域。選択枠とハンドルの形は変わりません。

</details>

<details>
<summary>元の形を保つ 6 個のコンポーネント</summary>

`lg-checkbox`, `lg-dial`, `lg-glass-group`, `lg-lens`, `lg-scroll-area`, `lg-spinner`

</details>

超楕円をネイティブにサポートしていないブラウザでは、装飾レイヤーを多角形に切り抜いて曲線を再現します。

コンポーネントまたは祖先要素に `data-lg-shape="classic"` を指定すると、従来の角の形に戻ります。子孫要素に `data-lg-shape="soft"` を指定すると、継承した設定を上書きして新しい曲線を使えます。

SVG と WebGL では、`cornerK` が CSS の `superellipse(K)` に対応する輪郭を指定します。K は 1〜2 の範囲に制限され、`squircle` より優先されます。`curvature` は光が屈折する縁の断面形状を制御します。

## コア API

CSS の `filter` プロパティで要素に SVG フィルターを適用します。フィルター内の `feDisplacementMap` がマップに従ってピクセルを移動させます。

`createGlass(element, options)` は要素自体のピクセルをずらすレンズを追加します。レンズの移動時には変位マップを再利用します。形状や光学設定を変更すると、新しいマップが必要になる場合があります。

画像の例の後に `<script type="module">` タグを追加し、その中に次のコードを記述します。レンズが `x = 120` の位置に移動します。画像をダブルクリックするとレンズが消えます。

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js?v=contours-20'

const photo = document.querySelector('.hero > img')
const lens = createGlass(photo, { x: 40, y: 20, width: 160, height: 96, radius: 48 })
lens.update({ x: 120 })
photo.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

- `mapWidth`, `mapHeight` — キャッシュするマップの幅と高さを CSS ピクセルで指定します。既定値はどちらも 0 で、レンズの各寸法に追従します。寸法を固定すると、レンズを伸縮させてもマップを再利用できます。
- `mapRadius` — キャッシュするマップの角の半径を CSS ピクセルで指定します。既定値の −1 ではレンズの角の半径を使います。
- `mapScale` — CSS ピクセルあたりのマップのピクセル数です。既定値の 0 ではデバイスピクセル比を使います。上限は 2 で、大きな面ではさらに低くなります。

`renderLensMap(options, scale, encoding)` は `{ canvas, width, height, scale }` を返します。両レンダラーは `canvas` の変位マップを使います。`document` がない環境では、キャンバスは `null` です。`engine` の値は `blink`、`webkit`、`gecko`、`unknown` のいずれかです。

`scale` の既定値は 1 です。単一のレンズでは、`cornerK: 2` と `squircle: true` はどちらも指数 4 の超楕円を描きます。

第 3 引数は省略可能で、どちらのオプションも既定値は `false` です。`opaque` はレンズの外側を不透明なニュートラルグレーで塗りつぶします。`normalizedSpecular` は正規化したハイライトを青チャンネルに格納します。これにより、レンダラーはマップを再生成せずにハイライトの強さを調整できます。

## [WebGL](https://liquidglass.dev/ja-JP/docs/#webgl)

再生中の `<video>` やキャンバスの内容に屈折効果を加えるには、[glass-webgl.js](../lib/glass-webgl.js) を使います。SVG 版と同じ変位マップでレンズを WebGL に描画します。映像が引き伸ばされないよう、出力キャンバスの縦横比を入力に合わせてください。

`glass-webgl.js` と `liquid-glass.js` を同じフォルダーに置き、前者から `createGlassRenderer` をインポートします。連続描画には `renderer.start()`、1 フレームだけ描画するには `renderer.render()` を使います。入力側のキャンバスを描き直したら、次のフレームの前に `renderer.markSourceDirty()` を呼び出します。`renderer.setSource(next)` で入力を切り替え、`renderer.destroy()` でリソースを解放します。

## ブラウザー対応

Chrome や Edge などの Chromium 系ブラウザー、macOS と iOS の Safari、Firefox では、コントロール、レンズ、背景を指定したガラス要素で屈折効果を利用できます。

背景を指定しない場合、Chromium では `backdrop-filter` で背後のページに屈折効果を加えます。他のブラウザーではすりガラスのようにぼかします。

WebKit ではフィルターの入力サイズに上限があります。大きな領域はタイル状に分割されることがあるため、処理範囲を小さくしてください。

[`lg-panel`](https://liquidglass.dev/ja-JP/docs/#panel) — 屈折時のぼかしは既定で 2 px です。`blur="0"` で無効にできます。背景を指定しない場合、Safari と Firefox は代わりに `--lg-fallback` を使います。このフィルターを無効にするには `none` を指定します。ガラスの色合いは `--lg-tint` で個別に調整できます。

## AI エージェントのスキル

Claude Code と Codex 向けの `liquid-glass-web` スキルでは、屈折の仕組み、ブラウザーごとの調整、コンポーネントの使い方を解説しています。Chrome、WebKit、Firefox の描画結果を比較できる macOS 用のスクリーンショット撮影スクリプトも付属します。インストーラーは各エージェントのディレクトリを検出します。

実行前に[インストールスクリプト](../install-skill.sh)を確認してください。[スキルのフォルダー](../skill/liquid-glass-web)をエージェントの `skills` フォルダーにコピーすることもできます。

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

「メイン画像の上にガラスのナビゲーションバーを追加し、キーボードだけで各リンクを選んで開けることを確認してください」と依頼してみてください。

## ローカルでの開発

```sh
npm ci
npx playwright install chromium
npm run build
npm test
python3 skill/liquid-glass-web/scripts/serve.py . 4180
```

[日本語](http://localhost:4180/ja-JP/) · [ドキュメント](http://localhost:4180/ja-JP/docs/)

サイトの翻訳は `assets/locales/`、検索用の説明文は `scripts/languages.mjs` で編集します。README 専用の訳文は `scripts/readme.mjs`、テンプレートは `scripts/guides.mjs` にあります。`npm run build` でページとガイドを再生成し、`npm run check:build` で更新漏れを確認します。

ライブラリの変更後に `scripts/sync-skill.sh` でスキル内のコピーを更新します。変更を提出する前に `npm run check:sync` と `npm run check:types` を実行してください。

## 謝辞とライセンス

[MIT](../LICENSE) ライセンス。Aave Labs の [Building Glass for the Web](https://aave.com/design/building-glass-for-the-web) を参考に、変位マップで DOM を屈折させる手法を独自に実装しました。アイコンは [Lucide](https://lucide.dev) (ISC) です。

デモの壁紙の権利はそれぞれの権利者に帰属し、コードの MIT ライセンスの対象外です。
