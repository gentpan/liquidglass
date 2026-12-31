# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [繁體中文](zh-TW.md) · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · **Português** · [Italiano](it.md)

Crie menus, interruptores e lentes de vidro com 15 componentes web sem dependências. Ajuste a refração e o desfoque em tempo real e copie o HTML gerado.

[Início](https://liquidglass.dev/pt-BR/) · [Exemplos](https://liquidglass.dev/pt-BR/#components) · [Laboratório](https://liquidglass.dev/pt-BR/#playground) · [Guia](https://liquidglass.dev/pt-BR/docs/) · [API principal](https://liquidglass.dev/pt-BR/docs/#api) · [Skill para IA](../skill/liquid-glass-web/SKILL.md)

[![Uma lente de vidro distorce a palavra Glass e o contorno de uma montanha coberta de neve.](../images/alpine-social.jpg)](https://liquidglass.dev/pt-BR/)

## Instalação

Salve o exemplo em um arquivo HTML e abra-o no navegador. Mantenha o interruptor pressionado. O botão branco aumenta de tamanho e se transforma em uma lente de vidro que refrata a trilha abaixo dele.

```html
<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<title>Liquid Glass</title>
<script type="module" src="https://liquidglass.dev/lib/components.min.js?v=controls-1"></script>

<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="Volume"></lg-slider>
<lg-segmented value="week" label="Período">
  <button value="day">Dia</button>
  <button value="week">Semana</button>
</lg-segmented>
```

[Ajuste o efeito de vidro](https://liquidglass.dev/pt-BR/#playground) — Ajuste a lente e copie o HTML ou compartilhe as configurações por um link. No código HTML, você pode trocar a imagem de exemplo pela sua.

## Qual arquivo usar?

Carregue apenas uma versão por página, a minificada `components.min.js` ou a original `components.js`. Ambas ativam automaticamente todos os elementos `lg-*`.

Para hospedar por conta própria, baixe [components.min.js](../lib/components.min.js), que já inclui o motor. Para usar o código original, salve [liquid-glass.js](../lib/liquid-glass.js) e [components.js](../lib/components.js) na mesma pasta e importe `components.js`. Os arquivos hospedados também permitem importação direta via CORS.

Os arquivos hospedados no site oficial são atualizados a cada implantação. Para manter uma versão fixa, hospede os arquivos de um commit específico no seu servidor. Se o aplicativo usar renderização no servidor, carregue os componentes no cliente.

Consulte as declarações de tipos do TypeScript para os [componentes](../lib/components.d.ts), a [API principal](../lib/liquid-glass.d.ts) e o [renderizador WebGL](../lib/glass-webgl.d.ts).

## Vidro sobre imagens

Para botões, painéis, barras de navegação, menus, avisos e o Dock, defina `data-lg-backdrop` no contêiner. Deixe o valor vazio para usar o fundo CSS do contêiner ou informe um seletor de imagem dentro dele. Você também pode definir o seletor diretamente no componente com `backdrop`.

Adicione este código abaixo do primeiro exemplo e substitua `photo.jpg` pelo endereço da sua imagem.

```html
<style>
  .hero { position: relative; padding: 3rem; }
  .hero > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
</style>
<div class="hero" data-lg-backdrop="img">
  <img src="photo.jpg" alt="">
  <lg-navbar>
    <a href="https://liquidglass.dev/pt-BR/" aria-current="page">Início</a>
    <a href="https://liquidglass.dev/pt-BR/docs/">Guia</a>
  </lg-navbar>
</div>
```

![Barra de menus de vidro com o menu Editar aberto e o Dock sobre uma paisagem de montanhas nevadas](../.github/menubar.jpg)

## Componentes

- [`lg-switch`](https://liquidglass.dev/pt-BR/docs/#switch) — O interruptor usa uma caixa de seleção nativa. Enquanto você o mantém pressionado, o botão branco vira uma lente de vidro que refrata a trilha abaixo dele.
- [`lg-slider`](https://liquidglass.dev/pt-BR/docs/#slider) — O controle usa um campo nativo do tipo range. O botão de vidro distorce levemente a parte preenchida da trilha para manter a posição visível.
- [`lg-segmented`](https://liquidglass.dev/pt-BR/docs/#segmented) — Grupo de opções com uma lente elástica que se estica conforme a velocidade. Use as setas para selecionar.
- [`lg-button`](https://liquidglass.dev/pt-BR/docs/#button) — Botão de vidro que se comprime levemente ao ser pressionado. Se você definir `href`, ele será exibido como um link.
- [`lg-action-button`](https://liquidglass.dev/pt-BR/docs/#action-button) — Pressione para unir a seta ao botão. A demonstração simula o salvamento e reinicia sozinha.
- [`lg-slide-confirm`](https://liquidglass.dev/pt-BR/docs/#slide-confirm) — Arraste a seta até o fim e solte. Solte antes para cancelar. Também é possível confirmar com Enter ou Espaço.
- [`lg-sheet`](https://liquidglass.dev/pt-BR/docs/#sheet) — Arraste a alça ou use as setas para ajustar a altura. Arraste para baixo ou pressione Esc para fechar.
- [`lg-popover`](https://liquidglass.dev/pt-BR/docs/#popover) — O painel se expande a partir do botão e abre acima se faltar espaço abaixo. Clique fora ou pressione Esc para fechar.
- [`lg-panel`](https://liquidglass.dev/pt-BR/docs/#panel) — Cartão de vidro fosco para qualquer conteúdo. Use `--lg-surface: transparent` nos controles internos.
- [`lg-navbar`](https://liquidglass.dev/pt-BR/docs/#navbar) — Links ou botões com indicador que acompanha o ponteiro e retorna ao item atual (`aria-current="page"`).
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/pt-BR/docs/#menubar) — Os menus da barra se abrem em painéis de vidro fosco. O destaque desliza de um item para outro. Use as setas, Enter e Esc para navegar.
- [`lg-toast` / `toast()`](https://liquidglass.dev/pt-BR/docs/#toast) — Os avisos deslizam de cima para baixo, se esticam com um efeito de mola e, por padrão, desaparecem sozinhos. Com `aria-live="polite"`, os leitores de tela podem anunciá-los sem interromper a leitura em andamento.
- [`lg-dock`](https://liquidglass.dev/pt-BR/docs/#dock) — Barra de vidro para botões com ícones. A lupa acompanha o ponteiro ou o foco do teclado.
- [`lg-lens`](https://liquidglass.dev/pt-BR/docs/#lens) — Envolva conteúdo com fundo opaco. A lente acompanha o ponteiro e preserva o DOM externo com texto selecionável e links ativos.

[Atributos ópticos](https://liquidglass.dev/pt-BR/docs/#optics) · [Temas](https://liquidglass.dev/pt-BR/docs/#theming) · [Acessibilidade](https://liquidglass.dev/pt-BR/docs/#a11y)

## API principal

A propriedade CSS `filter` aplica um filtro SVG ao elemento. Dentro do filtro, `feDisplacementMap` desloca os pixels conforme os valores do mapa.

`createGlass(element, options)` adiciona uma lente que desloca os pixels do próprio elemento. O mapa de deslocamento é reutilizado quando a lente se move. Alterações no formato ou nas configurações ópticas podem exigir um novo mapa.

Coloque este código em um bloco `<script type="module">` depois do exemplo da foto. A lente se desloca até `x = 120`. Clique duas vezes na foto para remover a lente.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js?v=controls-1'

const photo = document.querySelector('.hero > img')
const lens = createGlass(photo, { x: 40, y: 20, width: 160, height: 96, radius: 48 })
lens.update({ x: 120 })
photo.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

- `mapWidth`, `mapHeight` — Largura e altura do mapa em cache, em pixels CSS. O valor padrão de cada dimensão é 0 e acompanha a dimensão correspondente da lente. Fixe as dimensões para reutilizar o mapa ao esticar a lente.
- `mapRadius` — Raio dos cantos do mapa em cache, em pixels CSS. O valor padrão −1 usa o raio da lente.
- `mapScale` — Pixels do mapa por pixel CSS. O valor padrão 0 usa a proporção de pixels do dispositivo, com limite de 2. Em superfícies grandes, esse limite é menor.

`renderLensMap(options, scale, encoding)` retorna `{ canvas, width, height, scale }`. Os dois renderizadores usam o mapa de deslocamento em `canvas`. Se `document` não existir, esse campo terá o valor `null`. Os valores possíveis de `engine` são `blink`, `webkit`, `gecko` e `unknown`.

O valor padrão de `scale` é 1. Defina `options.squircle` como `true` para ajustar os cantos do mapa a uma superelipse de expoente 4.

O terceiro argumento é opcional. As duas opções têm valor padrão `false`. `opaque` preenche a área externa à lente com cinza neutro opaco. `normalizedSpecular` armazena o reflexo normalizado no canal azul para que o renderizador ajuste a intensidade sem gerar o mapa novamente.

## [WebGL](https://liquidglass.dev/pt-BR/docs/#webgl)

Para aplicar a refração a um elemento `<video>` em reprodução ou ao conteúdo de um canvas, use [glass-webgl.js](../lib/glass-webgl.js). O módulo desenha a lente em WebGL com os mesmos mapas de deslocamento do renderizador SVG. Mantenha a proporção da imagem original no canvas de saída para evitar distorções.

Mantenha `glass-webgl.js` e `liquid-glass.js` na mesma pasta e importe `createGlassRenderer` do primeiro arquivo. Use `renderer.start()` para renderizar continuamente ou `renderer.render()` para desenhar um único quadro. Depois de redesenhar o canvas de origem, chame `renderer.markSourceDirty()` antes do próximo quadro. Use `renderer.setSource(next)` para trocar a origem e `renderer.destroy()` para liberar recursos.

## Compatibilidade

Controles, lentes e elementos de vidro com fundo definido oferecem refração nos navegadores baseados no Chromium, como Chrome e Edge, no Safari para macOS e iOS e no Firefox.

Se você não especificar um fundo, a biblioteca usa `backdrop-filter` para refratar o conteúdo da página no Chromium. Nos demais navegadores, aplica um efeito de vidro fosco.

Limite a área do filtro para evitar divisões em blocos ao ultrapassar o limite do WebKit.

[`lg-panel`](https://liquidglass.dev/pt-BR/docs/#panel) — O desfoque padrão na refração é de 2 px. Use `blur="0"` para desativá-lo. Sem um fundo definido, o Safari e o Firefox usam `--lg-fallback`. Defina o valor como `none` para desativar esse filtro. Ajuste a tonalidade separadamente com `--lg-tint`.

## Skill para IA

A skill `liquid-glass-web` para Claude Code e Codex explica a refração, os ajustes por navegador e o uso dos componentes. Inclui um script para macOS que permite comparar capturas de tela do Chrome, do WebKit e do Firefox. O instalador detecta os diretórios dos agentes no computador.

Confira o [script de instalação](../install-skill.sh) antes de executá-lo. Você também pode copiar a [pasta da skill](../skill/liquid-glass-web) para o diretório `skills` do agente.

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

Experimente pedir ao agente que adicione uma barra de navegação de vidro sobre a imagem de destaque e verifique se é possível selecionar e abrir cada link usando apenas o teclado.

## Desenvolvimento local

```sh
npm ci
npx playwright install chromium
npm run build
npm test
python3 skill/liquid-glass-web/scripts/serve.py . 4180
```

[Português](http://localhost:4180/pt-BR/) · [Guia](http://localhost:4180/pt-BR/docs/)

Edite as traduções do site em `assets/locales/` e as descrições para os mecanismos de busca em `scripts/languages.mjs`. Os textos específicos do README ficam em `scripts/readme.mjs` e o modelo fica em `scripts/guides.mjs`. Execute `npm run build` para gerar novamente as páginas e os guias e `npm run check:build` para verificar se estão atualizados.

Após alterar a biblioteca, execute `scripts/sync-skill.sh` para atualizar as cópias na pasta da skill. Antes de enviar as alterações, execute `npm run check:sync` e `npm run check:types`.

## Créditos e licença

Licença [MIT](../LICENSE). Implementação independente da técnica de deslocamento de pixels do DOM descrita pela Aave Labs em [Building Glass for the Web](https://aave.com/design/building-glass-for-the-web). Ícones de [Lucide](https://lucide.dev) (ISC).

Os papéis de parede das demonstrações pertencem aos respectivos titulares e estão fora do escopo da licença MIT do código.
