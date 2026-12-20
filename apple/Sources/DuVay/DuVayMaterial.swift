import SwiftUI
import DuVayTokens

public enum DuVayMaterialRole: CaseIterable, Sendable {
    case bar
    case sheet
    case popover
}

public enum DuVayMaterialKind: Equatable, Sendable {
    case solid
    case glass
    case material(Level)

    public enum Level: Equatable, Sendable {
        case bar
        case regular
        case thick
    }
}

public enum DuVayMaterialPolicy {
    public static func resolve(
        role: DuVayMaterialRole,
        reduceTransparency: Bool,
        increasedContrast: Bool,
        glassAvailable: Bool,
        style: DuVayStyle = .native
    ) -> DuVayMaterialKind {
        if style == .brand { return .solid }
        if reduceTransparency || increasedContrast { return .solid }
        if glassAvailable { return .glass }
        return .material(level(for: role))
    }

    private static func level(for role: DuVayMaterialRole) -> DuVayMaterialKind.Level {
        switch role {
        case .bar: return .bar
        case .sheet: return .regular
        case .popover: return .thick
        }
    }

    public static var glassAvailable: Bool {
        #if compiler(>=6.2)
        if #available(iOS 26, macOS 26, *) { return true }
        #endif
        return false
    }
}

public struct DuVaySkinMetrics: Equatable, Sendable {
    public let barHeight: CGFloat
    public let switchTrackHeight: CGFloat
    public let motionDuration: TimeInterval

    public static let ios = DuVaySkinMetrics(
        barHeight: DuVaySkin.Ios.topbarHeight,
        switchTrackHeight: DuVaySkin.Ios.skinSwitchTrackH,
        motionDuration: DuVaySkin.Ios.motionDuration)

    public static let macos = DuVaySkinMetrics(
        barHeight: DuVaySkin.Macos.topbarHeight,
        switchTrackHeight: DuVaySkin.Macos.skinSwitchTrackH,
        motionDuration: DuVaySkin.Macos.motionDuration)

    public static let brand = DuVaySkinMetrics(
        barHeight: DuVaySkin.Brand.topbarHeight,
        switchTrackHeight: DuVaySkin.Brand.skinSwitchTrackH,
        motionDuration: DuVaySkin.Brand.motionDuration)

    public static var current: DuVaySkinMetrics {
        #if os(iOS)
        return .ios
        #else
        return .macos
        #endif
    }

    public func animationDuration(reduceMotion: Bool) -> TimeInterval {
        reduceMotion ? 0 : motionDuration
    }
}

struct DuVaySurface: ViewModifier {
    @DuVayPalette private var palette
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency
    @Environment(\.colorSchemeContrast) private var contrast
    @Environment(\.duvayStyle) private var style

    let role: DuVayMaterialRole
    let solid: KeyPath<DuVayTokens.Palette, Color>

    func body(content: Content) -> some View {
        let kind = DuVayMaterialPolicy.resolve(
            role: role,
            reduceTransparency: reduceTransparency,
            increasedContrast: contrast == .increased,
            glassAvailable: DuVayMaterialPolicy.glassAvailable,
            style: style)
        return content.background { background(for: kind) }
    }

    @ViewBuilder
    private func background(for kind: DuVayMaterialKind) -> some View {
        switch kind {
        case .solid:
            palette[keyPath: solid]
        case .glass:
            glassBackground
        case .material(let level):
            Rectangle().fill(Self.material(level))
        }
    }

    @ViewBuilder
    private var glassBackground: some View {
        #if compiler(>=6.2)
        if #available(iOS 26, macOS 26, *) {
            Rectangle().fill(.clear).glassEffect(.regular, in: Rectangle())
        } else {
            Rectangle().fill(.bar)
        }
        #else
        Rectangle().fill(.bar)
        #endif
    }

    private static func material(_ level: DuVayMaterialKind.Level) -> Material {
        switch level {
        case .bar: return .bar
        case .regular: return .regularMaterial
        case .thick: return .thickMaterial
        }
    }
}

public extension View {
    func duvaySurface(_ role: DuVayMaterialRole, solid: KeyPath<DuVayTokens.Palette, Color> = \.surface) -> some View {
        modifier(DuVaySurface(role: role, solid: solid))
    }
}
