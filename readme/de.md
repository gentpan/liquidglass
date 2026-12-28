# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [繁體中文](zh-TW.md) · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · **Deutsch** · [Português](pt.md) · [Italiano](it.md)

Erstelle Menüs, Schalter und Linsen mit Glaseffekt. 11 Webkomponenten ohne externe Abhängigkeiten. Passe die Lichtbrechung in Chrome, Safari oder Firefox an und kopiere den HTML-Code.

[Startseite](https://liquidglass.dev/de-DE/) · [Labor](https://liquidglass.dev/de-DE/#playground) · [Doku](https://liquidglass.dev/de-DE/docs/) · [Kern-API](https://liquidglass.dev/de-DE/docs/#api)

[![Eine Glaslinse verzerrt das Wort Glass und den Umriss eines verschneiten Berges.](../images/alpine-social.jpg)](https://liquidglass.dev/de-DE/)

## Installation

Lade pro Seite einmal entweder die minimierte Datei `components.min.js` oder den Quellcode `components.js`. Beide aktivieren automatisch alle `lg-*`-Elemente.

```html
<script type="module" src="https://liquidglass.dev/lib/components.min.js"></script>
<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="Lautstärke"></lg-slider>
```

## Glas über Bildern

Lege den Hintergrund für Schaltflächen, Panels, Navigationsleisten, Menüs, Mitteilungen und das Dock mit `data-lg-backdrop` am Container fest. Ein leerer Wert verwendet dessen CSS-Hintergrund. Ein Selektor verweist auf ein Bild im Container. Mit `backdrop` kannst du den Bildselektor direkt an einer Komponente angeben.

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

- [`lg-switch`](https://liquidglass.dev/de-DE/docs/#switch) — Native Checkbox mit weißem Griff. Beim Gedrückthalten wird er zu Glas und verzerrt die Spur darunter.
- [`lg-slider`](https://liquidglass.dev/de-DE/docs/#slider) — Nativer Regler. Der Glasgriff verzerrt die Füllung nur leicht, damit der Wert ablesbar bleibt.
- [`lg-segmented`](https://liquidglass.dev/de-DE/docs/#segmented) — Gruppe von Optionsfeldern mit einer federnden Linse, die sich bei schnellen Bewegungen stärker dehnt. Auswahl per Pfeiltaste.
- [`lg-button`](https://liquidglass.dev/de-DE/docs/#button) — Eine kapselförmige Schaltfläche aus Glas, die beim Drücken nachgibt. Mit `href` wird sie zum Link.
- [`lg-panel`](https://liquidglass.dev/de-DE/docs/#panel) — Milchglaskarte für beliebige Inhalte. Verwende innen `--lg-surface: transparent` für Steuerelemente.
- [`lg-navbar`](https://liquidglass.dev/de-DE/docs/#navbar) — Die Glasmarkierung folgt dem Mauszeiger über die Links oder Schaltflächen und kehrt dann zum aktuellen Eintrag (`aria-current="page"`) zurück.
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/de-DE/docs/#menubar) — Menüs öffnen sich als Milchglaspanel mit gleitender Auswahl. Pfeiltasten, Eingabe und Escape werden unterstützt.
- [`lg-toast` / `toast()`](https://liquidglass.dev/de-DE/docs/#toast) — Mitteilungen gleiten von oben ins Bild, dehnen sich beim Einfedern und verschwinden standardmäßig von selbst. Dank `aria-live="polite"` können Screenreader sie vorlesen, ohne die laufende Ausgabe zu unterbrechen.
- [`lg-dock`](https://liquidglass.dev/de-DE/docs/#dock) — Glasleiste für Symboltasten. Eine Lupe folgt dem Zeiger oder dem Tastaturfokus.
- [`lg-lens`](https://liquidglass.dev/de-DE/docs/#lens) — Umschließe Inhalte mit undurchsichtigem Hintergrund. Die Linse folgt dem Zeiger und verzerrt den Inhalt unter ihr. Außerhalb der Linse bleibt das DOM erhalten. Du kannst Text auswählen und Links anklicken.

## Kern-API

`createGlass(element, options)` legt eine Linse über das Element und verschiebt dessen Pixel. Beim Verschieben der Linse wird die vorhandene Verschiebungskarte wiederverwendet. Änderungen an der Form oder Optik können eine neue Karte erfordern.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js'

const target = document.querySelector('[data-lg-backdrop]')
const lens = createGlass(target, { x: 24, y: 12, width: 120, height: 72, radius: 36 })
lens.update({ x: 96 })
target.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

[Optische Attribute](https://liquidglass.dev/de-DE/docs/#optics) · [Design](https://liquidglass.dev/de-DE/docs/#theming) · [WebGL](https://liquidglass.dev/de-DE/docs/#webgl) · [TypeScript](https://github.com/gentpan/liquidglass/tree/main/lib)

## Browserunterstützung

Mit `data-lg-backdrop` legst du das Hintergrundbild für die Lichtbrechung in Chrome, Safari und Firefox fest. Nur Chromium kann beliebige DOM-Inhalte hinter der Komponente verzerren. Andere Browser zeigen sie weichgezeichnet an.

Halte Filterflächen klein. WebKit begrenzt die Eingabegröße und kann große Flächen in Kacheln teilen.

## Skill für KI-Agenten

Der Skill `liquid-glass-web` für Claude Code und Codex erklärt die Lichtbrechung, browserspezifische Anpassungen und den Einsatz der Komponenten. Ein macOS-Skript erstellt Screenshots zum Vergleich in Chrome, WebKit und Firefox. Das Installationsskript erkennt die Verzeichnisse der Agenten auf deinem Rechner.

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

## Dank und Lizenz

MIT-Lizenz. Eigenständige Umsetzung nach einer Idee aus „Building Glass for the Web“ von Aave Labs. Die Rechte an den Hintergrundbildern liegen bei den jeweiligen Inhabern.

[MIT](../LICENSE) · [Lucide](https://lucide.dev) · [Aave Labs](https://aave.com/design/building-glass-for-the-web)
