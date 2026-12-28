# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · **日本語** · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

外部ライブラリなしで、光を屈折させるメニューやスイッチ、レンズを Web ページに追加できます。Chrome、Safari、Firefox で見え方を調整し、HTML をコピーできます。

[ホーム](https://liquidglass.dev/ja/) · [実験室](https://liquidglass.dev/ja/#playground) · [ドキュメント](https://liquidglass.dev/ja/docs/) · [コア API](https://liquidglass.dev/ja/docs/#api)

[![ガラスのレンズを通して Glass の文字と雪山の稜線が曲がって見えるデモ。](../images/alpine-social.jpg)](https://liquidglass.dev/ja/)

## インストール

圧縮版の `components.min.js` または非圧縮版の `components.js` のどちらか一方をページで一度読み込むと、すべての `lg-*` 要素が自動で有効になります。

```html
<script type="module" src="https://liquidglass.dev/lib/components.min.js"></script>
<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="音量"></lg-slider>
```

## 画像上のガラス

ボタンやパネル、ナビ、メニュー、通知、Dock の背景はコンテナの `data-lg-backdrop` で指定します。空なら CSS 背景、セレクターなら内部の画像です。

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

- [`lg-switch`](https://liquidglass.dev/ja/docs/#switch) — 標準チェックボックスです。白いつまみを長押しするとガラスに変わり、下のトラックを屈折させます。
- [`lg-slider`](https://liquidglass.dev/ja/docs/#slider) — 標準の範囲入力です。値が読めるよう、ガラスのつまみが塗りをわずかに曲げます。
- [`lg-segmented`](https://liquidglass.dev/ja/docs/#segmented) — ラジオグループです。矢印キーで選択すると、ガラスのレンズが速度に応じて伸びながら移動します。
- [`lg-button`](https://liquidglass.dev/ja/docs/#button) — 押すと縮むガラスのボタンです。`href` を指定するとリンクになります。
- [`lg-panel`](https://liquidglass.dev/ja/docs/#panel) — 任意の内容を置けるすりガラスのカード。内部のコントロールには `--lg-surface: transparent` を指定します。
- [`lg-navbar`](https://liquidglass.dev/ja/docs/#navbar) — リンクやボタンの上でガラスの表示がポインターを追い、現在の項目（`aria-current="page"`）に戻ります。
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/ja/docs/#menubar) — すりガラスのパネルで強調表示が滑らかに移動します。矢印、Enter、Escape で操作できます。
- [`lg-toast` / `toast()`](https://liquidglass.dev/ja/docs/#toast) — 通知は上から弾んで着地し、自動で消えます。読み上げには polite ライブ領域を使います。
- [`lg-dock`](https://liquidglass.dev/ja/docs/#dock) — アイコンボタンのガラス製の棚です。拡大レンズがポインターやキーボードのフォーカスを追います。
- [`lg-lens`](https://liquidglass.dev/ja/docs/#lens) — 不透明な背景のコンテンツを囲みます。レンズはポインターを追い、外側の DOM では文字の選択やリンクの操作ができます。

## コア API

`createGlass(element, options)` は要素自身の画素を曲げます。レンズの移動は軽く、形や光学設定が変わったときだけマップを再生成します。

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js'

const target = document.querySelector('[data-lg-backdrop]')
const lens = createGlass(target, { x: 24, y: 12, width: 120, height: 72, radius: 36 })
lens.update({ x: 96 })
target.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

[光学属性](https://liquidglass.dev/ja/docs/#optics) · [テーマ](https://liquidglass.dev/ja/docs/#theming) · [WebGL](https://liquidglass.dev/ja/docs/#webgl) · [TypeScript](https://github.com/gentpan/liquidglass/tree/main/lib)

## ブラウザー対応

Chrome、Safari、Firefox で背景画像を屈折させるには、`data-lg-backdrop` で画像を指定します。背後の任意の DOM 要素を屈折させられるのは Chromium のみで、ほかのブラウザではすりガラス風のぼかしがかかります。

WebKit の入力サイズ制限で分割されないよう領域を小さく保ちます。

## AI エージェントのスキル

リポジトリには Claude Code と Codex 用の `liquid-glass-web` が含まれます。実装方法、エンジン別の補正、部品の使い方と 3 ブラウザーの撮影スクリプトを提供します。

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

## 謝辞とライセンス

MIT ライセンス。Aave Labs の「Building Glass for the Web」に着想を得た独自実装です。壁紙の権利は各所有者に帰属します。

[MIT](../LICENSE) · [Lucide](https://lucide.dev) · [Aave Labs](https://aave.com/design/building-glass-for-the-web)
