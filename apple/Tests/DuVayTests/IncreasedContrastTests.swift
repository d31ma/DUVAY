import Testing
import SwiftUI
@testable import DuVay
import DuVayTokens

@Suite("Increase Contrast and the accent fill")
struct IncreasedContrastTests {

    @Test("standard contrast keeps the light palette")
    func standardKeepsLight() {
        let context = DuVayThemeContext(theme: .auto)
        #expect(context.palette(for: .light, contrast: .standard).outline == DuVayTokens.palette(for: .light).outline)
    }

    @Test("increased contrast in light uses the high contrast palette")
    func increasedLight() {
        let context = DuVayThemeContext(theme: .auto)
        let palette = context.palette(for: .light, contrast: .increased)
        #expect(palette.outline == DuVayTokens.palette(for: .highContrast).outline)
        #expect(palette.textSubtle == DuVayTokens.palette(for: .highContrast).textSubtle)
    }

    @Test("increased contrast in dark keeps the dark palette, the tokens have no dark high contrast")
    func increasedDark() {
        let context = DuVayThemeContext(theme: .auto)
        #expect(context.palette(for: .dark, contrast: .increased).outline == DuVayTokens.palette(for: .dark).outline)
    }

    @Test("an explicit light theme also follows increased contrast")
    func explicitLight() {
        let context = DuVayThemeContext(theme: .light)
        #expect(context.resolvedTheme(for: .dark, contrast: .increased) == .highContrast)
    }

    @Test("an override beats the system contrast")
    func overrideWins() {
        let context = DuVayThemeContext(theme: .auto, contrastOverride: .increased)
        #expect(context.palette(for: .light, contrast: .standard).outline == DuVayTokens.palette(for: .highContrast).outline)
    }

    @Test("native fills use the system accent")
    func nativeSystemFill() {
        let accent = DuVayPaletteAccent(context: DuVayThemeContext(style: .native), scheme: .light)
        #expect(accent.accentBg == Color.accentColor)
    }

    @Test("brand fills use the brand accent")
    func brandFill() {
        let accent = DuVayPaletteAccent(context: DuVayThemeContext(style: .brand), scheme: .light)
        #expect(accent.accentBg == DuVayTokens.palette(for: .light).accentBg)
    }
}
