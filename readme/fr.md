# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [繁體中文](zh-TW.md) · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · **Français** · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

Créez des menus, des interrupteurs et des lentilles en verre avec 11 composants web sans dépendances. Réglez la réfraction dans Chrome, Safari ou Firefox et copiez le code HTML.

[Accueil](https://liquidglass.dev/fr-FR/) · [Atelier](https://liquidglass.dev/fr-FR/#playground) · [Docs](https://liquidglass.dev/fr-FR/docs/) · [API principale](https://liquidglass.dev/fr-FR/docs/#api)

[![Une lentille en verre déforme le mot Glass et la crête d’une montagne enneigée.](../images/alpine-social.jpg)](https://liquidglass.dev/fr-FR/)

## Installation

Chargez une seule version par page, le fichier minifié `components.min.js` ou le fichier source `components.js`. Les deux activent automatiquement tous les éléments `lg-*`.

```html
<script type="module" src="https://liquidglass.dev/lib/components.min.js"></script>
<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="Volume"></lg-slider>
```

## Verre sur une image

Pour les boutons, panneaux, barres de navigation, menus, notifications et le Dock, définissez `data-lg-backdrop` sur le conteneur. Laissez la valeur vide pour utiliser son fond CSS ou indiquez un sélecteur ciblant une image du conteneur. Vous pouvez aussi préciser le sélecteur directement sur un composant avec `backdrop`.

```html
<div data-lg-backdrop="img" style="position:relative;padding:2rem">
  <img src="photo.jpg" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
  <lg-navbar>
    <a href="/" aria-current="page">Accueil</a>
    <a href="/docs/">Docs</a>
  </lg-navbar>
</div>
```

## Composants

- [`lg-switch`](https://liquidglass.dev/fr-FR/docs/#switch) — Cet interrupteur utilise une case à cocher native. Tant que vous appuyez dessus, son bouton blanc se transforme en verre et réfracte la piste en dessous.
- [`lg-slider`](https://liquidglass.dev/fr-FR/docs/#slider) — Ce curseur utilise un champ de type range natif. Son bouton en verre déforme légèrement la partie remplie de la piste pour que la position reste lisible.
- [`lg-segmented`](https://liquidglass.dev/fr-FR/docs/#segmented) — Groupe de boutons radio. La lentille de sélection rebondit et s’étire avec la vitesse. Utilisez les flèches pour changer d’option.
- [`lg-button`](https://liquidglass.dev/fr-FR/docs/#button) — Ce bouton en verre en forme de capsule se comprime sous la pression. Avec `href`, il devient un lien.
- [`lg-panel`](https://liquidglass.dev/fr-FR/docs/#panel) — Carte en verre dépoli acceptant tout contenu. Appliquez `--lg-surface: transparent` aux contrôles internes.
- [`lg-navbar`](https://liquidglass.dev/fr-FR/docs/#navbar) — Liens ou boutons avec un indicateur qui suit le pointeur et revient sur l’élément actif (`aria-current="page"`).
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/fr-FR/docs/#menubar) — Les menus s’ouvrent dans des panneaux en verre dépoli. La surbrillance glisse d’une option à l’autre. Utilisez les flèches, Entrée et Échap pour naviguer.
- [`lg-toast` / `toast()`](https://liquidglass.dev/fr-FR/docs/#toast) — Les notifications glissent depuis le haut, s’étirent en rebondissant et disparaissent automatiquement par défaut. Grâce à `aria-live="polite"`, les lecteurs d’écran peuvent les annoncer sans interrompre la lecture en cours.
- [`lg-dock`](https://liquidglass.dev/fr-FR/docs/#dock) — Support en verre pour les icônes. La loupe suit le pointeur ou le focus clavier.
- [`lg-lens`](https://liquidglass.dev/fr-FR/docs/#lens) — Placez le contenu sur un fond opaque dans cet élément. La lentille suit le pointeur et réfracte le contenu qu’elle recouvre. En dehors de la lentille, le DOM reste intact. Vous pouvez sélectionner le texte et suivre les liens.

## API principale

`createGlass(element, options)` ajoute une lentille qui déplace les pixels de l’élément. La lentille réutilise la carte de déplacement lorsqu’elle se déplace. Modifier sa forme ou ses réglages optiques peut nécessiter une nouvelle carte.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js'

const target = document.querySelector('[data-lg-backdrop]')
const lens = createGlass(target, { x: 24, y: 12, width: 120, height: 72, radius: 36 })
lens.update({ x: 96 })
target.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

[Attributs optiques](https://liquidglass.dev/fr-FR/docs/#optics) · [Thèmes](https://liquidglass.dev/fr-FR/docs/#theming) · [WebGL](https://liquidglass.dev/fr-FR/docs/#webgl) · [TypeScript](https://github.com/gentpan/liquidglass/tree/main/lib)

## Navigateurs

Indiquez l’image de fond avec `data-lg-backdrop` pour obtenir la réfraction dans Chrome, Safari et Firefox. Seul Chromium peut réfracter le contenu DOM quelconque situé derrière le composant. Les autres moteurs appliquent un flou.

Limitez la surface filtrée pour éviter le découpage en tuiles au-delà des limites de WebKit.

## Compétence pour agent IA

La compétence `liquid-glass-web` pour Claude Code et Codex explique la réfraction, les ajustements propres à chaque navigateur et l’utilisation des composants. Elle inclut un script pour macOS qui permet de comparer des captures d’écran de Chrome, WebKit et Firefox. Le programme d’installation détecte les répertoires des agents sur votre ordinateur.

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

## Crédits et licence

Licence MIT. Implémentation indépendante inspirée de « Building Glass for the Web » d’Aave Labs. Les fonds appartiennent à leurs propriétaires respectifs.

[MIT](../LICENSE) · [Lucide](https://lucide.dev) · [Aave Labs](https://aave.com/design/building-glass-for-the-web)
