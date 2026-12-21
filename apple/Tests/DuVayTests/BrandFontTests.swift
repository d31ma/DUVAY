import Testing
import SwiftUI
import CoreText
@testable import DuVay

@Suite("Brand font")
struct BrandFontTests {

    @Test("each bundled file holds the face the loader asks for", arguments: [
        ("IBMPlexSans-Regular", "IBMPlexSans"),
        ("IBMPlexSans-Medium", "IBMPlexSans-Medm"),
        ("IBMPlexSans-SemiBold", "IBMPlexSans-SmBld"),
        ("IBMPlexSans-Bold", "IBMPlexSans-Bold"),
    ])
    func bundledFace(file: String, name: String) {
        #expect(DuVayBrandFont.postScriptName(of: file) == name)
    }

    @Test("brand picks the face for the weight, and the system can load it", arguments: [
        (Font.Weight.light, "IBMPlexSans"),
        (.regular, "IBMPlexSans"),
        (.medium, "IBMPlexSans-Medm"),
        (.semibold, "IBMPlexSans-SmBld"),
        (.bold, "IBMPlexSans-Bold"),
        (.heavy, "IBMPlexSans-Bold"),
    ])
    func brandFace(weight: Font.Weight, name: String) {
        #expect(DuVayStylePolicy.fontName(style: .brand, weight: weight) == name)
        let font = CTFontCreateWithName(name as CFString, 12, nil)
        #expect(CTFontCopyPostScriptName(font) as String == name)
    }

    @Test("native asks for no bundled face")
    func nativeFace() {
        #expect(DuVayStylePolicy.fontName(style: .native, weight: .regular) == nil)
    }

    @Test("the license ships with the fonts")
    func license() {
        #expect(DuVayBrandFont.url(forResource: "LICENSE", withExtension: "txt") != nil)
    }
}
