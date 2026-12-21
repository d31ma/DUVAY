import Testing
import SwiftUI
@testable import DuVay
import DuVayTokens

@Suite("Style look provider")
struct LookTests {

    @Test("brand controls use the brand radius", arguments: DuVayPlatform.allCases)
    func brandControlShape(platform: DuVayPlatform) {
        let look = DuVayLook(style: .brand, platform: platform)
        #expect(look.controlShape == DuVayControlShape(radius: DuVaySkin.Brand.radius))
    }

    @Test("native controls keep the platform shape")
    func nativeControlShape() {
        #expect(DuVayLook(style: .native, platform: .ios).controlShape == .capsule)
        #expect(DuVayLook(style: .native, platform: .macos).controlShape == DuVayControlShape(radius: 6))
    }

    @Test("containers use the radius scale", arguments: DuVayStyle.allCases)
    func containerRadius(style: DuVayStyle) {
        let look = DuVayLook(style: style)
        #expect(look.cornerRadius(.small) == DuVaySkin.Brand.radiusSm)
        #expect(look.cornerRadius(.medium) == DuVaySkin.Brand.radius)
        #expect(look.cornerRadius(.large) == DuVaySkin.Brand.radiusLg)
    }

    @Test("brand shadows use the brand geometry and the theme colour")
    func brandShadow() {
        let spec = DuVayLook(style: .brand).shadow(.medium, themeColor: .red)
        #expect(spec == DuVayShadowSpec(color: .red, radius: 12, x: 0, y: 8))
    }

    @Test(
        "native shadows use the platform geometry and the system colour",
        arguments: [(DuVayPlatform.ios, 8.0, 4.0), (DuVayPlatform.macos, 4.0, 2.0)])
    func nativeShadow(platform: DuVayPlatform, radius: CGFloat, offset: CGFloat) {
        let spec = DuVayLook(style: .native, platform: platform).shadow(.medium, themeColor: .red)
        #expect(spec.color != .red)
        #expect(spec.radius == radius)
        #expect(spec.y == offset)
    }

    @Test("native uses the system animation")
    func nativeAnimation() {
        #expect(DuVayLook(style: .native).animation(reduceMotion: false) == .default)
    }

    @Test("brand uses the brand curve and time")
    func brandAnimation() {
        let expected = Animation.timingCurve(0.2, 0, 0, 1, duration: DuVaySkin.Brand.motionDuration)
        #expect(DuVayLook(style: .brand).animation(reduceMotion: false) == expected)
    }

    @Test("a brand loop uses the brand curve")
    func brandLoop() {
        let expected = Animation.timingCurve(0.2, 0, 0, 1, duration: 1).repeatForever(autoreverses: true)
        #expect(DuVayLook(style: .brand).loopAnimation(duration: 1, reduceMotion: false) == expected)
    }

    @Test("a native loop keeps the system ease")
    func nativeLoop() {
        let expected = Animation.easeInOut(duration: 1).repeatForever(autoreverses: true)
        #expect(DuVayLook(style: .native).loopAnimation(duration: 1, reduceMotion: false) == expected)
    }

    @Test("reduce motion removes every animation", arguments: DuVayStyle.allCases)
    func reduceMotion(style: DuVayStyle) {
        let look = DuVayLook(style: style)
        #expect(look.animation(reduceMotion: true) == nil)
        #expect(look.loopAnimation(duration: 1, reduceMotion: true) == nil)
    }
}
