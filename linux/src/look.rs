use crate::style::Style;
use crate::tokens::{palette, skin, Rgba, ShadowLayer, Theme};

/// The shape, shadow and motion CSS that `Style::Brand` puts over the theme.
/// `Style::Native` has none, so the libadwaita values stay.
pub struct Look {
    style: Style,
    animations: bool,
}

impl Look {
    pub fn new(style: Style, animations: bool) -> Look {
        Look { style, animations }
    }

    pub fn css(&self, theme: Theme) -> Option<String> {
        let css = format!("{}{}{}", Self::shape(), Self::shadows(theme), self.motion());
        self.brand_only(css)
    }

    fn brand_only(&self, css: String) -> Option<String> {
        (self.style == Style::Brand).then_some(css)
    }

    fn shape() -> String {
        format!(
            "button:not(.circular), entry, spinbutton, .duvay-textarea {{ border-radius: {}px; }}\n\
             popover > contents, toast {{ border-radius: {}px; }}\n\
             .card, list.boxed-list, dialog sheet {{ border-radius: {}px; }}\n",
            skin::brand::RADIUS,
            skin::brand::RADIUS_LG,
            skin::brand::RADIUS_XL,
        )
    }

    fn shadows(theme: Theme) -> String {
        if theme == Theme::HighContrast {
            return String::new();
        }
        let colour = palette(theme).shadow_color;
        format!(
            ".card, popover > contents {{ box-shadow: {}; }}\ndialog sheet {{ box-shadow: {}; }}\n",
            Self::shadow(skin::brand::SHADOW_MD, colour),
            Self::shadow(skin::brand::SHADOW_LG, colour),
        )
    }

    fn shadow(layers: &[ShadowLayer], colour: Rgba) -> String {
        let parts: Vec<String> = layers
            .iter()
            .map(|layer| Self::shadow_layer(layer, colour))
            .collect();
        parts.join(", ")
    }

    fn shadow_layer(layer: &ShadowLayer, colour: Rgba) -> String {
        format!(
            "{}px {}px {}px {}px rgba({}, {}, {}, {})",
            layer.offset_x,
            layer.offset_y,
            layer.blur,
            layer.spread,
            colour.r,
            colour.g,
            colour.b,
            colour.a,
        )
    }

    fn motion(&self) -> String {
        if !self.animations {
            return String::new();
        }
        let curve = skin::brand::MOTION_EASE_STANDARD;
        format!(
            "button, entry, spinbutton, row, switch, switch > slider, check, radio {{ \
             transition-duration: {}ms; \
             transition-timing-function: cubic-bezier({}, {}, {}, {}); }}\n",
            skin::brand::MOTION_DURATION,
            curve.x1,
            curve.y1,
            curve.x2,
            curve.y2,
        )
    }
}
