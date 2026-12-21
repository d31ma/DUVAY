use duvay::tokens::{dimension, skin, Theme};
use duvay::{Look, Style};

fn brand_css(animations: bool, theme: Theme) -> String {
    Look::new(Style::Brand, animations).css(theme).unwrap()
}

#[test]
fn native_keeps_the_theme_values() {
    assert_eq!(Look::new(Style::Native, true).css(Theme::Light), None);
}

#[test]
fn native_adds_nothing_when_motion_is_reduced() {
    assert_eq!(Look::new(Style::Native, false).css(Theme::Light), None);
}

#[test]
fn brand_controls_use_the_brand_radius() {
    let css = brand_css(true, Theme::Light);
    let rule = format!("border-radius: {}px;", skin::brand::RADIUS);
    assert!(css.contains(&rule));
    assert_eq!(skin::brand::RADIUS, dimension::RADIUS);
}

#[test]
fn brand_radius_leaves_joined_buttons_of_the_theme_alone() {
    let css = brand_css(true, Theme::Light);
    assert!(css.contains("button.duvay-button, button.duvay-breadcrumb, entry"));
    assert!(!css.contains("button:not(.circular)"));
}

#[test]
fn brand_cards_use_the_large_radius_and_the_brand_shadow() {
    let css = brand_css(true, Theme::Light);
    assert!(css.contains("border-radius: 12px;"));
    assert!(css.contains("box-shadow: 0px 8px 24px 0px rgba(24, 33, 37, 0.12);"));
}

#[test]
fn brand_shadow_uses_the_dark_shadow_colour_in_dark_mode() {
    let css = brand_css(true, Theme::Dark);
    assert!(css.contains("rgba(0, 0, 0, 0.4)"));
}

#[test]
fn high_contrast_keeps_the_theme_shadows() {
    let css = brand_css(true, Theme::HighContrast);
    assert!(!css.contains("box-shadow"));
}

#[test]
fn brand_motion_uses_the_brand_time_and_curve() {
    let css = brand_css(true, Theme::Light);
    assert!(css.contains("transition-duration: 180ms;"));
    assert!(css.contains("transition-timing-function: cubic-bezier(0.2, 0, 0, 1);"));
}

#[test]
fn reduced_motion_adds_no_brand_animation() {
    let css = brand_css(false, Theme::Light);
    assert!(!css.contains("transition"));
    assert!(css.contains("border-radius"));
}

#[test]
fn brand_leaves_the_focus_outline_alone() {
    let css = brand_css(true, Theme::Light);
    assert!(!css.contains("outline:"));
}
