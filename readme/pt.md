# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [繁體中文](zh-TW.md) · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · [Français](fr.md) · [Deutsch](de.md) · **Português** · [Italiano](it.md)

Crie menus, interruptores e lentes de vidro com 68 componentes web sem dependências. Ajuste a refração e o desfoque em tempo real e copie o HTML gerado.

[Início](https://liquidglass.dev/pt-BR/) · [Exemplos](https://liquidglass.dev/pt-BR/#components) · [Laboratório](https://liquidglass.dev/pt-BR/#playground) · [Guia](https://liquidglass.dev/pt-BR/docs/) · [API principal](https://liquidglass.dev/pt-BR/docs/#api) · [Skill para IA](../skill/liquid-glass-web/SKILL.md)

[![Uma lente de vidro distorce a palavra Glass e o contorno de uma montanha coberta de neve.](../images/alpine-social.jpg)](https://liquidglass.dev/pt-BR/)

## Instalação

Salve o exemplo em um arquivo HTML e abra-o no navegador. Mantenha o interruptor pressionado. O botão branco aumenta de tamanho e se transforma em uma lente de vidro que refrata a trilha abaixo dele.

```html
<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<title>Liquid Glass</title>
<script type="module" src="https://liquidglass.dev/lib/components.min.js?v=contours-20"></script>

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
- [`lg-input`](https://liquidglass.dev/pt-BR/docs/#input) — Ao digitar, um botão se destaca à direita. Depois de limpar, o cursor continua no campo.
- [`lg-search`](https://liquidglass.dev/pt-BR/docs/#search) — Escolha um escopo e digite para filtrar. Use as setas e pressione Enter para escolher um resultado.
- [`lg-select`](https://liquidglass.dev/pt-BR/docs/#select) — Percorra as opções com as setas. Pressione Enter para escolher ou Esc para cancelar.
- [`lg-dialog`](https://liquidglass.dev/pt-BR/docs/#dialog) — Abra a caixa de diálogo para editar o nome. O fundo fica desfocado e o foco volta ao botão ao fechar.
- [`lg-tabbar`](https://liquidglass.dev/pt-BR/docs/#tabbar) — Arraste a lente pela barra inferior e solte para mudar de visualização.
- [`lg-datepicker`](https://liquidglass.dev/pt-BR/docs/#datepicker) — Arraste uma coluna ou use as setas. As rodas desaceleram e ajustam o dia nos meses mais curtos.
- [`lg-carousel`](https://liquidglass.dev/pt-BR/docs/#carousel) — Deslize ou use as setas para trocar de foto. Observe a refração nas bordas do vidro.
- [`lg-accordion`](https://liquidglass.dev/pt-BR/docs/#accordion) — Abra uma seção para revelar um painel de vidro separado. Adicione multiple para manter várias seções abertas.
- [`lg-scroll-area`](https://liquidglass.dev/pt-BR/docs/#scroll-area) — Ao rolar a lista, apenas as bordas que ocultam conteúdo ficam esmaecidas.
- [`lg-context-menu`](https://liquidglass.dev/pt-BR/docs/#context-menu) — Clique com o botão direito, pressione e segure ou use Shift+F10. Escape devolve o foco ao botão.
- [`lg-stepper`](https://liquidglass.dev/pt-BR/docs/#stepper) — Mantenha um botão pressionado ou digite um número.
- [`lg-progress`](https://liquidglass.dev/pt-BR/docs/#progress) — Ajuste o progresso com os botões. Omita value para mostrar uma animação de espera.
- [`lg-checkbox`](https://liquidglass.dev/pt-BR/docs/#checkbox) — Selecione todos os itens ou apenas alguns. Um traço indica uma seleção parcial.
- [`lg-radio-group`](https://liquidglass.dev/pt-BR/docs/#radio-group) — Escolha uma opção com um clique ou com as setas. A lente acompanha a seleção.
- [`lg-range-slider`](https://liquidglass.dev/pt-BR/docs/#range-slider) — Arraste as extremidades. As lentes se unem ao se aproximar e se separam ao se afastar.
- [`lg-timepicker`](https://liquidglass.dev/pt-BR/docs/#timepicker) — Ajuste as horas e os minutos com as rodas, as setas ou as teclas numéricas.
- [`lg-tooltip`](https://liquidglass.dev/pt-BR/docs/#tooltip) — Passe o ponteiro sobre o botão, use o foco do teclado ou mantenha o botão pressionado. Escape fecha a dica.
- [`lg-spinner`](https://liquidglass.dev/pt-BR/docs/#spinner) — O brilho em movimento indica uma tarefa em andamento. Com movimento reduzido, o indicador fica parado.
- [`lg-counter`](https://liquidglass.dev/pt-BR/docs/#counter) — Altere o valor para rolar os dígitos atrás da lente.
- [`lg-badge`](https://liquidglass.dev/pt-BR/docs/#badge) — Acima de 99, o emblema mostra 99+. O leitor de tela anuncia o número exato.
- [`lg-toolbar`](https://liquidglass.dev/pt-BR/docs/#toolbar) — Expanda as ferramentas e use as setas para navegar entre elas.
- [`lg-sidebar`](https://liquidglass.dev/pt-BR/docs/#sidebar) — Recolha a barra para exibir apenas ícones. As bordas suavizam ao rolar.
- [`lg-speed-dial`](https://liquidglass.dev/pt-BR/docs/#speed-dial) — Abra as ações. Esc devolve o foco ao botão principal.
- [`lg-glass-group`](https://liquidglass.dev/pt-BR/docs/#glass-group) — Ajuste o espaçamento para unir ou separar as três superfícies de vidro.
- [`lg-swipe-actions`](https://liquidglass.dev/pt-BR/docs/#swipe-actions) — Deslize para a esquerda ou direita ou use o menu e as setas para ver as ações.
- [`lg-chip`](https://liquidglass.dev/pt-BR/docs/#chip) — Selecione vários filtros ou remova-os com ×. Redefina para restaurar a lista.
- [`lg-textarea`](https://liquidglass.dev/pt-BR/docs/#textarea) — Escreva uma nota. O campo cresce até cinco linhas e conta os caracteres.
- [`lg-picker`](https://liquidglass.dev/pt-BR/docs/#picker) — Arraste, role ou use as setas para escolher a unidade de tempo.
- [`lg-reorder-list`](https://liquidglass.dev/pt-BR/docs/#reorder-list) — Arraste a alça ou coloque o foco nela e pressione ↑ ou ↓. Esc cancela o movimento.
- [`lg-page-control`](https://liquidglass.dev/pt-BR/docs/#page-control) — Deslize sobre os marcadores para visualizar. Solte para mudar de página ou use as setas.
- [`lg-command-palette`](https://liquidglass.dev/pt-BR/docs/#command-palette) — Busque um componente e pressione Enter para abrir a documentação. Fora de um campo de texto, use ⌘K ou Ctrl+K.
- [`lg-pull-refresh`](https://liquidglass.dev/pt-BR/docs/#pull-refresh) — Puxe para baixo no início da lista e solte quando o botão ficar azul ou toque em Atualizar.
- [`lg-edit-menu`](https://liquidglass.dev/pt-BR/docs/#edit-menu) — Selecione um texto para copiar ou destacar. Alt+F10 leva o foco ao menu.
- [`lg-morph`](https://liquidglass.dev/pt-BR/docs/#morph) — Abra Tamanho do texto para transformar o botão em uma barra de ferramentas. Ajuste o tamanho e pressione Fechar ou Esc.
- [`lg-spotlight`](https://liquidglass.dev/pt-BR/docs/#spotlight) — Inicie o guia para destacar uma vista por vez. Escolha a vista em destaque ou avance para a próxima.
- [`lg-large-title`](https://liquidglass.dev/pt-BR/docs/#large-title) — Role a lista para reduzir o título na barra de vidro. As setas levam ao início ou ao fim.
- [`lg-text-magnifier`](https://liquidglass.dev/pt-BR/docs/#text-magnifier) — Arraste sobre uma linha para selecionar o texto. A lupa acompanha a ponta da seleção. Pressione Esc para ocultá-la.
- [`lg-token-input`](https://liquidglass.dev/pt-BR/docs/#token-input) — Escolha uma sugestão ou escreva uma etiqueta e pressione Enter. Cole uma lista separada por vírgulas para adicionar várias.
- [`lg-calendar`](https://liquidglass.dev/pt-BR/docs/#calendar) — Selecione duas datas para definir um período, mesmo entre meses. Page Up e Page Down mudam o mês.
- [`lg-submenu`](https://liquidglass.dev/pt-BR/docs/#submenu) — Abra o menu de arquivos e escolha um destino. Use as setas para navegar e Esc para voltar um nível.
- [`lg-selection-list`](https://liquidglass.dev/pt-BR/docs/#selection-list) — Arraste sobre as caixas ou mantenha Shift pressionado para selecionar um intervalo. O total aparece no topo.
- [`lg-split-view`](https://liquidglass.dev/pt-BR/docs/#split-view) — Arraste a divisória ou use as setas para ajustar a largura. Em telas estreitas, alterne entre os álbuns e a prévia.
- [`lg-palette`](https://liquidglass.dev/pt-BR/docs/#palette) — Clique em uma amostra ou use as setas. A marca de seleção e o nome indicam a cor escolhida.
- [`lg-nav-stack`](https://liquidglass.dev/pt-BR/docs/#nav-stack) — Abra uma página de ajustes e deslize a partir da borda esquerda ou pressione Esc para voltar. Cada página mantém sua posição de rolagem.
- [`lg-image-viewer`](https://liquidglass.dev/pt-BR/docs/#image-viewer) — Abra a foto em tela cheia. Use dois dedos ou clique duas vezes para ajustar o zoom e arraste para mover a foto ampliada. No tamanho original, deslize para baixo para fechar.
- [`lg-control-center`](https://liquidglass.dev/pt-BR/docs/#control-center) — Abra um bloco para alterar os ajustes. Desative os sons para bloquear o controle de volume. Ao ativá-los novamente, o volume volta ao nível anterior.
- [`lg-transform-box`](https://liquidglass.dev/pt-BR/docs/#transform-box) — Arraste a foto para movê-la, um canto para redimensioná-la ou a alça superior para girá-la. Redefina para restaurar a posição, a escala e o ângulo originais.
- [`lg-pin-input`](https://liquidglass.dev/pt-BR/docs/#pin-input) — Digite ou cole seis dígitos. O vidro acompanha o cursor e o campo mantém os zeros à esquerda.
- [`lg-split-button`](https://liquidglass.dev/pt-BR/docs/#split-button) — Use o botão principal para salvar. Clique na seta ou pressione Alt e a seta para baixo para ver outras ações.
- [`lg-tabs`](https://liquidglass.dev/pt-BR/docs/#tabs) — Alterne os painéis com as setas do teclado. Cada painel mantém os ajustes ao sair.
- [`lg-media-controls`](https://liquidglass.dev/pt-BR/docs/#media-controls) — Reproduza o áudio e arraste a barra para ver o tempo. Ajuste o volume ou a velocidade. Os mesmos controles funcionam com vídeo.
- [`lg-notification-stack`](https://liquidglass.dev/pt-BR/docs/#notification-stack) — Abra um grupo e selecione uma notificação para ver os detalhes. Deslize ou use o botão para arquivá-la. Você pode desfazer a última ação.
- [`lg-dial`](https://liquidglass.dev/pt-BR/docs/#dial) — O volume tem limites e o ângulo gira além de 360°. Segure Shift para fazer ajustes finos ou pressione Esc para cancelar.
- [`lg-panel`](https://liquidglass.dev/pt-BR/docs/#panel) — Cartão de vidro fosco para qualquer conteúdo. Use `--lg-surface: transparent` nos controles internos.
- [`lg-navbar`](https://liquidglass.dev/pt-BR/docs/#navbar) — Links ou botões com indicador que acompanha o ponteiro e retorna ao item atual (`aria-current="page"`).
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/pt-BR/docs/#menubar) — Os menus da barra se abrem em painéis de vidro fosco. O destaque desliza de um item para outro. Use as setas, Enter e Esc para navegar.
- [`lg-toast` / `toast()`](https://liquidglass.dev/pt-BR/docs/#toast) — Os avisos deslizam de cima para baixo, se esticam com um efeito de mola e, por padrão, desaparecem sozinhos. Com `aria-live="polite"`, os leitores de tela podem anunciá-los sem interromper a leitura em andamento.
- [`lg-dock`](https://liquidglass.dev/pt-BR/docs/#dock) — Barra de vidro para botões com ícones. A lupa acompanha o ponteiro ou o foco do teclado.
- [`lg-lens`](https://liquidglass.dev/pt-BR/docs/#lens) — Envolva conteúdo com fundo opaco. A lente acompanha o ponteiro e preserva o DOM externo com texto selecionável e links ativos.

[Atributos ópticos](https://liquidglass.dev/pt-BR/docs/#optics) · [Temas](https://liquidglass.dev/pt-BR/docs/#theming) · [Acessibilidade](https://liquidglass.dev/pt-BR/docs/#a11y)

## Temas

Por padrão, estes 12 componentes usam cantos mais suaves em forma de superelipse. O contorno, a refração e a sombra seguem a mesma curva.

- Controles pequenos (K = 1.16) · `lg-switch`, `lg-slider`, `lg-segmented`, `lg-button`, `lg-action-button`, `lg-search`
- Navegação e barras de ferramentas (K = 1.34) · `lg-navbar`, `lg-tabbar`, `lg-tabs`, `lg-toolbar`, `lg-dock`
- Painel (K = 1.46) · `lg-panel`

Outros 50 componentes aplicam essas curvas a partes específicas. Por exemplo, `lg-sheet` suaviza apenas os cantos superiores e `lg-split-button` arredonda as extremidades mantendo a divisória reta. Ao todo, 62 dos 68 componentes aceitam os dois estilos.

<details>
<summary>Partes que recebem os estilos em 10 componentes</summary>

- [`lg-page-control`](https://liquidglass.dev/pt-BR/docs/#page-control) — Moldura dos indicadores e do número da página
- [`lg-pull-refresh`](https://liquidglass.dev/pt-BR/docs/#pull-refresh) — Painel da lista e botão de atualização
- [`lg-morph`](https://liquidglass.dev/pt-BR/docs/#morph) — Botão quando o componente está recolhido e barra de ferramentas quando está expandido
- [`lg-counter`](https://liquidglass.dev/pt-BR/docs/#counter) — Moldura dos dígitos em movimento
- [`lg-progress`](https://liquidglass.dev/pt-BR/docs/#progress) — Trilha e preenchimento. Mesmo com pouco progresso, as pontas do preenchimento continuam curvas.
- [`lg-badge`](https://liquidglass.dev/pt-BR/docs/#badge) — Apenas o selo numérico. O ponto de status mantém a forma original.
- [`lg-pin-input`](https://liquidglass.dev/pt-BR/docs/#pin-input) — Campos dos dígitos e contorno que acompanha o foco
- [`lg-spotlight`](https://liquidglass.dev/pt-BR/docs/#spotlight) — Painel de orientação e botão de fechar. O recorte acompanha o elemento destacado.
- [`lg-text-magnifier`](https://liquidglass.dev/pt-BR/docs/#text-magnifier) — Moldura da lupa e área do texto ampliado
- [`lg-transform-box`](https://liquidglass.dev/pt-BR/docs/#transform-box) — Painel externo e área visível. A moldura de seleção e as alças mantêm a forma original.

</details>

<details>
<summary>6 componentes que mantêm a forma original</summary>

`lg-checkbox`, `lg-dial`, `lg-glass-group`, `lg-lens`, `lg-scroll-area`, `lg-spinner`

</details>

Os navegadores sem suporte nativo a superelipses recortam as camadas decorativas com polígonos para aproximar a curva.

Defina `data-lg-shape="classic"` no componente ou em um elemento ancestral para restaurar os cantos originais. Em um descendente, use `data-lg-shape="soft"` para substituir a configuração herdada pela nova curva.

Em SVG e WebGL, `cornerK` define o contorno de acordo com a função CSS `superellipse(K)`. O valor de K é limitado ao intervalo de 1 a 2 e tem prioridade sobre `squircle`. A opção `curvature` controla o perfil transversal da borda que refrata a luz.

## API principal

A propriedade CSS `filter` aplica um filtro SVG ao elemento. Dentro do filtro, `feDisplacementMap` desloca os pixels conforme os valores do mapa.

`createGlass(element, options)` adiciona uma lente que desloca os pixels do próprio elemento. O mapa de deslocamento é reutilizado quando a lente se move. Alterações no formato ou nas configurações ópticas podem exigir um novo mapa.

Coloque este código em um bloco `<script type="module">` depois do exemplo da foto. A lente se desloca até `x = 120`. Clique duas vezes na foto para remover a lente.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js?v=contours-20'

const photo = document.querySelector('.hero > img')
const lens = createGlass(photo, { x: 40, y: 20, width: 160, height: 96, radius: 48 })
lens.update({ x: 120 })
photo.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

- `mapWidth`, `mapHeight` — Largura e altura do mapa em cache, em pixels CSS. O valor padrão de cada dimensão é 0 e acompanha a dimensão correspondente da lente. Fixe as dimensões para reutilizar o mapa ao esticar a lente.
- `mapRadius` — Raio dos cantos do mapa em cache, em pixels CSS. O valor padrão −1 usa o raio da lente.
- `mapScale` — Pixels do mapa por pixel CSS. O valor padrão 0 usa a proporção de pixels do dispositivo, com limite de 2. Em superfícies grandes, esse limite é menor.

`renderLensMap(options, scale, encoding)` retorna `{ canvas, width, height, scale }`. Os dois renderizadores usam o mapa de deslocamento em `canvas`. Se `document` não existir, esse campo terá o valor `null`. Os valores possíveis de `engine` são `blink`, `webkit`, `gecko` e `unknown`.

O valor padrão de `scale` é 1. Para uma única lente, `cornerK: 2` e `squircle: true` produzem a mesma superelipse de expoente 4.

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
