use crate::accent_source::AccentSource;
use crate::style::Style;
use std::sync::atomic::{AtomicU8, Ordering};

pub struct StyleSetting;

impl StyleSetting {
    fn style_cell() -> &'static AtomicU8 {
        static CELL: AtomicU8 = AtomicU8::new(0);
        &CELL
    }

    fn accent_cell() -> &'static AtomicU8 {
        static CELL: AtomicU8 = AtomicU8::new(0);
        &CELL
    }

    pub fn set_style(style: Style) {
        Self::style_cell().store(style.index(), Ordering::SeqCst);
    }

    pub fn style() -> Style {
        Style::from_index(Self::style_cell().load(Ordering::SeqCst))
    }

    pub fn set_accent_source(source: AccentSource) {
        Self::accent_cell().store(source.index(), Ordering::SeqCst);
    }

    pub fn accent_source() -> AccentSource {
        AccentSource::from_index(Self::accent_cell().load(Ordering::SeqCst))
    }
}
