# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [繁體中文](zh-TW.md) · [日本語](ja.md) · [한국어](ko.md) · **Español** · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

Crea menús, interruptores y lentes de cristal con 68 componentes web sin dependencias. Ajusta la refracción y el desenfoque en tiempo real y copia el HTML.

[Inicio](https://liquidglass.dev/es-ES/) · [Ejemplos](https://liquidglass.dev/es-ES/#components) · [Laboratorio](https://liquidglass.dev/es-ES/#playground) · [Guía](https://liquidglass.dev/es-ES/docs/) · [API principal](https://liquidglass.dev/es-ES/docs/#api) · [Habilidad para IA](../skill/liquid-glass-web/SKILL.md)

[![Una lente de cristal refracta la palabra Glass y la silueta de una montaña nevada.](../images/alpine-social.jpg)](https://liquidglass.dev/es-ES/)

## Instalación

Guarda el ejemplo en un archivo HTML y ábrelo en el navegador. Mantén pulsado el interruptor. El botón blanco se agranda y se convierte en una lente de cristal que refracta la pista que hay debajo.

```html
<!doctype html>
<html lang="es-ES">
<meta charset="utf-8">
<title>Liquid Glass</title>
<script type="module" src="https://liquidglass.dev/lib/components.min.js?v=contours-20"></script>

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
- [`lg-input`](https://liquidglass.dev/es-ES/docs/#input) — Al escribir se separa un botón para borrar. El cursor permanece en el campo al vaciarlo.
- [`lg-search`](https://liquidglass.dev/es-ES/docs/#search) — Elige un ámbito y escribe para filtrar. Usa las flechas y pulsa Intro para seleccionar un resultado.
- [`lg-select`](https://liquidglass.dev/es-ES/docs/#select) — Recorre las opciones con las flechas. Pulsa Intro para elegir o Esc para cancelar.
- [`lg-dialog`](https://liquidglass.dev/es-ES/docs/#dialog) — Abre el diálogo para editar el nombre. El fondo se difumina y el foco vuelve al botón al cerrar.
- [`lg-tabbar`](https://liquidglass.dev/es-ES/docs/#tabbar) — Arrastra la lente por la barra inferior y suéltala para cambiar de vista.
- [`lg-datepicker`](https://liquidglass.dev/es-ES/docs/#datepicker) — Arrastra una columna o usa las flechas. Las ruedas frenan por inercia y ajustan el día en los meses más cortos.
- [`lg-carousel`](https://liquidglass.dev/es-ES/docs/#carousel) — Desliza o usa las flechas para cambiar de foto. Observa la refracción en los bordes del cristal.
- [`lg-accordion`](https://liquidglass.dev/es-ES/docs/#accordion) — Al abrir una sección aparece un panel de cristal independiente. Añade multiple para mantener abiertas varias secciones.
- [`lg-scroll-area`](https://liquidglass.dev/es-ES/docs/#scroll-area) — Al desplazarte, solo se difuminan los bordes que ocultan más contenido.
- [`lg-context-menu`](https://liquidglass.dev/es-ES/docs/#context-menu) — Haz clic derecho, mantén pulsado o usa Mayús+F10. Escape devuelve el foco al botón.
- [`lg-stepper`](https://liquidglass.dev/es-ES/docs/#stepper) — Mantén pulsado un botón o escribe un número.
- [`lg-progress`](https://liquidglass.dev/es-ES/docs/#progress) — Ajusta el progreso con los botones. Omite value para mostrar una animación de espera.
- [`lg-checkbox`](https://liquidglass.dev/es-ES/docs/#checkbox) — Selecciona todos los elementos o solo algunos. Una raya indica una selección parcial.
- [`lg-radio-group`](https://liquidglass.dev/es-ES/docs/#radio-group) — Elige una opción con un clic o las flechas. La lente sigue la selección.
- [`lg-range-slider`](https://liquidglass.dev/es-ES/docs/#range-slider) — Arrastra los extremos. Las lentes se unen al acercarse y se separan al alejarse.
- [`lg-timepicker`](https://liquidglass.dev/es-ES/docs/#timepicker) — Ajusta las horas y los minutos con las ruedas, las flechas o las teclas numéricas.
- [`lg-tooltip`](https://liquidglass.dev/es-ES/docs/#tooltip) — Pasa el puntero, enfoca el botón o mantenlo pulsado. Pulsa Escape para cerrar la ayuda.
- [`lg-spinner`](https://liquidglass.dev/es-ES/docs/#spinner) — El brillo en movimiento indica actividad. Con movimiento reducido, el indicador permanece fijo.
- [`lg-counter`](https://liquidglass.dev/es-ES/docs/#counter) — Cambia el valor para mover los dígitos hacia arriba o abajo detrás de la lente.
- [`lg-badge`](https://liquidglass.dev/es-ES/docs/#badge) — Al pasar de 99 se muestra 99+. El lector de pantalla anuncia el número completo.
- [`lg-toolbar`](https://liquidglass.dev/es-ES/docs/#toolbar) — Despliega más herramientas y usa las flechas para recorrerlas.
- [`lg-sidebar`](https://liquidglass.dev/es-ES/docs/#sidebar) — Reduce la barra a iconos. Los bordes se difuminan al desplazarte.
- [`lg-speed-dial`](https://liquidglass.dev/es-ES/docs/#speed-dial) — Despliega las acciones. Esc devuelve el foco al botón principal.
- [`lg-glass-group`](https://liquidglass.dev/es-ES/docs/#glass-group) — Ajusta la separación para unir o separar las tres superficies de vidrio.
- [`lg-swipe-actions`](https://liquidglass.dev/es-ES/docs/#swipe-actions) — Desliza a la izquierda o derecha o usa el menú y las flechas para ver las acciones.
- [`lg-chip`](https://liquidglass.dev/es-ES/docs/#chip) — Selecciona varios filtros o quítalos con ×. Restablece la lista cuando quieras.
- [`lg-textarea`](https://liquidglass.dev/es-ES/docs/#textarea) — Escribe una nota. El campo crece hasta cinco líneas y cuenta los caracteres.
- [`lg-picker`](https://liquidglass.dev/es-ES/docs/#picker) — Arrastra, desplázate o usa las flechas para elegir la unidad de tiempo.
- [`lg-reorder-list`](https://liquidglass.dev/es-ES/docs/#reorder-list) — Arrastra el tirador o enfócalo y pulsa ↑ o ↓. Esc cancela el arrastre.
- [`lg-page-control`](https://liquidglass.dev/es-ES/docs/#page-control) — Desliza el dedo sobre los marcadores para previsualizar. Suelta para ir a la página o usa las flechas.
- [`lg-command-palette`](https://liquidglass.dev/es-ES/docs/#command-palette) — Busca un componente y pulsa Intro para ver su documentación. Fuera de un campo de texto, usa ⌘K o Ctrl+K.
- [`lg-pull-refresh`](https://liquidglass.dev/es-ES/docs/#pull-refresh) — Desliza hacia abajo desde el inicio de la lista y suelta cuando el botón se vuelva azul, o pulsa Actualizar.
- [`lg-edit-menu`](https://liquidglass.dev/es-ES/docs/#edit-menu) — Selecciona texto para copiarlo o resaltarlo. Alt+F10 mueve el foco al menú.
- [`lg-morph`](https://liquidglass.dev/es-ES/docs/#morph) — Abre Tamaño de texto para convertir el botón en una barra de herramientas. Ajusta el tamaño y pulsa Cerrar o Esc.
- [`lg-spotlight`](https://liquidglass.dev/es-ES/docs/#spotlight) — Inicia la guía para resaltar una vista a la vez. Elige la vista resaltada o pasa a la siguiente.
- [`lg-large-title`](https://liquidglass.dev/es-ES/docs/#large-title) — Desplázate por la lista para encoger el título en la barra de cristal. Las flechas llevan al inicio y al final.
- [`lg-text-magnifier`](https://liquidglass.dev/es-ES/docs/#text-magnifier) — Arrastra sobre una línea para seleccionar texto. La lupa sigue el extremo de la selección. Pulsa Esc para ocultarla.
- [`lg-token-input`](https://liquidglass.dev/es-ES/docs/#token-input) — Elige una sugerencia o escribe una etiqueta y pulsa Intro. Pega una lista separada por comas para añadir varias.
- [`lg-calendar`](https://liquidglass.dev/es-ES/docs/#calendar) — Elige dos fechas para marcar un intervalo, incluso entre meses. Usa Re Pág y Av Pág para cambiar de mes.
- [`lg-submenu`](https://liquidglass.dev/es-ES/docs/#submenu) — Abre el menú de archivo y elige un destino. Usa las flechas para desplazarte y Esc para volver un nivel.
- [`lg-selection-list`](https://liquidglass.dev/es-ES/docs/#selection-list) — Arrastra sobre las casillas o mantén Mayús para seleccionar un intervalo. El encabezado muestra el total seleccionado.
- [`lg-split-view`](https://liquidglass.dev/es-ES/docs/#split-view) — Arrastra el separador o usa las flechas para ajustar el ancho. En pantallas estrechas, cambia entre álbumes y vista previa.
- [`lg-palette`](https://liquidglass.dev/es-ES/docs/#palette) — Elige una muestra o usa las flechas. Una marca y el nombre del color indican la selección.
- [`lg-nav-stack`](https://liquidglass.dev/es-ES/docs/#nav-stack) — Abre una página de ajustes y desliza desde el borde izquierdo o pulsa Esc para volver. Cada página conserva la posición de desplazamiento.
- [`lg-image-viewer`](https://liquidglass.dev/es-ES/docs/#image-viewer) — Abre la foto a pantalla completa. Pellizca o haz doble clic para cambiar el zoom y arrastra para desplazarte. Con el tamaño original, desliza hacia abajo para cerrar.
- [`lg-control-center`](https://liquidglass.dev/es-ES/docs/#control-center) — Abre un módulo para cambiar sus ajustes. Al desactivar los sonidos se bloquea el control de volumen. Al reactivarlos se recupera el nivel anterior.
- [`lg-transform-box`](https://liquidglass.dev/es-ES/docs/#transform-box) — Arrastra la foto para moverla, una esquina para cambiar el tamaño o el tirador superior para girarla. Restablece la posición, la escala y el ángulo originales con un clic.
- [`lg-pin-input`](https://liquidglass.dev/es-ES/docs/#pin-input) — Escribe o pega seis dígitos. El cristal sigue al cursor y el campo conserva los ceros iniciales.
- [`lg-split-button`](https://liquidglass.dev/es-ES/docs/#split-button) — Guarda con el botón principal. Pulsa la flecha o Alt y la flecha abajo para ver más acciones.
- [`lg-tabs`](https://liquidglass.dev/es-ES/docs/#tabs) — Cambia de panel con las flechas del teclado. Cada panel conserva sus ajustes al salir.
- [`lg-media-controls`](https://liquidglass.dev/es-ES/docs/#media-controls) — Reproduce el audio y arrastra la barra para ver la posición. Ajusta el volumen o la velocidad. Los controles también funcionan con vídeo.
- [`lg-notification-stack`](https://liquidglass.dev/es-ES/docs/#notification-stack) — Abre un grupo y selecciona una notificación para leerla. Desliza o pulsa el botón para archivarla. Puedes deshacer la última acción.
- [`lg-dial`](https://liquidglass.dev/es-ES/docs/#dial) — El volumen tiene límites y el ángulo gira más allá de 360°. Mantén pulsada Mayús para precisar el ajuste o pulsa Esc para cancelar.
- [`lg-panel`](https://liquidglass.dev/es-ES/docs/#panel) — Tarjeta de cristal esmerilado para cualquier contenido. Usa `--lg-surface: transparent` en los controles interiores.
- [`lg-navbar`](https://liquidglass.dev/es-ES/docs/#navbar) — Enlaces o botones con un indicador que sigue al puntero y vuelve a la opción actual (`aria-current="page"`).
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/es-ES/docs/#menubar) — Los menús de la barra se abren en paneles de cristal esmerilado. El resaltado se desliza de una opción a otra. Usa las flechas, Intro y Esc para navegar.
- [`lg-toast` / `toast()`](https://liquidglass.dev/es-ES/docs/#toast) — Los avisos se deslizan desde arriba, se estiran al rebotar y por defecto desaparecen solos. Con `aria-live="polite"`, los lectores de pantalla pueden anunciarlos sin interrumpir la lectura en curso.
- [`lg-dock`](https://liquidglass.dev/es-ES/docs/#dock) — Bandeja de cristal para iconos. La lupa sigue al puntero o al foco del teclado.
- [`lg-lens`](https://liquidglass.dev/es-ES/docs/#lens) — Envuelve contenido con fondo opaco. La lente sigue al puntero y fuera de ella se conserva el DOM con texto seleccionable y enlaces activos.

[Atributos ópticos](https://liquidglass.dev/es-ES/docs/#optics) · [Temas](https://liquidglass.dev/es-ES/docs/#theming) · [Accesibilidad](https://liquidglass.dev/es-ES/docs/#a11y)

## Temas

Estos 12 componentes usan por defecto esquinas más suaves con forma de superelipse. El contorno, la refracción y la sombra siguen la misma curva.

- Controles pequeños (K = 1.16) · `lg-switch`, `lg-slider`, `lg-segmented`, `lg-button`, `lg-action-button`, `lg-search`
- Navegación y barras de herramientas (K = 1.34) · `lg-navbar`, `lg-tabbar`, `lg-tabs`, `lg-toolbar`, `lg-dock`
- Panel (K = 1.46) · `lg-panel`

Otros 50 componentes aplican estas curvas a partes concretas. Por ejemplo, `lg-sheet` suaviza solo las esquinas superiores y `lg-split-button` suaviza los extremos sin curvar la línea divisoria. En total, 62 de los 68 componentes admiten ambos estilos.

<details>
<summary>Partes a las que se aplican los estilos en 10 componentes</summary>

- [`lg-page-control`](https://liquidglass.dev/es-ES/docs/#page-control) — Marco de los indicadores y el número de página
- [`lg-pull-refresh`](https://liquidglass.dev/es-ES/docs/#pull-refresh) — Panel de la lista y botón de actualización
- [`lg-morph`](https://liquidglass.dev/es-ES/docs/#morph) — Botón al contraer el componente y barra de herramientas al expandirlo
- [`lg-counter`](https://liquidglass.dev/es-ES/docs/#counter) — Marco de los dígitos en movimiento
- [`lg-progress`](https://liquidglass.dev/es-ES/docs/#progress) — Pista y relleno. Los extremos del relleno se mantienen curvos incluso cuando el progreso es mínimo.
- [`lg-badge`](https://liquidglass.dev/es-ES/docs/#badge) — Solo la insignia numérica. El punto de estado conserva su forma.
- [`lg-pin-input`](https://liquidglass.dev/es-ES/docs/#pin-input) — Casillas de los dígitos y marco de foco móvil
- [`lg-spotlight`](https://liquidglass.dev/es-ES/docs/#spotlight) — Panel de ayuda y botón de cierre. El recorte sigue al elemento resaltado.
- [`lg-text-magnifier`](https://liquidglass.dev/es-ES/docs/#text-magnifier) — Marco de la lupa y zona de texto ampliado
- [`lg-transform-box`](https://liquidglass.dev/es-ES/docs/#transform-box) — Panel exterior y área visible. El marco de selección y los controles de ajuste conservan su forma.

</details>

<details>
<summary>6 componentes que conservan su forma original</summary>

`lg-checkbox`, `lg-dial`, `lg-glass-group`, `lg-lens`, `lg-scroll-area`, `lg-spinner`

</details>

Los navegadores sin compatibilidad nativa con superelipses recortan las capas decorativas con polígonos para aproximar la curva.

Aplica `data-lg-shape="classic"` al componente o a un elemento antecesor para recuperar la forma anterior. Usa `data-lg-shape="soft"` en un descendiente para sustituir el ajuste heredado por la nueva curva.

En SVG y WebGL, `cornerK` define el contorno según la función CSS `superellipse(K)`. K se limita al intervalo de 1 a 2 y tiene prioridad sobre `squircle`. La opción `curvature` controla el perfil transversal del borde que refracta la luz.

## API principal

La propiedad CSS `filter` aplica un filtro SVG al elemento. Dentro del filtro, `feDisplacementMap` mueve los píxeles según los valores del mapa.

`createGlass(element, options)` añade una lente que desplaza los píxeles del propio elemento. Al mover la lente se reutiliza el mapa de desplazamiento. Cambiar su forma o sus ajustes ópticos puede requerir un mapa nuevo.

Coloca este código dentro de un bloque `<script type="module">` después del ejemplo de la foto. La lente se desplaza hasta `x = 120`. Haz doble clic en la foto para quitarla.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js?v=contours-20'

const photo = document.querySelector('.hero > img')
const lens = createGlass(photo, { x: 40, y: 20, width: 160, height: 96, radius: 48 })
lens.update({ x: 120 })
photo.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

- `mapWidth`, `mapHeight` — Ancho y alto del mapa en caché, en píxeles CSS. El valor predeterminado de cada dimensión es 0 y hace que siga a la lente. Fija las dimensiones para reutilizar el mapa al estirar la lente.
- `mapRadius` — Radio de las esquinas del mapa en caché, en píxeles CSS. El valor predeterminado −1 usa el radio de la lente.
- `mapScale` — Píxeles del mapa por píxel CSS. Con el valor predeterminado 0 se usa la relación de píxeles del dispositivo, con un máximo de 2 que se reduce en superficies grandes.

`renderLensMap(options, scale, encoding)` devuelve `{ canvas, width, height, scale }`. Ambos motores de renderizado usan el mapa de desplazamiento de `canvas`. Si no existe `document`, ese campo vale `null`. El valor de `engine` puede ser `blink`, `webkit`, `gecko` o `unknown`.

El valor predeterminado de `scale` es 1. En una lente individual, `cornerK: 2` y `squircle: true` producen la misma superelipse de exponente 4.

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
