# Native style per platform

Decision of 2026-12-19 (the President). It sets the toolkit and the look of each native package.

| Platform | Toolkit | Fonts | Materials |
|---|---|---|---|
| macOS, iOS, iPadOS | SwiftUI | the system font | system materials (Liquid Glass where the OS has it) |
| Windows | WinUI 3 | Segoe UI Variable | Mica and Acrylic |
| Android | Jetpack Compose with Material 3 | Roboto or the system font | Material surfaces |
| Linux | Avalonia 12.2.0 with `Avalonia.Themes.Fluent` | Inter (`Avalonia.Fonts.Inter`) | Fluent theme surfaces |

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
- Windows: `DuVayAccentSource.System` (default) or `.Brand`. `DuVayAccentResources.Apply` puts the
  choice into `SystemAccentColor`, which Fluent styles read.
- Linux (Avalonia): same rule, built in the Avalonia package slice.

## Web skins

The five web skins stay for web pages. The `adwaita` skin keeps its name for now; native Linux is no
longer GNOME style, so its web look needs its own decision.
