import Testing
import SwiftUI
@testable import DuVay
import DuVayTokens

@Suite("Material policy")
struct MaterialPolicyTests {

    @Test("a bar uses glass when the system has it")
    func barGlass() {
        let kind = DuVayMaterialPolicy.resolve(
            role: .bar, reduceTransparency: false, increasedContrast: false, glassAvailable: true)
        #expect(kind == .glass)
    }

    @Test("a bar falls back to the bar material without glass")
    func barFallback() {
        let kind = DuVayMaterialPolicy.resolve(
            role: .bar, reduceTransparency: false, increasedContrast: false, glassAvailable: false)
        #expect(kind == .material(.bar))
    }

    @Test("a sheet uses the regular material without glass")
    func sheetFallback() {
        let kind = DuVayMaterialPolicy.resolve(
            role: .sheet, reduceTransparency: false, increasedContrast: false, glassAvailable: false)
        #expect(kind == .material(.regular))
    }

    @Test("a popover uses the thick material without glass")
    func popoverFallback() {
        let kind = DuVayMaterialPolicy.resolve(
            role: .popover, reduceTransparency: false, increasedContrast: false, glassAvailable: false)
        #expect(kind == .material(.thick))
    }

    @Test("Reduce Transparency gives a solid surface", arguments: DuVayMaterialRole.allCases)
    func reduceTransparency(role: DuVayMaterialRole) {
        let kind = DuVayMaterialPolicy.resolve(
            role: role, reduceTransparency: true, increasedContrast: false, glassAvailable: true)
        #expect(kind == .solid)
    }

    @Test("Increase Contrast gives a solid surface", arguments: DuVayMaterialRole.allCases)
    func increasedContrast(role: DuVayMaterialRole) {
        let kind = DuVayMaterialPolicy.resolve(
            role: role, reduceTransparency: false, increasedContrast: true, glassAvailable: true)
        #expect(kind == .solid)
    }
}

@Suite("Skin metrics")
struct SkinMetricsTests {

    @Test("iOS metrics come from the iOS skin tokens")
    func ios() {
        let metrics = DuVaySkinMetrics.ios
        #expect(metrics.barHeight == DuVaySkin.Ios.topbarHeight)
        #expect(metrics.switchTrackHeight == DuVaySkin.Ios.skinSwitchTrackH)
        #expect(metrics.motionDuration == DuVaySkin.Ios.motionDuration)
    }

    @Test("macOS metrics come from the macOS skin tokens")
    func macos() {
        let metrics = DuVaySkinMetrics.macos
        #expect(metrics.barHeight == DuVaySkin.Macos.topbarHeight)
        #expect(metrics.switchTrackHeight == DuVaySkin.Macos.skinSwitchTrackH)
        #expect(metrics.motionDuration == DuVaySkin.Macos.motionDuration)
    }

    @Test("the current metrics match the platform")
    func current() {
        #if os(iOS)
        #expect(DuVaySkinMetrics.current == .ios)
        #else
        #expect(DuVaySkinMetrics.current == .macos)
        #endif
    }

    @Test("Reduce Motion removes the duration")
    func reduceMotion() {
        #expect(DuVaySkinMetrics.macos.animationDuration(reduceMotion: true) == 0)
        #expect(DuVaySkinMetrics.macos.animationDuration(reduceMotion: false) == DuVaySkin.Macos.motionDuration)
    }
}
