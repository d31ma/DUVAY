import Testing
import SwiftUI
@testable import DuVay
import DuVayTokens

@Suite("Style option")
struct StyleTests {

    @Test("the default style is native")
    func defaultIsNative() {
        #expect(EnvironmentValues().duvayStyle == .native)
        #expect(DuVayThemeContext().style == .native)
    }

    @Test("the environment value stores the style")
    func environmentValue() {
        var values = EnvironmentValues()
        values.duvayStyle = .brand
        #expect(values.duvayStyle == .brand)
    }

    @Test("brand forces the brand accent", arguments: [DuVayAccentSource.system, .brand])
    func brandForcesBrandAccent(requested: DuVayAccentSource) {
        #expect(DuVayStylePolicy.accentSource(style: .brand, requested: requested) == .brand)
    }

    @Test("native keeps the requested accent", arguments: [DuVayAccentSource.system, .brand])
    func nativeKeepsAccent(requested: DuVayAccentSource) {
        #expect(DuVayStylePolicy.accentSource(style: .native, requested: requested) == requested)
    }

    @Test("a brand context resolves the brand accent fill")
    func brandContextAccent() {
        let context = DuVayThemeContext(theme: .light, accentSource: .system, style: .brand)
        let brand = DuVayTokens.palette(for: .light).accentBg
        #expect(context.accentBg(for: .light) == brand)
    }

    @Test("native uses the system font family")
    func nativeFont() {
        #expect(DuVayStylePolicy.fontFamily(style: .native) == nil)
    }

    @Test("brand reads the Brand font family")
    func brandFont() {
        #expect(DuVayStylePolicy.fontFamily(style: .brand) == DuVaySkin.Brand.fontFamily)
    }

    @Test("brand reads the Brand motion time")
    func brandMotion() {
        let metrics = DuVayStylePolicy.metrics(style: .brand)
        #expect(metrics.motionDuration == DuVaySkin.Brand.motionDuration)
        #expect(metrics.barHeight == DuVaySkin.Brand.topbarHeight)
    }

    @Test("native keeps the platform metrics")
    func nativeMotion() {
        #expect(DuVayStylePolicy.metrics(style: .native) == DuVaySkinMetrics.current)
    }

    @Test("brand never uses a system material", arguments: DuVayMaterialRole.allCases)
    func brandNoMaterial(role: DuVayMaterialRole) {
        let kind = DuVayMaterialPolicy.resolve(
            role: role, reduceTransparency: false, increasedContrast: false,
            glassAvailable: true, style: .brand)
        #expect(kind == .solid)
    }

    @Test("native still uses glass when available")
    func nativeGlass() {
        let kind = DuVayMaterialPolicy.resolve(
            role: .bar, reduceTransparency: false, increasedContrast: false,
            glassAvailable: true, style: .native)
        #expect(kind == .glass)
    }
}
