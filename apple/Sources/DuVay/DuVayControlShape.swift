import SwiftUI

struct DuVayControlShape: InsettableShape, Equatable {
    let radius: CGFloat?
    var insetAmount: CGFloat = 0

    static let capsule = DuVayControlShape(radius: nil)

    func path(in rect: CGRect) -> Path {
        let area = rect.insetBy(dx: insetAmount, dy: insetAmount)
        return Path(roundedRect: area, cornerRadius: cornerRadius(in: area), style: .continuous)
    }

    func inset(by amount: CGFloat) -> DuVayControlShape {
        DuVayControlShape(radius: radius, insetAmount: insetAmount + amount)
    }

    private func cornerRadius(in area: CGRect) -> CGFloat {
        guard let radius else { return min(area.width, area.height) / 2 }
        return max(radius - insetAmount, 0)
    }
}
