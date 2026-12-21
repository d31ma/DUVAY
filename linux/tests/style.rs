use duvay::tokens::Theme;
use duvay::{
    current_accent_source, current_style, set_accent_source, set_style, AccentSource, Style,
};

#[test]
fn native_is_the_default_style() {
    assert_eq!(Style::default(), Style::Native);
}

#[test]
fn system_is_the_default_accent_source() {
    assert_eq!(AccentSource::default(), AccentSource::System);
}

#[test]
fn native_keeps_the_system_accent_choice() {
    assert_eq!(
        Style::Native.effective_accent(AccentSource::System),
        AccentSource::System
    );
}

#[test]
fn native_allows_the_brand_accent_when_asked() {
    assert_eq!(
        Style::Native.effective_accent(AccentSource::Brand),
        AccentSource::Brand
    );
}

#[test]
fn brand_ignores_the_system_accent_choice() {
    assert_eq!(
        Style::Brand.effective_accent(AccentSource::System),
        AccentSource::Brand
    );
}

#[test]
fn brand_keeps_the_brand_accent() {
    assert_eq!(
        Style::Brand.effective_accent(AccentSource::Brand),
        AccentSource::Brand
    );
}

#[test]
fn brand_skips_the_system_colours() {
    assert!(!Style::Brand.reads_system_colours(AccentSource::System));
}

#[test]
fn native_with_system_accent_reads_the_system_colours() {
    assert!(Style::Native.reads_system_colours(AccentSource::System));
}

#[test]
fn native_with_brand_accent_skips_the_system_colours() {
    assert!(!Style::Native.reads_system_colours(AccentSource::Brand));
}

#[test]
fn styles_have_plain_ids() {
    assert_eq!(Style::Native.id(), "native");
    assert_eq!(Style::Brand.id(), "brand");
}

#[test]
fn ids_parse_back_to_styles() {
    assert_eq!(Style::parse("brand"), Some(Style::Brand));
    assert_eq!(Style::parse("native"), Some(Style::Native));
    assert_eq!(Style::parse("other"), None);
}

#[test]
fn brand_uses_the_brand_font_and_native_the_adwaita_font() {
    assert_eq!(Style::Brand.font_family(), "IBM Plex Sans");
    assert_eq!(Style::Native.font_family(), "Adwaita Sans");
}

#[test]
fn brand_uses_the_brand_motion_time() {
    assert_eq!(Style::Brand.motion_duration(), 180);
    assert_eq!(Style::Native.motion_duration(), 200);
}

#[test]
fn set_style_and_accent_source_are_remembered() {
    assert_eq!(current_style(), Style::Native);
    assert_eq!(current_accent_source(), AccentSource::System);
    set_style(Style::Brand);
    set_accent_source(AccentSource::Brand);
    assert_eq!(current_style(), Style::Brand);
    assert_eq!(current_accent_source(), AccentSource::Brand);
}

#[test]
fn system_accent_adds_no_css() {
    assert_eq!(
        Style::Native.accent_css(AccentSource::System, Theme::Light),
        None
    );
}

#[test]
fn brand_css_overrides_the_libadwaita_accent_with_the_brand_teal() {
    let css = Style::Brand
        .accent_css(AccentSource::System, Theme::Light)
        .unwrap();
    assert!(css.contains("@define-color accent_bg_color #1f6f8b;"));
    assert!(css.contains("@define-color accent_fg_color #ffffff;"));
}

#[test]
fn brand_css_uses_the_dark_palette_in_dark_mode() {
    let css = Style::Brand
        .accent_css(AccentSource::System, Theme::Dark)
        .unwrap();
    assert!(css.contains("#83cde3"));
}

#[test]
fn brand_css_uses_the_high_contrast_fill_in_high_contrast() {
    let css = Style::Brand
        .accent_css(AccentSource::System, Theme::HighContrast)
        .unwrap();
    assert!(css.contains("@define-color accent_bg_color #003a4f;"));
    assert!(css.contains("@define-color accent_fg_color #ffffff;"));
}
