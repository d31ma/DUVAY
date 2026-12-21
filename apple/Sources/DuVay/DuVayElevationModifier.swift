import SwiftUI
import DuVayTokens

struct DuVayElevationModifier: ViewModifier {
    @Environment(\.duvayStyle) private var style
    @DuVayPalette private var palette

    let elevation: DuVayElevation
    let active: Bool

    func body(content: Content) -> some View {
        content.shadow(color: spec.color, radius: spec.radius, x: spec.x, y: spec.y)
    }

    private var spec: DuVayShadowSpec {
        active ? DuVayLook(style: style).shadow(elevation, themeColor: palette.shadowColor) : .hidden
    }
}
