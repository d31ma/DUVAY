<h1 align="center">
  DuVay
</h1>

<p align="center">
  A public web design system: design tokens, themes, a CSS framework,<br>
  accessible <code>&lt;w-*&gt;</code> web components, and an SDK to build your own.
</p>

<p align="center">
  <a href="https://duvay.dev">Website</a>
  ·
  <a href="https://duvay.dev/docs/getting-started">Docs</a>
  ·
  <a href="#use-it">Use it</a>
  ·
  <a href="CONTRIBUTING.md">Contribute</a>
  ·
  <a href="SECURITY.md">Security</a>
  ·
  <a href="https://github.com/d31ma/DUVAY/releases">Releases</a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/zero--dependencies-yes-success" alt="Zero dependencies">
  <img src="https://img.shields.io/badge/platform_skins-iOS%20%C2%B7%20Android%20%C2%B7%20macOS%20%C2%B7%20Windows%20%C2%B7%20Linux-informational" alt="Platform skins: iOS, Android, macOS, Windows, Linux">
</p>

---

## Use it

Save this as an `.html` file and open it. There is nothing to install.

```html
<!doctype html>
<html lang="en" w-theme="auto">
<head>
  <meta charset="utf-8">
  <link rel="stylesheet" href="https://d31ma.github.io/DUVAY/latest/duvay.min.css">
  <script type="module" src="https://d31ma.github.io/DUVAY/latest/duvay-wc.min.js"></script>
</head>
<body>
  <button class="w-btn w-btn-filled">Save</button>
  <w-alert type="success" title="Done!">Your changes are saved.</w-alert>
</body>
</html>
```

Use a plain class (`w-btn`) or a web component (`<w-alert>`). Both share the
same design system.

## State

- **Newest release:** [`v26.46.03`](https://github.com/d31ma/DUVAY/releases/tag/v26.46.03),
  published 2026-11-11. `latest/` in the links above serves a release.
- **`develop`** has changes that are not released yet, including the
  [SDK](#build-your-own-components-sdk). See the `Unreleased` part of the
  [changelog](CHANGELOG.md).
- **Web** is the supported platform. The native libraries (Apple, Android,
  Windows, Linux) implement the Core components but are **not yet published as
  supported**. See [Native platforms](#native-platforms).

## What you get

- **Design tokens** — colors, spacing (numeric + t-shirt scales), shape, elevation, motion. Every paint value is a CSS custom property.
- **Themes** — light, dark, auto (follows `prefers-color-scheme`), and high-contrast. Switch with `w-theme` on `<html>`.
- **Utility classes** — small helpers for layout, spacing, type, border, radius, position.
- **Component classes** — buttons, inputs, command palettes, menus, overlays, layout primitives, cards, lists, tables, tabs, feedback, typography, and workflow patterns, all token-driven.
- **Web components** — Light-DOM `<w-*>` elements that render the same DuVay classes. Progressive-enhancement-friendly.
- **Accessibility** — focus rings, keyboard nav, ARIA, reduced-motion respect, WCAG-AA contrast in default themes.

Zero dependencies. Zero build step. Ships as a single CSS file (~751 KiB readable / ~569 KiB minified), a ~7.7 KiB minified behavior layer, and an optional ~10.2 KiB minified motion add-on. The web-component bundle is ~1.15 MiB readable / ~820 KiB minified.

DuVay also ships component-level CSS entrypoints. Import the full framework when you want everything, or import only the core layer and the components your app uses.

## Install

DuVay is distributed as hosted files, not as a package-manager dependency.
There is no `npm install` step — link the CSS and JS directly, or vendor the
files into your own asset pipeline.

### Latest release (hosted)

```html
<link rel="stylesheet" href="https://d31ma.github.io/DUVAY/latest/duvay.min.css">
<script src="https://d31ma.github.io/DUVAY/latest/duvay.min.js" defer></script>

<!-- optional: motion transitions (enter/leave/expand/flip/etc.) -->
<script src="https://d31ma.github.io/DUVAY/latest/duvay-motion.min.js" defer></script>

<!-- optional web components -->
<script type="module" src="https://d31ma.github.io/DUVAY/latest/duvay-wc.min.js"></script>
```

### Selective CSS imports

```css
@import "https://d31ma.github.io/DUVAY/latest/core.css";
@import "https://d31ma.github.io/DUVAY/latest/components/buttons.css";
@import "https://d31ma.github.io/DUVAY/latest/components/cards.css";
@import "https://d31ma.github.io/DUVAY/latest/components/tooltips.css";
```

Component CSS files import their required core layer, so this also works when you want a single component in a small page:

```css
@import "https://d31ma.github.io/DUVAY/latest/components/buttons.css";
```

If you vendor the files instead, the same entrypoints work from whatever local
path you copy them to.

### Pin to a CalVer release

Every release is permanently available under `https://d31ma.github.io/DUVAY/versions/<VERSION>/`. Replace `VERSION` with the CalVer release you want to lock to (`YY.MM.WW.DD`, for example `26.12.03.07`; releases up to `26.46.03` are `YY.WW.DD`):

```html
<link rel="stylesheet" href="https://d31ma.github.io/DUVAY/versions/VERSION/duvay.min.css">
<script src="https://d31ma.github.io/DUVAY/versions/VERSION/duvay.min.js" defer></script>

<!-- optional web components -->
<script type="module" src="https://d31ma.github.io/DUVAY/versions/VERSION/duvay-wc.min.js"></script>
```

## Platform skins

DuVay ships a skin per platform, selected with the `w-os` attribute on
`<html>`, orthogonal to `w-theme` — so every skin works in light, dark, auto,
and high-contrast. Write the OS name; each vendor's design-language name is
accepted as an alias, and the two are fully interchangeable.

| Platform | Write | Also accepted | Design language |
|---|---|---|---|
| Web (no skin) | `w-os=""` | — | DuVay's own |
| iOS | `w-os="ios"` | — | Apple HIG |
| Android | `w-os="android"` | `w-os="material"` | Material 3 |
| macOS | `w-os="macos"` | — | Apple HIG |
| Windows | `w-os="windows"` | `w-os="fluent"` | Fluent 2 |
| Linux | `w-os="linux"` | `w-os="adwaita"` | libadwaita / GNOME |

Entrypoints follow the same rule: `duvay-android.css` and `duvay-material.css`
are the same stylesheet under two names.

```html
<link rel="stylesheet" href="https://d31ma.github.io/DUVAY/latest/duvay-android.min.css">
<script src="https://d31ma.github.io/DUVAY/latest/duvay.min.js" defer></script>
```

Or layer a skin onto an existing `duvay.css`:

```css
@import "https://d31ma.github.io/DUVAY/latest/duvay.css";
@import "https://d31ma.github.io/DUVAY/latest/platforms/macos.css";
```

`duvay.js` sets `w-os` from the user agent when the attribute is absent; an
explicit attribute always wins (`<html w-os="material">` pins a skin,
`<html w-os="">` opts out).

Skins override **platform tokens** — font family, motion, elevation, chrome
heights, switch geometry, focus rings — and never override **brand tokens**:
colour, control size, the radius scale or the type scale. That split is what
keeps an app recognisably the same product on every platform, and it means the
WCAG AA guarantees hold for every skin without re-validation.
`bun run tokens:check` enforces it.

### Density

Control size is an application's choice, not the skin's. `w-density` rescales
control geometry, orthogonal to `w-theme` and `w-os`, and works on any subtree:

```html
<html w-density="compact">      <!-- 32px controls, pointer-first -->
<section w-density="compact">   <!-- or scope it to one region -->
```

`duvay.js` sets `compact` automatically alongside `w-os="macos"`. Compact drops
`--w-touch-min` to 28px — deliberate for pointer input, still clear of the 24px
WCAG 2.5.8 AA minimum that `tokens:check` enforces. Don't use it on touch.

See [Platform skins](https://duvay.dev/docs/platform-skins) for the live switcher.

## Design tokens

`tokens/` holds the design tokens as [DTCG](https://tr.designtokens.org/) JSON
and is the **source of truth**; `src/tokens.css` and `src/themes.css` are
generated from it by `bun run tokens:build` (a small Bun script — no Style
Dictionary dependency, so the framework stays zero-dependency).

```sh
bun run tokens:build    # regenerate src/tokens.css + src/themes.css
bun run tokens:check    # WCAG AA contrast + skin rules, fails CI on regression
bun run verify          # every gate: tokens, spec, fixtures, parity
```

## Native platforms

DuVay is becoming a cross-platform UI that renders with each OS's own widgets —
SwiftUI, Jetpack Compose, WinUI 3 and GTK4/libadwaita — rather than a webview
shell. See [CROSS-PLATFORM-PLAN.md](CROSS-PLATFORM-PLAN.md) for scope and status.

```
tokens/    →  bun run tokens:native  →  apple/ android/ windows/ linux/
spec/      →  the component contract + 169 conformance vectors
```

Behaviour is shared as **language-neutral JSON test vectors**, not a shared
runtime. Each platform reimplements the logic and must pass the same suite.

```sh
bun run tokens:native     # regenerate native tokens
bun run native:verify     # run the native conformance suites
```

`native:verify` needs the Swift, Gradle, Rust and .NET tools. A platform whose
tool is missing is reported as `skipped`, which is not the same as passing.

All five platforms (web included) implement the whole Core contract, **46/46**
each. That is *implemented*, not *shipped*: a platform is only advertised as
supported once someone has signed the manual screen-reader pass, and
`platform-parity` refuses a publishable claim without that record. The live
matrix is at [/docs/platform-parity](https://duvay.dev/docs/platform-parity).

## Accessibility

Contrast, target size and ARIA correctness are build gates rather than review
steps:

```sh
bun run tokens:check    # 120 contrast pairs across four themes
bun run test:a11y       # axe over every element, once per platform skin
bun run test:skins      # the full component suite once per w-os value
```

All six skin runs produce identical axe results — a skin may not declare colour
or control size, so the guarantees verified once carry to every skin by
construction. Full detail at
[/docs/features/accessibility](https://duvay.dev/docs/features/accessibility).

## Build your own components (SDK)

DuVay's core copies native HTML tags. For anything else, build a component in
your own project with the SDK, or copy one of DuVay's into your project and keep
its `w-` name. Keep the DuVay source inside your project, at one pinned commit.
Your `package.json` needs `"type": "module"`.

The SDK is new and is **not in a release yet**, so take it from `develop`:

```sh
git submodule add -b develop https://github.com/d31ma/DUVAY vendor/duvay
bun vendor/duvay/sdk/duvay-sdk.js new file-chip --prefix acme
bun vendor/duvay/sdk/duvay-sdk.js check
```

`check` also runs your component tests, which need Playwright and axe-core. Read
[sdk/AGENTS.md](sdk/AGENTS.md) (written for developers and AI agents) first.

## Project layout

```
tokens/           DTCG JSON — source of truth for tokens.css + themes.css
  primitive/        type, spacing, shape, sizing, layout, motion, z-index
  semantic/         light / dark / auto / high-contrast palettes
spec/             component contracts + conformance fixtures
  core-contract.json  the 46 Core components and their per-platform names
  components/       one contract per Core component (generated from src/)
  fixtures/         language-neutral behaviour vectors for native ports
src/
  core.css          imports reset, tokens, themes, density, motion, type, utilities
  density.css       w-density control scale (generated)
  duvay.css         full framework entrypoint
  duvay-<os>.css    full framework + one OS skin (ios/material/macos/fluent/adwaita)
  platforms/        the five OS skins, each scoped to [w-os="…"]
  grid.css          grid component index
  layout.css        layout component index
  navigation.css    navigation component index
  content.css       content component index
  feedback.css      feedback component index
  forms.css         form component index
  reset.css         baseline reset (minimal, opinionated)
  tokens.css        design tokens (single source of truth)
  themes.css        light / dark / auto / high-contrast
  typography.css    type scale & weight helpers
  utilities.css     utility classes (display, flex, gap, padding, ...)
  duvay.js          ~7.7 KiB minified behavior layer (theme, dropdowns, dialogs, ...)
  duvay-wc.js       web-component barrel
  components/       individual <w-*> custom elements and component CSS files
    buttons.css
    cards.css
    tooltips.css
    ...
sdk/                runtime, template, test helper and duvay-sdk tool for custom components
apple/ android/ windows/ linux/ linux-avalonia/   native libraries
tests/            component and SDK tests
docs/             design notes
website/            docs site (runs at `bun run docs:dev`)
scripts/build.mjs   resolves CSS imports into dist/duvay.css and syncs the
                    docs site's local copy of the framework
```

## Build and test

You need [Bun](https://bun.sh) (CI uses 1.4.3) and, for `verify`, Rust with
`rustfmt`.

```sh
git clone https://github.com/d31ma/DUVAY.git && cd DUVAY
git switch develop
bun install && (cd website && bun install)
bun run build            # writes dist/ and syncs the docs site
bun run verify           # tokens, spec, fixtures, parity, SDK tests
bun run typecheck        # SDK types
bun run sizes:check      # the sizes in this README match the build

(cd website && bunx playwright install chromium)    # once
bun run test:components  # component tests in a browser

bun run docs:dev         # docs site at http://localhost:3000
bun run docs:build       # static export to website/dist/
```

After any change to `src/`, run `bun run build` so the docs site picks it up.

## Contribute and report problems

- Work starts from `develop`. See [CONTRIBUTING.md](CONTRIBUTING.md).
- Report a security problem privately. See [SECURITY.md](SECURITY.md).
- Everyone follows the [Code of Conduct](CODE_OF_CONDUCT.md).
- Releases: [RELEASING.md](RELEASING.md). Accessibility record:
  [ACCESSIBILITY-PASS.md](ACCESSIBILITY-PASS.md). More design notes: [docs/](docs/).

## License

[MIT](LICENSE) © 2026 The DuVay Contributors. The bundled IBM Plex fonts have
their own licence, listed in [NOTICE](NOTICE).
