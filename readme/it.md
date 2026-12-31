# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [繁體中文](zh-TW.md) · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · **Italiano**

Crea menu, interruttori e lenti in vetro con 15 componenti web senza dipendenze. Regola la rifrazione e la sfocatura in tempo reale e copia il codice HTML.

[Home](https://liquidglass.dev/it-IT/) · [Esempi](https://liquidglass.dev/it-IT/#components) · [Laboratorio](https://liquidglass.dev/it-IT/#playground) · [Guida](https://liquidglass.dev/it-IT/docs/) · [API principale](https://liquidglass.dev/it-IT/docs/#api) · [Skill per agenti IA](../skill/liquid-glass-web/SKILL.md)

[![Una lente di vetro distorce la parola Glass e il profilo di una montagna innevata.](../images/alpine-social.jpg)](https://liquidglass.dev/it-IT/)

## Installazione

Salva l’esempio in un file HTML e aprilo nel browser. Tieni premuto l’interruttore. Il pulsante bianco si ingrandisce e diventa una lente di vetro che rifrange la traccia sottostante.

```html
<!doctype html>
<html lang="it-IT">
<meta charset="utf-8">
<title>Liquid Glass</title>
<script type="module" src="https://liquidglass.dev/lib/components.min.js?v=controls-1"></script>

<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="Volume"></lg-slider>
<lg-segmented value="week" label="Periodo">
  <button value="day">Giorno</button>
  <button value="week">Sett.</button>
</lg-segmented>
```

[Dai forma al vetro](https://liquidglass.dev/it-IT/#playground) — Regola la lente, poi copia il codice HTML o condividi le impostazioni con un link. Nel codice puoi sostituire l’immagine di esempio con una tua.

## Quale file usare?

Carica una sola volta per pagina il file minimizzato `components.min.js` oppure il sorgente `components.js`. Entrambi attivano automaticamente tutti gli elementi `lg-*`.

Per ospitare il modulo, scarica [components.min.js](../lib/components.min.js), che include il motore. Per usare il sorgente non minimizzato, salva [liquid-glass.js](../lib/liquid-glass.js) e [components.js](../lib/components.js) nella stessa cartella e importa `components.js`. Puoi anche importare direttamente i file online con CORS abilitato.

I file sul sito ufficiale vengono aggiornati a ogni pubblicazione. Per usare una versione fissa, ospita sul tuo server i file di un commit specifico. Se l’applicazione usa il rendering lato server, carica i componenti sul client.

Consulta le dichiarazioni di tipo TypeScript per i [componenti](../lib/components.d.ts), l’[API principale](../lib/liquid-glass.d.ts) e il [renderer WebGL](../lib/glass-webgl.d.ts).

## Vetro sulle immagini

Per pulsanti, pannelli, barre di navigazione, menu, notifiche e Dock, imposta `data-lg-backdrop` sul contenitore. Lascia il valore vuoto per usare lo sfondo CSS del contenitore oppure indica un selettore per un’immagine al suo interno. Puoi anche specificare il selettore direttamente sul componente con `backdrop`.

Aggiungi questo codice sotto il primo esempio e sostituisci `photo.jpg` con l’URL della tua immagine.

```html
<style>
  .hero { position: relative; padding: 3rem; }
  .hero > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
</style>
<div class="hero" data-lg-backdrop="img">
  <img src="photo.jpg" alt="">
  <lg-navbar>
    <a href="https://liquidglass.dev/it-IT/" aria-current="page">Home</a>
    <a href="https://liquidglass.dev/it-IT/docs/">Guida</a>
  </lg-navbar>
</div>
```

![Barra dei menu in vetro con il menu Modifica aperto e Dock sullo sfondo di montagne innevate](../.github/menubar.jpg)

## Componenti

- [`lg-switch`](https://liquidglass.dev/it-IT/docs/#switch) — L’interruttore usa una casella di controllo nativa. Quando lo tieni premuto, il pulsante bianco diventa di vetro e rifrange la traccia sottostante.
- [`lg-slider`](https://liquidglass.dev/it-IT/docs/#slider) — Il cursore usa un campo nativo di tipo `range`. Quando lo tieni premuto, la lente di vetro deforma appena la traccia, lasciando visibile il limite della parte colorata.
- [`lg-segmented`](https://liquidglass.dev/it-IT/docs/#segmented) — Gruppo di pulsanti di opzione con lente elastica che si allunga in base alla velocità. Usa le frecce per selezionare.
- [`lg-button`](https://liquidglass.dev/it-IT/docs/#button) — Pulsante di vetro che si comprime leggermente quando lo premi. Se imposti `href`, viene visualizzato come link.
- [`lg-action-button`](https://liquidglass.dev/it-IT/docs/#action-button) — Premi per fondere la freccia con il pulsante. La demo simula il salvataggio e si reimposta.
- [`lg-slide-confirm`](https://liquidglass.dev/it-IT/docs/#slide-confirm) — Trascina la freccia fino in fondo e rilasciala. Rilascia prima per annullare. Puoi confermare anche con Invio o Spazio.
- [`lg-sheet`](https://liquidglass.dev/it-IT/docs/#sheet) — Trascina la maniglia o usa le frecce per regolare l’altezza. Trascina verso il basso o premi Esc per chiudere.
- [`lg-popover`](https://liquidglass.dev/it-IT/docs/#popover) — Il pannello si apre dal pulsante, verso l’alto se manca spazio sotto. Fai clic fuori o premi Esc per chiuderlo.
- [`lg-panel`](https://liquidglass.dev/it-IT/docs/#panel) — Scheda di vetro satinato per qualsiasi contenuto. Usa `--lg-surface: transparent` nei controlli interni.
- [`lg-navbar`](https://liquidglass.dev/it-IT/docs/#navbar) — Link o pulsanti con un indicatore che segue il puntatore e torna alla voce corrente (`aria-current="page"`).
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/it-IT/docs/#menubar) — I menu della barra si aprono in pannelli di vetro satinato. L’evidenziazione scorre da una voce all’altra. Usa i tasti freccia, Invio ed Esc per spostarti nei menu.
- [`lg-toast` / `toast()`](https://liquidglass.dev/it-IT/docs/#toast) — Le notifiche scendono dall’alto, si allungano con un effetto elastico e per impostazione predefinita scompaiono da sole. Grazie a `aria-live="polite"`, i lettori di schermo possono annunciarle senza interrompere la lettura in corso.
- [`lg-dock`](https://liquidglass.dev/it-IT/docs/#dock) — Barra di vetro per pulsanti con icone. La lente di ingrandimento segue il puntatore o il focus della tastiera.
- [`lg-lens`](https://liquidglass.dev/it-IT/docs/#lens) — Racchiudi contenuti con sfondo opaco. La lente segue il puntatore. All’esterno il DOM conserva testo selezionabile e link attivi.

[Attributi ottici](https://liquidglass.dev/it-IT/docs/#optics) · [Temi](https://liquidglass.dev/it-IT/docs/#theming) · [Accessibilità](https://liquidglass.dev/it-IT/docs/#a11y)

## API principale

La proprietà CSS `filter` applica un filtro SVG all’elemento. Al suo interno, `feDisplacementMap` sposta i pixel in base ai valori della mappa.

`createGlass(element, options)` aggiunge una lente che sposta i pixel dell’elemento. Quando la lente si muove, la mappa di spostamento viene riutilizzata. Le modifiche alla forma o alle impostazioni ottiche possono richiedere una nuova mappa.

Inserisci questo codice in un blocco `<script type="module">` dopo l’esempio della foto. La lente si sposta fino a `x = 120`. Fai doppio clic sulla foto per rimuovere la lente.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js?v=controls-1'

const photo = document.querySelector('.hero > img')
const lens = createGlass(photo, { x: 40, y: 20, width: 160, height: 96, radius: 48 })
lens.update({ x: 120 })
photo.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

- `mapWidth`, `mapHeight` — Larghezza e altezza della mappa in cache, in pixel CSS. Il valore predefinito 0 fa seguire a ciascuna dimensione quella della lente. Imposta dimensioni fisse per riutilizzare la mappa quando la lente si allunga.
- `mapRadius` — Raggio degli angoli della mappa in cache, in pixel CSS. Il valore predefinito −1 usa il raggio della lente.
- `mapScale` — Pixel della mappa per pixel CSS. Il valore predefinito 0 usa il rapporto di pixel del dispositivo. Il limite massimo di 2 si riduce per le superfici grandi.

`renderLensMap(options, scale, encoding)` restituisce `{ canvas, width, height, scale }`. Entrambi i renderer usano la mappa di spostamento in `canvas`. Se `document` non è disponibile, il campo vale `null`. I valori possibili di `engine` sono `blink`, `webkit`, `gecko` e `unknown`.

Il valore predefinito di `scale` è 1. Imposta `options.squircle` su `true` per adattare gli angoli della mappa a una superellisse di esponente 4.

Il terzo argomento è facoltativo. Entrambe le opzioni hanno valore predefinito `false`. `opaque` riempie l’area esterna alla lente con un grigio neutro opaco. `normalizedSpecular` salva il riflesso normalizzato nel canale blu, così il motore può regolarne l’intensità senza rigenerare la mappa.

## [WebGL](https://liquidglass.dev/it-IT/docs/#webgl)

Per applicare la rifrazione a un elemento `<video>` in riproduzione o al contenuto di un canvas, usa [glass-webgl.js](../lib/glass-webgl.js). Il modulo disegna la lente in WebGL con le stesse mappe di spostamento del renderer SVG. Mantieni le proporzioni della sorgente nel canvas di uscita per evitare di deformare l’immagine.

Salva `glass-webgl.js` e `liquid-glass.js` nella stessa cartella e importa `createGlassRenderer` dal primo file. Usa `renderer.start()` per il rendering continuo o `renderer.render()` per disegnare un singolo fotogramma. Dopo aver ridisegnato il contenuto del canvas di origine, chiama `renderer.markSourceDirty()` prima del fotogramma successivo. Usa `renderer.setSource(next)` per cambiare sorgente e `renderer.destroy()` per liberare le risorse.

## Browser supportati

La rifrazione per i controlli, le lenti e gli elementi in vetro con sfondo specificato è disponibile nei browser basati su Chromium come Chrome ed Edge, in Safari su macOS e iOS e in Firefox.

Se non specifichi uno sfondo, la libreria usa `backdrop-filter` per rifrangere il contenuto sottostante in Chromium. Negli altri browser applica un effetto vetro satinato.

Limita l’area del filtro per evitare suddivisioni in riquadri oltre il limite di WebKit.

[`lg-panel`](https://liquidglass.dev/it-IT/docs/#panel) — Nella modalità a rifrazione la sfocatura predefinita è di 2 px. Usa `blur="0"` per disattivarla. Se non specifichi uno sfondo, Safari e Firefox usano `--lg-fallback`. Imposta il valore su `none` per disattivare questo filtro. Regola la tinta separatamente con `--lg-tint`.

## Skill per agenti IA

La skill `liquid-glass-web` per Claude Code e Codex spiega la rifrazione, gli adattamenti per ciascun browser e l’uso dei componenti. Include uno script per macOS per confrontare le schermate di Chrome, WebKit e Firefox. Il programma di installazione rileva le directory degli agenti sul computer.

Controlla lo [script di installazione](../install-skill.sh) prima di eseguirlo. Puoi anche copiare la [cartella della skill](../skill/liquid-glass-web) nella directory `skills` del tuo agente.

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

Prova a chiedere all’agente di aggiungere una barra di navigazione in vetro sopra l’immagine di copertina e verificare che ogni link sia selezionabile e apribile con la sola tastiera.

## Sviluppo locale

```sh
npm ci
npx playwright install chromium
npm run build
npm test
python3 skill/liquid-glass-web/scripts/serve.py . 4180
```

[Italiano](http://localhost:4180/it-IT/) · [Guida](http://localhost:4180/it-IT/docs/)

Modifica le traduzioni del sito in `assets/locales/` e le descrizioni per i motori di ricerca in `scripts/languages.mjs`. I testi specifici del README si trovano in `scripts/readme.mjs` e il modello in `scripts/guides.mjs`. Esegui `npm run build` per rigenerare le pagine e le guide, poi `npm run check:build` per verificare che siano aggiornate.

Dopo aver modificato la libreria, esegui `scripts/sync-skill.sh` per aggiornare le copie nella cartella della skill. Prima di inviare le modifiche, esegui `npm run check:sync` e `npm run check:types`.

## Crediti e licenza

Licenza [MIT](../LICENSE). Implementazione indipendente della tecnica di spostamento dei pixel del DOM descritta da Aave Labs in [Building Glass for the Web](https://aave.com/design/building-glass-for-the-web). Icone di [Lucide](https://lucide.dev) (ISC).

Gli sfondi delle demo appartengono ai rispettivi titolari e sono esclusi dalla licenza MIT del codice.
