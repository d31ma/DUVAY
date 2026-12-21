import CoreText
import SwiftUI

enum DuVayBrandFont {
    private static let faces: [(file: String, name: String)] = [
        ("IBMPlexSans-Regular", "IBMPlexSans"),
        ("IBMPlexSans-Medium", "IBMPlexSans-Medm"),
        ("IBMPlexSans-SemiBold", "IBMPlexSans-SmBld"),
        ("IBMPlexSans-Bold", "IBMPlexSans-Bold"),
    ]

    private static let isRegistered: Bool = register()

    static func registeredFace(for weight: Font.Weight) -> String {
        _ = isRegistered
        return faces[faceIndex(for: weight)].name
    }

    static func url(forResource resource: String, withExtension type: String) -> URL? {
        Bundle.module.url(forResource: resource, withExtension: type, subdirectory: "Fonts")
    }

    static func postScriptName(of file: String) -> String? {
        url(forResource: file, withExtension: "otf").flatMap(firstPostScriptName)
    }

    private static func faceIndex(for weight: Font.Weight) -> Int {
        switch weight {
        case .medium: return 1
        case .semibold: return 2
        case .bold, .heavy, .black: return 3
        default: return 0
        }
    }

    private static func register() -> Bool {
        faces.map(\.file).map(registerFile).allSatisfy { $0 }
    }

    private static func registerFile(_ file: String) -> Bool {
        url(forResource: file, withExtension: "otf").map(registerFont) == true
    }

    private static func registerFont(at url: URL) -> Bool {
        CTFontManagerRegisterFontsForURL(url as CFURL, .process, nil)
    }

    private static func firstPostScriptName(at url: URL) -> String? {
        let descriptors = CTFontManagerCreateFontDescriptorsFromURL(url as CFURL) as? [CTFontDescriptor]
        return descriptors?.first.flatMap(name(of:))
    }

    private static func name(of descriptor: CTFontDescriptor) -> String? {
        CTFontDescriptorCopyAttribute(descriptor, kCTFontNameAttribute) as? String
    }
}
