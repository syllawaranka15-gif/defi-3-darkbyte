# litha-coffee-loading

*Français · [English](README.md)*

**Faites couler le café, pas les performances.** Une fenêtre de chargement où une machine Litha Espresso remplit un verre pendant que votre application charge.
JavaScript pur, sans framework, sans dépendance, environ **12 Ko gzippé**. Réalisé pour la Nuit de l'Info 2026, défi Litha Espresso Chartres.

- Chargement indéterminé **et** vraie progression de 0 à 100 %
- Quatre boissons : espresso, café long, cappuccino, latte, avec manomètre, surface qui ondule, dernières gouttes et latte art
- Mode sombre automatique, qui suit le réglage du système
- Deux scènes : la machine vue de face, ou un gros plan 2,5D d'une tasse en porcelaine sous le porte-filtre (`scene: 'closeup'`)
- Accessible : `<dialog>` natif, `role="progressbar"`, annonces aux lecteurs d'écran, clavier, `prefers-reduced-motion`
- Styles isolés dans un Shadow DOM : votre CSS ne peut pas le casser, il ne peut pas casser votre CSS
- Fonctionne avec n'importe quel framework grâce à un composant web standard, `<litha-coffee-loading>`
- Français et anglais intégrés, tous les textes personnalisables ; son synthétisé facultatif, coupé par défaut

**Démo en ligne :** _ajouter l'URL une fois déployée_

## Installation

```bash
npm install litha-coffee-loading
```

Ou sans bundler, depuis un CDN :

```html
<script src="https://unpkg.com/litha-coffee-loading"></script>
<script>
  const loader = new LithaCoffeeLoading.CoffeeLoader()
</script>
```

## Démarrage rapide

```js
import { CoffeeLoader } from 'litha-coffee-loading'

const loader = new CoffeeLoader({ drink: 'cappuccino' })

loader.start()           // indéterminé : le verre se remplit doucement, jamais « fini » trop tôt
loader.setProgress(42)   // vraie progression, 0 à 100
await loader.done()      // verre plein, « Votre café est prêt ! », puis la fenêtre se ferme
```

Autour d'une promesse, en une ligne :

```js
const data = await CoffeeLoader.wrap(fetch('/api/data').then((r) => r.json()), { drink: 'lungo' })
```

Un téléchargement avec vraie progression (utilise l'en-tête `Content-Length`) :

```js
const response = await loader.fetch('/gros-fichier.zip')
```

## Options

| Option | Type | Défaut | Description |
|---|---|---|---|
| `drink` | `'espresso' \| 'lungo' \| 'cappuccino' \| 'latte'` | `'espresso'` | Forme du verre et couches |
| `locale` | `'fr' \| 'en'` | depuis `<html lang>` | Langue des textes intégrés |
| `labels` | objet | — | Remplace n'importe quel texte (`title`, `ready`, `readyHint`, `failed`, `drink`, `close`, `cancel`, `progress`, `percent`, `started`, `milestone`, `drinks`) |
| `messages` | `string[] \| false` | messages humoristiques | Affichés à tour de rôle pendant le chargement ; `false` pour aucun |
| `messageInterval` | nombre (ms) | `2600` | Temps entre deux messages |
| `theme` | objet | couleurs Litha | N'importe quelle couleur ou la police, voir plus bas |
| `brand` | `string \| false` | `'LITHA\nESPRESSO'` | Texte sur la machine, `\n` pour une deuxième ligne |
| `title` | chaîne | — | Remplace le titre par défaut |
| `sound` | booléen | `false` | Son d'écoulement synthétisé et « ding » à la fin |
| `autoClose` | booléen | `true` | Se ferme seul après `done()` |
| `closeDelay` | nombre (ms) | `1600` | Durée d'affichage du verre plein |
| `cancelable` | booléen | `false` | Bouton Annuler, et Échap annule |
| `reducedMotion` | `'auto' \| true` | `'auto'` | `'auto'` suit le réglage du système ; `true` réduit toujours les animations |
| `colorScheme` | `'auto' \| 'light' \| 'dark'` | `'auto'` | `'auto'` suit le thème clair/sombre du système ; les autres valeurs l'imposent |
| `scene` | `'machine' \| 'closeup'` | `'machine'` | La machine vue de face, ou un gros plan 2,5D de la tasse sous le porte-filtre |
| `logo` | chaîne | — | Scène gros plan : URL d'image imprimée sur la tasse (http(s), relative ou `data:image`) ; sinon un badge texte tiré de `brand` |
| `container` | HTMLElement | `document.body` | Où le composant est attaché |

## Méthodes

| Méthode | Description |
|---|---|
| `start({ progress?, message? })` | Ouvre la fenêtre et commence à verser |
| `setProgress(0-100)` | Vraie progression (démarre le chargement si besoin) |
| `done(message?)` | Verre plein et état « prêt » ; renvoie une promesse résolue à la fermeture |
| `fail(message?)` | État « café renversé » avec un bouton Fermer |
| `stop()` | Ferme immédiatement |
| `close()` | Ferme après `done()` ou `fail()` |
| `update(options)` | Change les options à tout moment |
| `track(promise)` | Affiche le chargement pendant la promesse |
| `fetch(input, init?)` | `fetch()` avec progression du téléchargement |
| `on(event, callback)` | Renvoie une fonction de désabonnement |
| `destroy()` | Retire tout de la page |
| `CoffeeLoader.wrap(promiseOrFn, options?)` | Chargement ponctuel autour d'une promesse, nettoyé ensuite |

En lecture seule : `state` (`'idle' | 'loading' | 'ready' | 'error'`), `progress` (0-100 ou `null`), `isOpen`.

Événements : `start`, `progress` (valeur), `done`, `error` (message), `cancel`, `stop`, `close`, `destroy`.

## Composant web (React, Vue, Angular, Svelte, HTML pur)

```js
import { defineCoffeeLoaderElement } from 'litha-coffee-loading'
defineCoffeeLoaderElement() // enregistre <litha-coffee-loading>
```

```html
<litha-coffee-loading open drink="lungo" progress="40"></litha-coffee-loading>
```

Attributs : `open`, `ready`, `progress` (le retirer pour l'indéterminé), `drink`, `locale`, `cancelable`, `sound`.
Événements : `coffee-start`, `coffee-progress`, `coffee-done`, `coffee-error`, `coffee-cancel`, `coffee-stop`, `coffee-close`.
L'instance est disponible dans `element.loader`.

React :

```jsx
defineCoffeeLoaderElement()

function Page({ loading, percent }) {
  return <litha-coffee-loading open={loading ? '' : undefined} progress={percent} drink="cappuccino" />
}
```

Vue :

```vue
<litha-coffee-loading :open="loading || null" :progress="percent" drink="latte" @coffee-close="onClose" />
```

## Thème

Toutes les couleurs sont des propriétés CSS personnalisées à l'intérieur du composant. Passez celles que vous voulez :

```js
new CoffeeLoader({ theme: { machine: '#165c2e', accent: '#006638', coffee: '#3a2114', font: 'Poppins, sans-serif' } })
```

Clés : `machine`, `machineDark`, `accent`, `accentLight`, `onAccent`, `cream`, `brandText`, `background`, `text`, `muted`, `screen`, `screenText`, `chrome`, `handle`, `glass`, `glassEdge`, `coffee`, `coffeeDeep`, `crema`, `milk`, `foam`, `steam`, `focus`, `font` ; scène gros plan : `sceneTop`, `sceneBottom`, `steel`, `steelDark`, `porcelain`, `porcelainShade`, `cremaLight`, `badge`, `badgeText`.
Les palettes claire et sombre sont intégrées (`defaultTheme`, `darkTheme`) ; vos réglages `theme` s'appliquent aux deux.
Les valeurs par défaut reprennent les verts de Litha Espresso (`#165c2e`, `#006638`) et sa couleur crème (`#fef6ec`). La liste de polices commence par Poppins, mais rien n'est téléchargé.

## Accessibilité

- Fenêtre modale `<dialog>` native : le focus reste à l'intérieur, puis revient à l'élément qui l'avait avant.
- `role="progressbar"` avec `aria-valuenow` / `aria-valuetext`, ou `aria-busy` en mode indéterminé.
- Une zone d'annonce polie signale le début, 25 / 50 / 75 % et la fin, pas chaque pourcentage ; les messages qui défilent ne sont pas annoncés.
- Quand le café est prêt, le focus va sur le bouton « Déguster » ; Échap ferme.
- `prefers-reduced-motion` : plus d'écoulement ni de vapeur animés, et 4 mises à jour par seconde au lieu de 60.
- Boutons de 44 px, contrastes AA, compréhensible sans le son.

## Sobriété

Aucune dépendance, aucune police ni image à télécharger, la machine est un SVG intégré, le son est synthétisé et coupé par défaut.
La boucle d'animation ne tourne que quand la fenêtre est ouverte, et le DOM n'est créé qu'au premier `start()` (compatible avec le rendu côté serveur).

## Navigateurs

Navigateurs récents avec `<dialog>` (Chrome 37+, Edge 79+, Firefox 98+, Safari 15.4+). Les navigateurs plus anciens reçoivent le même contenu, sans le comportement modal natif.

## Développement

```bash
npm install
npm run dev         # page de démo avec rechargement à chaud
npm run check       # tests + build + budget de poids (13 Ko gzip)
npm run build:demo  # démo statique dans demo-dist/
npm run stage       # vérifie, puis copie uniquement les fichiers publics dans publish/
npm publish ./publish
```

## Licence

MIT
