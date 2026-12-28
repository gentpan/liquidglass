# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [繁體中文](zh-TW.md) · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · **Português** · [Italiano](it.md)

Crie menus, interruptores e lentes de vidro com 11 componentes web sem dependências. Ajuste a refração no Chrome, Safari ou Firefox e copie o código HTML.

[Início](https://liquidglass.dev/pt-BR/) · [Laboratório](https://liquidglass.dev/pt-BR/#playground) · [Guia](https://liquidglass.dev/pt-BR/docs/) · [API principal](https://liquidglass.dev/pt-BR/docs/#api)

[![Uma lente de vidro distorce a palavra Glass e o contorno de uma montanha coberta de neve.](../images/alpine-social.jpg)](https://liquidglass.dev/pt-BR/)

## Instalação

Carregue apenas uma versão por página, a minificada `components.min.js` ou a original `components.js`. Ambas ativam automaticamente todos os elementos `lg-*`.

```html
<script type="module" src="https://liquidglass.dev/lib/components.min.js"></script>
<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="Volume"></lg-slider>
```

## Vidro sobre imagens

Para botões, painéis, barras de navegação, menus, avisos e o Dock, defina `data-lg-backdrop` no contêiner. Deixe o valor vazio para usar o fundo CSS do contêiner ou informe um seletor de imagem dentro dele. Você também pode definir o seletor diretamente no componente com `backdrop`.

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

- [`lg-switch`](https://liquidglass.dev/pt-BR/docs/#switch) — Caixa de seleção nativa. Ao manter o botão branco pressionado, ele vira vidro e refrata a trilha.
- [`lg-slider`](https://liquidglass.dev/pt-BR/docs/#slider) — O controle usa um campo nativo do tipo range. O botão de vidro distorce levemente a parte preenchida da trilha para manter a posição visível.
- [`lg-segmented`](https://liquidglass.dev/pt-BR/docs/#segmented) — Grupo de opções com uma lente elástica que se estica conforme a velocidade. Use as setas para selecionar.
- [`lg-button`](https://liquidglass.dev/pt-BR/docs/#button) — O vidro se comprime ao toque. Com `href` vira um link.
- [`lg-panel`](https://liquidglass.dev/pt-BR/docs/#panel) — Cartão de vidro fosco para qualquer conteúdo. Use `--lg-surface: transparent` nos controles internos.
- [`lg-navbar`](https://liquidglass.dev/pt-BR/docs/#navbar) — Links ou botões com indicador que acompanha o ponteiro e retorna ao item atual (`aria-current="page"`).
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/pt-BR/docs/#menubar) — Os menus abrem painéis foscos com destaque deslizante. Use as setas, Enter e Escape.
- [`lg-toast` / `toast()`](https://liquidglass.dev/pt-BR/docs/#toast) — Os avisos deslizam de cima para baixo, se esticam com um efeito de mola e, por padrão, desaparecem sozinhos. Com `aria-live="polite"`, os leitores de tela podem anunciá-los sem interromper a leitura em andamento.
- [`lg-dock`](https://liquidglass.dev/pt-BR/docs/#dock) — Barra de vidro para botões com ícones. A lupa acompanha o ponteiro ou o foco do teclado.
- [`lg-lens`](https://liquidglass.dev/pt-BR/docs/#lens) — Envolva conteúdo com fundo opaco. A lente acompanha o ponteiro e preserva o DOM externo com texto selecionável e links ativos.

## API principal

`createGlass(element, options)` adiciona uma lente que desloca os pixels do próprio elemento. O mapa de deslocamento é reutilizado quando a lente se move. Alterações no formato ou nas configurações ópticas podem exigir um novo mapa.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js'

const target = document.querySelector('[data-lg-backdrop]')
const lens = createGlass(target, { x: 24, y: 12, width: 120, height: 72, radius: 36 })
lens.update({ x: 96 })
target.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

[Atributos ópticos](https://liquidglass.dev/pt-BR/docs/#optics) · [Temas](https://liquidglass.dev/pt-BR/docs/#theming) · [WebGL](https://liquidglass.dev/pt-BR/docs/#webgl) · [TypeScript](https://github.com/gentpan/liquidglass/tree/main/lib)

## Compatibilidade

Use `data-lg-backdrop` para definir a imagem de fundo e obter refração no Chrome, Safari e Firefox. Apenas o Chromium aplica refração a conteúdo DOM arbitrário atrás do componente. Os demais mecanismos aplicam desfoque.

Limite a área do filtro para evitar divisões em blocos ao ultrapassar o limite do WebKit.

## Skill para IA

A skill `liquid-glass-web` para Claude Code e Codex explica a refração, os ajustes por navegador e o uso dos componentes. Inclui um script para macOS que permite comparar capturas de tela do Chrome, do WebKit e do Firefox. O instalador detecta os diretórios dos agentes no computador.

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

## Créditos e licença

Licença MIT. Implementação independente inspirada em “Building Glass for the Web”, da Aave Labs. Os papéis de parede pertencem aos respectivos proprietários.

[MIT](../LICENSE) · [Lucide](https://lucide.dev) · [Aave Labs](https://aave.com/design/building-glass-for-the-web)
