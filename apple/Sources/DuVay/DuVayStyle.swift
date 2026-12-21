import SwiftUI
import DuVayTokens

public enum DuVayStyle: Sendable, Equatable, CaseIterable {
    case native
    case brand
}

public enum DuVayStylePolicy {
    public static func accentSource(style: DuVayStyle, requested: DuVayAccentSource) -> DuVayAccentSource {
        style == .brand ? .brand : requested
    }

    public static func fontFamily(style: DuVayStyle) -> String? {
        style == .brand ? DuVaySkin.Brand.fontFamily : nil
    }

    static func fontName(style: DuVayStyle, weight: Font.Weight) -> String? {
        style == .brand ? DuVayBrandFont.registeredFace(for: weight) : nil
    }

    public static func metrics(style: DuVayStyle) -> DuVaySkinMetrics {
        style == .brand ? .brand : .current
    }
}

public extension EnvironmentValues {
    var duvayStyle: DuVayStyle {
        get { duvayTheme.style }
        set { duvayTheme.style = newValue }
    }
}

public extension View {
    func duvayStyle(_ style: DuVayStyle) -> some View {
        transformEnvironment(\.duvayTheme) { $0.style = style }
    }

    func duvayFont(size: CGFloat, weight: Font.Weight = .regular) -> some View {
        modifier(DuVayFontModifier(size: size, weight: weight))
    }
}

struct DuVayFontModifier: ViewModifier {
    @Environment(\.duvayStyle) private var style

    let size: CGFloat
    let weight: Font.Weight

    func body(content: Content) -> some View {
        content.font(font)
    }

    private var font: Font {
        guard let name = DuVayStylePolicy.fontName(style: style, weight: weight) else {
            return .system(size: size, weight: weight)
        }
        return .custom(name, size: size)
    }
}
