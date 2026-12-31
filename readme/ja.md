# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [繁體中文](zh-TW.md) · **日本語** · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

外部ライブラリ不要の 15 個の Web コンポーネントで、ガラスのようなメニューやスイッチ、レンズを作成できます。屈折やぼかしをリアルタイムで調整し、生成された HTML をコピーして使えます。

[ホーム](https://liquidglass.dev/ja-JP/) · [作例](https://liquidglass.dev/ja-JP/#components) · [実験室](https://liquidglass.dev/ja-JP/#playground) · [ドキュメント](https://liquidglass.dev/ja-JP/docs/) · [コア API](https://liquidglass.dev/ja-JP/docs/#api) · [AI エージェントのスキル](../skill/liquid-glass-web/SKILL.md)

[![ガラスのレンズを通して Glass の文字と雪山の稜線が曲がって見えるデモ。](../images/alpine-social.jpg)](https://liquidglass.dev/ja-JP/)

## インストール

次のコードを HTML ファイルとして保存し、ブラウザーで開きます。スイッチを押し続けると、白いつまみが大きくなってガラスのレンズに変わり、下のトラックが屈折して見えます。

```html
<!doctype html>
<html lang="ja-JP">
<meta charset="utf-8">
<title>Liquid Glass</title>
<script type="module" src="https://liquidglass.dev/lib/components.min.js?v=controls-1"></script>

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
- [`lg-panel`](https://liquidglass.dev/ja-JP/docs/#panel) — 任意の内容を置けるすりガラスのカード。内部のコントロールには `--lg-surface: transparent` を指定します。
- [`lg-navbar`](https://liquidglass.dev/ja-JP/docs/#navbar) — リンクやボタンが並ぶナビゲーションバーです。ガラスのインジケーターはポインターを追い、バーから離れると現在の項目（`aria-current="page"`）に戻ります。
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/ja-JP/docs/#menubar) — メニューバーの各メニューがすりガラスのパネルとして開き、項目の間をハイライトが滑らかに移動します。矢印キー、Enter キー、Esc キーで操作できます。
- [`lg-toast` / `toast()`](https://liquidglass.dev/ja-JP/docs/#toast) — トーストは上から滑り込み、弾むように伸び縮みします。既定では自動的に消えます。通知領域に `aria-live="polite"` を指定しているため、スクリーンリーダーは読み上げを中断せずに通知できます。
- [`lg-dock`](https://liquidglass.dev/ja-JP/docs/#dock) — アイコンボタンを並べるガラスのバーです。拡大レンズがポインターやキーボードフォーカスに合わせて移動します。
- [`lg-lens`](https://liquidglass.dev/ja-JP/docs/#lens) — 不透明な背景のコンテンツを囲みます。レンズはポインターを追い、外側の DOM では文字の選択やリンクの操作ができます。

[光学属性](https://liquidglass.dev/ja-JP/docs/#optics) · [テーマ](https://liquidglass.dev/ja-JP/docs/#theming) · [アクセシビリティ](https://liquidglass.dev/ja-JP/docs/#a11y)

## コア API

CSS の `filter` プロパティで要素に SVG フィルターを適用します。フィルター内の `feDisplacementMap` がマップに従ってピクセルを移動させます。

`createGlass(element, options)` は要素自体のピクセルをずらすレンズを追加します。レンズの移動時には変位マップを再利用します。形状や光学設定を変更すると、新しいマップが必要になる場合があります。

画像の例の後に `<script type="module">` タグを追加し、その中に次のコードを記述します。レンズが `x = 120` の位置に移動します。画像をダブルクリックするとレンズが消えます。

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js?v=controls-1'

const photo = document.querySelector('.hero > img')
const lens = createGlass(photo, { x: 40, y: 20, width: 160, height: 96, radius: 48 })
lens.update({ x: 120 })
photo.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

- `mapWidth`, `mapHeight` — キャッシュするマップの幅と高さを CSS ピクセルで指定します。既定値はどちらも 0 で、レンズの各寸法に追従します。寸法を固定すると、レンズを伸縮させてもマップを再利用できます。
- `mapRadius` — キャッシュするマップの角の半径を CSS ピクセルで指定します。既定値の −1 ではレンズの角の半径を使います。
- `mapScale` — CSS ピクセルあたりのマップのピクセル数です。既定値の 0 ではデバイスピクセル比を使います。上限は 2 で、大きな面ではさらに低くなります。

`renderLensMap(options, scale, encoding)` は `{ canvas, width, height, scale }` を返します。両レンダラーは `canvas` の変位マップを使います。`document` がない環境では、キャンバスは `null` です。`engine` の値は `blink`、`webkit`、`gecko`、`unknown` のいずれかです。

`scale` の既定値は 1 です。`options.squircle` を `true` にすると、マップの角が指数 4 の超楕円に沿います。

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
