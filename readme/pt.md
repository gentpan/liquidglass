# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · **Português** · [Italiano](it.md)

Crie menus, interruptores e lentes com 11 componentes web sem dependências. Ajuste a refração no Chrome, Safari ou Firefox e copie o HTML.

[Início](https://liquidglass.dev/pt/) · [Laboratório](https://liquidglass.dev/pt/#playground) · [Guia](https://liquidglass.dev/pt/docs/) · [API principal](https://liquidglass.dev/pt/docs/#api)

[![Uma lente de vidro distorce a palavra Glass e o contorno de uma montanha coberta de neve.](../images/alpine-social.jpg)](https://liquidglass.dev/pt/)

## Instalação

Carregue apenas uma versão por página, a minificada `components.min.js` ou a original `components.js`. Ambas ativam automaticamente todos os elementos `lg-*`.

```html
<script type="module" src="https://liquidglass.dev/lib/components.min.js"></script>
<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="Volume"></lg-slider>
```

## Vidro sobre imagens

Botões, painéis, barras, menus, avisos e Dock usam `data-lg-backdrop` no contêiner. Um valor vazio indica o fundo CSS. Um seletor aponta para uma imagem interna.

```html
<div data-lg-backdrop="img" style="position:relative;padding:2rem">
  <img src="photo.jpg" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
  <lg-navbar>
    <a href="/" aria-current="page">Início</a>
    <a href="/docs/">Guia</a>
  </lg-navbar>
</div>
```

## Componentes

- [`lg-switch`](https://liquidglass.dev/pt/docs/#switch) — Caixa de seleção nativa. Ao manter o botão branco pressionado, ele vira vidro e refrata a trilha.
- [`lg-slider`](https://liquidglass.dev/pt/docs/#slider) — Campo de intervalo nativo. O botão refrata levemente o preenchimento para manter o valor legível.
- [`lg-segmented`](https://liquidglass.dev/pt/docs/#segmented) — Grupo de opções com uma lente elástica que se estica conforme a velocidade. Use as setas para selecionar.
- [`lg-button`](https://liquidglass.dev/pt/docs/#button) — O vidro se comprime ao toque. Com `href` vira um link.
- [`lg-panel`](https://liquidglass.dev/pt/docs/#panel) — Cartão de vidro fosco para qualquer conteúdo. Use `--lg-surface: transparent` nos controles internos.
- [`lg-navbar`](https://liquidglass.dev/pt/docs/#navbar) — Links ou botões com indicador que acompanha o ponteiro e retorna ao item atual (`aria-current="page"`).
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/pt/docs/#menubar) — Os menus abrem painéis foscos com destaque deslizante. Use as setas, Enter e Escape.
- [`lg-toast` / `toast()`](https://liquidglass.dev/pt/docs/#toast) — Desce com efeito de mola, se estica ao pousar e desaparece sozinho. Uma região dinâmica polite o anuncia aos leitores de tela.
- [`lg-dock`](https://liquidglass.dev/pt/docs/#dock) — Barra de vidro para botões com ícones. A lupa acompanha o ponteiro ou o foco do teclado.
- [`lg-lens`](https://liquidglass.dev/pt/docs/#lens) — Envolva conteúdo com fundo opaco. A lente acompanha o ponteiro e preserva o DOM externo com texto selecionável e links ativos.

## API principal

`createGlass(element, options)` refrata os pixels do elemento. Mover a lente custa pouco. O mapa só é regenerado quando a forma ou a óptica muda.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js'

const target = document.querySelector('[data-lg-backdrop]')
const lens = createGlass(target, { x: 24, y: 12, width: 120, height: 72, radius: 36 })
lens.update({ x: 96 })
target.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

[Atributos ópticos](https://liquidglass.dev/pt/docs/#optics) · [Temas](https://liquidglass.dev/pt/docs/#theming) · [WebGL](https://liquidglass.dev/pt/docs/#webgl) · [TypeScript](https://github.com/gentpan/liquidglass/tree/main/lib)

## Compatibilidade

Use `data-lg-backdrop` para definir a imagem de fundo e obter refração no Chrome, Safari e Firefox. Apenas o Chromium aplica refração a conteúdo DOM arbitrário atrás do componente. Os demais mecanismos aplicam desfoque.

Limite a área do filtro para evitar divisões em blocos ao ultrapassar o limite do WebKit.

## Skill para IA

O repositório inclui `liquid-glass-web` para Claude Code e Codex com a técnica, ajustes por motor, padrões de componentes e um script de captura para Chrome, WebKit e Firefox.

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

## Créditos e licença

Licença MIT. Implementação independente inspirada em “Building Glass for the Web”, da Aave Labs. Os papéis de parede pertencem aos respectivos proprietários.

[MIT](../LICENSE) · [Lucide](https://lucide.dev) · [Aave Labs](https://aave.com/design/building-glass-for-the-web)
