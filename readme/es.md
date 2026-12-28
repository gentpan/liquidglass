# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [日本語](ja.md) · [한국어](ko.md) · **Español** · [Français](fr.md) · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

Crea menús, interruptores y lentes con 11 componentes web sin dependencias. Ajusta la refracción en Chrome, Safari o Firefox y copia el HTML.

[Inicio](https://liquidglass.dev/es/) · [Laboratorio](https://liquidglass.dev/es/#playground) · [Guía](https://liquidglass.dev/es/docs/) · [API principal](https://liquidglass.dev/es/docs/#api)

[![Una lente de cristal refracta la palabra Glass y la silueta de una montaña nevada.](../images/alpine-social.jpg)](https://liquidglass.dev/es/)

## Instalación

Carga una sola versión por página, la minificada `components.min.js` o la original `components.js`. Ambas activan automáticamente todos los elementos `lg-*`.

```html
<script type="module" src="https://liquidglass.dev/lib/components.min.js"></script>
<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="Volumen"></lg-slider>
```

## Cristal sobre imágenes

Botones, paneles, barras, menús, avisos y Dock toman el fondo del contenedor con `data-lg-backdrop`. Vacío usa el fondo CSS y con selector apunta a una imagen interior.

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

- [`lg-switch`](https://liquidglass.dev/es/docs/#switch) — Casilla nativa con un botón blanco que al mantenerlo pulsado se vuelve de cristal y refracta la pista.
- [`lg-slider`](https://liquidglass.dev/es/docs/#slider) — Control de rango nativo. El cristal refracta levemente el relleno para que el valor siga visible.
- [`lg-segmented`](https://liquidglass.dev/es/docs/#segmented) — Grupo de opciones con una lente elástica que se estira según la velocidad. Usa las flechas para cambiar de opción.
- [`lg-button`](https://liquidglass.dev/es/docs/#button) — El cristal se comprime al pulsarlo. Con `href` se crea un enlace.
- [`lg-panel`](https://liquidglass.dev/es/docs/#panel) — Tarjeta de cristal esmerilado para cualquier contenido. Usa `--lg-surface: transparent` en los controles interiores.
- [`lg-navbar`](https://liquidglass.dev/es/docs/#navbar) — Enlaces o botones con un indicador que sigue al puntero y vuelve a la opción actual (`aria-current="page"`).
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/es/docs/#menubar) — Los menús se abren en paneles translúcidos con selección deslizante. Funcionan las flechas, Intro y Escape.
- [`lg-toast` / `toast()`](https://liquidglass.dev/es/docs/#toast) — Entra desde arriba, se estira al aterrizar y se oculta solo. Una región en vivo polite lo anuncia al lector de pantalla.
- [`lg-dock`](https://liquidglass.dev/es/docs/#dock) — Bandeja de cristal para iconos. La lupa sigue al puntero o al foco del teclado.
- [`lg-lens`](https://liquidglass.dev/es/docs/#lens) — Envuelve contenido con fondo opaco. La lente sigue al puntero y fuera de ella se conserva el DOM con texto seleccionable y enlaces activos.

## API principal

`createGlass(element, options)` refracta los píxeles del propio elemento. Mover la lente cuesta poco. Solo se regenera el mapa si cambia la forma o la óptica.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js'

const target = document.querySelector('[data-lg-backdrop]')
const lens = createGlass(target, { x: 24, y: 12, width: 120, height: 72, radius: 36 })
lens.update({ x: 96 })
target.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

[Atributos ópticos](https://liquidglass.dev/es/docs/#optics) · [Temas](https://liquidglass.dev/es/docs/#theming) · [WebGL](https://liquidglass.dev/es/docs/#webgl) · [TypeScript](https://github.com/gentpan/liquidglass/tree/main/lib)

## Compatibilidad

Indica la imagen de fondo con `data-lg-backdrop` para refractarla en Chrome, Safari y Firefox. Solo Chromium refracta el contenido DOM arbitrario que hay detrás del componente. Los demás motores aplican un desenfoque.

Limita el área del filtro para evitar mosaicos al superar el límite de WebKit.

## Habilidad para IA

El repositorio incluye `liquid-glass-web` para Claude Code y Codex con técnicas, ajustes por motor, patrones y un script de capturas para Chrome, WebKit y Firefox.

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

## Créditos y licencia

Licencia MIT. Implementación independiente inspirada en «Building Glass for the Web» de Aave Labs. Los fondos pertenecen a sus respectivos propietarios.

[MIT](../LICENSE) · [Lucide](https://lucide.dev) · [Aave Labs](https://aave.com/design/building-glass-for-the-web)
