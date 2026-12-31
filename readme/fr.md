# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [繁體中文](zh-TW.md) · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · **Français** · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

Créez des menus, interrupteurs et lentilles en verre avec 15 composants web sans dépendances. Réglez la réfraction et le flou en direct, puis copiez le HTML.

[Accueil](https://liquidglass.dev/fr-FR/) · [Exemples](https://liquidglass.dev/fr-FR/#components) · [Atelier](https://liquidglass.dev/fr-FR/#playground) · [Docs](https://liquidglass.dev/fr-FR/docs/) · [API principale](https://liquidglass.dev/fr-FR/docs/#api) · [Compétence pour agent IA](../skill/liquid-glass-web/SKILL.md)

[![Une lentille en verre déforme le mot Glass et la crête d’une montagne enneigée.](../images/alpine-social.jpg)](https://liquidglass.dev/fr-FR/)

## Installation

Enregistrez cet exemple dans un fichier HTML et ouvrez-le dans votre navigateur. Maintenez l’interrupteur enfoncé. Le bouton blanc grossit et se transforme en lentille de verre qui réfracte la piste en dessous.

```html
<!doctype html>
<html lang="fr-FR">
<meta charset="utf-8">
<title>Liquid Glass</title>
<script type="module" src="https://liquidglass.dev/lib/components.min.js?v=controls-1"></script>

<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="Volume"></lg-slider>
<lg-segmented value="week" label="Période">
  <button value="day">Jour</button>
  <button value="week">Sem.</button>
</lg-segmented>
```

[Façonnez le verre](https://liquidglass.dev/fr-FR/#playground) — Réglez la lentille, puis copiez le code HTML ou partagez vos réglages par lien. Dans le code, vous pouvez remplacer l’image de démonstration par la vôtre.

## Quel fichier choisir ?

Chargez une seule version par page, le fichier minifié `components.min.js` ou le fichier source `components.js`. Les deux activent automatiquement tous les éléments `lg-*`.

Pour un hébergement local, téléchargez [components.min.js](../lib/components.min.js). Il contient le moteur. Pour la version non minifiée, placez [liquid-glass.js](../lib/liquid-glass.js) et [components.js](../lib/components.js) dans le même dossier et importez `components.js`. Les fichiers hébergés sont aussi accessibles via CORS.

Les fichiers du site officiel sont mis à jour à chaque déploiement. Pour conserver une version précise, hébergez vous-même les fichiers d’un commit donné. Si le rendu se fait côté serveur, chargez les composants côté client.

Consultez les déclarations de types TypeScript pour les [composants](../lib/components.d.ts), l’[API principale](../lib/liquid-glass.d.ts) et le [moteur de rendu WebGL](../lib/glass-webgl.d.ts).

## Verre sur une image

Pour les boutons, panneaux, barres de navigation, menus, notifications et le Dock, définissez `data-lg-backdrop` sur le conteneur. Laissez la valeur vide pour utiliser son fond CSS ou indiquez un sélecteur ciblant une image du conteneur. Vous pouvez aussi préciser le sélecteur directement sur un composant avec `backdrop`.

Ajoutez ce code à la suite du premier exemple et remplacez `photo.jpg` par l’URL de votre image.

```html
<style>
  .hero { position: relative; padding: 3rem; }
  .hero > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
</style>
<div class="hero" data-lg-backdrop="img">
  <img src="photo.jpg" alt="">
  <lg-navbar>
    <a href="https://liquidglass.dev/fr-FR/" aria-current="page">Accueil</a>
    <a href="https://liquidglass.dev/fr-FR/docs/">Docs</a>
  </lg-navbar>
</div>
```

![Barre de menus en verre, menu Édition ouvert et Dock devant des sommets enneigés](../.github/menubar.jpg)

## Composants

- [`lg-switch`](https://liquidglass.dev/fr-FR/docs/#switch) — Cet interrupteur utilise une case à cocher native. Tant que vous appuyez dessus, son bouton blanc se transforme en verre et réfracte la piste en dessous.
- [`lg-slider`](https://liquidglass.dev/fr-FR/docs/#slider) — Ce curseur utilise un champ natif de type `range`. Quand vous le maintenez enfoncé, la piste se déforme légèrement sous le bouton en verre. La limite de la zone remplie reste visible.
- [`lg-segmented`](https://liquidglass.dev/fr-FR/docs/#segmented) — Groupe de boutons radio. La lentille de sélection rebondit et s’étire avec la vitesse. Utilisez les flèches pour changer d’option.
- [`lg-button`](https://liquidglass.dev/fr-FR/docs/#button) — Ce bouton en verre en forme de capsule se comprime sous la pression. Avec `href`, il devient un lien.
- [`lg-action-button`](https://liquidglass.dev/fr-FR/docs/#action-button) — Appuyez pour fusionner la flèche et le bouton. La démo simule l’enregistrement et se réinitialise.
- [`lg-slide-confirm`](https://liquidglass.dev/fr-FR/docs/#slide-confirm) — Faites glisser la flèche jusqu’au bout et relâchez. Relâchez avant pour annuler. Les touches Entrée et Espace permettent de confirmer.
- [`lg-sheet`](https://liquidglass.dev/fr-FR/docs/#sheet) — Déplacez la poignée ou utilisez les flèches pour régler la hauteur. Glissez vers le bas ou appuyez sur Échap pour fermer.
- [`lg-popover`](https://liquidglass.dev/fr-FR/docs/#popover) — Le volet se déploie depuis le bouton, vers le haut si nécessaire. Cliquez ailleurs ou appuyez sur Échap pour fermer.
- [`lg-panel`](https://liquidglass.dev/fr-FR/docs/#panel) — Carte en verre dépoli acceptant tout contenu. Appliquez `--lg-surface: transparent` aux contrôles internes.
- [`lg-navbar`](https://liquidglass.dev/fr-FR/docs/#navbar) — Liens ou boutons avec un indicateur qui suit le pointeur et revient sur l’élément actif (`aria-current="page"`).
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/fr-FR/docs/#menubar) — Les menus s’ouvrent dans des panneaux en verre dépoli. La surbrillance glisse d’une option à l’autre. Utilisez les flèches, Entrée et Échap pour naviguer.
- [`lg-toast` / `toast()`](https://liquidglass.dev/fr-FR/docs/#toast) — Les notifications glissent depuis le haut, s’étirent en rebondissant et disparaissent automatiquement par défaut. Grâce à `aria-live="polite"`, les lecteurs d’écran peuvent les annoncer sans interrompre la lecture en cours.
- [`lg-dock`](https://liquidglass.dev/fr-FR/docs/#dock) — Barre en verre regroupant des boutons avec des icônes. La loupe suit le pointeur ou le focus du clavier.
- [`lg-lens`](https://liquidglass.dev/fr-FR/docs/#lens) — Placez le contenu sur un fond opaque dans cet élément. La lentille suit le pointeur et réfracte le contenu qu’elle recouvre. En dehors de la lentille, le DOM reste intact. Vous pouvez sélectionner le texte et suivre les liens.

[Attributs optiques](https://liquidglass.dev/fr-FR/docs/#optics) · [Thèmes](https://liquidglass.dev/fr-FR/docs/#theming) · [Accessibilité](https://liquidglass.dev/fr-FR/docs/#a11y)

## API principale

La propriété CSS `filter` applique un filtre SVG à l’élément. La primitive `feDisplacementMap` déplace les pixels selon les valeurs de la carte.

`createGlass(element, options)` ajoute une lentille qui déplace les pixels de l’élément. La lentille réutilise la carte de déplacement lorsqu’elle se déplace. Modifier sa forme ou ses réglages optiques peut nécessiter une nouvelle carte.

Placez ce code dans un bloc `<script type="module">` après l’exemple de la photo. La lentille se déplace jusqu’à `x = 120`. Double-cliquez sur la photo pour la retirer.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js?v=controls-1'

const photo = document.querySelector('.hero > img')
const lens = createGlass(photo, { x: 40, y: 20, width: 160, height: 96, radius: 48 })
lens.update({ x: 120 })
photo.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

- `mapWidth`, `mapHeight` — Largeur et hauteur de la carte en cache, en pixels CSS. Chaque dimension suit celle de la lentille par défaut (0). Fixez ces dimensions pour réutiliser la carte quand la lentille s’étire.
- `mapRadius` — Rayon des coins de la carte en cache, en pixels CSS. La valeur par défaut −1 reprend le rayon de la lentille.
- `mapScale` — Nombre de pixels de la carte par pixel CSS. La valeur par défaut 0 utilise le rapport de pixels de l’appareil. Le plafond de 2 est réduit pour les grandes surfaces.

`renderLensMap(options, scale, encoding)` renvoie `{ canvas, width, height, scale }`. Les deux moteurs de rendu utilisent la carte de déplacement contenue dans `canvas`. En l’absence de `document`, ce champ vaut `null`. `engine` vaut `blink`, `webkit`, `gecko` ou `unknown`.

La valeur par défaut de `scale` est 1. Réglez `options.squircle` sur `true` pour que les coins de la carte suivent une superellipse d’exposant 4.

Le troisième argument est facultatif. Les deux options valent `false` par défaut. `opaque` remplit l’extérieur de la lentille d’un gris neutre opaque. `normalizedSpecular` enregistre le reflet normalisé dans le canal bleu pour que le moteur puisse ajuster son intensité sans recréer la carte.

## [WebGL](https://liquidglass.dev/fr-FR/docs/#webgl)

Pour appliquer la réfraction à un élément `<video>` en cours de lecture ou au contenu d’un canevas, utilisez [glass-webgl.js](../lib/glass-webgl.js). Le module dessine la lentille en WebGL avec les mêmes cartes de déplacement que le moteur SVG. Conservez les proportions de la source dans le canevas de sortie pour éviter d’étirer l’image.

Placez `glass-webgl.js` et `liquid-glass.js` dans le même dossier et importez `createGlassRenderer` depuis le premier fichier. Appelez `renderer.start()` pour un rendu continu ou `renderer.render()` pour une seule image. Après avoir redessiné le contenu du canevas source, appelez `renderer.markSourceDirty()` avant l’image suivante. Utilisez `renderer.setSource(next)` pour changer de source et `renderer.destroy()` pour libérer les ressources.

## Navigateurs

Les contrôles, les lentilles et les éléments en verre dont le fond est défini prennent en charge la réfraction dans les navigateurs basés sur Chromium comme Chrome et Edge, dans Safari sous macOS et iOS et dans Firefox.

Sans fond spécifié, la bibliothèque utilise `backdrop-filter` pour réfracter le contenu en arrière-plan dans Chromium. Les autres navigateurs affichent un effet de verre dépoli.

Limitez la surface filtrée pour éviter le découpage en tuiles au-delà des limites de WebKit.

[`lg-panel`](https://liquidglass.dev/fr-FR/docs/#panel) — En mode réfraction, le flou vaut 2 px par défaut. Utilisez `blur="0"` pour le désactiver. Sans arrière-plan spécifié, Safari et Firefox utilisent `--lg-fallback`. Donnez-lui la valeur `none` pour désactiver ce filtre. La teinte se règle séparément avec `--lg-tint`.

## Compétence pour agent IA

La compétence `liquid-glass-web` pour Claude Code et Codex explique la réfraction, les ajustements propres à chaque navigateur et l’utilisation des composants. Elle inclut un script pour macOS qui permet de comparer des captures d’écran de Chrome, WebKit et Firefox. Le programme d’installation détecte les répertoires des agents sur votre ordinateur.

Consultez le [script d’installation](../install-skill.sh) avant de l’exécuter. Vous pouvez aussi copier le [dossier de la compétence](../skill/liquid-glass-web) dans le répertoire `skills` de votre agent.

```sh
curl -fsSL https://liquidglass.dev/install-skill.sh | sh
```

Demandez par exemple à l’agent d’ajouter une barre de navigation en verre sur l’image d’accueil et de vérifier que chaque lien est accessible et activable au clavier.

## Développement local

```sh
npm ci
npx playwright install chromium
npm run build
npm test
python3 skill/liquid-glass-web/scripts/serve.py . 4180
```

[Français](http://localhost:4180/fr-FR/) · [Docs](http://localhost:4180/fr-FR/docs/)

Modifiez les traductions du site dans `assets/locales/` et les descriptions destinées aux moteurs de recherche dans `scripts/languages.mjs`. Les textes propres au README se trouvent dans `scripts/readme.mjs` et le modèle dans `scripts/guides.mjs`. Exécutez `npm run build` pour régénérer les pages et les guides, puis `npm run check:build` pour vérifier qu’ils sont à jour.

Après avoir modifié la bibliothèque, lancez `scripts/sync-skill.sh` pour actualiser les copies intégrées à la compétence. Exécutez `npm run check:sync` et `npm run check:types` avant de soumettre vos modifications.

## Crédits et licence

Licence [MIT](../LICENSE). Implémentation indépendante de la technique de déplacement des pixels du DOM décrite par Aave Labs dans [Building Glass for the Web](https://aave.com/design/building-glass-for-the-web). Icônes de [Lucide](https://lucide.dev) (ISC).

Les fonds d’écran des démonstrations appartiennent à leurs propriétaires respectifs et ne sont pas couverts par la licence MIT du code.
