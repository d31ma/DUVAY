import SwiftUI

public struct DuVayPaletteAccent: Sendable {
    public let context: DuVayThemeContext
    public let scheme: ColorScheme

    public var accentBg: Color { context.accentBg(for: scheme) }
    public var accentText: Color { context.accentText(for: scheme) }
}
