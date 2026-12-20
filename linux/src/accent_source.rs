#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum AccentSource {
    #[default]
    System,
    Brand,
}

impl AccentSource {
    pub fn index(self) -> u8 {
        match self {
            AccentSource::System => 0,
            AccentSource::Brand => 1,
        }
    }

    pub fn from_index(index: u8) -> AccentSource {
        match index {
            1 => AccentSource::Brand,
            _ => AccentSource::System,
        }
    }
}
