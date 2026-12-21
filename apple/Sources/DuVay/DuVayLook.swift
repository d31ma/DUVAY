import SwiftUI
import DuVayTokens

struct DuVayLook {
    let style: DuVayStyle
    var platform: DuVayPlatform = .current

    private static let nativeControlRadius: [DuVayPlatform: CGFloat] = [.macos: 6]
    private static let systemShadowColor = Color(.sRGBLinear, white: 0, opacity: 0.33)
    private static let cssBlurPerRadius: CGFloat = 2

    var controlShape: DuVayControlShape {
        DuVayControlShape(radius: pick(brand: DuVaySkin.Brand.radius, native: Self.nativeControlRadius[platform]))
    }

    func cornerRadius(_ role: DuVayCornerRole) -> CGFloat {
        pick(brand: brandRadius(role), native: scaleRadius(role))
    }

    func shadow(_ elevation: DuVayElevation, themeColor: Color) -> DuVayShadowSpec {
        let platformLayers = forPlatform(ios: iosLayers(elevation), macos: macosLayers(elevation))
        let layers = pick(brand: brandLayers(elevation), native: platformLayers)
        let color = pick(brand: themeColor, native: Self.systemShadowColor)
        return spec(layers[0], color: color)
    }

    func animation(reduceMotion: Bool) -> Animation? {
        let curve = pick(brand: brandCurve(duration: DuVaySkin.Brand.motionDuration), native: .default)
        return unlessReduced(reduceMotion, curve)
    }

    func loopAnimation(duration: TimeInterval, reduceMotion: Bool) -> Animation? {
        let curve = pick(brand: brandCurve(duration: duration), native: .easeInOut(duration: duration))
        return unlessReduced(reduceMotion, curve.repeatForever(autoreverses: true))
    }

    private func pick<Choice>(brand: Choice, native: Choice) -> Choice {
        style == .brand ? brand : native
    }

    private func forPlatform<Choice>(ios: Choice, macos: Choice) -> Choice {
        platform == .ios ? ios : macos
    }

    private func unlessReduced(_ reduceMotion: Bool, _ animation: Animation) -> Animation? {
        reduceMotion ? nil : animation
    }

    private func brandRadius(_ role: DuVayCornerRole) -> CGFloat {
        switch role {
        case .small: return DuVaySkin.Brand.radiusSm
        case .medium: return DuVaySkin.Brand.radius
        case .large: return DuVaySkin.Brand.radiusLg
        }
    }

    private func scaleRadius(_ role: DuVayCornerRole) -> CGFloat {
        switch role {
        case .small: return DuVayTokens.radiusSm
        case .medium: return DuVayTokens.radius
        case .large: return DuVayTokens.radiusLg
        }
    }

    private func spec(_ layer: DuVayShadowLayer, color: Color) -> DuVayShadowSpec {
        DuVayShadowSpec(
            color: color,
            radius: layer.blur / Self.cssBlurPerRadius,
            x: layer.offsetX,
            y: layer.offsetY)
    }

    private func brandLayers(_ elevation: DuVayElevation) -> [DuVayShadowLayer] {
        switch elevation {
        case .low: return DuVaySkin.Brand.shadowSm
        case .medium: return DuVaySkin.Brand.shadowMd
        case .high: return DuVaySkin.Brand.shadowLg
        }
    }

    private func iosLayers(_ elevation: DuVayElevation) -> [DuVayShadowLayer] {
        switch elevation {
        case .low: return DuVaySkin.Ios.shadowSm
        case .medium: return DuVaySkin.Ios.shadowMd
        case .high: return DuVaySkin.Ios.shadowLg
        }
    }

    private func macosLayers(_ elevation: DuVayElevation) -> [DuVayShadowLayer] {
        switch elevation {
        case .low: return DuVaySkin.Macos.shadowSm
        case .medium: return DuVaySkin.Macos.shadowMd
        case .high: return DuVaySkin.Macos.shadowLg
        }
    }

    private func brandCurve(duration: TimeInterval) -> Animation {
        let curve = DuVaySkin.Brand.motionEaseStandard
        return .timingCurve(curve.x1, curve.y1, curve.x2, curve.y2, duration: duration)
    }
}
