enum DuVayPlatform: Sendable, CaseIterable {
    case ios
    case macos

    static var current: DuVayPlatform {
        #if os(iOS)
        return .ios
        #else
        return .macos
        #endif
    }
}
