# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · **Français** · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

Créez des menus, des interrupteurs et des lentilles avec 11 composants web sans dépendances. Réglez la réfraction dans Chrome, Safari ou Firefox et copiez le HTML.

[Accueil](https://liquidglass.dev/fr/) · [Atelier](https://liquidglass.dev/fr/#playground) · [Docs](https://liquidglass.dev/fr/docs/) · [API principale](https://liquidglass.dev/fr/docs/#api)

[![Une lentille en verre déforme le mot Glass et la crête d’une montagne enneigée.](../images/alpine-social.jpg)](https://liquidglass.dev/fr/)

## Installation

Chargez une seule version par page, le fichier minifié `components.min.js` ou le fichier source `components.js`. Les deux activent automatiquement tous les éléments `lg-*`.

```html
<script type="module" src="https://liquidglass.dev/lib/components.min.js"></script>
<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="Volume"></lg-slider>
```

## Verre sur une image

Boutons, panneaux, barres, menus, notifications et Dock utilisent `data-lg-backdrop` sur le conteneur. Une valeur vide désigne le fond CSS, un sélecteur désigne une image interne.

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

- [`lg-switch`](https://liquidglass.dev/fr/docs/#switch) — Une case native dont le bouton blanc se transforme en verre et réfracte la piste lors d’un appui prolongé.
- [`lg-slider`](https://liquidglass.dev/fr/docs/#slider) — Un champ de plage natif dont le bouton réfracte légèrement le remplissage pour garder la valeur lisible.
- [`lg-segmented`](https://liquidglass.dev/fr/docs/#segmented) — Groupe de boutons radio. La lentille de sélection rebondit et s’étire avec la vitesse. Utilisez les flèches pour changer d’option.
- [`lg-button`](https://liquidglass.dev/fr/docs/#button) — Le verre se comprime sous la pression. Avec `href`, le bouton devient un lien.
- [`lg-panel`](https://liquidglass.dev/fr/docs/#panel) — Carte en verre dépoli acceptant tout contenu. Appliquez `--lg-surface: transparent` aux contrôles internes.
- [`lg-navbar`](https://liquidglass.dev/fr/docs/#navbar) — Liens ou boutons avec un indicateur qui suit le pointeur et revient sur l’élément actif (`aria-current="page"`).
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/fr/docs/#menubar) — Les menus s’ouvrent en panneaux dépolis avec une sélection coulissante. Utilisez les flèches, Entrée et Échap.
- [`lg-toast` / `toast()`](https://liquidglass.dev/fr/docs/#toast) — Elle descend avec un rebond, s’étire à l’arrivée et disparaît seule. Une région dynamique polite l’annonce au lecteur d’écran.
- [`lg-dock`](https://liquidglass.dev/fr/docs/#dock) — Support en verre pour les icônes. La loupe suit le pointeur ou le focus clavier.
- [`lg-lens`](https://liquidglass.dev/fr/docs/#lens) — Entourez tout contenu sur fond opaque. La lentille suit le pointeur. À l’extérieur, le DOM reste intact, le texte sélectionnable et les liens actifs.

## API principale

`createGlass(element, options)` réfracte les pixels de l’élément. Déplacer la lentille est peu coûteux. Seul un changement de forme ou d’optique régénère la carte.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js'

const target = document.querySelector('[data-lg-backdrop]')
const lens = createGlass(target, { x: 24, y: 12, width: 120, height: 72, radius: 36 })
lens.update({ x: 96 })
target.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

[Attributs optiques](https://liquidglass.dev/fr/docs/#optics) · [Thèmes](https://liquidglass.dev/fr/docs/#theming) · [WebGL](https://liquidglass.dev/fr/docs/#webgl) · [TypeScript](https://github.com/gentpan/liquidglass/tree/main/lib)

## Navigateurs

Indiquez l’image de fond avec `data-lg-backdrop` pour obtenir la réfraction dans Chrome, Safari et Firefox. Seul Chromium peut réfracter le contenu DOM quelconque situé derrière le composant. Les autres moteurs appliquent un flou.

Limitez la surface filtrée pour éviter le découpage en tuiles au-delà des limites de WebKit.

## Compétence pour IA

Le dépôt inclut `liquid-glass-web` pour Claude Code et Codex avec la technique, les ajustements par moteur, les composants et un script de capture dans Chrome, WebKit et Firefox.

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

## Crédits et licence

Licence MIT. Implémentation indépendante inspirée de « Building Glass for the Web » d’Aave Labs. Les fonds appartiennent à leurs propriétaires respectifs.

[MIT](../LICENSE) · [Lucide](https://lucide.dev) · [Aave Labs](https://aave.com/design/building-glass-for-the-web)
