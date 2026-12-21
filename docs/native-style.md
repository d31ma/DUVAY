# Native style per platform

Decision of 2026-12-19 (the President). It sets the toolkit and the look of each native package.

| Platform | Toolkit | Fonts | Materials |
|---|---|---|---|
| macOS, iOS, iPadOS | SwiftUI | the system font | system materials (Liquid Glass where the OS has it) |
| Windows | WinUI 3 | Segoe UI Variable | Mica and Acrylic |
| Android | Jetpack Compose with Material 3 | Roboto or the system font | Material surfaces |
| Linux | Avalonia 12.2.0 with `Avalonia.Themes.Fluent` (default); GTK4 + libadwaita (option, see below) | Inter (`Avalonia.Fonts.Inter`) | Fluent theme surfaces |

## What stays shared

Colours, spacing, sizes, radii and the type scale come from `tokens/` and are generated into
each package by `bun run tokens:native`.

## What each skin adds

The values that differ per platform (fonts, motion times, bar heights, switch size) come from
`tokens/platform/*.json`. `bun run tokens:native` writes them into a `DuVaySkin` type in the
Swift, Kotlin and C# packages. Native code reads them there and does not copy numbers by hand.

## Accent rule

The same on all five platforms: the accent is the system accent by default. An app may choose the
brand accent instead.

- Apple and Android already follow the system.
- Windows: `DuVayAccentSource.System` (default) or `.Brand`. `DuVayAccent.Override` (in `DuVay.Core`)
  returns the brand fill for Brand and nothing for System. `DuVayAccentResources.Apply` puts it into the
  Light and Dark WinUI theme resources: `SystemAccentColor` (which Fluent styles such as
  `AccentButtonStyle` read) and `DuVayAccentBgBrush`. For System it writes neither, so the Windows accent
  shows. High contrast never gets the brand accent.
- Windows materials: `DuVayMaterials.Choose` (in `DuVay.Core`) picks Mica for windows and Acrylic for
  transient surfaces (`DuVayFlyout`, `DuVayMenuFlyout`). It returns Solid on older Windows, in high
  contrast, in battery saver, or when transparency is off. `DuVayMaterialBackdrop` applies the choice;
  call `DuVayMaterialBackdrop.ApplyToWindow(window)` for each window.
  `DuVayFlyout` and `DuVayMenuFlyout` follow the style of the app's `DuVayThemeDictionary`
  (`DuVayMaterialBackdrop.AppStyle()`): Brand gives them a solid surface, Native gives Acrylic. The style is read
  when the flyout is created, so merge the dictionary before you create flyouts. Without a dictionary the
  style is Native. For one flyout, call `ApplyToFlyout(flyout, style)`.
- Linux (Avalonia): same rule, in `linux-avalonia/`. `DuVayAccentSource.System` reads the system accent
  (`PlatformSettings`) and falls back to the brand fill; `Brand` always uses `accent-bg`. The result is
  written to `SystemAccentColor`, which the Fluent theme reads.

## Windows contrast themes

In a Windows contrast theme, the `HighContrast` dictionary in `Tokens.xaml` holds no DuVay colour. Every
`DuVay...Color` and `DuVay...Brush` there points to a system colour, so the colours that the user chose win,
under both `native` and `brand`. The pairs follow Microsoft's page
[Contrast themes](https://learn.microsoft.com/en-us/windows/apps/design/accessibility/high-contrast-themes).
Use a background role only with its text role from the same row.

| Background role (system colour) | Text or line role (system colour) |
|---|---|
| `surface`, `surface-container-low`, `surface-container`, `surface-container-high`, `surface-raised`, `sidebar`, `toolbar`, `app-bar-frosted`, `video-poster` (`SystemColorWindowColor`) | `text`, `text-subtle`, `text-very-subtle`, `text-muted`, `divider`, `border`, `outline`, `secondary` (`SystemColorWindowTextColor`) |
| `primary-container`, `primary-muted` (`SystemColorWindowColor`) | `on-primary-container` (`SystemColorWindowTextColor`) |
| `secondary-container`, `tertiary-container`, `error-container`, `success-container`, `info-container`, `warning-container`, `scrim` (`SystemColorWindowColor`) | the `on-` role of the same name (`SystemColorWindowTextColor`) |
| `primary`, `accent`, `accent-bg`, `selected`, `hover`, `highlight-color` (`SystemColorHighlightColor`) | `on-primary`, `on-accent`, `selected-text`, `on-hover`, `on-highlight-color` (`SystemColorHighlightTextColor`) |
| `error`, `success`, `info`, `warning` (`SystemColorWindowTextColor`) | `on-error`, `on-success`, `on-info`, `on-warning` (`SystemColorWindowColor`) |
| `inverse-surface` (`SystemColorWindowTextColor`) | `inverse-on-surface`, `inverse-primary` (`SystemColorWindowColor`) |

- `shadow-color` takes `SystemColorWindowColor`, so DuVay shadows do not show.
- `primary` and `accent` are fill and line colours here. For text on a surface, use the `text` role, or
  the highlight colour sits on the window colour, which is not one of Microsoft's pairs.
- `hover` and `highlight-color` are highlight fills in a contrast theme. Put `DuVayOnHoverBrush` on
  `DuVayHoverBrush` and `DuVayOnHighlightColorBrush` on `DuVayHighlightColorBrush`, in every theme. Text in
  another brush on these fills is not one of Microsoft's pairs.
- DuVay controls keep the WinUI control styles. Their hover, pressed and selected states come from WinUI's
  own contrast theme resources.
- Code: `DuVayPalette.HighContrast` reads the Windows system colours (`GetSysColor`) on each call. It does
  not send a change event, so read it again when the theme changes. Outside Windows it returns
  `FixedHighContrast`.
- `HighContrastAdjustment`: DuVay does not set it. The setting belongs to the whole app, and Microsoft's
  page says to set it to `None` when the app's own colours are correct. DuVay cannot know that. An app that
  uses only system colours in a contrast theme should set `Application.HighContrastAdjustment` to
  `ApplicationHighContrastAdjustment.None`.
- The status roles (`error`, `success`, `info`, `warning`) are also used as text on a surface. So they take
  the window text colour, and their `on-` roles take the window colour.
- DuVay has no role for a button face, a disabled control or a link. So the button, gray text and hotlight
  system colours are not used here.
- A new DuVay colour role must be added to this mapping in `scripts/tokens-native.mjs`. Without it,
  `bun run tokens:native` fails.

## Android (Jetpack Compose)

- Controls are Material 3 widgets. `DuVayTheme` feeds them DuVay tokens: the palette maps to the
  Material colour scheme, spacing, radii and sizes come from `DuVayTokens`, and fonts, motion times
  and bar heights come from `DuVaySkin.Material` (`DuVayTypography`, `DuVayMotion`, the top and
  navigation bar heights).
- Accent: `DuVayAccentSource.System` (default) uses Material You dynamic colour on Android 12
  (API 31) and later. Below that, and for `DuVayAccentSource.Brand`, the DuVay palette is used.
  High contrast always uses the DuVay palette, because dynamic colour has no high contrast form.
  The rule is `DuVayAccentPolicy.useDynamic`.
- Surfaces: with dynamic colour only the accent roles come from the system. The window, the card
  and the other surface levels, their text and their outlines still come from the DuVay tokens
  (`DuVaySurfaceScheme.apply`).
- Contrast: `DuVayTheme` with `Theme.AUTO` or `Theme.LIGHT` uses the high contrast tokens when the
  system setting "High contrast text" (`high_text_contrast_enabled`) is on. The tokens have no dark
  high contrast palette, so a dark theme keeps the dark palette. The rule is `DuVayContrastPolicy.resolve`.
  The setting is read each time `DuVayTheme` is composed; it sends no change event.
- Screen size: `DuVayWindowClass.fromWidthDp` gives Compact (under 600 dp), Medium (600 dp) or
  Expanded (840 dp), the Material window size classes. Only Compact uses the bottom navigation bar;
  an app uses a navigation rail on Medium and Expanded (tablets, unfolded foldables).
- Build: the Android project has no Gradle wrapper. Use Gradle 8.x on JDK 17 to 22 (checked with
  JDK 22). JDK 25 fails with this Gradle and Kotlin 2.1, so set `JAVA_HOME` to a JDK 22 before
  `gradle :duvay-core:test :duvay-compose:testDebugUnitTest`.

## Apple (SwiftUI)

- Bars (`DuVayNavigationBar`, `DuVayToolbar`), sheets (`DuVaySheet`, `duvayBottomSheet`) and popovers
  (`duvayPopover`) draw their background with `duvaySurface(_:)`. It picks Liquid Glass on iOS 26 and
  macOS 26 or later, and the system `Material` (bar, regular, thick) on iOS 17 and macOS 14.
- Reduce Transparency and Increase Contrast give a solid palette colour instead. The choice is the
  pure function `DuVayMaterialPolicy.resolve`, which has its own tests.
- Menus, the tab bar and the sidebar (`NavigationSplitView`) use the system's own materials. On iPad
  the sidebar and the size classes come from `NavigationSplitView`. On macOS the sidebar width is
  `DuVaySkin.Macos.sidebarWidth`.
- Bar height, switch track height and motion time are read from `DuVaySkin` through `DuVaySkinMetrics`.
  Reduce Motion gives a zero duration.
- In `native` style the filled button, icon button, chip, checkbox, radio, step dots and the focus ring use the
  system accent (`DuVayPaletteAccent.accentBg`). `brand` style keeps the brand accent.
- Increase Contrast (`colorSchemeContrast`) in a light appearance switches to the high contrast palette from
  the tokens. The tokens have no dark high contrast palette, so a dark appearance keeps the dark palette.
  `duvayContrast(_:)` sets the contrast by hand, for previews and tests.

- Avalonia: in native style the filled button follows the system accent like the other controls. The window
  uses the `surface` token, and `.duvay-card` uses `surface-container-high` with the `border` token as edge.

## Web skins

The five web skins stay for web pages. The `adwaita` skin and `w-os="linux"` keep their name and look (hub decision, 2026-12-19); the default native Linux style is no
longer GNOME style, so its web look needs its own decision.

## Linux packages

On Linux the developer chooses the toolkit (the President, 2026-12-19: "keep GTK as a developer option"):

| Option | Package to depend on | Style |
|---|---|---|
| Avalonia (default, the decided style) | `linux-avalonia/` (the `DuVay.Avalonia` project) | Fluent theme, Inter |
| GTK (option) | `linux/` (Rust crate, GTK4 + libadwaita) | GNOME look |

Known effect, GTK: with the GL renderer on software GL (Xvfb, llvmpipe, no DRI3) a thin grey band can show at
the bottom of a brand card shadow. It is a renderer effect, not DuVay's CSS: it is gone with
`GSK_RENDERER=cairo`, and a plain one-layer shadow shows it too. Nothing in DuVay changes for it.

GTK: an app must not set `gtk-theme-name`. libadwaita sets it to `Adwaita-empty`; another value loads GTK's
classic Adwaita theme over libadwaita, and buttons and switches then draw in its blue instead of the DuVay
accent. To test GTK high contrast without a desktop, start the app with `ADW_DEBUG_HIGH_CONTRAST=1`.

A developer picks one by depending on that package. The two are not mixed in one app. GTK is not retired:
`linux/` stays as the second named option, and its code is not changed by the Avalonia work.

## Avalonia package (`linux-avalonia/`)

- `DuVay.Avalonia.Core`: tokens (the generated `DuVayTokens.cs`, linked) and the accent choice. No UI.
- `DuVay.Avalonia`: `Tokens.axaml` (generated), `DuVayStyles.axaml` and `DuVayTheme.Apply(app, source, style)` (`style` is `DuVayStyle.Native` by default: Fluent theme and Inter; `Brand` uses the `DuVaySkin.Brand` font and always the brand accent).
- High contrast: request the `DuVayTheme.HighContrast` variant. It inherits the Light control styles. Its
  colours are fixed, with text at 7:1 or more (a test checks the pairs). Avalonia 12.2.0 on Linux reads only
  the colour scheme and the accent from the desktop portal
  ([DBusPlatformSettings](https://github.com/AvaloniaUI/Avalonia/blob/12.2.0/src/Avalonia.FreeDesktop/DBusPlatformSettings.cs)),
  so it reports no contrast preference and no system window or text colours. The app chooses the variant.
  On Windows, `DuVayTheme.Apply` replaces the `HighContrast` variant with the system colours
  (`DuVayPalette.HighContrast`, the same `GetSysColor` read as in WinUI). It is read once, when `Apply`
  runs. Call `DuVayTheme.ApplyHighContrast(app, DuVayPalette.HighContrast)` again after a theme change.
  The fixed colours stay for Linux and macOS.
  On Windows with a contrast theme on, `Apply` also selects the contrast variant, so the app follows the
  contrast theme without a request. A dark window colour selects `DuVayTheme.HighContrastDark`, which
  inherits the Dark control styles, so Fluent's own text is light on the dark window. A light window
  colour selects `HighContrast` (Light). `DuVayTheme.HighContrastFor(palette)` makes the same choice by hand.
  Checked on a real Windows contrast theme (duvay-look3).
- Test with `dotnet test linux-avalonia/DuVay.Avalonia.Core.Tests` and `dotnet test linux-avalonia/DuVay.Avalonia.Tests` (headless render, .NET 10).
