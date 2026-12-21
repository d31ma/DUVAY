import SwiftUI

struct DuVayMotionModifier<Value: Equatable>: ViewModifier {
    @Environment(\.duvayStyle) private var style
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    let value: Value

    func body(content: Content) -> some View {
        content.animation(DuVayLook(style: style).animation(reduceMotion: reduceMotion), value: value)
    }
}
