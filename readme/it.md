# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · **Italiano**

Crea menu, interruttori e lenti con 11 componenti web senza dipendenze. Regola la rifrazione in Chrome, Safari o Firefox e copia il codice HTML.

[Home](https://liquidglass.dev/it/) · [Laboratorio](https://liquidglass.dev/it/#playground) · [Guida](https://liquidglass.dev/it/docs/) · [API principale](https://liquidglass.dev/it/docs/#api)

[![Una lente di vetro distorce la parola Glass e il profilo di una montagna innevata.](../images/alpine-social.jpg)](https://liquidglass.dev/it/)

## Installazione

Carica una sola versione per pagina, quella minificata `components.min.js` o quella originale `components.js`. Entrambe attivano automaticamente tutti gli elementi `lg-*`.

```html
<script type="module" src="https://liquidglass.dev/lib/components.min.js"></script>
<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="Volume"></lg-slider>
```

## Vetro sulle immagini

Pulsanti, pannelli, barre, menu, notifiche e Dock usano `data-lg-backdrop` sul contenitore. Un valore vuoto indica lo sfondo CSS, un selettore indica un’immagine interna.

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

- [`lg-switch`](https://liquidglass.dev/it/docs/#switch) — Casella nativa con pulsante bianco. Tenendolo premuto diventa di vetro e rifrange la traccia.
- [`lg-slider`](https://liquidglass.dev/it/docs/#slider) — Campo di intervallo nativo. Il vetro rifrange leggermente il riempimento per mantenere leggibile il valore.
- [`lg-segmented`](https://liquidglass.dev/it/docs/#segmented) — Gruppo di pulsanti di opzione con lente elastica che si allunga in base alla velocità. Usa le frecce per selezionare.
- [`lg-button`](https://liquidglass.dev/it/docs/#button) — Il vetro si comprime alla pressione. Con `href` diventa un link.
- [`lg-panel`](https://liquidglass.dev/it/docs/#panel) — Scheda di vetro satinato per qualsiasi contenuto. Usa `--lg-surface: transparent` nei controlli interni.
- [`lg-navbar`](https://liquidglass.dev/it/docs/#navbar) — Link o pulsanti con un indicatore che segue il puntatore e torna alla voce corrente (`aria-current="page"`).
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/it/docs/#menubar) — I menu si aprono in pannelli satinati con evidenziazione scorrevole. Usa le frecce, Invio ed Esc.
- [`lg-toast` / `toast()`](https://liquidglass.dev/it/docs/#toast) — Scende dall’alto, si allunga all’arrivo e scompare da sola. Una regione live polite la annuncia ai lettori di schermo.
- [`lg-dock`](https://liquidglass.dev/it/docs/#dock) — Barra di vetro per pulsanti con icone. La lente di ingrandimento segue il puntatore o il focus della tastiera.
- [`lg-lens`](https://liquidglass.dev/it/docs/#lens) — Racchiudi contenuti con sfondo opaco. La lente segue il puntatore. All’esterno il DOM conserva testo selezionabile e link attivi.

## API principale

`createGlass(element, options)` rifrange i pixel dell’elemento. Spostare la lente costa poco. La mappa viene rigenerata solo se cambiano forma o ottica.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js'

const target = document.querySelector('[data-lg-backdrop]')
const lens = createGlass(target, { x: 24, y: 12, width: 120, height: 72, radius: 36 })
lens.update({ x: 96 })
target.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

[Attributi ottici](https://liquidglass.dev/it/docs/#optics) · [Temi](https://liquidglass.dev/it/docs/#theming) · [WebGL](https://liquidglass.dev/it/docs/#webgl) · [TypeScript](https://github.com/gentpan/liquidglass/tree/main/lib)

## Browser supportati

Specifica l’immagine di sfondo con `data-lg-backdrop` per ottenere la rifrazione in Chrome, Safari e Firefox. Solo Chromium applica la rifrazione ai contenuti DOM arbitrari dietro il componente. Gli altri motori li sfocano.

Limita l’area del filtro per evitare suddivisioni in riquadri oltre il limite di WebKit.

## Skill per agenti IA

Il repository include `liquid-glass-web` per Claude Code e Codex con tecnica, adattamenti per motore, schemi dei componenti e uno script di cattura per Chrome, WebKit e Firefox.

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

## Crediti e licenza

Licenza MIT. Implementazione indipendente ispirata a “Building Glass for the Web” di Aave Labs. Gli sfondi appartengono ai rispettivi proprietari.

[MIT](../LICENSE) · [Lucide](https://lucide.dev) · [Aave Labs](https://aave.com/design/building-glass-for-the-web)
