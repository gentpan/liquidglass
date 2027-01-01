# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [繁體中文](zh-TW.md) · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · **Italiano**

Crea menu, interruttori e lenti in vetro con 68 componenti web senza dipendenze. Regola la rifrazione e la sfocatura in tempo reale e copia il codice HTML.

[Home](https://liquidglass.dev/it-IT/) · [Esempi](https://liquidglass.dev/it-IT/#components) · [Laboratorio](https://liquidglass.dev/it-IT/#playground) · [Guida](https://liquidglass.dev/it-IT/docs/) · [API principale](https://liquidglass.dev/it-IT/docs/#api) · [Skill per agenti IA](../skill/liquid-glass-web/SKILL.md)

[![Una lente di vetro distorce la parola Glass e il profilo di una montagna innevata.](../images/alpine-social.jpg)](https://liquidglass.dev/it-IT/)

## Installazione

Salva l’esempio in un file HTML e aprilo nel browser. Tieni premuto l’interruttore. Il pulsante bianco si ingrandisce e diventa una lente di vetro che rifrange la traccia sottostante.

```html
<!doctype html>
<html lang="it-IT">
<meta charset="utf-8">
<title>Liquid Glass</title>
<script type="module" src="https://liquidglass.dev/lib/components.min.js?v=contours-20"></script>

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
- [`lg-input`](https://liquidglass.dev/it-IT/docs/#input) — Quando scrivi appare un pulsante a destra. Dopo la cancellazione il cursore resta nel campo.
- [`lg-search`](https://liquidglass.dev/it-IT/docs/#search) — Scegli un ambito e digita per filtrare. Usa le frecce e premi Invio per selezionare un risultato.
- [`lg-select`](https://liquidglass.dev/it-IT/docs/#select) — Scorri le opzioni con le frecce. Premi Invio per scegliere o Esc per annullare.
- [`lg-dialog`](https://liquidglass.dev/it-IT/docs/#dialog) — Apri la finestra per modificare il nome. Lo sfondo si sfoca e il focus torna al pulsante alla chiusura.
- [`lg-tabbar`](https://liquidglass.dev/it-IT/docs/#tabbar) — Trascina la lente lungo la barra in basso e rilascia per cambiare vista.
- [`lg-datepicker`](https://liquidglass.dev/it-IT/docs/#datepicker) — Trascina una colonna o usa le frecce. Le ruote rallentano e adattano la data ai mesi più brevi.
- [`lg-carousel`](https://liquidglass.dev/it-IT/docs/#carousel) — Scorri o usa le frecce per cambiare foto. Osserva la rifrazione ai bordi del vetro.
- [`lg-accordion`](https://liquidglass.dev/it-IT/docs/#accordion) — Ogni sezione si apre su un pannello di vetro separato. Aggiungi multiple per tenerne aperte più di una.
- [`lg-scroll-area`](https://liquidglass.dev/it-IT/docs/#scroll-area) — Scorri la lista. Sfumano solo i bordi che nascondono altri elementi.
- [`lg-context-menu`](https://liquidglass.dev/it-IT/docs/#context-menu) — Usa il clic destro, la pressione prolungata o Maiusc+F10. Esc riporta il focus al pulsante.
- [`lg-stepper`](https://liquidglass.dev/it-IT/docs/#stepper) — Tieni premuto un pulsante o digita un numero.
- [`lg-progress`](https://liquidglass.dev/it-IT/docs/#progress) — Regola il valore con i pulsanti. Ometti value per mostrare l’animazione di attesa.
- [`lg-checkbox`](https://liquidglass.dev/it-IT/docs/#checkbox) — Seleziona tutte le voci o solo alcune. Un trattino indica una selezione parziale.
- [`lg-radio-group`](https://liquidglass.dev/it-IT/docs/#radio-group) — Scegli una voce con un clic o con i tasti freccia. La lente segue la selezione.
- [`lg-range-slider`](https://liquidglass.dev/it-IT/docs/#range-slider) — Trascina le estremità. Le lenti si uniscono quando si avvicinano e si separano quando si allontanano.
- [`lg-timepicker`](https://liquidglass.dev/it-IT/docs/#timepicker) — Imposta ore e minuti con i rulli, le frecce o i tasti numerici.
- [`lg-tooltip`](https://liquidglass.dev/it-IT/docs/#tooltip) — Passa il puntatore sul pulsante, attivalo con il focus o tienilo premuto. Esc chiude il suggerimento.
- [`lg-spinner`](https://liquidglass.dev/it-IT/docs/#spinner) — Un riflesso in movimento indica che il lavoro è in corso. Con il movimento ridotto resta fermo.
- [`lg-counter`](https://liquidglass.dev/it-IT/docs/#counter) — Cambia il valore per far scorrere le cifre dietro la lente.
- [`lg-badge`](https://liquidglass.dev/it-IT/docs/#badge) — Oltre 99 il badge mostra 99+. Il lettore di schermo annuncia il numero esatto.
- [`lg-toolbar`](https://liquidglass.dev/it-IT/docs/#toolbar) — Mostra altri strumenti e usa le frecce per spostarti tra di essi.
- [`lg-sidebar`](https://liquidglass.dev/it-IT/docs/#sidebar) — Riduci la barra alle icone. I bordi sfumano durante lo scorrimento.
- [`lg-speed-dial`](https://liquidglass.dev/it-IT/docs/#speed-dial) — Apri il menu. Esc riporta il focus sul pulsante principale.
- [`lg-glass-group`](https://liquidglass.dev/it-IT/docs/#glass-group) — Regola la distanza per unire o separare le tre superfici di vetro.
- [`lg-swipe-actions`](https://liquidglass.dev/it-IT/docs/#swipe-actions) — Scorri a sinistra o a destra oppure usa il menu e le frecce per mostrare le azioni.
- [`lg-chip`](https://liquidglass.dev/it-IT/docs/#chip) — Seleziona più filtri o rimuovili con ×. Ripristina per recuperare la lista.
- [`lg-textarea`](https://liquidglass.dev/it-IT/docs/#textarea) — Scrivi una nota. Il campo cresce fino a cinque righe e conta i caratteri.
- [`lg-picker`](https://liquidglass.dev/it-IT/docs/#picker) — Trascina, scorri o usa le frecce per scegliere l’unità di tempo.
- [`lg-reorder-list`](https://liquidglass.dev/it-IT/docs/#reorder-list) — Trascina una maniglia o selezionala e premi ↑ o ↓. Esc annulla il trascinamento.
- [`lg-page-control`](https://liquidglass.dev/it-IT/docs/#page-control) — Scorri sugli indicatori per vedere l’anteprima. Rilascia per cambiare pagina o usa le frecce.
- [`lg-command-palette`](https://liquidglass.dev/it-IT/docs/#command-palette) — Cerca un componente e premi Invio per aprire la documentazione. Fuori dai campi di testo usa ⌘K o Ctrl+K.
- [`lg-pull-refresh`](https://liquidglass.dev/it-IT/docs/#pull-refresh) — Trascina verso il basso dall’inizio dell’elenco e rilascia quando il pulsante diventa blu, oppure premi Aggiorna.
- [`lg-edit-menu`](https://liquidglass.dev/it-IT/docs/#edit-menu) — Seleziona il testo da copiare o evidenziare. Alt+F10 sposta lo stato attivo sul menu.
- [`lg-morph`](https://liquidglass.dev/it-IT/docs/#morph) — Apri Dimensione testo per trasformare il pulsante in una barra degli strumenti. Regola la dimensione e premi Chiudi o Esc.
- [`lg-spotlight`](https://liquidglass.dev/it-IT/docs/#spotlight) — Avvia la guida per evidenziare una vista alla volta. Scegli la vista evidenziata o passa alla successiva.
- [`lg-large-title`](https://liquidglass.dev/it-IT/docs/#large-title) — Scorri l’elenco per ridurre il titolo nella barra di vetro. Le frecce portano all’inizio e alla fine.
- [`lg-text-magnifier`](https://liquidglass.dev/it-IT/docs/#text-magnifier) — Trascina su una riga di testo. La lente segue il punto finale della selezione. Premi Esc per nasconderla.
- [`lg-token-input`](https://liquidglass.dev/it-IT/docs/#token-input) — Scegli un suggerimento o digita un tag e premi Invio. Incolla un elenco separato da virgole per aggiungerne più di uno.
- [`lg-calendar`](https://liquidglass.dev/it-IT/docs/#calendar) — Scegli due date per un intervallo anche a cavallo di due mesi. Usa Pag Su e Pag Giù per cambiare mese.
- [`lg-submenu`](https://liquidglass.dev/it-IT/docs/#submenu) — Apri il menu File e scegli una destinazione. Spostati con le frecce e premi Esc per tornare indietro di un livello.
- [`lg-selection-list`](https://liquidglass.dev/it-IT/docs/#selection-list) — Trascina sulle caselle o tieni premuto Maiusc per selezionare un intervallo. Il totale compare in alto.
- [`lg-split-view`](https://liquidglass.dev/it-IT/docs/#split-view) — Trascina il divisore o usa i tasti freccia per regolare la larghezza. Sugli schermi stretti puoi alternare album e anteprima.
- [`lg-palette`](https://liquidglass.dev/it-IT/docs/#palette) — Seleziona un campione o usa i tasti freccia. Un segno di spunta e il nome indicano il colore scelto.
- [`lg-nav-stack`](https://liquidglass.dev/it-IT/docs/#nav-stack) — Apri una pagina delle impostazioni, poi scorri dal bordo sinistro o premi Esc per tornare indietro. Ogni pagina conserva la posizione di scorrimento.
- [`lg-image-viewer`](https://liquidglass.dev/it-IT/docs/#image-viewer) — Apri la foto a schermo intero. Pizzica o fai doppio clic per regolare lo zoom e trascina per spostare la foto ingrandita. Alle dimensioni iniziali, scorri verso il basso per chiudere.
- [`lg-control-center`](https://liquidglass.dev/it-IT/docs/#control-center) — Apri un riquadro per modificare le impostazioni. Disattiva i suoni per bloccare il volume. Quando li riattivi, il volume torna al livello precedente.
- [`lg-transform-box`](https://liquidglass.dev/it-IT/docs/#transform-box) — Trascina la foto per spostarla, un angolo per ridimensionarla o la maniglia in alto per ruotarla. Ripristina la posizione, la scala e l’angolazione iniziali con un clic.
- [`lg-pin-input`](https://liquidglass.dev/it-IT/docs/#pin-input) — Digita o incolla sei cifre. Il vetro segue il cursore e il campo conserva gli zeri iniziali.
- [`lg-split-button`](https://liquidglass.dev/it-IT/docs/#split-button) — Il pulsante principale salva le modifiche. Premi la freccia o usa Alt e la freccia giù per altre azioni.
- [`lg-tabs`](https://liquidglass.dev/it-IT/docs/#tabs) — Usa i tasti freccia per cambiare pannello. Ogni pannello mantiene le proprie impostazioni.
- [`lg-media-controls`](https://liquidglass.dev/it-IT/docs/#media-controls) — Avvia la riproduzione e trascina la barra per vedere il tempo. Regola il volume o la velocità. I controlli funzionano anche con i video.
- [`lg-notification-stack`](https://liquidglass.dev/it-IT/docs/#notification-stack) — Apri un gruppo e seleziona una notifica per leggerla. Scorri o usa il pulsante per archiviarla. Puoi ripristinare l’ultima notifica.
- [`lg-dial`](https://liquidglass.dev/it-IT/docs/#dial) — Il volume ha due limiti, mentre l’angolo può superare i 360°. Tieni premuto Maiusc per regolare con precisione o premi Esc per annullare.
- [`lg-panel`](https://liquidglass.dev/it-IT/docs/#panel) — Scheda di vetro satinato per qualsiasi contenuto. Usa `--lg-surface: transparent` nei controlli interni.
- [`lg-navbar`](https://liquidglass.dev/it-IT/docs/#navbar) — Link o pulsanti con un indicatore che segue il puntatore e torna alla voce corrente (`aria-current="page"`).
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/it-IT/docs/#menubar) — I menu della barra si aprono in pannelli di vetro satinato. L’evidenziazione scorre da una voce all’altra. Usa i tasti freccia, Invio ed Esc per spostarti nei menu.
- [`lg-toast` / `toast()`](https://liquidglass.dev/it-IT/docs/#toast) — Le notifiche scendono dall’alto, si allungano con un effetto elastico e per impostazione predefinita scompaiono da sole. Grazie a `aria-live="polite"`, i lettori di schermo possono annunciarle senza interrompere la lettura in corso.
- [`lg-dock`](https://liquidglass.dev/it-IT/docs/#dock) — Barra di vetro per pulsanti con icone. La lente di ingrandimento segue il puntatore o il focus della tastiera.
- [`lg-lens`](https://liquidglass.dev/it-IT/docs/#lens) — Racchiudi contenuti con sfondo opaco. La lente segue il puntatore. All’esterno il DOM conserva testo selezionabile e link attivi.

[Attributi ottici](https://liquidglass.dev/it-IT/docs/#optics) · [Temi](https://liquidglass.dev/it-IT/docs/#theming) · [Accessibilità](https://liquidglass.dev/it-IT/docs/#a11y)

## Temi

Questi 12 componenti usano per impostazione predefinita angoli più morbidi a forma di superellisse. Il contorno, la rifrazione e l’ombra seguono la stessa curva.

- Controlli piccoli (K = 1.16) · `lg-switch`, `lg-slider`, `lg-segmented`, `lg-button`, `lg-action-button`, `lg-search`
- Navigazione e barre degli strumenti (K = 1.34) · `lg-navbar`, `lg-tabbar`, `lg-tabs`, `lg-toolbar`, `lg-dock`
- Pannello (K = 1.46) · `lg-panel`

Altri 50 componenti applicano queste curve solo ad alcune parti. Ad esempio, `lg-sheet` arrotonda solo gli angoli superiori e `lg-split-button` arrotonda le estremità mantenendo diritta la linea di separazione. In totale, 62 componenti su 68 supportano entrambi gli stili.

<details>
<summary>Parti a cui si applicano gli stili in 10 componenti</summary>

- [`lg-page-control`](https://liquidglass.dev/it-IT/docs/#page-control) — Cornice degli indicatori e del numero di pagina
- [`lg-pull-refresh`](https://liquidglass.dev/it-IT/docs/#pull-refresh) — Pannello dell’elenco e pulsante di aggiornamento
- [`lg-morph`](https://liquidglass.dev/it-IT/docs/#morph) — Pulsante quando il componente è chiuso e barra degli strumenti quando è aperto
- [`lg-counter`](https://liquidglass.dev/it-IT/docs/#counter) — Cornice delle cifre a scorrimento
- [`lg-progress`](https://liquidglass.dev/it-IT/docs/#progress) — Traccia e riempimento. Le estremità del riempimento restano curve anche quando l’avanzamento è minimo.
- [`lg-badge`](https://liquidglass.dev/it-IT/docs/#badge) — Solo il badge numerico. Il punto di stato mantiene la sua forma.
- [`lg-pin-input`](https://liquidglass.dev/it-IT/docs/#pin-input) — Caselle delle cifre e cornice mobile del focus
- [`lg-spotlight`](https://liquidglass.dev/it-IT/docs/#spotlight) — Pannello della guida e pulsante di chiusura. Il ritaglio segue l’elemento evidenziato.
- [`lg-text-magnifier`](https://liquidglass.dev/it-IT/docs/#text-magnifier) — Cornice della lente e area del testo ingrandito
- [`lg-transform-box`](https://liquidglass.dev/it-IT/docs/#transform-box) — Pannello esterno e area visibile. Il riquadro di selezione e le maniglie mantengono la loro forma.

</details>

<details>
<summary>6 componenti che mantengono la forma originale</summary>

`lg-checkbox`, `lg-dial`, `lg-glass-group`, `lg-lens`, `lg-scroll-area`, `lg-spinner`

</details>

I browser che non supportano le superellissi in modo nativo ritagliano i livelli decorativi con poligoni per approssimare la curva.

Imposta `data-lg-shape="classic"` sul componente o su un elemento antenato per ripristinare gli angoli originali. Su un discendente, usa `data-lg-shape="soft"` per sostituire l’impostazione ereditata con la nuova curva.

In SVG e WebGL, `cornerK` definisce il contorno secondo la funzione CSS `superellipse(K)`. Il valore di K è limitato all’intervallo da 1 a 2 e ha la precedenza su `squircle`. L’opzione `curvature` regola il profilo trasversale del bordo che rifrange la luce.

## API principale

La proprietà CSS `filter` applica un filtro SVG all’elemento. Al suo interno, `feDisplacementMap` sposta i pixel in base ai valori della mappa.

`createGlass(element, options)` aggiunge una lente che sposta i pixel dell’elemento. Quando la lente si muove, la mappa di spostamento viene riutilizzata. Le modifiche alla forma o alle impostazioni ottiche possono richiedere una nuova mappa.

Inserisci questo codice in un blocco `<script type="module">` dopo l’esempio della foto. La lente si sposta fino a `x = 120`. Fai doppio clic sulla foto per rimuovere la lente.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js?v=contours-20'

const photo = document.querySelector('.hero > img')
const lens = createGlass(photo, { x: 40, y: 20, width: 160, height: 96, radius: 48 })
lens.update({ x: 120 })
photo.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

- `mapWidth`, `mapHeight` — Larghezza e altezza della mappa in cache, in pixel CSS. Il valore predefinito 0 fa seguire a ciascuna dimensione quella della lente. Imposta dimensioni fisse per riutilizzare la mappa quando la lente si allunga.
- `mapRadius` — Raggio degli angoli della mappa in cache, in pixel CSS. Il valore predefinito −1 usa il raggio della lente.
- `mapScale` — Pixel della mappa per pixel CSS. Il valore predefinito 0 usa il rapporto di pixel del dispositivo. Il limite massimo di 2 si riduce per le superfici grandi.

`renderLensMap(options, scale, encoding)` restituisce `{ canvas, width, height, scale }`. Entrambi i renderer usano la mappa di spostamento in `canvas`. Se `document` non è disponibile, il campo vale `null`. I valori possibili di `engine` sono `blink`, `webkit`, `gecko` e `unknown`.

Il valore predefinito di `scale` è 1. Per una singola lente, `cornerK: 2` e `squircle: true` producono la stessa superellisse di esponente 4.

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
