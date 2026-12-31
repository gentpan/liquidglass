# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [繁體中文](zh-TW.md) · [日本語](ja.md) · [한국어](ko.md) · **Español** · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

Crea menús, interruptores y lentes de cristal con 15 componentes web sin dependencias. Ajusta la refracción y el desenfoque en tiempo real y copia el HTML.

[Inicio](https://liquidglass.dev/es-ES/) · [Ejemplos](https://liquidglass.dev/es-ES/#components) · [Laboratorio](https://liquidglass.dev/es-ES/#playground) · [Guía](https://liquidglass.dev/es-ES/docs/) · [API principal](https://liquidglass.dev/es-ES/docs/#api) · [Habilidad para IA](../skill/liquid-glass-web/SKILL.md)

[![Una lente de cristal refracta la palabra Glass y la silueta de una montaña nevada.](../images/alpine-social.jpg)](https://liquidglass.dev/es-ES/)

## Instalación

Guarda el ejemplo en un archivo HTML y ábrelo en el navegador. Mantén pulsado el interruptor. El botón blanco se agranda y se convierte en una lente de cristal que refracta la pista que hay debajo.

```html
<!doctype html>
<html lang="es-ES">
<meta charset="utf-8">
<title>Liquid Glass</title>
<script type="module" src="https://liquidglass.dev/lib/components.min.js?v=controls-1"></script>

<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="Volumen"></lg-slider>
<lg-segmented value="week" label="Periodo">
  <button value="day">Día</button>
  <button value="week">Semana</button>
</lg-segmented>
```

[Dale forma al cristal](https://liquidglass.dev/es-ES/#playground) — Ajusta la lente y copia el HTML o comparte los ajustes mediante un enlace. Puedes sustituir la imagen de ejemplo en el HTML por una tuya.

## Qué archivo elegir

Carga una sola versión por página, la minificada `components.min.js` o la original `components.js`. Ambas activan automáticamente todos los elementos `lg-*`.

Para alojarlo en tu servidor, descarga [components.min.js](../lib/components.min.js), que incluye el motor. Si prefieres el código fuente sin minificar, guarda [liquid-glass.js](../lib/liquid-glass.js) y [components.js](../lib/components.js) en la misma carpeta e importa `components.js`. También puedes importar los archivos alojados con CORS habilitado.

Los archivos de la web oficial se actualizan con cada despliegue. Para fijar una versión, aloja los archivos de un commit concreto en tu servidor. Si la aplicación se renderiza en el servidor, carga los componentes en el cliente.

Consulta las declaraciones de tipos de TypeScript para los [componentes](../lib/components.d.ts), la [API principal](../lib/liquid-glass.d.ts) y el [motor de renderizado WebGL](../lib/glass-webgl.d.ts).

## Cristal sobre imágenes

Para los botones, paneles, barras de navegación, menús, avisos y el Dock, define `data-lg-backdrop` en el contenedor. Déjalo vacío para usar el fondo CSS del contenedor o indica un selector para una imagen de su interior. También puedes especificar el selector directamente en un componente con `backdrop`.

Añade este código debajo del primer ejemplo y sustituye `photo.jpg` por la URL de tu imagen.

```html
<style>
  .hero { position: relative; padding: 3rem; }
  .hero > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
</style>
<div class="hero" data-lg-backdrop="img">
  <img src="photo.jpg" alt="">
  <lg-navbar>
    <a href="https://liquidglass.dev/es-ES/" aria-current="page">Inicio</a>
    <a href="https://liquidglass.dev/es-ES/docs/">Guía</a>
  </lg-navbar>
</div>
```

![Barra de menús de cristal, menú Edición abierto y Dock sobre un paisaje nevado](../.github/menubar.jpg)

## Componentes

- [`lg-switch`](https://liquidglass.dev/es-ES/docs/#switch) — El interruptor usa una casilla de verificación nativa. Mientras lo mantienes pulsado, el botón blanco se vuelve de cristal y refracta la pista que hay debajo.
- [`lg-slider`](https://liquidglass.dev/es-ES/docs/#slider) — El deslizador usa un control de rango nativo. Al mantenerlo pulsado, la pista se refracta ligeramente bajo el botón de cristal y se sigue viendo hasta dónde llega el relleno.
- [`lg-segmented`](https://liquidglass.dev/es-ES/docs/#segmented) — Grupo de opciones con una lente elástica que se estira según la velocidad. Usa las flechas para cambiar de opción.
- [`lg-button`](https://liquidglass.dev/es-ES/docs/#button) — Botón de cristal que se comprime ligeramente al pulsarlo. Si le asignas `href`, se muestra como enlace.
- [`lg-action-button`](https://liquidglass.dev/es-ES/docs/#action-button) — Pulsa para fundir la flecha con el botón. La demo simula el guardado y se reinicia sola.
- [`lg-slide-confirm`](https://liquidglass.dev/es-ES/docs/#slide-confirm) — Arrastra la flecha hasta el final y suelta. Si sueltas antes, se cancela. También puedes pulsar Intro o Espacio.
- [`lg-sheet`](https://liquidglass.dev/es-ES/docs/#sheet) — Arrastra el asa o usa las flechas para cambiar la altura. Arrastra hacia abajo o pulsa Esc para cerrar.
- [`lg-popover`](https://liquidglass.dev/es-ES/docs/#popover) — El panel se abre desde el botón y aparece arriba si falta espacio debajo. Haz clic fuera o pulsa Esc para cerrar.
- [`lg-panel`](https://liquidglass.dev/es-ES/docs/#panel) — Tarjeta de cristal esmerilado para cualquier contenido. Usa `--lg-surface: transparent` en los controles interiores.
- [`lg-navbar`](https://liquidglass.dev/es-ES/docs/#navbar) — Enlaces o botones con un indicador que sigue al puntero y vuelve a la opción actual (`aria-current="page"`).
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/es-ES/docs/#menubar) — Los menús de la barra se abren en paneles de cristal esmerilado. El resaltado se desliza de una opción a otra. Usa las flechas, Intro y Esc para navegar.
- [`lg-toast` / `toast()`](https://liquidglass.dev/es-ES/docs/#toast) — Los avisos se deslizan desde arriba, se estiran al rebotar y por defecto desaparecen solos. Con `aria-live="polite"`, los lectores de pantalla pueden anunciarlos sin interrumpir la lectura en curso.
- [`lg-dock`](https://liquidglass.dev/es-ES/docs/#dock) — Bandeja de cristal para iconos. La lupa sigue al puntero o al foco del teclado.
- [`lg-lens`](https://liquidglass.dev/es-ES/docs/#lens) — Envuelve contenido con fondo opaco. La lente sigue al puntero y fuera de ella se conserva el DOM con texto seleccionable y enlaces activos.

[Atributos ópticos](https://liquidglass.dev/es-ES/docs/#optics) · [Temas](https://liquidglass.dev/es-ES/docs/#theming) · [Accesibilidad](https://liquidglass.dev/es-ES/docs/#a11y)

## API principal

La propiedad CSS `filter` aplica un filtro SVG al elemento. Dentro del filtro, `feDisplacementMap` mueve los píxeles según los valores del mapa.

`createGlass(element, options)` añade una lente que desplaza los píxeles del propio elemento. Al mover la lente se reutiliza el mapa de desplazamiento. Cambiar su forma o sus ajustes ópticos puede requerir un mapa nuevo.

Coloca este código dentro de un bloque `<script type="module">` después del ejemplo de la foto. La lente se desplaza hasta `x = 120`. Haz doble clic en la foto para quitarla.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js?v=controls-1'

const photo = document.querySelector('.hero > img')
const lens = createGlass(photo, { x: 40, y: 20, width: 160, height: 96, radius: 48 })
lens.update({ x: 120 })
photo.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

- `mapWidth`, `mapHeight` — Ancho y alto del mapa en caché, en píxeles CSS. El valor predeterminado de cada dimensión es 0 y hace que siga a la lente. Fija las dimensiones para reutilizar el mapa al estirar la lente.
- `mapRadius` — Radio de las esquinas del mapa en caché, en píxeles CSS. El valor predeterminado −1 usa el radio de la lente.
- `mapScale` — Píxeles del mapa por píxel CSS. Con el valor predeterminado 0 se usa la relación de píxeles del dispositivo, con un máximo de 2 que se reduce en superficies grandes.

`renderLensMap(options, scale, encoding)` devuelve `{ canvas, width, height, scale }`. Ambos motores de renderizado usan el mapa de desplazamiento de `canvas`. Si no existe `document`, ese campo vale `null`. El valor de `engine` puede ser `blink`, `webkit`, `gecko` o `unknown`.

El valor predeterminado de `scale` es 1. Asigna `true` a `options.squircle` para ajustar las esquinas del mapa a una superelipse de exponente 4.

El tercer argumento es opcional. Ambas opciones valen `false` por defecto. `opaque` rellena el exterior de la lente con gris neutro opaco. `normalizedSpecular` guarda el reflejo normalizado en el canal azul para que el motor pueda ajustar su intensidad sin regenerar el mapa.

## [WebGL](https://liquidglass.dev/es-ES/docs/#webgl)

Para aplicar la refracción a un elemento `<video>` en reproducción o al contenido de un lienzo, usa [glass-webgl.js](../lib/glass-webgl.js). El módulo dibuja la lente en WebGL con los mismos mapas de desplazamiento que el motor SVG. Mantén la relación de aspecto de la fuente en el lienzo de salida para evitar que la imagen se estire.

Guarda `glass-webgl.js` y `liquid-glass.js` en la misma carpeta e importa `createGlassRenderer` del primero. Usa `renderer.start()` para renderizar de forma continua o `renderer.render()` para dibujar un solo fotograma. Si vuelves a dibujar en el lienzo de origen, llama a `renderer.markSourceDirty()` antes del siguiente fotograma. Usa `renderer.setSource(next)` para cambiar de fuente y `renderer.destroy()` para liberar recursos.

## Compatibilidad

Los controles, las lentes y los elementos de cristal con un fondo definido admiten la refracción en navegadores basados en Chromium como Chrome y Edge, en Safari para macOS e iOS y en Firefox.

Si no indicas un fondo, la biblioteca usa `backdrop-filter` para refractar el contenido de la página en Chromium. En los demás navegadores se aplica un efecto de cristal esmerilado.

Limita el área del filtro para evitar mosaicos al superar el límite de WebKit.

[`lg-panel`](https://liquidglass.dev/es-ES/docs/#panel) — La refracción aplica un desenfoque de 2 px por defecto. Usa `blur="0"` para desactivarlo. Si no se especifica un fondo, Safari y Firefox usan `--lg-fallback`. Asígnale el valor `none` para desactivar ese filtro. El tinte se ajusta por separado con `--lg-tint`.

## Habilidad para IA

La habilidad `liquid-glass-web` para Claude Code y Codex explica la refracción, los ajustes para cada navegador y el uso de los componentes. Incluye un script para macOS que permite comparar capturas de pantalla de Chrome, WebKit y Firefox. El instalador detecta los directorios de los agentes en tu equipo.

Revisa el [script de instalación](../install-skill.sh) antes de ejecutarlo. También puedes copiar la [carpeta de la habilidad](../skill/liquid-glass-web) al directorio `skills` de tu agente.

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

Pide al agente que añada una barra de navegación de cristal sobre la imagen de portada y compruebe que se puede acceder a cada enlace y abrirlo solo con el teclado.

## Desarrollo local

```sh
npm ci
npx playwright install chromium
npm run build
npm test
python3 skill/liquid-glass-web/scripts/serve.py . 4180
```

[Español](http://localhost:4180/es-ES/) · [Guía](http://localhost:4180/es-ES/docs/)

Edita las traducciones del sitio en `assets/locales/` y las descripciones para buscadores en `scripts/languages.mjs`. Los textos propios del README están en `scripts/readme.mjs` y la plantilla en `scripts/guides.mjs`. Ejecuta `npm run build` para regenerar las páginas y guías, y `npm run check:build` para comprobar que están al día.

Si modificas la biblioteca, ejecuta `scripts/sync-skill.sh` para actualizar las copias de la habilidad. Antes de enviar los cambios, ejecuta `npm run check:sync` y `npm run check:types`.

## Créditos y licencia

Licencia [MIT](../LICENSE). Implementación independiente de la técnica de desplazar píxeles del DOM descrita por Aave Labs en [Building Glass for the Web](https://aave.com/design/building-glass-for-the-web). Iconos de [Lucide](https://lucide.dev) (ISC).

Los fondos de pantalla de las demostraciones pertenecen a sus respectivos titulares y quedan fuera de la licencia MIT del código.
