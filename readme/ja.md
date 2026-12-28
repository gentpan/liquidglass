# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [繁體中文](zh-TW.md) · **日本語** · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

外部ライブラリ不要の 11 個の Web コンポーネントで、ガラスのメニューやスイッチ、レンズを作成できます。Chrome、Safari、Firefox で屈折効果を調整し、HTML をコピーできます。

[ホーム](https://liquidglass.dev/ja-JP/) · [実験室](https://liquidglass.dev/ja-JP/#playground) · [ドキュメント](https://liquidglass.dev/ja-JP/docs/) · [コア API](https://liquidglass.dev/ja-JP/docs/#api)

[![ガラスのレンズを通して Glass の文字と雪山の稜線が曲がって見えるデモ。](../images/alpine-social.jpg)](https://liquidglass.dev/ja-JP/)

## インストール

圧縮版の `components.min.js` または非圧縮版の `components.js` のどちらか一方をページで一度読み込むと、すべての `lg-*` 要素が自動で有効になります。

```html
<script type="module" src="https://liquidglass.dev/lib/components.min.js"></script>
<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="音量"></lg-slider>
```

## 画像上のガラス

ボタン、パネル、ナビゲーションバー、メニュー、トースト、Dock の背景は、親コンテナの `data-lg-backdrop` で指定します。空にするとコンテナの CSS 背景が使われます。セレクターを指定すると、コンテナ内の画像が使われます。個別の要素には `backdrop` で画像のセレクターを指定できます。

```html
<div data-lg-backdrop="img" style="position:relative;padding:2rem">
  <img src="photo.jpg" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
  <lg-navbar>
    <a href="/" aria-current="page">ホーム</a>
    <a href="/docs/">ドキュメント</a>
  </lg-navbar>
</div>
```

## コンポーネント

- [`lg-switch`](https://liquidglass.dev/ja-JP/docs/#switch) — 標準のチェックボックスを使ったスイッチです。押している間は白いつまみがガラスに変わり、下のトラックが屈折して見えます。
- [`lg-slider`](https://liquidglass.dev/ja-JP/docs/#slider) — 標準の範囲入力を使ったスライダーです。現在の値がわかるように、ガラスのつまみによるトラックの塗りつぶし部分の屈折を抑えています。
- [`lg-segmented`](https://liquidglass.dev/ja-JP/docs/#segmented) — ラジオグループです。矢印キーで選択すると、ガラスのレンズが速度に応じて伸びながら移動します。
- [`lg-button`](https://liquidglass.dev/ja-JP/docs/#button) — 押すと縮むガラスのボタンです。`href` を指定するとリンクになります。
- [`lg-panel`](https://liquidglass.dev/ja-JP/docs/#panel) — 任意の内容を置けるすりガラスのカード。内部のコントロールには `--lg-surface: transparent` を指定します。
- [`lg-navbar`](https://liquidglass.dev/ja-JP/docs/#navbar) — リンクやボタンの上でガラスの表示がポインターを追い、現在の項目（`aria-current="page"`）に戻ります。
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/ja-JP/docs/#menubar) — すりガラスのパネルで強調表示が滑らかに移動します。矢印、Enter、Escape で操作できます。
- [`lg-toast` / `toast()`](https://liquidglass.dev/ja-JP/docs/#toast) — トーストは上から滑り込み、弾むように伸び縮みします。既定では自動的に消えます。通知領域に `aria-live="polite"` を指定しているため、スクリーンリーダーは読み上げを中断せずに通知できます。
- [`lg-dock`](https://liquidglass.dev/ja-JP/docs/#dock) — アイコンボタンを並べるガラスのバーです。拡大レンズがポインターやキーボードフォーカスに合わせて移動します。
- [`lg-lens`](https://liquidglass.dev/ja-JP/docs/#lens) — 不透明な背景のコンテンツを囲みます。レンズはポインターを追い、外側の DOM では文字の選択やリンクの操作ができます。

## コア API

`createGlass(element, options)` は要素自体のピクセルをずらすレンズを追加します。レンズの移動時には変位マップを再利用します。形状や光学設定を変更すると、新しいマップが必要になる場合があります。

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js'

const target = document.querySelector('[data-lg-backdrop]')
const lens = createGlass(target, { x: 24, y: 12, width: 120, height: 72, radius: 36 })
lens.update({ x: 96 })
target.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

[光学属性](https://liquidglass.dev/ja-JP/docs/#optics) · [テーマ](https://liquidglass.dev/ja-JP/docs/#theming) · [WebGL](https://liquidglass.dev/ja-JP/docs/#webgl) · [TypeScript](https://github.com/gentpan/liquidglass/tree/main/lib)

## ブラウザー対応

Chrome、Safari、Firefox で背景画像を屈折させるには、`data-lg-backdrop` で画像を指定します。背後の任意の DOM 要素を屈折させられるのは Chromium のみで、ほかのブラウザではすりガラス風のぼかしがかかります。

WebKit ではフィルターの入力サイズに上限があります。大きな領域はタイル状に分割されることがあるため、処理範囲を小さくしてください。

## AI エージェントのスキル

Claude Code と Codex 向けの `liquid-glass-web` スキルでは、屈折の仕組み、ブラウザーごとの調整、コンポーネントの使い方を解説しています。Chrome、WebKit、Firefox の描画結果を比較できる macOS 用のスクリーンショット撮影スクリプトも付属します。インストーラーは各エージェントのディレクトリを検出します。

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

## 謝辞とライセンス

MIT ライセンス。Aave Labs の「Building Glass for the Web」に着想を得た独自実装です。壁紙の権利は各所有者に帰属します。

[MIT](../LICENSE) · [Lucide](https://lucide.dev) · [Aave Labs](https://aave.com/design/building-glass-for-the-web)
