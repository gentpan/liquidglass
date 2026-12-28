# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · **Deutsch** · [Português](pt.md) · [Italiano](it.md)

Erstelle Menüs, Schalter und Linsen mit 11 Webkomponenten ohne externe Abhängigkeiten. Passe die Brechung in Chrome, Safari oder Firefox an und kopiere das HTML.

[Startseite](https://liquidglass.dev/de/) · [Labor](https://liquidglass.dev/de/#playground) · [Doku](https://liquidglass.dev/de/docs/) · [Kern-API](https://liquidglass.dev/de/docs/#api)

[![Eine Glaslinse verzerrt das Wort Glass und den Umriss eines verschneiten Berges.](../images/alpine-social.jpg)](https://liquidglass.dev/de/)

## Installation

Lade pro Seite einmal entweder die minimierte Datei `components.min.js` oder den Quellcode `components.js`. Beide aktivieren automatisch alle `lg-*`-Elemente.

```html
<script type="module" src="https://liquidglass.dev/lib/components.min.js"></script>
<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="Lautstärke"></lg-slider>
```

## Glas über Bildern

Buttons, Panels, Leisten, Menüs, Mitteilungen und Dock beziehen den Hintergrund über `data-lg-backdrop` am Container. Ein leerer Wert nutzt den CSS-Hintergrund, ein Selektor ein enthaltenes Bild.

```html
<div data-lg-backdrop="img" style="position:relative;padding:2rem">
  <img src="photo.jpg" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
  <lg-navbar>
    <a href="/" aria-current="page">Startseite</a>
    <a href="/docs/">Doku</a>
  </lg-navbar>
</div>
```

## Komponenten

- [`lg-switch`](https://liquidglass.dev/de/docs/#switch) — Native Checkbox mit weißem Griff. Beim Gedrückthalten wird er zu Glas und verzerrt die Spur darunter.
- [`lg-slider`](https://liquidglass.dev/de/docs/#slider) — Nativer Regler. Der Glasgriff verzerrt die Füllung nur leicht, damit der Wert ablesbar bleibt.
- [`lg-segmented`](https://liquidglass.dev/de/docs/#segmented) — Gruppe von Optionsfeldern mit einer federnden Linse, die sich bei schnellen Bewegungen stärker dehnt. Auswahl per Pfeiltaste.
- [`lg-button`](https://liquidglass.dev/de/docs/#button) — Glas, das beim Drücken nachgibt. Mit `href` entsteht ein Link.
- [`lg-panel`](https://liquidglass.dev/de/docs/#panel) — Milchglaskarte für beliebige Inhalte. Verwende innen `--lg-surface: transparent` für Steuerelemente.
- [`lg-navbar`](https://liquidglass.dev/de/docs/#navbar) — Links oder Tasten mit einer Markierung, die dem Zeiger folgt und zum aktuellen Eintrag (`aria-current="page"`) zurückkehrt.
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/de/docs/#menubar) — Menüs öffnen sich als Milchglaspanel mit gleitender Auswahl. Pfeiltasten, Eingabe und Escape werden unterstützt.
- [`lg-toast` / `toast()`](https://liquidglass.dev/de/docs/#toast) — Sie federt von oben herein, dehnt sich beim Landen aus und verschwindet automatisch. Eine höfliche Live-Region informiert Screenreader.
- [`lg-dock`](https://liquidglass.dev/de/docs/#dock) — Glasleiste für Symboltasten. Eine Lupe folgt dem Zeiger oder dem Tastaturfokus.
- [`lg-lens`](https://liquidglass.dev/de/docs/#lens) — Umschließt Inhalte auf deckendem Hintergrund und folgt dem Zeiger. Außerhalb bleibt das DOM mit auswählbarem Text und anklickbaren Links erhalten.

## Kern-API

`createGlass(element, options)` verzerrt die Pixel des Elements. Verschieben kostet wenig. Die Karte wird nur bei geänderter Form oder Optik neu berechnet.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js'

const target = document.querySelector('[data-lg-backdrop]')
const lens = createGlass(target, { x: 24, y: 12, width: 120, height: 72, radius: 36 })
lens.update({ x: 96 })
target.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

[Optische Attribute](https://liquidglass.dev/de/docs/#optics) · [Design](https://liquidglass.dev/de/docs/#theming) · [WebGL](https://liquidglass.dev/de/docs/#webgl) · [TypeScript](https://github.com/gentpan/liquidglass/tree/main/lib)

## Browserunterstützung

Mit `data-lg-backdrop` legst du das Hintergrundbild für die Lichtbrechung in Chrome, Safari und Firefox fest. Nur Chromium kann beliebige DOM-Inhalte hinter der Komponente verzerren. Andere Browser zeigen sie weichgezeichnet an.

Halte Filterflächen klein. WebKit begrenzt die Eingabegröße und kann große Flächen in Kacheln teilen.

## Skill für KI-Agenten

Das Repository enthält `liquid-glass-web` für Claude Code und Codex mit Technik, Anpassungen pro Engine, Komponentenmustern und einem Screenshot-Skript für Chrome, WebKit und Firefox.

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

## Dank und Lizenz

MIT-Lizenz. Eigenständige Umsetzung nach einer Idee aus „Building Glass for the Web“ von Aave Labs. Die Rechte an den Hintergrundbildern liegen bei den jeweiligen Inhabern.

[MIT](../LICENSE) · [Lucide](https://lucide.dev) · [Aave Labs](https://aave.com/design/building-glass-for-the-web)
