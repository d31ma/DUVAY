use crate::accent_source::AccentSource;
use crate::tokens::{palette, skin, Rgba, Theme};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum Style {
    #[default]
    Native,
    Brand,
}

impl Style {
    pub fn id(self) -> &'static str {
        match self {
            Style::Native => "native",
            Style::Brand => "brand",
        }
    }

    pub fn parse(text: &str) -> Option<Style> {
        match text {
            "native" => Some(Style::Native),
            "brand" => Some(Style::Brand),
            _ => None,
        }
    }

    pub fn index(self) -> u8 {
        match self {
            Style::Native => 0,
            Style::Brand => 1,
        }
    }

    pub fn from_index(index: u8) -> Style {
        match index {
            1 => Style::Brand,
            _ => Style::Native,
        }
    }

    pub fn effective_accent(self, source: AccentSource) -> AccentSource {
        match self {
            Style::Brand => AccentSource::Brand,
            Style::Native => source,
        }
    }

    pub fn reads_system_colours(self, source: AccentSource) -> bool {
        self.effective_accent(source) == AccentSource::System
    }

    pub fn font_family(self) -> &'static str {
        match self {
            Style::Brand => skin::brand::FONT_FAMILY,
            Style::Native => skin::adwaita::FONT_FAMILY,
        }
    }

    pub fn motion_duration(self) -> u32 {
        match self {
            Style::Brand => skin::brand::MOTION_DURATION,
            Style::Native => skin::adwaita::MOTION_DURATION,
        }
    }

    pub fn accent_css(self, source: AccentSource, dark: bool) -> Option<String> {
        if self.reads_system_colours(source) {
            return None;
        }
        let theme = if dark { Theme::Dark } else { Theme::Light };
        let colours = palette(theme);
        Some(format!(
            "@define-color accent_bg_color {};\n@define-color accent_color {};\n@define-color accent_fg_color {};\n",
            Self::hex(colours.accent_bg),
            Self::hex(colours.accent),
            Self::hex(colours.on_accent),
        ))
    }

    fn hex(colour: Rgba) -> String {
        format!("#{:02x}{:02x}{:02x}", colour.r, colour.g, colour.b)
    }
}
