# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [繁體中文](zh-TW.md) · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · **Italiano**

Crea menu, interruttori e lenti in vetro con 11 componenti web senza dipendenze. Regola la rifrazione in Chrome, Safari o Firefox e copia il codice HTML.

[Home](https://liquidglass.dev/it-IT/) · [Laboratorio](https://liquidglass.dev/it-IT/#playground) · [Guida](https://liquidglass.dev/it-IT/docs/) · [API principale](https://liquidglass.dev/it-IT/docs/#api)

[![Una lente di vetro distorce la parola Glass e il profilo di una montagna innevata.](../images/alpine-social.jpg)](https://liquidglass.dev/it-IT/)

## Installazione

Carica una sola volta per pagina il file minimizzato `components.min.js` oppure il sorgente `components.js`. Entrambi attivano automaticamente tutti gli elementi `lg-*`.

```html
<script type="module" src="https://liquidglass.dev/lib/components.min.js"></script>
<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="Volume"></lg-slider>
```

## Vetro sulle immagini

Per pulsanti, pannelli, barre di navigazione, menu, notifiche e Dock, imposta `data-lg-backdrop` sul contenitore. Lascia il valore vuoto per usare lo sfondo CSS del contenitore oppure indica un selettore per un’immagine al suo interno. Puoi anche specificare il selettore direttamente sul componente con `backdrop`.

```html
<div data-lg-backdrop="img" style="position:relative;padding:2rem">
  <img src="photo.jpg" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
  <lg-navbar>
    <a href="/" aria-current="page">Home</a>
    <a href="/docs/">Guida</a>
  </lg-navbar>
</div>
```

## Componenti

- [`lg-switch`](https://liquidglass.dev/it-IT/docs/#switch) — L’interruttore usa una casella di controllo nativa. Quando lo tieni premuto, il pulsante bianco diventa di vetro e rifrange la traccia sottostante.
- [`lg-slider`](https://liquidglass.dev/it-IT/docs/#slider) — Il cursore usa un campo nativo di tipo range. Il pulsante di vetro deforma leggermente la parte riempita della traccia per mantenere visibile la posizione.
- [`lg-segmented`](https://liquidglass.dev/it-IT/docs/#segmented) — Gruppo di pulsanti di opzione con lente elastica che si allunga in base alla velocità. Usa le frecce per selezionare.
- [`lg-button`](https://liquidglass.dev/it-IT/docs/#button) — Il vetro si comprime alla pressione. Con `href` diventa un link.
- [`lg-panel`](https://liquidglass.dev/it-IT/docs/#panel) — Scheda di vetro satinato per qualsiasi contenuto. Usa `--lg-surface: transparent` nei controlli interni.
- [`lg-navbar`](https://liquidglass.dev/it-IT/docs/#navbar) — Link o pulsanti con un indicatore che segue il puntatore e torna alla voce corrente (`aria-current="page"`).
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/it-IT/docs/#menubar) — I menu si aprono in pannelli satinati con evidenziazione scorrevole. Usa le frecce, Invio ed Esc.
- [`lg-toast` / `toast()`](https://liquidglass.dev/it-IT/docs/#toast) — Le notifiche scendono dall’alto, si allungano con un effetto elastico e per impostazione predefinita scompaiono da sole. Grazie a `aria-live="polite"`, i lettori di schermo possono annunciarle senza interrompere la lettura in corso.
- [`lg-dock`](https://liquidglass.dev/it-IT/docs/#dock) — Barra di vetro per pulsanti con icone. La lente di ingrandimento segue il puntatore o il focus della tastiera.
- [`lg-lens`](https://liquidglass.dev/it-IT/docs/#lens) — Racchiudi contenuti con sfondo opaco. La lente segue il puntatore. All’esterno il DOM conserva testo selezionabile e link attivi.

## API principale

`createGlass(element, options)` aggiunge una lente che sposta i pixel dell’elemento. Quando la lente si muove, la mappa di spostamento viene riutilizzata. Le modifiche alla forma o alle impostazioni ottiche possono richiedere una nuova mappa.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js'

const target = document.querySelector('[data-lg-backdrop]')
const lens = createGlass(target, { x: 24, y: 12, width: 120, height: 72, radius: 36 })
lens.update({ x: 96 })
target.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

[Attributi ottici](https://liquidglass.dev/it-IT/docs/#optics) · [Temi](https://liquidglass.dev/it-IT/docs/#theming) · [WebGL](https://liquidglass.dev/it-IT/docs/#webgl) · [TypeScript](https://github.com/gentpan/liquidglass/tree/main/lib)

## Browser supportati

Specifica l’immagine di sfondo con `data-lg-backdrop` per ottenere la rifrazione in Chrome, Safari e Firefox. Solo Chromium applica la rifrazione ai contenuti DOM arbitrari dietro il componente. Gli altri motori li sfocano.

Limita l’area del filtro per evitare suddivisioni in riquadri oltre il limite di WebKit.

## Skill per agenti IA

La skill `liquid-glass-web` per Claude Code e Codex spiega la rifrazione, gli adattamenti per ciascun browser e l’uso dei componenti. Include uno script per macOS per confrontare le schermate di Chrome, WebKit e Firefox. Il programma di installazione rileva le directory degli agenti sul computer.

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

## Crediti e licenza

Licenza MIT. Implementazione indipendente ispirata a “Building Glass for the Web” di Aave Labs. Gli sfondi appartengono ai rispettivi proprietari.

[MIT](../LICENSE) · [Lucide](https://lucide.dev) · [Aave Labs](https://aave.com/design/building-glass-for-the-web)
