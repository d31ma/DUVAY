import SwiftUI

struct DuVayShadowSpec: Equatable {
    let color: Color
    let radius: CGFloat
    let x: CGFloat
    let y: CGFloat

    static let hidden = DuVayShadowSpec(color: .clear, radius: 0, x: 0, y: 0)
}
