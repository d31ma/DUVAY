//! DuVay — design system for GTK4 / libadwaita.
//!
//! `tokens` is generated from `tokens/**/*.json` by `bun run tokens:native`;
//! `calendar`, `values` and `mask` are native reimplementations of the shared
//! behaviour, validated against `spec/fixtures/*.json`.

pub mod accent_source;
pub mod calendar;
pub mod look;
pub mod mask;
pub mod style;
pub mod style_setting;
pub mod tokens;
pub mod values;

pub use accent_source::AccentSource;
pub use look::Look;
pub use style::Style;
pub use style_setting::StyleSetting;

/// Choose `Style::Native` (default) or `Style::Brand`. Call once at start.
pub fn set_style(style: Style) {
    StyleSetting::set_style(style);
}

pub fn current_style() -> Style {
    StyleSetting::style()
}

/// Under `Style::Native`, `AccentSource::Brand` asks for the brand accent.
/// `Style::Brand` always uses the brand accent.
pub fn set_accent_source(source: AccentSource) {
    StyleSetting::set_accent_source(source);
}

pub fn current_accent_source() -> AccentSource {
    StyleSetting::accent_source()
}

/// GTK4 / libadwaita widgets. Gated so tokens and behaviour still build on a
/// machine without a GTK development stack.
#[cfg(feature = "gtk")]
pub mod widgets;
