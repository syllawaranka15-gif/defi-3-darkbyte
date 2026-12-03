# litha-coffee-loading

*English · [Français](README.fr.md)*

**Brew the coffee, not the performance.** A loading modal where a Litha Espresso machine fills a glass while your app loads.
Plain JavaScript, no framework, no dependency, about **12 KB gzipped**. Built for the Nuit de l'Info 2026, Litha Espresso Chartres challenge.

- Indeterminate loading **and** real progress from 0 to 100 %
- Four drinks: espresso, lungo, cappuccino, latte, with a pressure gauge, a rippling surface, last drops and latte art
- Automatic dark mode, following the system setting
- Two scenes: the machine seen from the front, or a 2.5D close-up of a porcelain cup under the portafilter (`scene: 'closeup'`)
- Accessible: native `<dialog>`, `role="progressbar"`, screen-reader announcements, keyboard, `prefers-reduced-motion`
- Styles isolated in a Shadow DOM: your CSS cannot break it, it cannot break your CSS
- Works with any framework through a standard web component, `<litha-coffee-loading>`
- French and English built in, every text customisable; optional synthesised sound, off by default

**Live demo:** _add the URL once deployed_

## Install

```bash
npm install litha-coffee-loading
```

Or without a bundler, from a CDN:

```html
<script src="https://unpkg.com/litha-coffee-loading"></script>
<script>
  const loader = new LithaCoffeeLoading.CoffeeLoader()
</script>
```

## Quick start

```js
import { CoffeeLoader } from 'litha-coffee-loading'

const loader = new CoffeeLoader({ drink: 'cappuccino' })

loader.start()           // indeterminate: the glass fills slowly, never "done" too early
loader.setProgress(42)   // real progress, 0-100
await loader.done()      // full glass, "Your coffee is ready!", then the modal closes
```

Around a promise, in one line:

```js
const data = await CoffeeLoader.wrap(fetch('/api/data').then((r) => r.json()), { drink: 'lungo' })
```

A download with real progress (uses the `Content-Length` header):

```js
const response = await loader.fetch('/big-file.zip')
```

## Options

| Option | Type | Default | Description |
|---|---|---|---|
| `drink` | `'espresso' \| 'lungo' \| 'cappuccino' \| 'latte'` | `'espresso'` | Glass shape and layers |
| `locale` | `'fr' \| 'en'` | from `<html lang>` | Language of the built-in texts |
| `labels` | object | — | Override any text (`title`, `ready`, `readyHint`, `failed`, `drink`, `close`, `cancel`, `progress`, `percent`, `started`, `milestone`, `drinks`) |
| `messages` | `string[] \| false` | funny messages | Shown in turn while loading; `false` for none |
| `messageInterval` | number (ms) | `2600` | Time between messages |
| `theme` | object | Litha colours | Any colour or the font, see below |
| `brand` | `string \| false` | `'LITHA\nESPRESSO'` | Text on the machine, `\n` for a second line |
| `title` | string | — | Replaces the default title |
| `sound` | boolean | `false` | Synthesised pouring sound and a ding when ready |
| `autoClose` | boolean | `true` | Close by itself after `done()` |
| `closeDelay` | number (ms) | `1600` | How long the full glass stays on screen |
| `cancelable` | boolean | `false` | Cancel button, and Escape cancels |
| `reducedMotion` | `'auto' \| true` | `'auto'` | `'auto'` follows the system setting; `true` always reduces motion |
| `colorScheme` | `'auto' \| 'light' \| 'dark'` | `'auto'` | `'auto'` follows the system light/dark setting; the others force it |
| `scene` | `'machine' \| 'closeup'` | `'machine'` | Front view of the machine, or a 2.5D close-up of the cup under the portafilter |
| `logo` | string | — | Close-up scene: image URL printed on the cup (http(s), relative or `data:image`); otherwise a text badge from `brand` |
| `container` | HTMLElement | `document.body` | Where the component is attached |

## Methods

| Method | Description |
|---|---|
| `start({ progress?, message? })` | Opens the modal and starts pouring |
| `setProgress(0-100)` | Real progress (starts the loader if needed) |
| `done(message?)` | Full glass and ready state; returns a promise resolved once closed |
| `fail(message?)` | Spilled-coffee state with a Close button |
| `stop()` | Closes straight away |
| `close()` | Closes after `done()` or `fail()` |
| `update(options)` | Changes options at any time |
| `track(promise)` | Shows the loader while the promise runs |
| `fetch(input, init?)` | `fetch()` with download progress |
| `on(event, callback)` | Returns an unsubscribe function |
| `destroy()` | Removes everything from the page |
| `CoffeeLoader.wrap(promiseOrFn, options?)` | One-off loader around a promise, cleaned up afterwards |

Read-only: `state` (`'idle' | 'loading' | 'ready' | 'error'`), `progress` (0-100 or `null`), `isOpen`.

Events: `start`, `progress` (value), `done`, `error` (message), `cancel`, `stop`, `close`, `destroy`.

## Web component (React, Vue, Angular, Svelte, plain HTML)

```js
import { defineCoffeeLoaderElement } from 'litha-coffee-loading'
defineCoffeeLoaderElement() // registers <litha-coffee-loading>
```

```html
<litha-coffee-loading open drink="lungo" progress="40"></litha-coffee-loading>
```

Attributes: `open`, `ready`, `progress` (remove it for indeterminate), `drink`, `locale`, `cancelable`, `sound`.
Events: `coffee-start`, `coffee-progress`, `coffee-done`, `coffee-error`, `coffee-cancel`, `coffee-stop`, `coffee-close`.
The instance is available as `element.loader`.

React:

```jsx
defineCoffeeLoaderElement()

function Page({ loading, percent }) {
  return <litha-coffee-loading open={loading ? '' : undefined} progress={percent} drink="cappuccino" />
}
```

Vue:

```vue
<litha-coffee-loading :open="loading || null" :progress="percent" drink="latte" @coffee-close="onClose" />
```

## Theme

All colours are CSS custom properties inside the component. Pass any of them:

```js
new CoffeeLoader({ theme: { machine: '#165c2e', accent: '#006638', coffee: '#3a2114', font: 'Poppins, sans-serif' } })
```

Keys: `machine`, `machineDark`, `accent`, `accentLight`, `onAccent`, `cream`, `brandText`, `background`, `text`, `muted`, `screen`, `screenText`, `chrome`, `handle`, `glass`, `glassEdge`, `coffee`, `coffeeDeep`, `crema`, `milk`, `foam`, `steam`, `focus`, `font`; close-up scene: `sceneTop`, `sceneBottom`, `steel`, `steelDark`, `porcelain`, `porcelainShade`, `cremaLight`, `badge`, `badgeText`.
Light and dark palettes are built in (`defaultTheme`, `darkTheme`); your `theme` overrides apply to both.
Defaults use Litha Espresso's greens (`#165c2e`, `#006638`) and cream (`#fef6ec`). The default font list starts with Poppins but nothing is downloaded.

## Accessibility

- Native modal `<dialog>`: focus stays inside, then returns to the element that was focused before.
- `role="progressbar"` with `aria-valuenow` / `aria-valuetext`, or `aria-busy` while indeterminate.
- A polite live region announces the start, 25 / 50 / 75 % and the end, not every percent; the rotating messages are not announced.
- When ready, focus moves to the "Enjoy" button; Escape closes it.
- `prefers-reduced-motion`: no pouring or steam animation, and updates drop from 60 to 4 per second.
- 44 px buttons, AA contrast, understandable without sound.

## Sobriety

No dependency, no font or image to download, the machine is inline SVG, the sound is synthesised and off by default.
The animation loop only runs while the modal is open, and the DOM is only created on the first `start()` (safe for server-side rendering).

## Browser support

Modern browsers with `<dialog>` (Chrome 37+, Edge 79+, Firefox 98+, Safari 15.4+). Older browsers get the same content without the native modal behaviour.

## Development

```bash
npm install
npm run dev         # demo page with live reload
npm run check       # tests + build + size budget (13 KB gzip)
npm run build:demo  # static demo in demo-dist/
npm run stage       # checks, then copies only the public files to publish/
npm publish ./publish
```

## License

MIT
