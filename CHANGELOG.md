# Changelog

## Unreleased

### Added

- The Android gallery app shows all 46 components of the Compose library, grouped on separate
  screens. Each component has its spec name as a visible label (DUVAY-36).

### Documentation

- Nine component pages (barline, trendline, the four calendar views, the two expansion panel parts
  and the virtual scroll item) now show a CSS-class example beside the web-component one, and a
  test keeps every component page showing both (DUVAY-39).
- The API reference lists the events and named slots that were missing from it, and a test fails
  when the reference and the component source differ (DUVAY-40).

### Fixed

- On a touch screen, calendar controls take a touch over a larger area and nothing drawn changes. The
  month arrows of the date picker and of `<w-calendar>`, and the day numbers of `<w-calendar>`, take 44
  by 44 px (41 px high under a day that is full of events). A date picker day takes the empty space
  around it (DUVAY-141).
- On a touch screen the rows of days in the date picker stand 6 px further apart, so a day takes a touch
  over 44 px in height and the picker grows by 6 px for each week row (30 px in a five-week month). With a
  mouse nothing changes. Known limit: a day takes less than 44 px in width on phones narrower than 390 px,
  and when week numbers show (DUVAY-178).
- SDK: one test page server now serves a whole test run. It reads each file once and answers
  from memory, and it loads the test page once before the first test. Before, it read about 250
  files again for every test page, so `check` was slow on a slow or network disk. A file you
  change is read again (DUVAY-177).
- SDK: `copy` no longer writes `Attributes: none` into the spec files, without an error, when
  loading the components takes more than 30 seconds. It now waits up to 10 minutes. If the
  components still cannot be loaded, it stops with the reason and copies nothing.
- SDK: one command reads each file of the DuVay source once and computes its checksum once.
  `copy` read the whole source twice and most components a third time, which is slow on a
  network disk.
- The buttons of a vertical button group or toggle are all as wide as the widest label
  (DUVAY-169).
- A thin line shows between neighbouring filled buttons of a `<w-btn-group>` or
  `<w-btn-toggle>` (DUVAY-169).
- In right-to-left text a horizontal button group or toggle rounds only its outer ends and
  joins its buttons with one border (DUVAY-169).
- `<w-data-table-footer>` writes its range with a dash of the same kind as `<w-data-table>`:
  "1–10 of 42". Code that reads the old text with a hyphen needs the new one (DUVAY-170).
- With reduced motion on, a theme change reaches the whole page at once. Before, text deep in the
  page kept its old colour for one frame per level. An element that declares its own transition
  still fires `transitionend` (DUVAY-168).
- `<w-btn-group>` and `<w-btn-toggle>` join their buttons with one border, and a vertical group has
  rounded top and bottom ends (DUVAY-163).
- Web: a capture-phase `submit` listener on `<w-form>` got two events for one press. It now gets
  the `<w-form>` event only (DUVAY-159).
- Web: `<w-form>` now does as a plain form does in two rare cases. A hand-made `submit` event never
  sends the form, and one that does not bubble gets no `<w-form>` event. A listener on the inner
  `<form>` that stops propagation keeps the press from `<w-form>`, so the browser's own send goes
  ahead unless that listener also calls `preventDefault()` (DUVAY-160).
- Spacing classes such as `px-0`, `pa-8` and `mx-0` now change `<w-container>` (DUVAY-153).
- The docs site build keeps one checked copy of its pinned tool per user, so a fresh worktree no
  longer downloads it again. `DUVAY_TOOL_DIR` names the folder (DUVAY-154).
- Web: one press of a submit button now calls a `submit` listener on `<w-form>` once. A listener
  added before the form had rendered got the browser's event too, so a sign-up could be sent twice.
  A listener on the inner `<form>` still gets the browser's event. Calling `preventDefault()` on the
  `<w-form>` event now stops a send to the inner form's `action` (DUVAY-152).
- A data table footer that does not fit its box moves the range and the arrows together to a second
  line, on any screen width. A hand-written footer does the same when the two are inside
  `<div class="w-data-table-paging">` (DUVAY-151, DUVAY-165).
- `<w-date-picker-header header="...">` shows its text once, and content given to it replaces that text
  (DUVAY-150).
- `<w-btn-group divided>` draws the line between its buttons again, in both directions (DUVAY-149).
- Android: `DuVaySlider`, `DuVayLinearProgress` and `DuVayCircularProgress` take an optional
  `label`, the name a screen reader reads with the value or the busy state. A loading
  `DuVayButton` says "Busy" and its spinner is no longer a separate item. `DuVayAvatar` is read as
  an image with the person's name; it is hidden when it has no name or when the new `decorative`
  parameter is set (DUVAY-36).
- Android: the smallest touch target is now 48 dp. `DuVayTokens.touchMin` is 48 in the Android
  package only (the other native packages keep 44), each star of an interactive `DuVayRating` is a
  48 dp target and many stars wrap to a new line, and the `DuVayOTPField` boxes narrow to fit a
  small screen. One control stays smaller: the AM and PM buttons inside Material's time picker are
  40 dp high (DUVAY-36).
- Android: the label and the control of `DuVayCheckbox`, `DuVaySwitch` and each `DuVayRadioGroup`
  option are one screen-reader node, with the label as its name and the state. A tap on the label
  now changes the control too, and the press highlight covers the whole row (DUVAY-36).
- Android: a screen reader reads the breadcrumbs, pagination, toolbar and number field as groups,
  and the stepper as one item with the current step. The stars of a clickable rating have the names
  "Rate 1 of 5" to "Rate 5 of 5" (DUVAY-36).
- Code that writes `translate` on a `w-locale-provider`, the browser's own boolean property, no
  longer replaces its `translate()` method. The write sets the `translate` attribute, as on any
  element (DUVAY-45).
- A `w-highlight` no longer breaks the components around it: `w-tooltip` wraps it, `w-table` labels
  its rows, and `w-dialog` and `w-overlay` give focus back to it. Its `matches` property hides
  `Element.matches()`, so those components call the browser's method directly (DUVAY-45).

### Changed behaviour

- On a touch screen, buttons, fields, tabs and menu rows in the Android skin are at least
  48 px high, and the larger sizes stay as they were. The other skins keep 44 px. At 200% text,
  the bottom navigation label and the date picker title wrap instead of being cut. Calendar
  days, date picker days, clock numbers and two slider tracks are still smaller than 48 px
  (DUVAY-36).
- `w-data-table-group-header-row` draws a table row with a band, a heading weight and a line above
  and below. The group rows of `w-data-table-rows group-by` look the same (DUVAY-107).
- Separate expansion panels show their bottom border, joined panels keep the line between them, and
  the first hour label of the calendar time views is fully visible (DUVAY-109).
- `border` on `w-file-input`, `w-color-input` and `w-otp` draws on the control, not as a box around
  the element. Focus and error keep their colours (DUVAY-108).
- A new `value` on `w-item-group` or `w-slide-group` updates the selection and draws nothing again,
  so a framework that holds the drawn slot does not lose the items (DUVAY-106).
- `border` on `w-btn`, `w-icon-btn`, the text fields and `w-avatar-group` draws on the control, not
  as a box around the element (DUVAY-101).
- `w-calendar-daily`, `-weekly`, `-monthly` and `-category` draw that view of the calendar;
  `w-barline` and `w-trendline` draw a sparkline; `w-color-picker-preview`, `w-slider-thumb` and
  `w-slider-track` draw a swatch, a handle and a bar (DUVAY-101).
- The dialog top and bottom, fab and expand transitions move (DUVAY-101).
- `w-expansion-panel-title` in a panel's `title` slot and `w-expansion-panel-text` in a panel add no
  second button or body. Set `expand-icon` on the panel, not on the title (DUVAY-101).
- A `w-virtual-scroll` without `items` shows the rows written in it (DUVAY-101).
- An indeterminate `w-progress-circular` or `w-progress-linear` shows no percentage. A `label` or a
  set `value-format` still shows (DUVAY-98).
- `border` draws one border. Components that have their own box (`w-list`, `w-app-bar`, `w-card` and
  nine others) no longer put `w-border` on the element around it. `border` on `w-app-bar` and
  `w-navigation-drawer` now draws all four sides of that box; `floating` still removes them
  (DUVAY-99).
- `duvay-sdk copy` names the tags that begin with the same name and that it did not copy, such as
  `w-card-title` (DUVAY-102).
- `w-pie-segment` draws a ring by default, reads `inner-cut`, and starts at the top. `rotate` turns
  the start and no longer changes the arc length (DUVAY-95).
- `w-pie` without `inner-cut`, or with `inner-cut="0"`, draws a full pie. Before, it drew nothing.
  Its default slices now match their values (DUVAY-95).
- A table header word is not broken in the middle, also when the page allows that. A narrow table
  scrolls sideways instead (DUVAY-89).
- `w-dropdown-menu` stays closed after an outside click while a hover open is waiting, and one
  `mouseleave` starts one close timer (DUVAY-94, DUVAY-90).
- A disabled `w-btn`, `w-icon-btn` or `w-app-bar-nav-icon` is dimmed once, like a disabled
  `<button class="w-btn">`. Before, it was dimmed twice and looked fainter (DUVAY-81).
- `w-number-input` is a `spinbutton`, not a text box, to assistive technology and to tests that
  find it by role. It reports `aria-valuenow`, and `min` and `max` when they are set (DUVAY-79).
- `w-date-picker` sends `change` only when a day is chosen. A move to another month, year or view
  now sends `update:view` (DUVAY-69).
- The row control of `w-data-table` is named `Select row: <first cell>`, not `Select row` (DUVAY-65).
- `w-card-title` and `w-card-subtitle` wrap long text. They no longer cut it with an ellipsis
  (DUVAY-57).

### Fixes from applications that moved to DuVay

- A project that ignores `release/` folders now commits the whole copy: `sdk/.gitignore` keeps
  `sdk/release/` (DUVAY-80). Copy the dot file with `sdk/`, then run `duvay-sdk pin`.
- `w-data-table` keeps two or more expanded rows without `item-value`, and groups whose value
  holds a comma. `expanded` and `opened` are written as a JSON array then (DUVAY-82).
- `w-otp` no longer lets the native `change` of its boxes through, and the boxes shrink (DUVAY-75).
- `w-btn` and `w-fab` link `mailto:` and `tel:`, and warn when they drop an `href` (DUVAY-59). The
  runtime exports `wSafeLinkUrl`.
- `w-number-input` empties when `value` is removed (DUVAY-63).
- `w-data-table`: the footer wraps on a phone, rows can be chosen in the stacked layout, and a
  sortable heading follows `align` (DUVAY-64, 71, 73).
- `w-date-input` has an accessible name (DUVAY-72).
- A closed navigation drawer casts no shadow and is hidden (DUVAY-60).
- `w-text-field` shows one focus ring, and the `w-textarea` label stays in place (DUVAY-67, 68, 74).
- `duvay-sdk check` run by Node.js says that it needs Bun (DUVAY-66).

- `w-data-table` without `item-value` keeps the chosen rows (DUVAY-76). `selected` is written as a
  JSON array when a row identity holds a comma or starts with `[`.
- `w-text-field` and `w-textarea` draw `variant="solo-filled"` and `"solo-inverted"` as raised
  boxes; before, they had no style rules (DUVAY-77).
- A `w-menu` with `open-delay` stays closed after it is dismissed; a pending hover open no longer
  opens it again (DUVAY-53).
- `sdk/NEEDS.md` names no application (DUVAY-78). The source checksum changes, so a project that
  takes these files must run `duvay-sdk pin` again.

### Security

- A value in data or in an attribute can no longer add style declarations or load a file where a
  component writes it into a `style` attribute (DUVAY-62). A value that holds `;`, `{`, `}`, `!`,
  a backslash, a CSS comment or `url(` is ignored. The runtime exports `wCssValue` for your own
  components.
- A value from an attribute or property can no longer add HTML or script to these components:
  `w-app-bar-title`, `w-aspect-ratio`, `w-avatar`, `w-badge`, `w-banner`, `w-calendar`, `w-empty`,
  `w-file-input`, `w-file-upload`, `w-file-upload-dropzone`, `w-footer`, `w-icon`, `w-icon-btn`,
  `w-img`, `w-infinite-scroll`, `w-list-item`, `w-pagination`, `w-skeleton`, `w-snackbar`,
  `w-sparkline`, `w-speed-dial`, `w-system-bar`, `w-text-field` (also `w-textarea` and
  `w-mask-input`), `w-timeline` and `w-timeline-item`. The value is now written as text.
  Values that hold only normal characters show as before. A value can still add a style
  declaration on many of these attributes; this change does not close that.
- The `icon` attribute of `w-file-upload` and `w-file-upload-dropzone` is now text. Markup in it
  shows as written and is no longer read as HTML.

### Fixes

- `w-navigation-drawer` (`width`, `rail-width`, `color`, `order`, `elevation`),
  `w-bottom-navigation` (`color`, `bg-color`, `height`, `order`, `elevation`, `density`) and
  `w-bottom-nav-item` (`color`) can no longer add markup or extra style declarations. A value
  that is not a token name, a CSS size or a whole number (as the attribute needs) is now ignored.
- `w-app-bar`: a size with a CSS comment after a line break is now ignored. With `image`, it could
  add a style declaration.
- `image` on `w-toolbar` and `w-navigation-drawer`, and `lazy-src` on `w-img` and
  `w-carousel-item`, can no longer add style declarations. The whole value is read as one image
  address. An address with spaces, parentheses or quotes now shows. A value that was written to
  add CSS after the address, such as a second background layer, no longer does so.
- `w-app-bar`: `color`, `bg-color`, `height`, `extension-height`, `image`, `order` and `rounded`
  can no longer add markup or extra style declarations. A value that is not a token name, a CSS
  size or a whole number (as the attribute needs) is now ignored.
- `w-date-input` reads a typed range of ISO dates.
- `w-defaults-provider` applies defaults to `w-highlight`.
- `w-autocomplete`: `value` is `''`, not `null`, after the attribute is removed.
- `w-*-transition`: `toggle()` resolves to a flat list of elements, like `enter()` and `leave()`.
- `w-tabs`: an item with no value and no text takes its index as value.
- `w-hotkey` and `w-flip-mode="rotate"` no longer throw without `navigator` or items.

### Upgrade notes (SDK types)

The SDK now ships type declarations. Nothing changes when the page runs. A project that type
checks its components (`checkJs`) now gets real types instead of `any`, so it can see new errors:

- `this._q(selector)` can be `null`: write `this._q('button')?.…`.
- `this._dataAttr(name)` is `unknown`: pass it through `wValueList`, `wNumberList` or `wParseRecords`.
- Only the `WElement` members that components use are declared; its internal drawing members are not.
- Delete your own declaration of `WElement`, if you wrote one.
- Run `duvay-sdk pin` after you move the DuVay source, as for any update.

### Types for `src/` and the SDK tool

- A component that `duvay-sdk copy` writes now passes a strict type check. The copied test file
  does not yet pass one. Run `duvay-sdk update` after you move the DuVay source to get the new types.
- `bun run typecheck` also checks `src/`, `sdk/core.js`, `sdk/testing.js` and the SDK tool code
  (`tsconfig.check.json`). The YCKR copy `sdk/release/release-version.mjs` is read through its
  `release-version.d.mts`.
- `WElement` now declares the optional `disconnectedCallback`.
- Only type comments changed in `src/`. No behaviour changed.

### Added

- SDK types: `sdk/runtime.d.ts`, `sdk/transition.d.ts`, `sdk/testing.d.ts` and `sdk/core.d.ts`.
  `bun run typecheck` checks them in a new user project, and `bun run verify` runs that check.
  The test that `duvay-sdk new` writes, and the examples in `sdk/AGENTS.md`, now pass a strict check.
- Layout utilities: `ga-half`, `ga-1-half`, `mt-half`, `flex-wrap-reverse`, `w-flex-rest`,
  `w-flex-basis-10`, `-12`, `-14`, `-16`, `-18`, `w-grid-cols-1`, `w-col-span-full`,
  `align-content-center`, `w-justify-items-center`, `w-place-items-center`, `w-align-middle`,
  `w-width-px`, `w-h-7`, `w-min-w-13`, `w-min-h-13`, `w-min-h-screen`.
- More layout utilities: `w-grid-cols-4`, `w-grid-auto-cols-1`, `w-grid-flow-column`, `w-col-start-2`,
  `w-col-start-3`, `w-row-start-1`, `w-row-start-2`, `w-flex-basis-full`, `align-content-start`,
  `w-justify-items-start`, `w-justify-self-start`, `w-text-break-all`, `w-list-none`, `w-list-decimal`,
  `w-invisible`, `w-overscroll-contain`, `w-z-sticky`, `w-z-overlay`, `inset-x-0`, `w-min-h-full`.
- Display from a screen width: `d-sm-none`, `d-sm-block`, `d-sm-flex` (600px and wider), `d-md-none`,
  `d-md-block`, `d-md-flex` (960px and wider). Also `justify-start`.

### Fixed

- `w-dialog`, `w-overlay` and `w-bottom-sheet` keep the user's place when the control that
  opened them is gone on close: focus goes to the element with the same id, else to the first
  control left near where it was, not to `<body>`.
- Avalonia on Windows in a contrast theme: `DuVayTheme.Apply` now selects the contrast variant when the system
  asks for high contrast, so the app uses the colours the user chose. Before, the app kept the normal Light or
  Dark colours. A dark contrast theme selects the new `DuVayTheme.HighContrastDark` (inherits Dark); before, the
  only contrast variant inherited Light, which gave black text on a dark window. New
  `DuVayTheme.HighContrastFor(palette)` and `DuVayContrast.IsDark`.

### Changed

- Windows: `DuVayFlyout` and `DuVayMenuFlyout` follow the style of the app's `DuVayThemeDictionary`
  (Brand: solid surface; Native: Acrylic). Before, they were always Native. New `DuVayMaterialBackdrop.AppStyle()`.
- Avalonia on Windows: the `HighContrast` variant now holds the system contrast colours, as
  `DuVayPalette.HighContrast` does. New `DuVayTheme.ApplyHighContrast`. Linux and macOS keep the fixed colours.
- Workflows: `ci.yml` and `publish.yml` install rustfmt for `bun run verify`. The release notes start from the
  previous tag chosen by date (`sdk/release/previous-tag.mjs`); the unreal tag `v26.24.12` is skipped.
- Linux (GTK): `linux/resources/tokens.css` had a header comment that closed too early. GTK then dropped
  the whole file, so no `@duvay_*` colour was defined. The colours load now. The `text-field` snapshot no
  longer records the inside of `AdwEntryRow`, which changes between libadwaita versions.
- Windows contrast themes: hover and marker fills use the highlight colour, with new `DuVayOnHoverBrush` and
  `DuVayOnHighlightColorBrush` for their text. `DuVayPalette.HighContrast` reads the system colours on
  Windows; the fixed colours are now `FixedHighContrast`. `DuVayPalette` is a record.
- Avalonia: the `HighContrast` variant inherits Light, not Dark.
- Release versions are now `YY.MM.WW.DD` (year, month, week of the month,
  weekday, all UTC), and `package.json` holds `YY.MM.WWDD`. Older releases keep
  their `YY.WW.DD` tags and URLs. Versions are ordered by date, so `latest/`
  moves to `26.12.03.07` from `26.46.03`. The SDK records the release name
  (`YY.MM.WW.DD`) in a project's pin.
- Linux: Avalonia and GTK now read the corner radius, shadow and motion from the
  style (`DuVayLook` in Avalonia, `Look` in GTK). `brand` draws the DuVay values.
  `native` keeps the theme's values. Avalonia apps can pass `reduceMotion` to
  `DuVayTheme.Apply`. See `docs/style-option.md`.
- Windows accessibility: in a contrast theme, every DuVay colour and brush in `Tokens.xaml` is now the
  system colour of the user's theme, not a fixed DuVay colour. Light and Dark are unchanged. See the table
  in `docs/native-style.md`.
- Apple and Android components now read shape, elevation and motion from the style
  (`DuVayLook`). `brand` draws the DuVay values. `native` uses the platform's own
  control shape, shadow and curve. See `docs/style-option.md`.
- `bun run verify` also checks that the Linux GTK crate is formatted
  (`cargo fmt --check`), so it now needs cargo and rustfmt. The token build
  writes `linux/src/tokens.rs` already formatted.

### Added

- Android and Avalonia: the `brand` style now ships its font. Both packages bundle
  IBM Plex Sans 1.3.6 (Regular, Medium, SemiBold, Bold) under the SIL Open Font
  License 1.1, with the license text. It adds 582,496 bytes of fonts and 4,456
  bytes of license to each package (uncompressed). `native` does not use them.
  No IBM Plex Mono.

- Tokens: the Swift, Kotlin and Rust outputs now carry shape, elevation and motion per
  skin. `DuVaySkin.Brand` has the corner radius scale, the shadows and the easing
  curves of DuVay; the platform skins have their own shadows and easing curves.
  New types: `DuVayShadowLayer` and `DuVayEasing`. The components do not read
  these values yet.

- Apple: the `brand` style now ships its font. The `DuVay` target bundles IBM
  Plex Sans 1.3.6 (Regular, Medium, SemiBold, Bold) under the SIL Open Font
  License 1.1, and registers it for the process the first time `brand` text is
  drawn. It adds 582,496 bytes of fonts and 4,456 bytes of license to the
  package. `native` does not load them. No IBM Plex Mono.

- Apple: style option. `DuVayStyle` (`native` default, `brand`), the environment
  value `\.duvayStyle` and the modifier `.duvayStyle(_:)`. Under `brand` the accent
  is always the brand accent, fonts, bar height, switch height and motion come from
  `DuVaySkin.Brand`, and no system material or glass is used. Under `native` the
  accent option (`.system`, `.brand`) still works.

- Android: `DuVayTypography` and `DuVayMotion` now take the style. `brand` uses the IBM Plex fonts (system font if not installed) and the brand motion times (120/180/260 ms); `native` keeps Roboto and the Material times. `DuVayTheme(style = ...)` passes the style on. `DuVayMotion` is now a class: read it with `LocalDuVayMotion.current`.

- Docs site: a Style option page at `/docs/style-option` that explains `native` and
  `brand`, with a live switch that calls `WStyle.set`. It is in the sidebar and
  the search index. Checks: `tests/components/style-option-docs.spec.js`.

- C# tokens (Windows and Avalonia): every skin now carries shadows and easing curves, and `DuVaySkin.Brand` adds the corner radius scale. Components do not read them yet.

- Windows accessibility: the brand accent no longer replaces the high-contrast accent (`DuVayThemeDictionary` and `DuVayAccentResources.Apply`). It is now written per theme, for Light and Dark only, and `DuVayThemeDictionary` follows the theme unless `Palette` is set.

- Windows: style option `Native` (default) or `Brand`. `DuVayStylePolicy` and `DuVayStyle` in DuVay.Core pick accent, material, fonts and motion: Brand uses the brand accent (the accent option is ignored), the Brand fonts and motion, and never Mica or Acrylic. Set it on `DuVayThemeDictionary.DuVayStyle` and pass it to `DuVayMaterialBackdrop`. Flyouts opened by DuVay controls still use the native materials.

### Breaking

- `progress.js` (and so `progress-linear.js` and `progress-circular.js`) no
  longer loads `file-input.js`. A build that imports single component files and
  uses `<w-file-input>` without importing `file-input.js` must add that import.
  `duvay-wc.js` and `sdk/core.js` register the same tags as before.

### Fixed

- Docs pages `storage-meter`, `send-status` and `sync-status` showed words in braces (`{used}`, `{time}`, `{count}` and so on) as blank; they are escaped now.

### Added

- Linux GTK (developer option): `duvay::Style` (`Native` default, `Brand`), `AccentSource`, `set_style` and
  `set_accent_source`. `Brand` always uses the brand accent and skips the libadwaita system accent colours
  (`duvay_apply_style`, behind `--features gtk`).
- The native token emitter (`bun run tokens:native`) writes a `Brand` skin next to each platform skin
  in the Swift, Kotlin, C# and Rust outputs (from the web baseline), for the style option `brand`.
- Style option for the developer: `native` (default, the platform's own look) or `brand` (the DuVay
  look, the same on every system, brand accent). Web: attribute `w-style` on `<html>`, `WStyle.get/set`
  in `duvay.js`, and the brand-only stylesheet `duvay-brand.css`. Android: `DuVayTheme(style = DuVayStyle.Brand)`
  and `DuVayAccentPolicy.effectiveAccent` (brand forces the brand accent). Brand fonts and motion on native
  packages wait for a small emitter change (`DuVaySkin.Brand`). The rules, the setting on every platform and
  the state are in `docs/style-option.md`.
- Android: `DuVayTheme` now reads fonts from `DuVaySkin.Material` (`DuVayTypography`), the top and
  navigation bar heights and motion times from the skin, and uses the DuVay palette in high
  contrast even with the System accent (before, dynamic colour hid high contrast). New
  `DuVayAccentPolicy` and `DuVayWindowClass` (Compact, Medium, Expanded). The JDK needed for the
  Android build is written in `docs/native-style.md`.
- Apple package: bars, sheets and popovers use system materials (Liquid Glass where the OS has
  it, `Material` on iOS 17 and macOS 14) and a solid colour under Reduce Transparency or Increase
  Contrast. Bar height, switch height and motion time come from `DuVaySkin`. Two stale snapshots
  (selection controls, progress) were re-recorded on macOS 27.
- Windows (WinUI): Mica for windows and Acrylic for flyouts and menus, with a solid fallback in
  high contrast, battery saver, transparency off, and where the material is missing
  (`DuVayMaterialBackdrop`, `DuVayMaterials`). `DuVayAccentResources.Apply` applies the accent source
  to the WinUI resources.
- Avalonia style option: `DuVayStyle` (`Native` default, `Brand`) and `DuVayTheme.Apply(app, source, style)`. `Brand` sets the `DuVaySkin.Brand` font and forces the brand accent; `Native` keeps Inter and both accent choices.
- `linux-avalonia/`: the new Linux package on Avalonia 12.2 with the Fluent theme and Inter.
  `bun run tokens:native` writes `Tokens.axaml` (light, dark, high contrast). `DuVayTheme.Apply`
  adds the theme, the tokens and the styles, and sets the accent (system by default, brand optional).
  First controls: filled and outline Button, TextBox. The GTK `linux/` crate stays as a developer option (Avalonia is the default).
- Native style decision (SwiftUI, WinUI, Jetpack Compose, and Avalonia with the Fluent
  theme and Inter on Linux), written in `docs/native-style.md`. Native token files
  now carry the per-skin values in a `DuVaySkin` type. `DuVay.Core` has an explicit
  Windows accent source (`DuVayAccentSource`: System by default, or Brand).
- An SDK for custom components in `sdk/`: the public runtime `sdk/runtime.js`
  (the DuVay file a custom component imports; `WTransition` has its own entry,
  `sdk/transition.js`), a component template, a test helper (mount,
  accessibility check in light and dark, theme switch) and the `duvay-sdk`
  tool (`new`, `check`, `copy`, `update`, `note`, `pin`). The guide for
  developers and AI agents is `sdk/AGENTS.md`. No component leaves DuVay with
  this.
  The guide also explains how a component takes a list or an object that a
  page framework such as Tac sets as a property, with a tested example.
- Shared overlay, mobile and field helpers moved into `overlay-utils.js`,
  `mobile-utils.js` and `field-utils.js`; the old files re-export them. The
  first copy of `base.js` and `icons.js` on a page now wins, so one page has
  one `WElement` and one icon set.
- Offline states (application request D1): the spec `docs/offline-states.md` for
  `w-sync-status`, `w-send-status`, `w-storage-meter` and the "Needs your
  attention" list pattern on the web and all four native platforms. This
  first slice adds the two helpers they share: `WOfflineText`
  (`src/components/offline-text.js`: time style, byte units, text
  templates) and `WLiveAnnouncer` (`src/components/live-announcer.js`: one
  polite message line per page that groups a burst of changes into one
  announcement), and the conformance suite `spec/fixtures/offline.json`.
- `w-storage-meter` (offline states, slice S3): the space an offline copy
  uses on the device. `value` and `max` in bytes, `label`, `warn-at`
  (default 0.8) and `full-at` (default 0.95). "Almost full" and "Full" are
  shown in words with an icon, not only in colour. It renders
  `role="meter"` with `aria-valuetext` such as "850 MB of 1 GB used,
  Almost full", is not live and takes no focus. Every text can be replaced
  (`value-text`, `warn-text`, `full-text`). Styles in
  `components/storage-meters.css`; docs page `/docs/storage-meter`.
  Each OS skin lays it out like the platform's own storage row: iOS and
  macOS put "X of Y used" beside the label over a taller bar, Android puts
  it under the label over a thin bar, Windows draws a thin bar on a 1px
  rail, and Linux uses a regular-weight row title.
- `w-send-status` (offline states, slice S2): the send state of one message
  or row written on the device, `waiting`, `sending`, `failed` or `sent`,
  with an icon and words, the failure `reason` and an `actions` slot. Rows
  that change to `failed` are announced politely through `WLiveAnnouncer`,
  grouped over 1 second ("20 not sent. Needs your attention.");
  `announce="off"` stops it. Docs page `/docs/send-status` with the "Needs
  your attention" list pattern and a working demo.
- `w-list-item item-role="none"` with a title shows its default content under
  the subtitle, and a list item with an `id` gives its title the id
  `<id>-title`, so a row's buttons can use `aria-describedby` to say what
  they act on.
- `w-sync-status` (offline states, slice S1): a bar or chip that shows
  whether the app is online, syncing, offline or locked, with the time of
  the last sync and the waiting and attention counts. It is hidden when
  online with nothing waiting (`show-online` keeps it), every text can be
  replaced, and its own hidden polite status line announces only state
  changes, one message per 2 seconds. Docs: `/docs/sync-status`.
  Each OS skin follows the platform's own status surface: iOS and Linux
  centre the text like a toolbar status line and an AdwBanner, Android is
  an M3 banner, macOS a lighter status line, Windows a bordered InfoBar.
- Offline states, follow-up from an application's trial of `develop` (all new
  attributes are optional; nothing changes for an app that sets none):
  - `w-sync-status` `state="sending"`: "Sending… · 3 of 4" from the new
    `sent` count and `pending` (`sending-text`, `queue-text` with
    `{current}` and `{total}`).
  - `w-sync-status` `state="sent"`: "Up to date · 4 sent", announced once
    ("Up to date. 4 sent.", `sent-announce-text`), hidden after
    `sent-timeout` ms (default 4000; 0 keeps it). With `attention` it shows
    "Needs your attention: 1 · 3 others sent" (`others-sent-text`) and
    stays. An empty state text such as `online-text=""` leaves the state
    words out.
  - Plural forms for every count text: `<name>-text-zero`, `-one`, `-two`,
    `-few`, `-many`, `-other`, chosen with `Intl.PluralRules` for the
    closest `lang` (then `-other`, then the plain text). On
    `w-sync-status`: pending, attention, queue, sent, others-sent and
    sent-announce; on `w-send-status`: failed-announce. `w-storage-meter`
    has no count texts. `WLiveAnnouncer.tally()` takes a template function.
  - `w-sync-status` `syncing-updated-text` ("Getting changes since
    {time}") and `progress` (0 to 1): a 2 px line along the bottom while
    syncing or sending, still with reduced motion.
  - `w-sync-status` `offline-announce-text` and `locked-announce-text` with
    `{time}`: what is heard can differ from what is seen.
  - `hour-cycle` (`h11`, `h12`, `h23`, `h24`) on `w-sync-status` and
    `w-send-status`; without it the closest `lang` decides.
  - `w-sync-status` keeps one button in `actions` on the line of the text
    on a phone (375 px), on every OS skin; wider actions move under it.
    The bar stays non-interactive: the docs show a "Details" button in
    `actions` for apps that open a sync panel.
  - `WOfflineText`: `textNames`, `queueParts`, `hourCycle` (with vectors in
    `spec/fixtures/offline.json`), `number`, `countText`,
    `pluralAttributes`, and an `hourCycle` argument to `time`.

- `w-bottom-navigation` takes its landmark name from `label`, `aria-label` or
  `aria-labelledby` on the host and puts it on the rendered `<nav>`. The
  default stays "Bottom navigation".
- `w-btn` and `w-icon-btn` forward `aria-keyshortcuts` to the rendered
  `<button>` (or link).
- `w-list` passes a host `aria-label` and `aria-labelledby` to the element
  with role="list" (or role="listbox"), so a list can have an accessible name.
- `return-focus="<id>"` on `w-dialog`, `w-overlay` and `w-bottom-sheet`: the
  element that gets focus on close. Without it, or when no element has that
  id, focus returns to the control that held it on open. (#18)

### Changed

- The progress bar and circle are smaller to load on their own: a bundle with
  only `progress-linear.js` and `progress-circular.js` went from 23.3 KB to
  11.4 KB minified. `wCssLength` moved to `field-utils.js`; `file-input.js`
  still re-exports it.
- Docs site: moved to the Tac contract of current TACHYON (ADR 0052). The
  site no longer builds with `tac.config.js`, `tachyon.json` or a page script
  that builds the page head; current TACHYON refuses all three (`TY1364`).
  - `client/manifest.json` is the only Tac configuration. It is build output:
    `website/scripts/SiteAssets.mjs` writes it from `website/site/manifest.json`
    before every `serve`, `bundle` and `preview`. Page titles and the site
    description are `tac.metadata`; the icon is a manifest icon.
  - The framework and the site's own code ship as five pinned files in
    `/shared/assets/duvay/` (`duvay.min.js`, `duvay-wc.min.js`,
    `duvay-directives.min.js`, `duvay-docs.min.js`, `duvay-docs.min.css`),
    declared in `tac.scripts`/`tac.styles` with their SHA-256 in
    `tac.scriptSources`/`tac.styleSources`. The raw copy of `src/` under
    `client/shared/assets/duvay/` is gone, and `bun run build` no longer
    mirrors `src/` or `dist/` into the website.
  - The site's scripts and stylesheet moved to `website/site/`. The saved theme
    and skin are applied before the first paint by the blocking script
    `client/shared/scripts/SiteDefaults.js` (`tac.blockingScripts`).
  - A Tac page now holds only component tags, so each page's markup moved to
    `client/components/docs/<page>/` (the home page to `site/home`). Page demo
    scripts moved into `website/site/scripts/page-demos.js` and are wired by
    data attributes.
  - Current Tac renders every component on the page, twice at start-up, and
    each render drops what `docs.js` added inside components (demo blocks,
    sidebar, catalog). `docs.js` now runs again after each Tac render
    (`<html data-tachyon-rendered>`) and checks for its own output instead of
    marks on elements that Tac keeps.
  - The `/docs/v-model` redirect page is written after the build by
    `website/scripts/SiteRedirects.mjs` (the `postBundle` hook is gone).
  - `DUVAY_TY=/path/to/ty` runs the site with a local TACHYON binary.
  - The route script budget is 320 KB (Brotli); every route loads 271 KB today.
  - Accessibility findings that the new build checks (`TY1336`) are fixed in
    the demo markup: names for unlabeled inputs, sliders, carousel and window
    dots and calendar time slots, and `role="presentation"` on decorative
    images.
  - The CSS-only gradient sparkline example shows one color: TACHYON does not
    accept SVG `<stop>` in Tac markup yet (`TY1402`).

### Fixed

- A dialog opened by a menu item gives focus back to the menu's button, not to
  the page. The app's click handler drew the dialog while the item still held
  focus, so the dialog remembered the item; the menu then closed and made the
  item inert, and on close focus fell to `<body>` (an application's web-admin People
  menu). `WFocusTarget` now falls back to the button of the menu that holds
  the control, when the control cannot take focus. `w-menu`,
  `w-dropdown-menu` and `w-menubar-item` offer that button through the new
  method `focusReturnTarget()`. The fallback reaches every component that gives
  focus back through `WFocusTarget`: `w-dialog`, `w-overlay` and
  `w-bottom-sheet`, `w-command`, `w-command-palette`, `w-hover-card` and
  `w-menu` itself. A dialog with `return-focus` still goes where it names.
  `w-context-menu` gets no such fallback, because it has no button to go back
  to. A submenu button inside a parent menu that has also closed is not
  handled yet.
- `w-command` and `w-command-palette` leave focus where the app put it. When
  they closed they always sent focus back to the control that held it on open,
  even after the app had moved focus somewhere else; `w-overlay` (and `w-dialog`
  when the open dialog is removed) already left it alone. They now give focus
  back only when it is on `<body>` or still inside the component. This holds
  for every opener, not only menu items.
- A redraw no longer takes a component's own old output for the author's
  content. `w-empty`, `w-empty-state`, `w-skeleton`, `w-skeleton-loader`,
  `w-progress`, `w-progress-linear`, `w-progress-circular`,
  `w-data-table-row`, `w-data-table-headers`, `w-data-iterator`,
  `w-svg-icon`, `w-stepper-actions` and `w-stepper-vertical-actions` drew the
  old output inside the new one: progress bars kept the first percentage and
  doubled, and content inside a loading skeleton was lost.
- Focus goes back to a control, not to the page (DUVAY-12): when a
  component gave focus back to a DuVay wrapper such as `<w-btn>` or
  `<w-icon-btn>`, it focused the wrapper host. The host cannot take focus,
  so focus fell to `<body>` and a keyboard user lost their place (WCAG
  2.4.3). This hit a `w-menu` whose `activator` names a wrapper (Escape,
  Shift+Tab, an item click), and a `return-focus` that names one. Now one
  shared helper, `WFocusTarget` (`src/components/focus-target.js`), picks
  the element itself when it can take focus, else its first tabbable
  descendant, else its nearest tabbable ancestor (a click on the icon
  inside a button). `w-menu`, `w-dialog`, `w-overlay`, `w-bottom-sheet`,
  `w-hover-card`, `w-command` and `w-command-palette` use it.
  `w-hover-card` now wires its trigger after the slotted children are
  ready, so a `<w-btn>` trigger gets the ARIA and the focus, and the
  wrapper span leaves the Tab order.
- Closed menus leave the Tab order (DUVAY-11): a closed `w-menu`,
  `w-dropdown-menu`, `w-menubar-item` or `w-context-menu` kept its items in
  the Tab order and in the accessibility tree, only made see-through
  (WCAG 2.4.3, 2.4.7). Now:
  - closed `.w-menu-content` has `visibility: hidden`. The change waits for
    the fade-out, so the close animation stays. This also covers menus built
    with CSS classes only (`.w-menu.open > .w-menu-content`).
  - the components also set `inert` on the closed surface, so the items
    leave at once, before the fade-out ends.
  - the open rules now match only the menu's own surface (`>`), so a closed
    submenu inside an open menu stays hidden.
  - Tab from an open `w-menu` or `w-dropdown-menu` closes it and goes to the
    next control after the activator; Shift+Tab closes it and returns to
    the activator.
  - Escape inside a `w-menubar-item` menu returns focus to its trigger.
- Accessibility fixes (DUVAY-9):
  - `--w-text-very-subtle` in the light theme is now `#5d6a70` (was
    `#7b878c`, about 3.1:1). It reaches at least 4.65:1 on every surface
    token (surface, containers, sidebar, toolbar, hover, selected). Dark
    (5.37:1) and high-contrast (7.56:1) were already AA and are unchanged.
    The native token files were regenerated.
  - `w-avatar`: a badge with no text (a dot) has `role="img"`, so its
    `aria-label` is allowed (axe aria-prohibited-attr).
  - `w-data-table-headers`, `w-data-table-rows` and `w-data-table-row`:
    their rows have `role="row"`, and when they are not already inside a
    table, the nearest `.w-table-grid` (or the element itself) gets
    `role="table"` (axe aria-required-parent). New helper
    `WTableContext` (`src/components/table-context.js`).
  - `w-table`, `w-data-table` and the docs API tables: a table wrapper that
    scrolls is a focusable, named region (`tabindex="0"`, `role="region"`,
    `aria-label`) while it scrolls, and has no tab stop when the table fits
    (axe scrollable-region-focusable). New helper `WScrollRegion`
    (`src/components/scroll-region.js`).
  - `w-autocomplete` adds its chip `close` listener once, not on every
    render.
  - `w-select`: options have ids, and the combobox points
    `aria-activedescendant` at the active option (WAI-ARIA combobox
    pattern), so screen readers announce the option the arrow keys reach.
  - Docs: the app-bars, aspect-ratios, carousels, images and parallax pages
    use local sample images (`/shared/assets/samples/`) that the site CSP
    allows; no docs page loads images from another host now.
- Focus, caret and typed text are kept when an attribute changes (DUVAY-8).
  Before, every observed attribute re-rendered the element and rebuilt its
  inner control. So when live form validation set `error` (or `hint`,
  `label`, `placeholder`) while the user typed, focus fell to the page, the
  caret was lost, `w-input` dropped the typed text, and an open `w-select`
  lost its focus. This was also in 26.46.03. The fix is in the base class
  (`src/components/base.js`), so it holds for every component:
  - **These attributes are patched in place, keeping the same nodes:**
    `hint`, `error`, `label`, `placeholder`, `messages`, `error-messages`,
    `counter`, `persistent-hint`, `disabled` and `readonly` (as attributes,
    or `messages` / `errorMessages` as properties). The old and new
    templates are compared and only the text, attributes and classes that
    differ are changed on the live nodes (`src/components/render-patch.js`).
    When a row is added or removed (a message line), only that plain-text
    row is inserted or removed. When the control gets a new wrapper (a bare
    `w-input` that gets its first label or error), the new wrapper is built
    and the same control node is moved into it. The element and its inner
    control stay the same nodes, so focus, caret, selection, value, an open
    list and its active option all stay.
  - After a patched `disabled` or `readonly`, `_events()` runs again, because
    many components bind no listeners while disabled. A new helper,
    `src/components/listener-ledger.js`, notes the listeners `_events()`
    adds to inner nodes and skips the ones a node already has, so nothing
    fires twice.
  - **Every other re-render restores the user's state**
    (`src/components/render-state.js`): focus, the caret and selection
    (with its direction), the scroll position, typed values and checked
    states of inputs and textareas, and the active option. A typed value
    is kept only when the new template has the same default value, so a new
    `value` attribute still replaces it. The blur and focus events caused by
    the swap are stopped at the element, so `validate-on="blur"` and page
    listeners do not see a fake blur.
  - A control that becomes `disabled` loses focus, as a native control
    does, and does not get it back when it is enabled again; it stays the
    same node and keeps its value and checked state.
  - `w-list-group-activator` no longer nests its old button inside itself
    when it re-renders, and `w-slide-group` renders `aria-disabled` on its
    group when disabled (both showed up once these elements were patched).
  - No `eval` or inline handlers are added; it works under a strict
    Content Security Policy.
  - Tests: `tests/components/keep-focus.spec.js` covers `w-input`,
    `w-text-field`, `w-textarea`, `w-select`, `w-autocomplete`,
    `w-number-input`, `w-switch` and `w-checkbox` on all six skins in light
    and dark mode, checking after each of three updates that the element and
    its inner control are the same nodes, with the DUVAY-7 repro as a
    regression test and an axe scan after the changes. A second test checks,
    for every registered element, that the patched markup equals a fresh
    render. When Tac replaces the element itself, that part is fixed in
    TACHYON (TAC-RND2).
- Data properties (DUVAY-6): list and object data can now be set as a
  property as well as an attribute. Before, `w-sparkline` and `w-chart` had a
  `values` getter with no setter, so `el.values = [...]` (what Tac's `:values`
  binding does) threw a TypeError and the chart never updated.
  - **Rule:** the property wins over the attribute of the same name. Setting
    the property to `null` or `undefined` clears it, and the attribute counts
    again. Each assignment re-renders, so give a NEW array to update; changes
    made inside an array that was already given are not observed.
  - **`w-sparkline` `values` and `w-chart` `values`:** take an array of
    numbers. Items that are not numbers are ignored with one console warning,
    a value that is not an array or a string shows no data with one warning,
    and nothing throws. An empty array now draws an empty chart instead of
    the sample data. `w-chart`'s `values` getter now returns the numbers
    (an array), like `w-sparkline`'s, instead of the raw attribute string.
  - **Also settable now:** `w-sparkline` `labels`, `gradient`; `items` on
    `w-tabs`, `w-stepper`, `w-breadcrumbs`, `w-command`, `w-select`,
    `w-autocomplete`, `w-virtual-scroll`, `w-file-upload-list` (and its
    `files`), `w-data-table-rows`; `messages` and `errorMessages` on
    `w-input`, `w-text-field`, `w-number-input`, `w-switch`, `w-checkbox`,
    `w-radio-group`, `w-slider`, `w-autocomplete`; `w-messages` `messages`;
    `w-validation` `errorMessages`; `w-snackbar-queue` `messages`;
    `w-locale-provider` `messages` (an object); `filterKeys` on `w-data-table`,
    `w-autocomplete`, `w-treeview`; `opened` on `w-data-table`, `w-list`,
    `w-data-table-rows`; `w-data-table` `expanded`; `headers` on
    `w-data-table-headers`, `w-data-table-row`, `w-data-table-rows`;
    `w-color-picker` `modes`; `w-time-picker-clock` `allowedValues`;
    `w-date-picker` `weekdays`; `w-slider` `tickLabels`.
  - `w-breadcrumbs` no longer fails to render when an item is a string or
    `null`; the item is shown as text.
  - The shared helpers are `_setData`, `_dataAttr` and `_hasData` in
    `WElement` (`src/components/base.js`) and `wNumberProperty` in
    `src/components/utils.js`. Each docs page's API reference has a new
    "Properties" table, generated from the component source
    (`GENERATED_DATA_PROPERTIES`). Tests: `tests/components/data-properties.spec.js`.
- `w-table` stack mode on phones (DUVAY-6): a `<w-table responsive="stack">`,
  or `responsive="auto"` at a narrow width, around a native `<table>` kept
  the wrapper's 560px minimum width, so the stacked rows still scrolled
  sideways on a phone. The wrapper now gets its responsive class around a
  native table too, so stacked rows fit the screen. `responsive="scroll"`
  keeps the 560px minimum width and scrolls inside its wrapper. Tests:
  `tests/components/table-stack.spec.js` (375px and 400px, all 6 skins, axe
  on the tables docs page).
- Accessibility (DUVAY-4a): a `w-fab` no longer puts a second button inside
  its button. When a copy of an already rendered element connects (a saved
  `outerHTML`, `cloneNode`, a server snapshot), every DuVay element now
  takes its authored content from the copy's slots and drops the old render.
  Before, the old `<button>` went into the new one's slot, and axe reported
  `nested-interactive` on every fab of `/docs/floating-action-buttons`. The
  docs "Show code" view also showed rendered internals for 298 of the 567
  web-component demos whose slots are empty; it now shows the authored tag.
- Accessibility (DUVAY-4b): `w-timeline-item`'s time label now passes WCAG
  AA contrast. It used `--w-text-very-subtle` (about 3.5:1 in the light
  theme); the new token `--w-timeline-opposite-color` defaults to
  `--w-text-subtle`, which `tokens-check` gates at 4.5:1 in every theme.
  The nested listitems axe found on `/docs/timelines` came from the copied
  render fixed in DUVAY-4a; a copied timeline now keeps one listitem per item.
- Docs site (DUVAY-4c): the sidebar subheads and notes, the API table
  headers, the "On this page" title, the pager labels, the demo code labels
  and the search group labels now pass WCAG AA contrast. They share the new
  site token `--docs-label-text` (`--w-text-subtle`) instead of
  `--w-text-very-subtle`. No skin changes a colour.
- Docs site (DUVAY-4d): `/docs/chips` and `/docs/avatars` showed broken
  images, because they loaded photos from pravatar.cc and the site Content
  Security Policy allows only `img-src 'self' data:`. They now use five
  local sample portraits in `/shared/assets/avatars/`; the policy is
  unchanged. A test lists the pages that still load outside images
  (`app-bars`, `aspect-ratios`, `components-carousels`, `images`,
  `parallax`) and fails if a new one appears.
- Security (item 10): DuVay no longer runs text attributes that start with
  "on" as code. Before, `online-text` on `w-sync-status`, and any other
  `on...` attribute the browser did not know, was compiled with
  `new Function`. Under a strict Content Security Policy this threw and broke
  the page (`/docs/sync-status`), and a plain text value could run as script.
  Now only `@event` and `on<event>` for DuVay's own event names (such as
  `onsave`, listed in `WElement.inlineEvents`) are handlers. A handler the
  policy blocks is skipped with a console warning and never breaks render.
  `onupdate-selected` is no longer a handler; use `@update-selected` or
  `@update:selected`.
- `w-table` (Platform's job queue page, item 9): rows added after the first
  render, for example by live updates, now get their `data-label`, so a
  stacked table (`responsive="stack"`, or `auto` on a narrow screen) no
  longer shows empty labels. This works for a native `<table>` and for
  `w-row` / `w-col` grids. Labels also follow later changes to the header
  text, and a `data-label` you set yourself is always kept. `w-data-table`
  was not affected: it writes the label into every row it renders.
- Info colour (Platform's job queue page, items 1 to 6). `color="info"`
  drew black in `w-sparkline`, because DuVay had no info colour. Every
  theme (light, dark, auto, high-contrast) now has `--w-info`,
  `--w-on-info`, `--w-info-container` and `--w-on-info-container`, also in
  the native token files. They pass WCAG AA: 4.5:1 for info text on the
  surfaces and for each label pair, which also covers the 3:1 needed by the
  sparkline line. "info" is now its own colour, not primary, in
  `w-alert` (`type`, `color`, `border-color`), `w-avatar` (`color`,
  `badge-color`), `w-badge`, `w-banner`, `w-btn`, `w-card`, `w-checkbox`,
  `w-radio`, `w-switch`, `w-chip`, `w-empty`, `w-fab`, `w-footer`,
  `w-system-bar`, `w-icon`, `w-img`, `w-pagination`, `w-progress-linear`,
  `w-progress-circular`, `w-rating`, `w-skeleton`, `w-snackbar`,
  `w-timeline` and `w-sparkline`. New classes: `.text-info`, `.bg-info`,
  `.w-btn-info`, `.w-chip-info`, `.w-badge-text-info`, `.w-alert--color-info`,
  `.w-card--color-info`, `.w-avatar--color-info`, `.w-fab--color-info`,
  `.w-footer--color-info`, `.w-system-bar--color-info`, `.w-message-info`,
  `.w-panel-box-info`, `.w-checkbox--info`, `.w-switch--info` and the
  pagination and loader variants. Visible change: an info alert, badge or
  snackbar is now blue instead of the primary colour. The native components
  still draw their info status with primary; they can switch to the new
  native tokens later.
- The docs site bundle job now uses TACHYON 26.46.02 (it pinned 26.33.02).
  The old release could not build the site's new layout (the Tac contract
  of TACHYON ADR 0052), so the release bundle would have failed. The five
  pinned `ty` checksums match the release's `SHA256SUMS`.
- Offline states follow-up (application trial of `develop` d68028d, items 10 to
  14). No breaking change; every new attribute is optional.
  - `w-send-status`: on a narrow row the "·" separator stays at the end of
    the "Not sent" line when the reason wraps, instead of starting the new
    line. The separator now sits in a new `w-send-status-lead` wrapper with
    the state words; old CSS-class markup (separator inside
    `w-send-status-detail`) still renders as before.
  - `w-list-item wrap` (class `w-list-item--wrap`): the title and subtitle
    wrap onto more lines instead of being cut with an ellipsis. One line
    stays the default.
  - `w-list-item no-prepend-space` (class `w-list-item--no-prepend-space`):
    a row with no prepend content drops the empty leading column, so the
    text starts at the row padding. The column stays by default, because
    lists and list groups use it to line up rows with and without icons.
    The "Needs your attention" pattern and its demo use both attributes.
  - `w-empty-state` / `w-empty`: the `title` attribute (and a slotted title
    that is not a heading) renders a real heading element, `<h2>` by
    default or `<h1>` to `<h6>` from `heading-level`, instead of a `<p>`
    with `role="heading"`. It looks the same. `heading-level="none"` still
    gives a paragraph.
  - `w-storage-meter`: `aria-valuetext` reads the state words in lower case
    after the comma, as the spec says ("850 MB of 1 GB used, almost full").
    A first word in all capitals (such as "SSD") is kept. The visible words
    are unchanged.

- `w-dialog` returns focus however it opened. A dialog opened by setting
  `open`, or inserted with `open` already set, now remembers the control that
  held focus, and gives focus back on Escape, the X, a `w-dialog-close`
  control and `close()`. Removing `open` or removing an open dialog also gives
  focus back, unless the app already moved focus elsewhere. Removing `open`
  now also releases the page scroll lock. (#18)
- `w-dialog` first focus goes to an `autofocus` element (or the input of an
  `autofocus` component such as `w-text-field`), then the first control in the
  body, and only then the close button. (#18)
- `w-bottom-sheet` and `w-overlay` return focus to their built-in activator,
  which is re-rendered on open and close, instead of to `<body>`. Opening
  through the `open` attribute, or inserting the element open, now moves focus
  into the content and back out on close, removal of `open`, or removal of the
  element. An `autofocus` control in the content takes first focus. (#18)
- `.w-dialog-body` no longer cuts off the floating label of an outlined field
  that is the first thing in the body. The gap under the dialog header is now
  the body's top padding (`--w-space-md`) instead of the header's bottom
  padding, so the scrolling body has room for the half of the label that sits
  above the field. On wide screens text sits where it did before; below 760px
  the gap under the header grows from `--w-space-sm` to `--w-space-md`
  (8px to 12px). A dialog written with the CSS classes that has a header and
  a footer but no `.w-dialog-body` loses the header's bottom padding.

### Tests

- `w-card` regression tests: plain children, and a `w-divider` child between
  them, stay visible after a re-render (the fix shipped in 26.46.03).

## 26.46.03 - 2026-11-11

### Added

- `w-hotkey` `mod` key: Command (⌘) on a Mac and Control (Ctrl) elsewhere,
  so one `keys="mod+k"` fits every platform.
- `w-alert` `live="polite"` (role="status") and `live="off"` (a static notice
  with no live role), so notices already on the page do not interrupt screen
  readers. The default stays role="alert".
- `w-snackbar` `live="assertive"` (role="alert") for errors; the default stays
  role="status".
- `w-banner` `label` (the region's accessible name, default "Banner") and
  `live="polite" | "assertive"` (role="status" / role="alert" instead of a
  region).
- `w-select` passes a host `aria-labelledby`, `aria-label` and
  `aria-describedby` to its combobox; `aria-labelledby` wins over every
  generated name, so a visible label stays the name.
- `w-list-item` `item-role`: `button` (a plain action, never aria-pressed),
  `menuitem`, `menuitemradio`, `menuitemcheckbox` (`active` is aria-checked),
  `option`, and `none` (a static, non-interactive row).
- `w-btn-toggle`, `w-chip-group` and `w-avatar-group` take an accessible name
  from `label`, `aria-label` or `aria-labelledby`.
- `w-empty-state` / `w-empty` `heading-level` (1-6, default 2, or `none`).
- `icon-set` on `w-alert`, `w-banner`, `w-snackbar` and `w-empty-state`.
- `w-dialog`: `heading` (preferred name for the title), `heading-level`
  (1-6, default 3) and `sheet="mobile"`, which turns the dialog into a bottom
  sheet below 600px while it stays a modal dialog with the same focus trap.
  The dialog is described by its body when the body has content; a host
  `aria-describedby` overrides that (empty turns it off).
- `w-hover-card`: interactive mode (`interactive`, or automatic when the
  content holds a focusable element). The content is a named non-modal
  dialog; it opens on hover, focus or click, and the trigger gets
  `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`. The closed
  card is inert.
- `w-avatar`: presence states `idle`, `dnd` (do not disturb) and `offline`,
  and `status-label`. Idle and offline show as rings and dnd as a dot with a
  bar (token-based CSS in `avatars.css`), so colour is not the only cue.
- `w-skeleton` / `w-skeleton-loader`: opt-in `announce` adds one polite
  status message (`loading-text`, default "Loading...").

- `w-command-item` rich rows: `prepend-avatar` (alias `avatar`), `tag` with
  `tag-color`, a `snippet` line, and `prepend`/`append` slots. The same fields
  work in `w-command`'s `items` JSON (`prependAvatar`, `tag`, `tagColor`,
  `snippet`) and in `w-command-palette-item`. Search also matches the snippet
  and tag; `filter-keys` accepts `snippet` and `tag`.
- `w-bottom-nav-item` `icon-set`; `icon` now resolves through `WIcons`
  (`set:name` works). The default `text` set renders exactly as before.
- `w-btn` takes `type` (button | submit | reset) for the inner `<button>`;
  unset keeps the native default. An authored `type` also wins over the
  `type="button"` default of `w-icon-btn` and `w-app-bar-nav-icon`.
- `w-btn` link form takes `target` and `rel`; `target="_blank"` always adds
  `noopener`.
- `w-btn` forwards `aria-disabled`. `aria-disabled="true"` (without
  `disabled`) is a focusable disabled state: the button stays in the tab
  order but clicks, Enter, Space, form submit and link navigation are blocked.
- `w-text-field` (and `w-textarea`) forward `inputmode`, `enterkeyhint`,
  `aria-label`, `aria-labelledby`, `aria-describedby` (joined with the
  field's hint / error row), `aria-controls` and `aria-details` to the
  native control.

- `<w-chip static>` renders a display-only chip: a `<span>` with no button
  role, no `aria-pressed` and no selection toggle.
- `<w-chip>` forwards host `aria-label`, `aria-labelledby`,
  `aria-describedby`, `aria-haspopup`, `aria-expanded`, `aria-controls` and
  `aria-current` to its inner button or link. With `aria-haspopup` the chip is
  a plain popup trigger (no `aria-pressed`, no toggle). `aria-expanded` and
  the others update in place, so focus stays on the chip.
- `<w-chip icon-set>`; `prepend-icon`, `append-icon`, `filter-icon` and
  `close-icon` resolve through `WIcons` like `<w-btn>` (the default text set
  renders the same markup as before).
- `<w-tabs nav>` renders the strip as a `<nav>` of links (no tab roles, no
  arrow keys), as the APG advises for tabs that navigate. `<w-tabs>` passes
  host `aria-label` / `aria-labelledby` to the tablist (or nav).
- `<w-tab>` forwards host `aria-controls`, `aria-label`, `aria-labelledby` and
  `aria-describedby` to the tab control, so tabs can point at their panels.
- `<w-menu activator="id | selector | parent">` uses an existing element as
  the trigger: no built-in trigger is rendered, the element gets click and
  keyboard handling plus `aria-haspopup`, `aria-expanded` and
  `aria-controls`, the surface anchors to it (unless `target` is set), and
  focus returns to it when the menu closes from inside. Without `activator`
  the menu behaves as before.

### Fixed

- WCAG 2.5.8: the `w-chip` close button keeps its 1rem look but has a 24px
  hit area, so it meets the minimum target size.
- `w-alert` `icon`, `w-banner` `icon`, `w-snackbar` `prepend-icon` and
  `w-empty-state` `icon` resolve through the icon registry (`WIcons`) like
  `w-btn` does, instead of printing the name as text. With the default `text`
  set the output is unchanged.
- WCAG 1.3.1: `w-list-item` gets role="listitem" inside a `w-list` with
  role="list", so the list's items are announced. A host role the author set
  is kept.
- WCAG 1.3.1: the `w-empty-state` title is a heading (role="heading",
  aria-level 2 by default) instead of a plain paragraph. A slotted heading
  element keeps its own level.
- WCAG 4.1.2: `w-switch` is announced as a switch (role="switch") instead of a
  checkbox. An indeterminate switch stays a checkbox, because the switch role
  has no mixed state.
- `w-command-item` options are now named by their title only
  (`aria-labelledby`); subtitle, snippet, tag, append content and shortcut
  become the option's description (`aria-describedby`) instead of being read
  as part of its name.
- `w-bottom-navigation` `grow` now gives the items equal widths that fill the
  bar; before, it only sized the inner buttons.
- `w-card` keeps plain children visible after re-renders when a nested
  component (for example a `slot="prepend"` `w-avatar`) renders its own
  `<slot>`; before, the children moved into a hidden slot and the card showed
  empty. `slot="..."` on content inside a nested `w-*` component no longer
  counts as a card slot.
- `w-dialog`: a host `title` no longer shows a browser tooltip over the whole
  dialog. The value moves to `heading`; `title` and `el.title` still work.
- `w-hover-card`: Escape closes the card (focus returns to the trigger when
  it was in the card), and moving the pointer onto the card keeps it open
  (WCAG 1.4.13).
- `w-table`: a native `<table>` is no longer wrapped in a second
  `role="table"`; there is exactly one table in the accessibility tree.
- `w-skeleton` / `w-skeleton-loader`: the bones are no longer a live region
  (`aria-live`/`aria-busy` removed) and are `aria-hidden`, so many loaders no
  longer make many announcements. The page should own one loading status;
  use `announce` on one loader when needed.
- `w-avatar`: a status dot is no longer labelled "warning badge". The
  presence ("Online", "Away", ...) is part of the avatar's accessible name
  ("Ana Lee, Online") and the dot is hidden from assistive technology.
- `w-text-field` clear button is now keyboard reachable (WCAG 2.1.1): it is
  in the tab order and named "Clear <label>". It is disabled, and so out of
  the tab order, while the field is empty or read-only.
- `w-otp` / `w-otp-input` spread a whole code that autofill, a password
  manager or the `one-time-code` suggestion writes into one box across the
  boxes, and emit the usual `input` and `change` events. The boxes no longer
  set `maxlength="1"`, which made browsers cut such a code to one character;
  a typed key still replaces the box's character.

### Changed

- `w-text-field` long values: the single-line `<input>` cannot wrap. The
  header docs now point to `<w-textarea rows="1" auto-grow>` for values that
  must wrap; no new attribute was added.

- `<w-chip closable|removable>`: the close control is a real
  `<button type="button">` named by `close-label`, reachable with Tab
  (WCAG 2.1.1). When the chip also acts (toggle, link, popup), the pill is a
  `<span class="w-chip">` holding two sibling controls, `.w-chip__action` and
  `.w-chip__close`, so no control is nested in another (WCAG 4.1.2). Code
  that reads `aria-pressed` from `.w-chip` on a closable chip should read it
  from `.w-chip__action`.
- `<w-chip>`: Enter and Space work through the native button click; on a link
  chip Enter now follows the link and Space no longer toggles selection.
- `<w-tabs>`: roving tabindex (APG tabs pattern). Only the active tab (or the
  first enabled one) is in the Tab order; arrows, Home and End move focus
  from the focused tab. In a `multiple` strip arrows only move focus and no
  longer change the selection; with `mandatory="false"` an arrow onto the
  active tab no longer deselects it.
- `<w-tab href>` gets `aria-current="page"` while active.


## 26.35.01-1 - 2026-08-24

Documentation-site-only release; the framework is unchanged from 26.35.01.

### Fixed

- The docs site now ships a viewport meta tag, so phones render it at
  device width instead of scaling a ~980px layout down to fit. No zoom cap:
  pinch-zoom stays available (WCAG 1.4.4).
- The docs app bar stays one 56px row on narrow screens instead of wrapping
  to two — which had also broken every offset computed from the header
  height (sticky sidebars, scroll padding).
- The platform-skin tab strip scrolls horizontally on narrow screens rather
  than wrapping a lone tab onto a second row, and keyboard-cycling to an
  off-screen tab scrolls it into view.

### Changed

- Release workflows accept the documented same-UTC-date CalVer suffix
  (`YY.WW.DD-N`); previously the second release on a date failed validation.

## 26.35.01 - 2026-08-24

### Added

- Every component in the Core contract is implemented on all five platforms —
  46/46 on web, Apple, Android, Windows and Linux. The 21 Tier 2 components
  landed in batches across all four native platforms together, so no platform
  raced ahead of the others.
- A generated `/docs/platform-parity` page reporting per-platform coverage and,
  separately, whether a platform may be advertised as supported.
- A snapshot suite per platform: SwiftUI `ImageRenderer` on Apple, Paparazzi on
  Android, a widget-tree binary on Linux, and a control-surface snapshot read
  from assembly metadata on Windows.
- `bun run test:a11y` — axe over every registered element against WCAG 2.0/2.1/
  2.2 A and AA, once per platform skin.
- `bun run test:skins` — the full component suite once per `w-os` value.
- `.w-sr-only`, promoted from a time-picker-local rule to a documented global
  utility.
- `--w-on-scrim`, the foreground for content drawn over `--w-scrim`.
- `windows/DuVay/Tokens.xaml`, a WinUI ResourceDictionary of themed brushes, so
  XAML markup can reach the palette through `{StaticResource}`.
- `tokens/platform/**` and `tokens/component/**`, completing the primitive →
  semantic → component ontology and bringing the five skins into the pipeline.
- A `verification` block in `spec/core-contract.json`; a publishable status is
  now refused without a signed record of the manual accessibility pass.
- `ACCESSIBILITY-PASS.md`, the runbook for that pass, including an AI handoff
  prompt for the capture step.
- A `/docs/accessibility` page describing every guarantee and its gate.

### Fixed

- `.w-sr-only` was defined only inside `.w-time-picker-field`, so `w-heatmap`
  and `w-video` used the class with no styling at all and rendered
  screen-reader-only text visibly.
- `w-pie`, `w-pie-segment`, `w-hotkey` and `w-hover-card` did not forward
  `aria-label` to the element carrying the ARIA role, so they could not be given
  an accessible name.
- `w-file-upload`'s dropzone was a `role="button"` containing focusable
  children, and its file input had no accessible name.
- `w-calendar` carried `aria-selected` on a `role="button"`, where it is invalid
  and ignored; it belongs on the `gridcell`.
- Date-picker day cells and range-slider thumbs fell below the WCAG 2.5.8
  24x24 minimum.
- `w-virtual-scroll` was not keyboard-reachable.
- `.w-video-controls` used `--w-on-primary` over the scrim, rendering the
  timecode at 1.37:1 in the dark theme.
- Breadcrumb separators used `--w-divider`, a hairline colour, for glyphs.
- `inset` on a switch shrank the track on Material and Fluent, whose tracks
  already enclose the thumb.
- The iOS and macOS skins used the `background` shorthand on toolbars, which
  reset `background-image` and wiped `.w-toolbar--image`.
- The iOS and Material skins rounded the top corners of fullscreen bottom
  sheets.

## 26.34.07 - 2026-08-23

### Added

- Added five platform skins selected with `w-os` on `<html>` — `ios`,
  `android`/`material`, `macos`, `windows`/`fluent`, `linux`/`adwaita` — each
  shipped as its own entrypoint (`duvay-<os>.css`) and as a layerable
  stylesheet under `platforms/`. `duvay.js` auto-detects the OS when the
  attribute is absent; an explicit attribute always wins, and `w-os=""` opts
  out. Skins override platform tokens (font, motion, elevation, chrome, focus
  rings) and never brand tokens, so WCAG AA guarantees hold for every skin.
- Added `w-density` (`compact` | default | `comfortable`) as an orthogonal
  control-geometry scale, generated into `src/density.css`. Compact keeps
  touch targets at or above the WCAG 2.5.8 AA minimum, enforced by
  `tokens:check`.
- Added the DTCG token pipeline: `tokens/` JSON is now the source of truth,
  and `src/tokens.css` + `src/themes.css` are generated by `tokens:build`,
  with `tokens:check` failing CI on contrast or skin-rule regressions.
- Added `spec/` — a machine-readable contract for the 46 Core components plus
  116 language-neutral conformance fixtures — and native Tier 1 component
  libraries that pass them: SwiftUI (`apple/`), Jetpack Compose (`android/`),
  WinUI 3 (`windows/`), and GTK4/libadwaita (`linux/`). `platform-parity`
  publishes only human-verified support and fails CI on overclaiming.
- Added focus-ring tokens (`--w-focus-ring-width/style/color/offset/shadow`)
  so skins restyle the ring through the single `reset.css` rule.
- Added property setters (`value`, `disabled`, `readonly`, `checked`,
  `indeterminate`, …) across the component library so frameworks that bind by
  property instead of attribute work without adapters.
- Added a platform-skins docs page with a live `w-os` / `w-density` switcher,
  and restructured every docs page onto the shared `<doc-layout>` component.

### Changed

- Pinned the docs-site Tachyon runner to 26.33.02 (from 26.30.04) with
  refreshed per-binary checksums.

## 26.34.03 - 2026-08-19

### Added

- Added a "Using with Tailwind" guide covering namespace safety and the cascade
  layer import that keeps Tailwind utilities winning over DuVay component
  classes.
- Documented the ARIA forwarding policy for `w-btn` and the progress components
  in the API reference.

### Changed

- Restored the non-zero corner radius scale (`--w-radius-sm` through
  `--w-radius-xl`), so components render with rounded corners again instead of
  square ones.

### Fixed

- `w-btn` now forwards `aria-pressed`, `aria-expanded`, `aria-controls`,
  `aria-haspopup`, `aria-current`, `aria-labelledby`, and `aria-describedby` to
  the rendered control, which is the element the accessibility tree exposes.
  `aria-pressed` is withheld from the link form, where it is not valid ARIA
  (#9).
- `w-progress-linear` and `w-progress-circular` now forward `aria-label`,
  `aria-labelledby`, and `aria-describedby` onto the element carrying
  `role="progressbar"`, so the indicator is no longer an unnamed progressbar
  (#10).

## 26.31.06 - 2026-08-01

### Added

- Added the Vuetify 4.1.7 component additions: avatar groups, command palettes,
  date-range and month pickers, heatmaps, highlights, mask inputs, pie charts,
  unified progress, and video controls.
- Added generated API inventory and fallback documentation pages so every
  registered DuVay element and declared attribute has a website reference.
- Added browser-level behavior coverage for the new components and strict
  documentation inventory tests.

### Changed

- Pinned the parity audit to Vuetify 4.1.7 metadata and expanded the audit to
  fail when a Vuetify component has no DuVay counterpart.
- Added contained command-palette rendering for local demos and embedded user
  interfaces.

### Fixed

- Limited source inspection to each JavaScript class body so API generation
  and parity checks cannot credit a component with attributes read by a later
  class in the same file.
- Put command-palette combobox semantics and live expansion state on the search
  input, and kept video-control focus stable during playback updates.
- Ordered mask-input events after formatting and model synchronization, removed
  conflicting legacy visualization selectors, and contained heatmap/video
  controls on narrow screens.
- Sanitized highlight, heatmap, and pie color inputs before they reach inline
  custom properties.

## 26.31.02 - 2026-07-27

### Breaking

- DuVay is no longer published to any package registry. The `@d31ma/duvay-css`
  package has been removed from GitHub Packages and there is no `npm install`
  path. Use the hosted GitHub Pages URLs, or vendor the files into your own
  asset pipeline. Bare specifier imports such as
  `@import "@d31ma/duvay-css/core.css"` must move to the hosted equivalent at
  `https://d31ma.github.io/DUVAY/latest/core.css`.

### Changed

- The `Publish` workflow no longer packs a tarball or publishes to a registry.
  It validates the release source, runs the full test and docs suite, then tags
  and creates the GitHub release. Pages deployment is unchanged.
- `package.json` is marked `private` so an accidental publish fails fast.

## 26.31.01 - 2026-07-27

### Breaking

- Renamed the npm package from `duvay-css` to `@d31ma/duvay-css`. Update
  package-manager installs and CSS or JavaScript imports to use the scoped
  package name. Hosted GitHub Pages URLs are unchanged.

### Added

- Expanded the Light DOM web-component APIs across application shells,
  navigation, overlays, forms, selection controls, data display, date and time
  inputs, file upload, and motion. Component documentation now pairs CSS-class
  and web-component examples with structured attribute, event, slot, and method
  references.
- Added common `hover-elevation`, `theme`, `min-height`, and `max-height`
  attributes to the web-component base API. `theme` scopes semantic tokens to a
  component subtree without changing the document theme.
- Added shared icon-glyph size tokens and automated component coverage, CRAP
  scoring, and Vuetify-parity reporting for release validation.

### Changed

- Migrated the documentation app from `website/browser/` to the Tachyon
  `website/client/` layout and broadened component, feature, style, directive,
  accessibility, installation, and upgrade coverage.
- Pinned the documentation build to a checksum-verified Tachyon release for
  deterministic local and CI builds on supported macOS, Linux, and Windows
  runners.
- Raised the smallest text tokens to a 12px default floor and standardized
  coarse-pointer controls on the shared 44px touch-target token.
- Hardened release automation around one immutable `main` commit: CI validates
  tooling, components, and docs; one integrity-checked tarball is published to
  npm and GitHub Packages; and the annotated tag and GitHub release are created
  only after registry publication succeeds.
- Pages deployment now requires the annotated source tag, preserves immutable
  version directories with source-SHA metadata, and updates `latest` only when
  the deployed CalVer is not older than the current release.

### Fixed

- Escaped component-authored text and attributes consistently and hardened
  high-risk URL, icon-adapter, and inline-style entry points. Button, FAB, and
  file-upload links now reject unsupported schemes; upload previews use a
  narrow image URL policy; and unsafe icon tags, class tokens, and style values
  are ignored.
- Kept visual-only hover cards out of the keyboard tab order while preserving
  keyboard activation for cards explicitly configured as links.

## 26.27.06 - 2026-07-04

### Added

- New documentation pages under Getting started: Wireframes, Unit testing,
  Upgrade guide, and Release notes.

### Changed

- The documentation sidebar's Getting started section now mirrors Vuetify's
  structure: Installation, Frequently asked questions, Wireframes, Unit
  testing, Browser support, Upgrade guide, Release notes, Contributing.
- The documentation site chrome now uses DuVay web components consistently:
  the header menu and search buttons and the sidebar close button are
  `<w-btn variant="icon">` instead of styled native buttons.

### Fixed

- Multi-line code samples on 44 documentation pages now render with preserved
  line breaks (converted `div.code-block` containers to `pre`).
- The sidebar Installation item now stays highlighted; previously the header
  Install button stole the single active-link marker for `/docs/install`.
- ARIA state (`aria-expanded`, `aria-controls`, `aria-label`) and focus
  management in the docs navigation now target the native button rendered
  inside `w-btn` hosts.
- Removed committed build staging artifacts (`website/dist-staging-*`) and
  added a `.gitignore` rule so they cannot return.

## 26.27.04 - 2026-07-02

### Breaking

- Replaced every DuVay-owned `data-w-*` attribute with the consistent `w-*`
  prefix across CSS, web components, motion helpers, documentation, examples,
  tests, and generated distribution assets. Applications using CSS-class
  components must rename hooks such as `data-w-theme` to `w-theme` and
  `data-w-dialog-open` to `w-dialog-open`.

### Changed

- Added uniform, responsive API references across component documentation.
- Gave Bottom sheets, Icon buttons, Sheets, and Toolbars dedicated documentation
  routes instead of forwarding their sidebar entries to unrelated page anchors.

### Added

- Added regression coverage that prevents legacy attribute prefixes, missing
  component API references, and broken sidebar destinations from returning.
