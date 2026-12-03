# ☕ Litha Coffee Loading

Un loader modal en **JavaScript pur** : pendant que votre application charge, une machine Litha Espresso remplit un verre de café, goutte à goutte. Quand le café est prêt, la fenêtre disparaît.

- Sans framework, sans dépendance à l'exécution
- Progression réelle de 0 à 100 % ou durée indéterminée
- Gestion des erreurs, du timeout et du mode hors ligne
- Personnalisable (couleurs, messages, boissons)
- Accessible et responsive, compatible `prefers-reduced-motion`

<!-- Ajouter ici une capture ou un GIF : ![Aperçu](docs/apercu.gif) -->

**[▶ Voir la démo en ligne](https://votre-url-de-demo.example)**

## Installation

```bash
npm install @marimar-darkbyte/litha-coffee-loading
```

## Utilisation rapide

```js
import { CoffeeLoader } from "@marimar-darkbyte/litha-coffee-loading";

const loader = new CoffeeLoader({
  drink: "cappuccino",
  funnyMessages: true,
});

loader.start();           // ouvre la modale (durée indéterminée)
loader.setProgress(60);   // verre rempli à 60 %
loader.stop();            // café prêt, fermeture en fondu
```

Sans `setProgress`, le loader tourne en durée indéterminée. Le premier appel à `setProgress` le fait passer en mode déterminé.

## Avec une promesse

`track` ouvre le loader, le ferme quand la promesse réussit et affiche l'erreur si elle échoue.

```js
const loader = new CoffeeLoader();
const donnees = await loader.track(fetch("/api/data"));
```

## Gestion des erreurs

```js
const loader = new CoffeeLoader({
  timeout: 10000,
  cancellable: true,
  onRetry: () => charger(),
  onError: (err) => console.error(err),
});

loader.start();

try {
  await charger();
  loader.stop();
} catch (e) {
  loader.error("Impossible de charger les données.");
}
```

- **Erreur** : `error(message?)` affiche la panne avec un bouton « Réessayer ».
- **Timeout** : sans progression pendant `timeout` ms, le loader affiche `slowMessage` à 70 % du délai, puis passe en erreur.
- **Hors ligne** : le passage hors ligne est détecté automatiquement.
- **Annulation** : avec `cancellable: true`, un bouton « Annuler » et la touche Échap ferment la modale.

## Méthodes

| Méthode | Description |
| --- | --- |
| `start()` | Ouvre la modale en mode indéterminé. Un second appel n'ouvre pas de seconde modale. |
| `setProgress(n)` | Définit la progression de 0 à 100 (valeur bornée) et remplit le verre. |
| `stop()` | Remplit le verre, affiche le message de fin, puis ferme la modale. |
| `error(message?)` | Passe en état d'erreur avec une action de nouvelle tentative. |
| `retry()` | Remet la progression à zéro, relance le chargement et appelle `onRetry`. |
| `track(promise)` | Gère le cycle complet d'une promesse. Relance l'erreur en cas d'échec. |
| `destroy()` | Retire immédiatement le composant et nettoie minuteries et écouteurs. |

## Options

| Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| `message` | `string` | `Préparation de votre café…` | Message initial |
| `doneMessage` | `string` | `Café prêt ☕` | Message de fin |
| `drink` | `string` | `espresso` | `espresso`, `long` ou `cappuccino` |
| `funnyMessages` | `boolean` | `false` | Active la rotation des messages d'attente |
| `messages` | `string[]` | Messages intégrés | Messages personnalisés (avec `funnyMessages`) |
| `closeDelay` | `number` | `1800` | Délai (ms) avant la fermeture après `stop()` |
| `color` | `string` | `#6f3e25` | Couleur du café |
| `creamColor` | `string` | voir `src/index.js` | Couleur de la crème |
| `accentColor` | `string` | `#165C2E` | Couleur d'accent de la machine |
| `machineColor` | `string` | `#006638` | Couleur du corps de la machine |
| `backgroundColor` | `string` | `#FEF6EC` | Couleur de fond de la modale |
| `textColor` | `string` | `#333333` | Couleur du texte |
| `okColor` | `string` | `#2E9E5B` | Couleur de l'état terminé |
| `warmColor` | `string` | `#C44D0E` | Couleur chaude des boutons |
| `warmGlowColor` | `string` | `#F27A24` | Couleur lumineuse du voyant |
| `errorColor` | `string` | `#C62828` | Couleur de l'état d'erreur |
| `textMutedColor` | `string` | `#5C4F42` | Couleur du texte secondaire |
| `timeout` | `number` | `15000` | Délai sans progression avant erreur (`0` désactive) |
| `cancellable` | `boolean` | `false` | Affiche « Annuler » et active Échap |
| `errorMessage` | `string` | Message humoristique aléatoire | Message d'erreur par défaut |
| `errorMessages` | `string[]` | Messages intégrés | Liste de messages d'erreur humoristiques |
| `slowMessage` | `string` | `Ça prend plus de temps que prévu…` | Message affiché à 70 % du délai |
| `offlineMessage` | `string` | `Connexion internet indisponible.` | Message affiché hors ligne |
| `closeOnError` | `boolean` | `false` | Ferme la modale après `closeDelay` en cas d'erreur |
| `onRetry` | `function` | — | Appelée lors d'une nouvelle tentative |
| `onCancel` | `function` | — | Appelée lors d'une annulation |
| `onError` | `function` | — | Reçoit l'erreur lors du passage en état d'erreur |

## Personnalisation

Les couleurs se règlent par les options :

```js
new CoffeeLoader({
  machineColor: "#006638",
  accentColor: "#165C2E",
  backgroundColor: "#FEF6EC",
  color: "#6f3e25",
});
```

## Compatibilité avec les frameworks

Le composant est indépendant de tout framework : il s'utilise tel quel dans React, Vue, Angular ou une page HTML simple.

```jsx
// Exemple React
import { useEffect } from "react";
import { CoffeeLoader } from "@marimar-darkbyte/litha-coffee-loading";

function Page() {
  useEffect(() => {
    const loader = new CoffeeLoader();
    loader.track(fetch("/api/data"));
    return () => loader.destroy();
  }, []);
  return <main>…</main>;
}
```

## Accessibilité

- La modale utilise `role="dialog"` et `aria-modal`, et annonce la progression aux lecteurs d'écran (`role="status"`).
- Les erreurs sont annoncées avec `role="alert"`, avec une icône et du texte (jamais la couleur seule).
- Le focus se place dans la modale à l'ouverture, reste piégé dedans, puis revient à l'élément précédent à la fermeture. En cas d'erreur, il passe sur « Réessayer ».
- Avec `prefers-reduced-motion`, les animations de coulée, de vapeur, de fumée et de clignotement sont désactivées. Un pourcentage et le texte « Chargement… » s'affichent à la place.
- L'interface est responsive : la modale s'adapte aux petits écrans.

## Sécurité

Les messages sont insérés avec `textContent`, jamais avec `innerHTML` : un texte provenant d'un utilisateur ne peut pas injecter de code.

## Développement

```bash
git clone https://github.com/syllawaranka15-gif/defi-3-darkbyte
cd defi-3-darkbyte
npm install
npm test
npx serve .
```

Ouvrez ensuite `http://localhost:3000/demo/`.

## Équipe

Projet réalisé par l'équipe DarkByte pour la 20ᵉ Nuit de l'Info, défi « Litha Coffee Loading » proposé par Litha Espresso Chartres (hub Lycée Fulbert).

## Licence

[MIT](https://opensource.org/licenses/MIT)