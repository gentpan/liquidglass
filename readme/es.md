# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [繁體中文](zh-TW.md) · [日本語](ja.md) · [한국어](ko.md) · **Español** · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

Crea menús, interruptores y lentes de cristal con 11 componentes web sin dependencias. Ajusta la refracción en Chrome, Safari o Firefox y copia el código HTML.

[Inicio](https://liquidglass.dev/es-ES/) · [Laboratorio](https://liquidglass.dev/es-ES/#playground) · [Guía](https://liquidglass.dev/es-ES/docs/) · [API principal](https://liquidglass.dev/es-ES/docs/#api)

[![Una lente de cristal refracta la palabra Glass y la silueta de una montaña nevada.](../images/alpine-social.jpg)](https://liquidglass.dev/es-ES/)

## Instalación

Carga una sola versión por página, la minificada `components.min.js` o la original `components.js`. Ambas activan automáticamente todos los elementos `lg-*`.

```html
<script type="module" src="https://liquidglass.dev/lib/components.min.js"></script>
<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="Volumen"></lg-slider>
```

## Cristal sobre imágenes

Para los botones, paneles, barras de navegación, menús, avisos y el Dock, define `data-lg-backdrop` en el contenedor. Déjalo vacío para usar el fondo CSS del contenedor o indica un selector para una imagen de su interior. También puedes especificar el selector directamente en un componente con `backdrop`.

```html
<div data-lg-backdrop="img" style="position:relative;padding:2rem">
  <img src="photo.jpg" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
  <lg-navbar>
    <a href="/" aria-current="page">Inicio</a>
    <a href="/docs/">Guía</a>
  </lg-navbar>
</div>
```

## Componentes

- [`lg-switch`](https://liquidglass.dev/es-ES/docs/#switch) — El interruptor usa una casilla de verificación nativa. Mientras lo mantienes pulsado, el botón blanco se vuelve de cristal y refracta la pista que hay debajo.
- [`lg-slider`](https://liquidglass.dev/es-ES/docs/#slider) — Control de rango nativo. El cristal refracta levemente el relleno para que el valor siga visible.
- [`lg-segmented`](https://liquidglass.dev/es-ES/docs/#segmented) — Grupo de opciones con una lente elástica que se estira según la velocidad. Usa las flechas para cambiar de opción.
- [`lg-button`](https://liquidglass.dev/es-ES/docs/#button) — El cristal se comprime al pulsarlo. Con `href` se crea un enlace.
- [`lg-panel`](https://liquidglass.dev/es-ES/docs/#panel) — Tarjeta de cristal esmerilado para cualquier contenido. Usa `--lg-surface: transparent` en los controles interiores.
- [`lg-navbar`](https://liquidglass.dev/es-ES/docs/#navbar) — Enlaces o botones con un indicador que sigue al puntero y vuelve a la opción actual (`aria-current="page"`).
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/es-ES/docs/#menubar) — Los menús se abren en paneles translúcidos con selección deslizante. Funcionan las flechas, Intro y Escape.
- [`lg-toast` / `toast()`](https://liquidglass.dev/es-ES/docs/#toast) — Los avisos se deslizan desde arriba, se estiran al rebotar y por defecto desaparecen solos. Con `aria-live="polite"`, los lectores de pantalla pueden anunciarlos sin interrumpir la lectura en curso.
- [`lg-dock`](https://liquidglass.dev/es-ES/docs/#dock) — Bandeja de cristal para iconos. La lupa sigue al puntero o al foco del teclado.
- [`lg-lens`](https://liquidglass.dev/es-ES/docs/#lens) — Envuelve contenido con fondo opaco. La lente sigue al puntero y fuera de ella se conserva el DOM con texto seleccionable y enlaces activos.

## API principal

`createGlass(element, options)` añade una lente que desplaza los píxeles del propio elemento. Al mover la lente se reutiliza el mapa de desplazamiento. Cambiar su forma o sus ajustes ópticos puede requerir un mapa nuevo.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js'

const target = document.querySelector('[data-lg-backdrop]')
const lens = createGlass(target, { x: 24, y: 12, width: 120, height: 72, radius: 36 })
lens.update({ x: 96 })
target.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

[Atributos ópticos](https://liquidglass.dev/es-ES/docs/#optics) · [Temas](https://liquidglass.dev/es-ES/docs/#theming) · [WebGL](https://liquidglass.dev/es-ES/docs/#webgl) · [TypeScript](https://github.com/gentpan/liquidglass/tree/main/lib)

## Compatibilidad

Indica la imagen de fondo con `data-lg-backdrop` para refractarla en Chrome, Safari y Firefox. Solo Chromium refracta el contenido DOM arbitrario que hay detrás del componente. Los demás motores aplican un desenfoque.

Limita el área del filtro para evitar mosaicos al superar el límite de WebKit.

## Habilidad para IA

La habilidad `liquid-glass-web` para Claude Code y Codex explica la refracción, los ajustes para cada navegador y el uso de los componentes. Incluye un script para macOS que permite comparar capturas de pantalla de Chrome, WebKit y Firefox. El instalador detecta los directorios de los agentes en tu equipo.

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

## Créditos y licencia

Licencia MIT. Implementación independiente inspirada en «Building Glass for the Web» de Aave Labs. Los fondos pertenecen a sus respectivos propietarios.

[MIT](../LICENSE) · [Lucide](https://lucide.dev) · [Aave Labs](https://aave.com/design/building-glass-for-the-web)
