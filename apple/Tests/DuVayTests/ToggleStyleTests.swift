import Testing
import SwiftUI
@testable import DuVay

#if os(macOS)
import AppKit

@MainActor
@Suite("Toggle style on macOS")
struct ToggleStyleTests {
    private func width<V: View>(_ view: V) -> CGFloat {
        NSHostingView(rootView: view).fittingSize.width
    }

    @Test("the toggle is drawn as a switch, not a checkbox")
    func drawnAsSwitch() {
        let checkbox = width(Toggle("Toggle", isOn: .constant(true)).toggleStyle(.checkbox))
        let toggle = width(DuVayToggle("Toggle", isOn: .constant(true)))
        #expect(toggle > checkbox + 15)
    }
}
#endif
