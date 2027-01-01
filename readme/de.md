# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [繁體中文](zh-TW.md) · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · **Deutsch** · [Português](pt.md) · [Italiano](it.md)

Mit den 68 Webkomponenten von Liquid Glass erstellst du Menüs, Schalter und Linsen mit Glaseffekt ohne externe Abhängigkeiten. Passe die Lichtbrechung in Chrome, Safari oder Firefox an und kopiere den HTML-Code.

[Startseite](https://liquidglass.dev/de-DE/) · [Beispiele](https://liquidglass.dev/de-DE/#components) · [Labor](https://liquidglass.dev/de-DE/#playground) · [Doku](https://liquidglass.dev/de-DE/docs/) · [Kern-API](https://liquidglass.dev/de-DE/docs/#api) · [Skill für KI-Agenten](../skill/liquid-glass-web/SKILL.md)

[![Eine Glaslinse verzerrt das Wort Glass und den Umriss eines verschneiten Berges.](../images/alpine-social.jpg)](https://liquidglass.dev/de-DE/)

## Installation

Speichere das Beispiel als HTML-Datei und öffne sie im Browser. Halte den Schalter gedrückt. Der weiße Schieber vergrößert sich und wird zu einer Glaslinse, die die Spur darunter verzerrt.

```html
<!doctype html>
<html lang="de-DE">
<meta charset="utf-8">
<title>Liquid Glass</title>
<script type="module" src="https://liquidglass.dev/lib/components.min.js?v=contours-20"></script>

<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="Lautstärke"></lg-slider>
<lg-segmented value="week" label="Zeitraum">
  <button value="day">Tag</button>
  <button value="week">Woche</button>
</lg-segmented>
```

[Gestalte das Glas](https://liquidglass.dev/de-DE/#playground) — Passe die Linse an und kopiere den HTML-Code oder teile die Einstellungen per Link. Das Beispielbild im HTML kannst du durch dein eigenes ersetzen.

## Welche Datei brauche ich?

Lade pro Seite einmal entweder die minimierte Datei `components.min.js` oder den Quellcode `components.js`. Beide aktivieren automatisch alle `lg-*`-Elemente.

Zum Selbsthosten genügt [components.min.js](../lib/components.min.js). Die Engine ist enthalten. Für den unkomprimierten Quellcode speichere [liquid-glass.js](../lib/liquid-glass.js) und [components.js](../lib/components.js) im selben Ordner und importiere `components.js`. Dank CORS kannst du die gehosteten Dateien auch direkt importieren.

Die Dateien auf der Website werden bei jeder Veröffentlichung aktualisiert. Für eine feste Version hostest du die Dateien eines bestimmten Commits selbst. Bei serverseitigem Rendering lädst du die Komponenten im Browser.

Die TypeScript-Deklarationen findest du hier für die [Komponenten](../lib/components.d.ts), die [Kern-API](../lib/liquid-glass.d.ts) und den [WebGL-Renderer](../lib/glass-webgl.d.ts).

## Glas über Bildern

Lege den Hintergrund für Schaltflächen, Panels, Navigationsleisten, Menüs, Mitteilungen und das Dock mit `data-lg-backdrop` am Container fest. Ein leerer Wert verwendet dessen CSS-Hintergrund. Ein Selektor verweist auf ein Bild im Container. Mit `backdrop` kannst du den Bildselektor direkt an einer Komponente angeben.

Füge diesen Code unter dem ersten Beispiel ein und ersetze `photo.jpg` durch die URL deines Bildes.

```html
<style>
  .hero { position: relative; padding: 3rem; }
  .hero > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
</style>
<div class="hero" data-lg-backdrop="img">
  <img src="photo.jpg" alt="">
  <lg-navbar>
    <a href="https://liquidglass.dev/de-DE/" aria-current="page">Startseite</a>
    <a href="https://liquidglass.dev/de-DE/docs/">Doku</a>
  </lg-navbar>
</div>
```

![Gläserne Menüleiste mit geöffnetem Menü „Bearbeiten“ und Dock vor verschneiten Bergen](../.github/menubar.jpg)

## Komponenten

- [`lg-switch`](https://liquidglass.dev/de-DE/docs/#switch) — Der Schalter verwendet ein natives Kontrollkästchen. Hältst du ihn gedrückt, wird der weiße Schieber zu einer Glaslinse, die die Spur darunter verzerrt.
- [`lg-slider`](https://liquidglass.dev/de-DE/docs/#slider) — Der Schieberegler verwendet ein natives Eingabefeld vom Typ `range`. Die Glaslinse verzerrt die Spur nur leicht. So bleibt erkennbar, wie weit der Balken gefüllt ist.
- [`lg-segmented`](https://liquidglass.dev/de-DE/docs/#segmented) — Gruppe von Optionsfeldern mit einer federnden Linse, die sich bei schnellen Bewegungen stärker dehnt. Auswahl per Pfeiltaste.
- [`lg-button`](https://liquidglass.dev/de-DE/docs/#button) — Eine kapselförmige Schaltfläche aus Glas, die beim Drücken nachgibt. Mit `href` wird sie zum Link.
- [`lg-action-button`](https://liquidglass.dev/de-DE/docs/#action-button) — Beim Drücken verschmilzt der Pfeil mit der Taste. Die Demo simuliert das Speichern und setzt sich zurück.
- [`lg-slide-confirm`](https://liquidglass.dev/de-DE/docs/#slide-confirm) — Pfeil bis zum Ende ziehen und loslassen. Früheres Loslassen bricht ab. Eingabe oder Leertaste bestätigt ebenfalls.
- [`lg-sheet`](https://liquidglass.dev/de-DE/docs/#sheet) — Griff ziehen oder mit den Pfeiltasten die Höhe ändern. Zum Schließen nach unten ziehen oder Esc drücken.
- [`lg-popover`](https://liquidglass.dev/de-DE/docs/#popover) — Das Panel öffnet sich an der Taste, bei Platzmangel nach oben. Ein Klick außerhalb oder Esc schließt es.
- [`lg-input`](https://liquidglass.dev/de-DE/docs/#input) — Beim Tippen löst sich rechts eine Löschtaste. Nach dem Leeren bleibt der Cursor im Feld.
- [`lg-search`](https://liquidglass.dev/de-DE/docs/#search) — Bereich wählen und tippen, um zu filtern. Mit den Pfeiltasten navigieren und mit Enter auswählen.
- [`lg-select`](https://liquidglass.dev/de-DE/docs/#select) — Mit den Pfeiltasten durch die Optionen gehen, mit Enter auswählen oder mit Esc abbrechen.
- [`lg-dialog`](https://liquidglass.dev/de-DE/docs/#dialog) — Im Dialog den Namen ändern. Der Hintergrund wird unscharf. Beim Schließen erhält die Taste wieder den Fokus.
- [`lg-tabbar`](https://liquidglass.dev/de-DE/docs/#tabbar) — Die Linse über die untere Leiste ziehen und loslassen, um die Ansicht zu wechseln.
- [`lg-datepicker`](https://liquidglass.dev/de-DE/docs/#datepicker) — Eine Spalte ziehen oder die Pfeiltasten nutzen. Die Räder laufen aus und passen das Datum an kürzere Monate an.
- [`lg-carousel`](https://liquidglass.dev/de-DE/docs/#carousel) — Wischen oder die Pfeile nutzen, um das Foto zu wechseln. Am Glasrand wird das Bild gebrochen.
- [`lg-accordion`](https://liquidglass.dev/de-DE/docs/#accordion) — Beim Öffnen erscheint eine eigene Glasfläche. Mit multiple bleiben mehrere Bereiche geöffnet.
- [`lg-scroll-area`](https://liquidglass.dev/de-DE/docs/#scroll-area) — Beim Scrollen blenden die Ränder nur dort aus, wo weiterer Inhalt folgt.
- [`lg-context-menu`](https://liquidglass.dev/de-DE/docs/#context-menu) — Rechtsklick, langes Drücken oder Shift+F10 öffnet das Menü. Escape setzt den Fokus zurück.
- [`lg-stepper`](https://liquidglass.dev/de-DE/docs/#stepper) — Halte eine Taste gedrückt oder gib eine Zahl direkt ein.
- [`lg-progress`](https://liquidglass.dev/de-DE/docs/#progress) — Ändere den Wert mit den Tasten. Ohne value erscheint eine Warteanimation.
- [`lg-checkbox`](https://liquidglass.dev/de-DE/docs/#checkbox) — Wähle alle oder einzelne Einträge aus. Ein Strich zeigt eine Teilauswahl an.
- [`lg-radio-group`](https://liquidglass.dev/de-DE/docs/#radio-group) — Wähle per Klick oder Pfeiltasten eine Option. Die Linse folgt der Auswahl.
- [`lg-range-slider`](https://liquidglass.dev/de-DE/docs/#range-slider) — Ziehe an beiden Griffen. Die Linsen verbinden sich beim Annähern und trennen sich beim Auseinanderziehen.
- [`lg-timepicker`](https://liquidglass.dev/de-DE/docs/#timepicker) — Stelle Stunden und Minuten mit den Rollen, Pfeiltasten oder Zifferntasten ein.
- [`lg-tooltip`](https://liquidglass.dev/de-DE/docs/#tooltip) — Zeige auf die Schaltfläche, fokussiere sie oder halte sie gedrückt. Escape schließt den Hinweis.
- [`lg-spinner`](https://liquidglass.dev/de-DE/docs/#spinner) — Ein wandernder Lichtreflex zeigt den Fortschritt an. Bei reduzierter Bewegung bleibt die Anzeige statisch.
- [`lg-counter`](https://liquidglass.dev/de-DE/docs/#counter) — Ändere den Wert, um die Ziffern hinter der Linse auf- oder abrollen zu lassen.
- [`lg-badge`](https://liquidglass.dev/de-DE/docs/#badge) — Ab 100 erscheint 99+. Screenreader lesen den genauen Wert vor.
- [`lg-toolbar`](https://liquidglass.dev/de-DE/docs/#toolbar) — Blende weitere Werkzeuge ein und wechsle mit den Pfeiltasten zwischen ihnen.
- [`lg-sidebar`](https://liquidglass.dev/de-DE/docs/#sidebar) — Klappe die Leiste auf Symbole ein. Beim Scrollen verblassen die Ränder.
- [`lg-speed-dial`](https://liquidglass.dev/de-DE/docs/#speed-dial) — Öffne das Menü. Mit Esc kehrt der Fokus zur Haupttaste zurück.
- [`lg-glass-group`](https://liquidglass.dev/de-DE/docs/#glass-group) — Ändere den Abstand, um die drei Glasflächen zu verbinden oder zu trennen.
- [`lg-swipe-actions`](https://liquidglass.dev/de-DE/docs/#swipe-actions) — Wische nach links oder rechts. Auch die Menütaste und Pfeiltasten zeigen die Aktionen.
- [`lg-chip`](https://liquidglass.dev/de-DE/docs/#chip) — Wähle mehrere Filter oder entferne sie mit ×. Zurücksetzen stellt die Liste wieder her.
- [`lg-textarea`](https://liquidglass.dev/de-DE/docs/#textarea) — Schreibe eine Notiz. Das Feld wächst auf bis zu fünf Zeilen und zählt die Zeichen.
- [`lg-picker`](https://liquidglass.dev/de-DE/docs/#picker) — Wähle die Zeiteinheit durch Ziehen, Scrollen oder mit den Pfeiltasten.
- [`lg-reorder-list`](https://liquidglass.dev/de-DE/docs/#reorder-list) — Ziehe am Griff oder fokussiere ihn und drücke ↑ oder ↓. Esc bricht das Ziehen ab.
- [`lg-page-control`](https://liquidglass.dev/de-DE/docs/#page-control) — Streiche zur Vorschau über die Markierungen. Lasse los oder nutze die Pfeiltasten zum Blättern.
- [`lg-command-palette`](https://liquidglass.dev/de-DE/docs/#command-palette) — Suche eine Komponente und öffne die Dokumentation mit Enter. Außerhalb von Textfeldern öffnet ⌘K oder Strg+K die Palette.
- [`lg-pull-refresh`](https://liquidglass.dev/de-DE/docs/#pull-refresh) — Ziehe die Liste oben nach unten und lasse los, wenn die Taste blau wird. Oder drücke auf Aktualisieren.
- [`lg-edit-menu`](https://liquidglass.dev/de-DE/docs/#edit-menu) — Wähle Text zum Kopieren oder Hervorheben aus. Alt+F10 setzt den Fokus auf das Menü.
- [`lg-morph`](https://liquidglass.dev/de-DE/docs/#morph) — Öffne die Schriftgröße. Die Taste wird zur Werkzeugleiste. Passe die Größe an und schließe die Leiste mit Esc.
- [`lg-spotlight`](https://liquidglass.dev/de-DE/docs/#spotlight) — Starte die Führung. Wähle die hervorgehobene Ansicht oder wechsle zur nächsten.
- [`lg-large-title`](https://liquidglass.dev/de-DE/docs/#large-title) — Scrolle in der Liste, bis der Titel in die Glasleiste schrumpft. Die Pfeile führen zum Anfang oder Ende.
- [`lg-text-magnifier`](https://liquidglass.dev/de-DE/docs/#text-magnifier) — Ziehe über eine Textzeile. Die Lupe folgt dem Ende der Auswahl. Esc blendet sie aus.
- [`lg-token-input`](https://liquidglass.dev/de-DE/docs/#token-input) — Wähle einen Vorschlag oder gib ein Tag ein und drücke die Eingabetaste. Füge mehrere Tags durch Kommas getrennt ein.
- [`lg-calendar`](https://liquidglass.dev/de-DE/docs/#calendar) — Wähle zwei Tage für einen Zeitraum, auch über Monatsgrenzen hinweg. Mit Bild auf und Bild ab wechselst du den Monat.
- [`lg-submenu`](https://liquidglass.dev/de-DE/docs/#submenu) — Öffne das Dateimenü und wähle ein Ziel. Navigiere mit den Pfeiltasten und gehe mit Esc eine Ebene zurück.
- [`lg-selection-list`](https://liquidglass.dev/de-DE/docs/#selection-list) — Ziehe über die Kontrollkästchen oder halte die Umschalttaste für einen Bereich gedrückt. Oben siehst du die Anzahl.
- [`lg-split-view`](https://liquidglass.dev/de-DE/docs/#split-view) — Ziehe die Trennlinie oder ändere die Breite mit den Pfeiltasten. Auf schmalen Bildschirmen kannst du zwischen Alben und Vorschau wechseln.
- [`lg-palette`](https://liquidglass.dev/de-DE/docs/#palette) — Klicke auf eine Farbe oder nutze die Pfeiltasten. Häkchen und Farbname zeigen deine Auswahl.
- [`lg-nav-stack`](https://liquidglass.dev/de-DE/docs/#nav-stack) — Öffne die Einstellungen. Ein Wisch vom linken Rand oder Esc führt zurück. Jede Seite merkt sich ihre Scrollposition.
- [`lg-image-viewer`](https://liquidglass.dev/de-DE/docs/#image-viewer) — Öffne das Foto im Vollbild. Zoome mit zwei Fingern oder per Doppelklick und ziehe das vergrößerte Bild zum Verschieben. Wische bei Originalgröße nach unten, um es zu schließen.
- [`lg-control-center`](https://liquidglass.dev/de-DE/docs/#control-center) — Öffne eine Kachel, um ihre Einstellungen zu ändern. Schalte den Ton aus, um den Lautstärkeregler zu sperren. Beim Einschalten bleibt die bisherige Lautstärke erhalten.
- [`lg-transform-box`](https://liquidglass.dev/de-DE/docs/#transform-box) — Ziehe das Foto zum Verschieben, eine Ecke zum Skalieren oder den oberen Griff zum Drehen. Beim Zurücksetzen werden Position, Größe und Winkel wiederhergestellt.
- [`lg-pin-input`](https://liquidglass.dev/de-DE/docs/#pin-input) — Sechs Ziffern eingeben oder einfügen. Das Glas folgt dem Cursor. Führende Nullen bleiben erhalten.
- [`lg-split-button`](https://liquidglass.dev/de-DE/docs/#split-button) — Die Haupttaste speichert. Der Pfeil oder Alt und die Pfeiltaste nach unten öffnen weitere Aktionen.
- [`lg-tabs`](https://liquidglass.dev/de-DE/docs/#tabs) — Mit den Pfeiltasten zwischen Bereichen wechseln. Die Einstellungen bleiben in jedem Bereich erhalten.
- [`lg-media-controls`](https://liquidglass.dev/de-DE/docs/#media-controls) — Starte die Wiedergabe und ziehe den Regler, um die Zeit zu sehen. Passe Lautstärke oder Tempo an. Das funktioniert auch bei Videos.
- [`lg-notification-stack`](https://liquidglass.dev/de-DE/docs/#notification-stack) — Öffne eine Gruppe und wähle eine Nachricht aus. Archiviere sie per Wischgeste oder Taste. Die letzte Nachricht lässt sich wiederherstellen.
- [`lg-dial`](https://liquidglass.dev/de-DE/docs/#dial) — Der Lautstärkeregler hat feste Grenzen. Der Winkel lässt sich über 360° hinaus drehen. Halte die Umschalttaste für feine Schritte oder drücke Esc zum Abbrechen.
- [`lg-panel`](https://liquidglass.dev/de-DE/docs/#panel) — Milchglaskarte für beliebige Inhalte. Verwende innen `--lg-surface: transparent` für Steuerelemente.
- [`lg-navbar`](https://liquidglass.dev/de-DE/docs/#navbar) — Die Glasmarkierung folgt dem Mauszeiger über die Links oder Schaltflächen und kehrt dann zum aktuellen Eintrag (`aria-current="page"`) zurück.
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/de-DE/docs/#menubar) — Die Menüs der Leiste öffnen sich als Milchglasflächen. Die Markierung gleitet von Eintrag zu Eintrag. Zur Bedienung kannst du die Pfeiltasten, die Eingabetaste und Esc verwenden.
- [`lg-toast` / `toast()`](https://liquidglass.dev/de-DE/docs/#toast) — Mitteilungen gleiten von oben ins Bild, dehnen sich beim Einfedern und verschwinden standardmäßig von selbst. Dank `aria-live="polite"` können Screenreader sie vorlesen, ohne die laufende Ausgabe zu unterbrechen.
- [`lg-dock`](https://liquidglass.dev/de-DE/docs/#dock) — Glasleiste für Symboltasten. Eine Lupe folgt dem Zeiger oder dem Tastaturfokus.
- [`lg-lens`](https://liquidglass.dev/de-DE/docs/#lens) — Umschließe Inhalte mit undurchsichtigem Hintergrund. Die Linse folgt dem Zeiger und verzerrt den Inhalt unter ihr. Außerhalb der Linse bleibt das DOM erhalten. Du kannst Text auswählen und Links anklicken.

[Optische Attribute](https://liquidglass.dev/de-DE/docs/#optics) · [Design](https://liquidglass.dev/de-DE/docs/#theming) · [Barrierefreiheit](https://liquidglass.dev/de-DE/docs/#a11y)

## Design

Diese 12 Komponenten haben standardmäßig weichere Ecken in Form einer Superellipse. Umriss, Lichtbrechung und Schatten folgen derselben Kurve.

- Kleine Bedienelemente (K = 1.16) · `lg-switch`, `lg-slider`, `lg-segmented`, `lg-button`, `lg-action-button`, `lg-search`
- Navigation und Werkzeugleisten (K = 1.34) · `lg-navbar`, `lg-tabbar`, `lg-tabs`, `lg-toolbar`, `lg-dock`
- Panel (K = 1.46) · `lg-panel`

Weitere 50 Komponenten verwenden diese Kurven nur an bestimmten Stellen. So rundet `lg-sheet` nur die oberen Ecken ab. Bei `lg-split-button` sind die Enden abgerundet und die Trennlinie bleibt gerade. Insgesamt unterstützen 62 der 68 Komponenten beide Varianten.

<details>
<summary>Welche Teile sich bei 10 Komponenten ändern</summary>

- [`lg-page-control`](https://liquidglass.dev/de-DE/docs/#page-control) — Rahmen um Seitenmarkierungen und Seitenzahl
- [`lg-pull-refresh`](https://liquidglass.dev/de-DE/docs/#pull-refresh) — Listenbereich und Schaltfläche zum Aktualisieren
- [`lg-morph`](https://liquidglass.dev/de-DE/docs/#morph) — Schaltfläche im eingeklappten Zustand und Symbolleiste im ausgeklappten Zustand
- [`lg-counter`](https://liquidglass.dev/de-DE/docs/#counter) — Rahmen um die rollenden Ziffern
- [`lg-progress`](https://liquidglass.dev/de-DE/docs/#progress) — Spur und Füllung. Die Enden bleiben auch bei geringem Fortschritt abgerundet.
- [`lg-badge`](https://liquidglass.dev/de-DE/docs/#badge) — Nur das Abzeichen mit Zahl. Der Statuspunkt behält seine Form.
- [`lg-pin-input`](https://liquidglass.dev/de-DE/docs/#pin-input) — Ziffernfelder und beweglicher Fokusrahmen
- [`lg-spotlight`](https://liquidglass.dev/de-DE/docs/#spotlight) — Hinweisfeld und Schaltfläche zum Schließen. Der Ausschnitt folgt dem Ziel.
- [`lg-text-magnifier`](https://liquidglass.dev/de-DE/docs/#text-magnifier) — Linsenrahmen und Anzeigebereich für den vergrößerten Text
- [`lg-transform-box`](https://liquidglass.dev/de-DE/docs/#transform-box) — Äußerer Rahmen und Ansichtsbereich. Auswahlrahmen und Griffe behalten ihre Form.

</details>

<details>
<summary>6 Komponenten mit unveränderter Form</summary>

`lg-checkbox`, `lg-dial`, `lg-glass-group`, `lg-lens`, `lg-scroll-area`, `lg-spinner`

</details>

Browser ohne native Unterstützung für Superellipsen schneiden die dekorativen Ebenen mit Polygonen zu, um die Kurve anzunähern.

Setze `data-lg-shape="classic"` auf einer Komponente oder einem übergeordneten Element, um die bisherige Form wiederherzustellen. Mit `data-lg-shape="soft"` kannst du die geerbte Einstellung für ein untergeordnetes Element überschreiben.

In SVG und WebGL legt `cornerK` den Umriss nach der CSS-Funktion `superellipse(K)` fest. K ist auf den Bereich von 1 bis 2 begrenzt und hat Vorrang vor `squircle`. Mit `curvature` steuerst du das Querschnittsprofil des lichtbrechenden Rands.

## Kern-API

Die CSS-Eigenschaft `filter` wendet einen SVG-Filter auf das Element an. Darin verschiebt `feDisplacementMap` die Pixel anhand der Karte.

`createGlass(element, options)` legt eine Linse über das Element und verschiebt dessen Pixel. Beim Verschieben der Linse wird die vorhandene Verschiebungskarte wiederverwendet. Änderungen an der Form oder Optik können eine neue Karte erfordern.

Füge den Code nach dem Fotobeispiel in einen `<script type="module">`-Block ein. Die Linse bewegt sich zu `x = 120`. Mit einem Doppelklick auf das Foto entfernst du sie.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js?v=contours-20'

const photo = document.querySelector('.hero > img')
const lens = createGlass(photo, { x: 40, y: 20, width: 160, height: 96, radius: 48 })
lens.update({ x: 120 })
photo.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

- `mapWidth`, `mapHeight` — Breite und Höhe der zwischengespeicherten Karte in CSS-Pixeln. Beim Standardwert 0 folgt das jeweilige Maß der Linse. Mit festen Maßen lässt sich die Karte beim Dehnen der Linse wiederverwenden.
- `mapRadius` — Eckradius der zwischengespeicherten Karte in CSS-Pixeln. Der Standardwert −1 übernimmt den Radius der Linse.
- `mapScale` — Kartenpixel pro CSS-Pixel. Der Standardwert 0 nutzt das Pixelverhältnis des Geräts. Die Obergrenze von 2 sinkt bei großen Flächen.

`renderLensMap(options, scale, encoding)` gibt `{ canvas, width, height, scale }` zurück. Beide Renderer nutzen die Verschiebungskarte in `canvas`. Ohne `document` ist der Wert dieses Felds `null`. `engine` hat den Wert `blink`, `webkit`, `gecko` oder `unknown`.

Der Standardwert für `scale` ist 1. Bei einer einzelnen Linse erzeugen `cornerK: 2` und `squircle: true` dieselbe Superellipse mit dem Exponenten 4.

Das dritte Argument ist optional. Beide Optionen sind standardmäßig `false`. `opaque` füllt den Bereich außerhalb der Linse mit undurchsichtigem Neutralgrau. `normalizedSpecular` speichert das normalisierte Glanzlicht im Blaukanal. So kann der Renderer die Intensität anpassen, ohne die Karte neu zu erzeugen.

## [WebGL](https://liquidglass.dev/de-DE/docs/#webgl)

Für laufende `<video>`-Elemente und Canvas-Inhalte kannst du [glass-webgl.js](../lib/glass-webgl.js) verwenden. Es zeichnet die Linse in WebGL mit denselben Verschiebungskarten wie der SVG-Renderer. Übernimm für die Ausgabe das Seitenverhältnis der Quelle, damit das Bild unverzerrt bleibt.

Lege `glass-webgl.js` und `liquid-glass.js` im selben Verzeichnis ab und importiere `createGlassRenderer` aus der ersten Datei. Mit `renderer.start()` startest du die Render-Schleife, mit `renderer.render()` zeichnest du ein einzelnes Bild. Wenn du den Quell-Canvas neu zeichnest, rufe vor dem nächsten Bild `renderer.markSourceDirty()` auf. Mit `renderer.setSource(next)` wechselst du die Quelle und mit `renderer.destroy()` gibst du Ressourcen frei.

## Browserunterstützung

Steuerelemente, Linsen und Glaselemente mit angegebenem Hintergrund unterstützen die Lichtbrechung in Chromium-Browsern wie Chrome und Edge, in Safari auf macOS und iOS sowie in Firefox.

Ohne angegebenen Hintergrund nutzt die Bibliothek in Chromium `backdrop-filter` für den Brechungseffekt auf dem Seiteninhalt. In anderen Browsern erscheint der Hintergrund wie hinter Milchglas.

Halte Filterflächen klein. WebKit begrenzt die Eingabegröße und kann große Flächen in Kacheln teilen.

[`lg-panel`](https://liquidglass.dev/de-DE/docs/#panel) — Bei der Lichtbrechung beträgt die Unschärfe standardmäßig 2 px. Mit `blur="0"` schaltest du sie aus. Ohne festgelegten Hintergrund verwenden Safari und Firefox stattdessen `--lg-fallback`. Setze den Wert auf `none`, um diesen Filter zu deaktivieren. Die Tönung regelst du separat mit `--lg-tint`.

## Skill für KI-Agenten

Der Skill `liquid-glass-web` für Claude Code und Codex erklärt die Lichtbrechung, browserspezifische Anpassungen und den Einsatz der Komponenten. Ein macOS-Skript erstellt Screenshots zum Vergleich in Chrome, WebKit und Firefox. Das Installationsskript erkennt die Verzeichnisse der Agenten auf deinem Rechner.

Prüfe das [Installationsskript](../install-skill.sh), bevor du es ausführst. Du kannst auch den [Skill-Ordner](../skill/liquid-glass-web) in das Verzeichnis `skills` deines Agenten kopieren.

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

Bitte den Agenten zum Beispiel darum, eine gläserne Navigationsleiste über das Titelbild zu legen und zu prüfen, ob sich alle Links mit der Tastatur auswählen und öffnen lassen.

## Lokale Entwicklung

```sh
npm ci
npx playwright install chromium
npm run build
npm test
python3 skill/liquid-glass-web/scripts/serve.py . 4180
```

[Deutsch](http://localhost:4180/de-DE/) · [Doku](http://localhost:4180/de-DE/docs/)

Die Übersetzungen der Website liegen in `assets/locales/`, die Beschreibungen für Suchmaschinen in `scripts/languages.mjs`. Texte speziell für die README findest du in `scripts/readme.mjs`, die Vorlage in `scripts/guides.mjs`. Erzeuge die Seiten und Anleitungen mit `npm run build` neu und prüfe mit `npm run check:build`, ob alle Dateien aktuell sind.

Aktualisiere nach Änderungen an der Bibliothek die Kopien im Skill mit `scripts/sync-skill.sh`. Führe vor dem Einreichen `npm run check:sync` und `npm run check:types` aus.

## Dank und Lizenz

[MIT](../LICENSE)-Lizenz. Eigenständige Umsetzung der von Aave Labs in [Building Glass for the Web](https://aave.com/design/building-glass-for-the-web) beschriebenen DOM-Verschiebungstechnik. Symbole von [Lucide](https://lucide.dev) (ISC).

Die Rechte an den Hintergrundbildern der Demos liegen bei den jeweiligen Rechteinhabern. Die MIT-Lizenz des Codes gilt für diese Bilder nicht.
