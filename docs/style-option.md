# Style option: native or brand

Decision of 2026-12-19 (the President: "yes i want it"). Every DuVay platform has one option
for the developer. It has the same name and the same two values everywhere.

| Name | Values | Default |
|---|---|---|
| **style** | `native`, `brand` | `native` |

- `native`: the platform's own look. System accent, system fonts, system materials. DuVay tokens
  still feed the colours, spacing, sizes and type scale.
- `brand`: the DuVay look. The same on every system: the brand accent, the DuVay fonts, shapes,
  motion and elevation, and no system material.

## How style and accent relate

The accent option (`DuVayAccentSource.System` or `.Brand`) stays. Style is the bigger switch.

| style | accent option | accent used |
|---|---|---|
| `native` | `system` (default) | the system accent |
| `native` | `brand` | the brand accent (the developer asks for it) |
| `brand` | any | the brand accent. The accent option is ignored. |

So `brand` always means the brand accent. `native` keeps the developer's accent choice.
Web has no system accent, so on web the accent is always the brand accent.

## What changes

| Part | `native` | `brand` |
|---|---|---|
| Accent | the system accent (see above) | brand teal |
| Fonts | the platform font (SF, Segoe UI Variable, Roboto, Inter) | DuVay fonts (IBM Plex Sans and Mono) |
| Corner shape of controls | the platform's own control shape | the DuVay control shape |
| Materials | system materials (Liquid Glass, Mica, Acrylic, Material surfaces) | flat DuVay surfaces, no system material |
| Motion | the platform's times and curves | DuVay times and curves |
| Elevation, focus ring, switch shape, bar heights | the platform's | DuVay's |

## What never changes

- Colours of the palette roles (surface, text, error and so on) and the themes
- Spacing, control sizes, the radius scale and the type scale
- Accessibility: contrast, focus order, labels, touch target size, high contrast, reduced motion,
  screen readers. A style never turns an accessibility feature off.
- The component list and its behaviour

## How a developer sets it

| Platform | How | Default |
|---|---|---|
| Web | attribute `w-style="native"` or `"brand"` on `<html>`, beside `w-os` and `w-theme`; script `WStyle.set('brand')`; or load the brand-only stylesheet `duvay-brand.css` | `native` |
| Apple (SwiftUI) | view modifier `.duvayStyle(.brand)` on the root view; it sets an environment value `\.duvayStyle` | `.native` |
| Windows (WinUI) | property `DuVayStyle` (`Native` or `Brand`) on `DuVayThemeDictionary` (merge it after `Tokens.xaml`); for materials, `DuVayMaterialBackdrop.ApplyToWindow(window, style)` and `ApplyToFlyout(flyout, style)` | `Native` |
| Android (Compose) | argument `style = DuVayStyle.Brand` of `DuVayTheme` | `DuVayStyle.Native` |
| Linux, Avalonia | argument `DuVayStyle` of `DuVayTheme.Apply(app, source, DuVayStyle.Brand)`, called once at start | `Native` |
| Linux, GTK | `duvay::set_style(Style::Brand)` once at start, then `duvay_init()` (`duvay_apply_style()` after a later change); the accent option is `duvay::set_accent_source(AccentSource::Brand)` | `Native` |

### Web details

`brand` is the unskinned baseline (`w-os=""`). `duvay.js` keeps the system name in `w-os-system`,
so setting `native` again restores the skin. `w-style="brand"` written in the page source works the
same way at load. A page that always uses `brand` loads `duvay-brand.css` (the framework and the
baseline, with no OS skin file) and sets `w-style="brand"` itself.
Density (`w-density`) is a size choice, so style does not change it.

## The Linux toolkit is a second option

Style (`native` or `brand`) is not the toolkit. On Linux a developer also chooses the toolkit:
**Avalonia (default)** or **GTK (developer option)**. This is a build choice (which package the
app references), not a runtime value, and it is separate from style. Both toolkits take both styles.

## Token data

`brand` needs a skin with the brand values in every native package. The values already exist:
`tokens/platform/01-web.json` is the brand baseline (fonts, motion, elevation, focus ring, switch,
bar heights). The native emitter (`scripts/tokens-native.mjs`) emits it as `DuVaySkin.Brand` (Swift `DuVaySkin.Brand`, Kotlin `DuVaySkin.Brand`, C# `DuVaySkin.Brand`, Rust `skin::brand`)
next to the platform's skin. No new token file is needed.
The patch is in
`/Volumes/ANVIL/Logs/DUVAY/duvay-style/tokens-native-brand.patch.md`. Since slice S0 every native package has `DuVaySkin.Brand`. The Windows resource file `Tokens.xaml` keeps only the Fluent skin keys.

The Swift, Kotlin and Rust outputs also carry, per skin, the shadows (`DuVayShadowLayer`, the colour is the
theme's shadow colour) and the easing curves (`DuVayEasing`; in Rust `ShadowLayer` and `Easing`). `DuVaySkin.Brand` adds the DuVay corner
radius scale; a platform skin has none, because `native` keeps the platform's own control shape. The
components do not read these values yet. The C# output carries the same values (`DuVayShadowLayer`, `DuVayEasing`).

## State

| Platform | State |
|---|---|
| Web | built (this change) |
| Android | style value, accent rule, `brand` fonts (IBM Plex Sans bundled; IBM Plex Mono only if the device has it) and `brand` motion times built; `DuVayTheme(style = ...)` passes the style to `DuVayTypography` and `DuVayMotion` |
| Apple | built: `DuVayStyle`, `\.duvayStyle`, `.duvayStyle(_:)` (fonts, bar and switch height, motion, no material under `brand`). IBM Plex Sans is bundled (`apple/Sources/DuVay/Fonts`, see `SOURCE.txt`). The components do not read the brand shapes, shadows or easing curves yet. |
| Windows | built: `DuVayStyle`, `DuVayStylePolicy` in DuVay.Core; `DuVayThemeDictionary` (accent, fonts, motion times) and style overloads of `DuVayMaterialBackdrop`. The flyouts that DuVay controls open themselves still use `native` materials. The brand accent follows the Light or Dark theme; a `Palette` that the app sets is used for both. In high contrast the brand accent is never applied. Shapes and elevation have no per-style value yet. |
| GTK | built: `Style`, `AccentSource`, `set_style`; `brand` replaces the libadwaita system accent colours; fonts and motion read from `Style::font_family` and `Style::motion_duration`; the widgets do not apply the font yet. `brand` shape, shadow and motion CSS comes from `Look`, loaded by `duvay_init` |
| Avalonia | built: `DuVayStyle` in `DuVayTheme.Apply`; `brand` uses the brand accent and the brand font (IBM Plex Sans, bundled). `DuVayLook` sets the brand corner radius, overlay shadows and button motion |

Android (`android/duvay-compose/src/main/res/font`) and Avalonia
(`linux-avalonia/DuVay.Avalonia/Fonts`) bundle the same IBM Plex Sans files as Apple,
used under `brand` only. The license travels with each package.

## Shape, elevation and motion in components (Apple and Android)

Each platform has one provider that components ask: `DuVayLook` (Swift and Kotlin).

| Part | `brand` | `native` |
|---|---|---|
| Apple control shape (button, icon button, outlined text field, picker, code box) | brand radius | capsule on iOS, radius 6 on macOS. SwiftUI has no value to read, so these two are fixed here |
| Apple containers (card, list, banner, panel, text area, filled text field) | brand radius scale | the token radius scale (the same numbers) |
| Apple shadow | brand offsets and blur, theme shadow colour | the iOS or macOS skin offsets and blur, system shadow colour |
| Apple animation | brand standard curve and time | SwiftUI `.default` (also new on checkbox, radio, chip and field focus changes) |
| Android shape | brand radius | the Material 3 component default |
| Android card elevation | brand value | the Material 3 default |
| Android easing | brand standard curve | the Compose default curve |

Reduced motion removes the animation under both styles. Not yet styled: the Android bottom sheet,
drawer and date and time pickers, and Material 3 internal animations (switch, ripple).

This section replaces the "components do not read these values yet" notes above, for Apple and Android only.

## Shape, elevation and motion on Linux

| Part | Avalonia `brand` | GTK `brand` |
|---|---|---|
| Control radius | Fluent `ControlCornerRadius` = 4 | DuVay buttons and breadcrumbs, entries, spin buttons, text area = 4. Other buttons keep the theme's radius, so joined button groups stay joined |
| Overlay and card radius | Fluent `OverlayCornerRadius` = 8 | popover and toast 8; card, boxed list and dialog 12 |
| Shadow | flyout, tooltip and context menu: brand medium, theme shadow colour | card and popover: medium; dialog: large. None added in high contrast |
| Motion | the button press uses the brand time and curve | buttons, entries, rows, switches, checks and radios use the brand time and curve |

`native` adds nothing: the Fluent theme (Avalonia) and libadwaita (GTK) values stay.

Reduced motion:

- GTK reads `gtk-enable-animations`. When it is off, the brand motion rule is left out, and GTK
  itself stops CSS animations.
- Avalonia has no reduced motion setting that an app can read. The app passes it:
  `DuVayTheme.Apply(app, source, style, reduceMotion: true)`. It then removes the control
  transitions under both styles. It does not stop transitions inside control templates or
  keyframe animations (for example an indeterminate progress bar). Without the argument,
  motion stays on.
