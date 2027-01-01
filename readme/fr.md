# Liquid Glass for the Web

[English](../README.md) · [简体中文](zh.md) · [繁體中文](zh-TW.md) · [日本語](ja.md) · [한국어](ko.md) · [Español](es.md) · **Français** · [Deutsch](de.md) · [Português](pt.md) · [Italiano](it.md)

Créez des menus, interrupteurs et lentilles en verre avec 68 composants web sans dépendances. Réglez la réfraction et le flou en direct, puis copiez le HTML.

[Accueil](https://liquidglass.dev/fr-FR/) · [Exemples](https://liquidglass.dev/fr-FR/#components) · [Atelier](https://liquidglass.dev/fr-FR/#playground) · [Docs](https://liquidglass.dev/fr-FR/docs/) · [API principale](https://liquidglass.dev/fr-FR/docs/#api) · [Compétence pour agent IA](../skill/liquid-glass-web/SKILL.md)

[![Une lentille en verre déforme le mot Glass et la crête d’une montagne enneigée.](../images/alpine-social.jpg)](https://liquidglass.dev/fr-FR/)

## Installation

Enregistrez cet exemple dans un fichier HTML et ouvrez-le dans votre navigateur. Maintenez l’interrupteur enfoncé. Le bouton blanc grossit et se transforme en lentille de verre qui réfracte la piste en dessous.

```html
<!doctype html>
<html lang="fr-FR">
<meta charset="utf-8">
<title>Liquid Glass</title>
<script type="module" src="https://liquidglass.dev/lib/components.min.js?v=contours-20"></script>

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
- [`lg-input`](https://liquidglass.dev/fr-FR/docs/#input) — Un bouton apparaît à droite dès la saisie. Après effacement, le curseur reste dans le champ.
- [`lg-search`](https://liquidglass.dev/fr-FR/docs/#search) — Choisissez une catégorie et tapez pour filtrer. Utilisez les flèches et Entrée pour sélectionner un résultat.
- [`lg-select`](https://liquidglass.dev/fr-FR/docs/#select) — Parcourez les options avec les flèches. Appuyez sur Entrée pour choisir ou Échap pour annuler.
- [`lg-dialog`](https://liquidglass.dev/fr-FR/docs/#dialog) — Ouvrez la boîte de dialogue pour renommer le projet. L’arrière-plan se floute et le bouton reprend le focus à la fermeture.
- [`lg-tabbar`](https://liquidglass.dev/fr-FR/docs/#tabbar) — Faites glisser la lentille sur la barre du bas et relâchez pour changer de vue.
- [`lg-datepicker`](https://liquidglass.dev/fr-FR/docs/#datepicker) — Faites glisser une colonne ou utilisez les flèches. Les rouleaux ralentissent et adaptent la date aux mois plus courts.
- [`lg-carousel`](https://liquidglass.dev/fr-FR/docs/#carousel) — Balayez ou utilisez les flèches pour changer de photo. Observez la réfraction sur les bords du verre.
- [`lg-accordion`](https://liquidglass.dev/fr-FR/docs/#accordion) — Chaque rubrique ouvre un panneau de verre distinct. Ajoutez multiple pour en garder plusieurs ouverts.
- [`lg-scroll-area`](https://liquidglass.dev/fr-FR/docs/#scroll-area) — Faites défiler la liste. Seuls les bords qui cachent du contenu sont estompés.
- [`lg-context-menu`](https://liquidglass.dev/fr-FR/docs/#context-menu) — Utilisez un clic droit, un appui long ou Maj+F10. Échap rend le focus au bouton.
- [`lg-stepper`](https://liquidglass.dev/fr-FR/docs/#stepper) — Maintenez un bouton enfoncé ou saisissez un nombre.
- [`lg-progress`](https://liquidglass.dev/fr-FR/docs/#progress) — Ajustez la progression avec les boutons. Sans value, une animation indique l’attente.
- [`lg-checkbox`](https://liquidglass.dev/fr-FR/docs/#checkbox) — Sélectionnez tout ou seulement certains éléments. Un trait indique une sélection partielle.
- [`lg-radio-group`](https://liquidglass.dev/fr-FR/docs/#radio-group) — Choisissez une option avec la souris ou les flèches. La lentille suit votre sélection.
- [`lg-range-slider`](https://liquidglass.dev/fr-FR/docs/#range-slider) — Faites glisser les poignées. Les lentilles fusionnent quand elles se rapprochent et se séparent quand elles s’éloignent.
- [`lg-timepicker`](https://liquidglass.dev/fr-FR/docs/#timepicker) — Réglez les heures et les minutes avec les rouleaux, les flèches ou les touches numériques.
- [`lg-tooltip`](https://liquidglass.dev/fr-FR/docs/#tooltip) — Survolez le bouton, placez-y le focus ou maintenez le doigt dessus. Échap ferme l’infobulle.
- [`lg-spinner`](https://liquidglass.dev/fr-FR/docs/#spinner) — Un reflet animé indique une opération en cours. Il reste fixe si les animations sont réduites.
- [`lg-counter`](https://liquidglass.dev/fr-FR/docs/#counter) — Changez la valeur pour faire défiler les chiffres derrière la lentille.
- [`lg-badge`](https://liquidglass.dev/fr-FR/docs/#badge) — Au-delà de 99, le badge affiche 99+. Le lecteur d’écran annonce le nombre exact.
- [`lg-toolbar`](https://liquidglass.dev/fr-FR/docs/#toolbar) — Affichez plus d’outils et parcourez-les avec les flèches.
- [`lg-sidebar`](https://liquidglass.dev/fr-FR/docs/#sidebar) — Réduisez la barre aux icônes. Les bords s’estompent au défilement.
- [`lg-speed-dial`](https://liquidglass.dev/fr-FR/docs/#speed-dial) — Déployez les actions. Échap replace le focus sur le bouton principal.
- [`lg-glass-group`](https://liquidglass.dev/fr-FR/docs/#glass-group) — Réglez l’espacement pour réunir ou séparer les trois surfaces de verre.
- [`lg-swipe-actions`](https://liquidglass.dev/fr-FR/docs/#swipe-actions) — Balayez vers la gauche ou la droite, ou utilisez le menu et les flèches pour afficher les actions.
- [`lg-chip`](https://liquidglass.dev/fr-FR/docs/#chip) — Sélectionnez plusieurs filtres ou supprimez-les avec ×. Réinitialisez la liste à tout moment.
- [`lg-textarea`](https://liquidglass.dev/fr-FR/docs/#textarea) — Écrivez une note. Le champ grandit jusqu’à cinq lignes et compte les caractères.
- [`lg-picker`](https://liquidglass.dev/fr-FR/docs/#picker) — Faites glisser, faites défiler ou utilisez les flèches pour choisir une unité de temps.
- [`lg-reorder-list`](https://liquidglass.dev/fr-FR/docs/#reorder-list) — Faites glisser une poignée ou ciblez-la et appuyez sur ↑ ou ↓. Échap annule le déplacement.
- [`lg-page-control`](https://liquidglass.dev/fr-FR/docs/#page-control) — Glissez sur les repères pour un aperçu. Relâchez pour changer de page ou utilisez les flèches.
- [`lg-command-palette`](https://liquidglass.dev/fr-FR/docs/#command-palette) — Cherchez un composant et appuyez sur Entrée pour lire sa documentation. Hors des champs de texte, utilisez ⌘K ou Ctrl+K.
- [`lg-pull-refresh`](https://liquidglass.dev/fr-FR/docs/#pull-refresh) — Tirez la liste vers le bas depuis le début et relâchez quand le bouton devient bleu, ou appuyez sur Actualiser.
- [`lg-edit-menu`](https://liquidglass.dev/fr-FR/docs/#edit-menu) — Sélectionnez du texte à copier ou à surligner. Alt+F10 place le focus sur le menu.
- [`lg-morph`](https://liquidglass.dev/fr-FR/docs/#morph) — Ouvrez Taille du texte pour transformer le bouton en barre d’outils. Ajustez la taille puis appuyez sur Fermer ou Échap.
- [`lg-spotlight`](https://liquidglass.dev/fr-FR/docs/#spotlight) — Lancez le guide pour mettre les vues en évidence une à une. Choisissez la vue indiquée ou passez à la suivante.
- [`lg-large-title`](https://liquidglass.dev/fr-FR/docs/#large-title) — Faites défiler la liste pour réduire le titre dans la barre de verre. Les flèches mènent au début et à la fin.
- [`lg-text-magnifier`](https://liquidglass.dev/fr-FR/docs/#text-magnifier) — Faites glisser le pointeur sur le texte. La loupe suit le bout de la sélection. Échap la masque.
- [`lg-token-input`](https://liquidglass.dev/fr-FR/docs/#token-input) — Choisissez une suggestion ou saisissez une étiquette puis appuyez sur Entrée. Collez une liste séparée par des virgules pour en ajouter plusieurs.
- [`lg-calendar`](https://liquidglass.dev/fr-FR/docs/#calendar) — Sélectionnez deux dates, même sur deux mois. Les touches Page préc. et Page suiv. permettent de changer de mois.
- [`lg-submenu`](https://liquidglass.dev/fr-FR/docs/#submenu) — Ouvrez le menu Fichier et choisissez une destination. Utilisez les flèches pour naviguer et Échap pour remonter d’un niveau.
- [`lg-selection-list`](https://liquidglass.dev/fr-FR/docs/#selection-list) — Faites glisser le pointeur sur les cases ou maintenez Maj pour sélectionner une plage. Le total s’affiche en haut.
- [`lg-split-view`](https://liquidglass.dev/fr-FR/docs/#split-view) — Faites glisser la séparation ou utilisez les flèches pour régler la largeur. Sur un écran étroit, alternez entre les albums et l’aperçu.
- [`lg-palette`](https://liquidglass.dev/fr-FR/docs/#palette) — Choisissez une couleur avec la souris ou les flèches. Une coche et le nom de la couleur indiquent la sélection.
- [`lg-nav-stack`](https://liquidglass.dev/fr-FR/docs/#nav-stack) — Ouvrez une page de réglages. Pour revenir, balayez depuis le bord gauche ou appuyez sur Échap. Chaque page conserve sa position de défilement.
- [`lg-image-viewer`](https://liquidglass.dev/fr-FR/docs/#image-viewer) — Ouvrez la photo en plein écran. Pincez ou double-cliquez pour zoomer, puis faites glisser la photo pour la déplacer. À la taille initiale, balayez vers le bas pour fermer.
- [`lg-control-center`](https://liquidglass.dev/fr-FR/docs/#control-center) — Ouvrez une tuile pour modifier ses réglages. Coupez le son pour désactiver le volume. Rétablissez le son pour retrouver le niveau précédent.
- [`lg-transform-box`](https://liquidglass.dev/fr-FR/docs/#transform-box) — Faites glisser la photo pour la déplacer, un coin pour la redimensionner ou la poignée du haut pour la faire pivoter. Réinitialisez pour retrouver la position, l’échelle et l’angle de départ.
- [`lg-pin-input`](https://liquidglass.dev/fr-FR/docs/#pin-input) — Saisissez ou collez six chiffres. Le verre suit le curseur et le champ conserve les zéros initiaux.
- [`lg-split-button`](https://liquidglass.dev/fr-FR/docs/#split-button) — Le bouton principal enregistre les modifications. Cliquez sur la flèche ou appuyez sur Alt et la flèche bas pour accéder aux autres actions.
- [`lg-tabs`](https://liquidglass.dev/fr-FR/docs/#tabs) — Utilisez les flèches pour changer de panneau. Chaque panneau conserve ses réglages.
- [`lg-media-controls`](https://liquidglass.dev/fr-FR/docs/#media-controls) — Lancez la lecture et faites glisser le curseur pour voir la position. Réglez le volume ou la vitesse. Ces commandes fonctionnent aussi avec la vidéo.
- [`lg-notification-stack`](https://liquidglass.dev/fr-FR/docs/#notification-stack) — Ouvrez un groupe puis une notification pour lire son contenu. Balayez ou utilisez le bouton pour l’archiver. Vous pouvez annuler le dernier archivage.
- [`lg-dial`](https://liquidglass.dev/fr-FR/docs/#dial) — Le volume est limité aux deux extrémités. L’angle peut dépasser 360°. Maintenez Maj pour affiner le réglage et appuyez sur Échap pour annuler.
- [`lg-panel`](https://liquidglass.dev/fr-FR/docs/#panel) — Carte en verre dépoli acceptant tout contenu. Appliquez `--lg-surface: transparent` aux contrôles internes.
- [`lg-navbar`](https://liquidglass.dev/fr-FR/docs/#navbar) — Liens ou boutons avec un indicateur qui suit le pointeur et revient sur l’élément actif (`aria-current="page"`).
- [`lg-menubar` + `lg-menu`](https://liquidglass.dev/fr-FR/docs/#menubar) — Les menus s’ouvrent dans des panneaux en verre dépoli. La surbrillance glisse d’une option à l’autre. Utilisez les flèches, Entrée et Échap pour naviguer.
- [`lg-toast` / `toast()`](https://liquidglass.dev/fr-FR/docs/#toast) — Les notifications glissent depuis le haut, s’étirent en rebondissant et disparaissent automatiquement par défaut. Grâce à `aria-live="polite"`, les lecteurs d’écran peuvent les annoncer sans interrompre la lecture en cours.
- [`lg-dock`](https://liquidglass.dev/fr-FR/docs/#dock) — Barre en verre regroupant des boutons avec des icônes. La loupe suit le pointeur ou le focus du clavier.
- [`lg-lens`](https://liquidglass.dev/fr-FR/docs/#lens) — Placez le contenu sur un fond opaque dans cet élément. La lentille suit le pointeur et réfracte le contenu qu’elle recouvre. En dehors de la lentille, le DOM reste intact. Vous pouvez sélectionner le texte et suivre les liens.

[Attributs optiques](https://liquidglass.dev/fr-FR/docs/#optics) · [Thèmes](https://liquidglass.dev/fr-FR/docs/#theming) · [Accessibilité](https://liquidglass.dev/fr-FR/docs/#a11y)

## Thèmes

Par défaut, ces 12 composants adoptent des angles plus doux en forme de superellipse. Le contour, la réfraction et l’ombre suivent la même courbe.

- Petites commandes (K = 1.16) · `lg-switch`, `lg-slider`, `lg-segmented`, `lg-button`, `lg-action-button`, `lg-search`
- Navigation et barres d’outils (K = 1.34) · `lg-navbar`, `lg-tabbar`, `lg-tabs`, `lg-toolbar`, `lg-dock`
- Panneau (K = 1.46) · `lg-panel`

50 autres composants appliquent ces courbes à certaines parties seulement. Par exemple, `lg-sheet` adoucit uniquement les angles supérieurs et `lg-split-button` arrondit les extrémités en gardant le trait de séparation droit. Au total, 62 composants sur 68 proposent les deux styles.

<details>
<summary>Parties concernées dans 10 composants</summary>

- [`lg-page-control`](https://liquidglass.dev/fr-FR/docs/#page-control) — Cadre autour des repères et du numéro de page
- [`lg-pull-refresh`](https://liquidglass.dev/fr-FR/docs/#pull-refresh) — Panneau de la liste et bouton d’actualisation
- [`lg-morph`](https://liquidglass.dev/fr-FR/docs/#morph) — Bouton en mode réduit et barre d’outils en mode déployé
- [`lg-counter`](https://liquidglass.dev/fr-FR/docs/#counter) — Cadre autour des chiffres défilants
- [`lg-progress`](https://liquidglass.dev/fr-FR/docs/#progress) — Piste et barre de progression. Même très courte, la barre garde ses extrémités arrondies.
- [`lg-badge`](https://liquidglass.dev/fr-FR/docs/#badge) — Badge numérique uniquement. Le point d’état conserve sa forme.
- [`lg-pin-input`](https://liquidglass.dev/fr-FR/docs/#pin-input) — Cases des chiffres et cadre qui suit le focus
- [`lg-spotlight`](https://liquidglass.dev/fr-FR/docs/#spotlight) — Panneau d’aide et bouton de fermeture. La découpe suit la cible.
- [`lg-text-magnifier`](https://liquidglass.dev/fr-FR/docs/#text-magnifier) — Cadre de la loupe et zone d’affichage du texte agrandi
- [`lg-transform-box`](https://liquidglass.dev/fr-FR/docs/#transform-box) — Panneau extérieur et zone d’affichage. Le cadre de sélection et les poignées conservent leur forme.

</details>

<details>
<summary>6 composants qui conservent leur forme initiale</summary>

`lg-checkbox`, `lg-dial`, `lg-glass-group`, `lg-lens`, `lg-scroll-area`, `lg-spinner`

</details>

Les navigateurs qui ne gèrent pas les superellipses en mode natif découpent les calques décoratifs à l’aide de polygones pour reproduire la courbe.

Appliquez `data-lg-shape="classic"` au composant ou à un élément ancêtre pour rétablir les angles d’origine. Sur un descendant, `data-lg-shape="soft"` remplace le réglage hérité par la nouvelle courbe.

En SVG et en WebGL, `cornerK` définit le contour selon la fonction CSS `superellipse(K)`. La valeur de K est limitée à l’intervalle de 1 à 2 et prime sur `squircle`. L’option `curvature` règle le profil en coupe du bord qui réfracte la lumière.

## API principale

La propriété CSS `filter` applique un filtre SVG à l’élément. La primitive `feDisplacementMap` déplace les pixels selon les valeurs de la carte.

`createGlass(element, options)` ajoute une lentille qui déplace les pixels de l’élément. La lentille réutilise la carte de déplacement lorsqu’elle se déplace. Modifier sa forme ou ses réglages optiques peut nécessiter une nouvelle carte.

Placez ce code dans un bloc `<script type="module">` après l’exemple de la photo. La lentille se déplace jusqu’à `x = 120`. Double-cliquez sur la photo pour la retirer.

```js
import { createGlass } from 'https://liquidglass.dev/lib/liquid-glass.js?v=contours-20'

const photo = document.querySelector('.hero > img')
const lens = createGlass(photo, { x: 40, y: 20, width: 160, height: 96, radius: 48 })
lens.update({ x: 120 })
photo.addEventListener('dblclick', () => lens.destroy(), { once: true })
```

- `mapWidth`, `mapHeight` — Largeur et hauteur de la carte en cache, en pixels CSS. Chaque dimension suit celle de la lentille par défaut (0). Fixez ces dimensions pour réutiliser la carte quand la lentille s’étire.
- `mapRadius` — Rayon des coins de la carte en cache, en pixels CSS. La valeur par défaut −1 reprend le rayon de la lentille.
- `mapScale` — Nombre de pixels de la carte par pixel CSS. La valeur par défaut 0 utilise le rapport de pixels de l’appareil. Le plafond de 2 est réduit pour les grandes surfaces.

`renderLensMap(options, scale, encoding)` renvoie `{ canvas, width, height, scale }`. Les deux moteurs de rendu utilisent la carte de déplacement contenue dans `canvas`. En l’absence de `document`, ce champ vaut `null`. `engine` vaut `blink`, `webkit`, `gecko` ou `unknown`.

La valeur par défaut de `scale` est 1. Pour une lentille seule, `cornerK: 2` et `squircle: true` donnent la même superellipse d’exposant 4.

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
