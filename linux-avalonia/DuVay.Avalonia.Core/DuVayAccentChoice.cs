namespace DuVay.Core;

public static class DuVayAccentChoice
{
    public static DuVayColor Resolve(DuVayAccentSource source, DuVayColor? systemColor, DuVayPalette palette) =>
        UsesSystem(source) ? systemColor ?? palette.AccentBg : palette.AccentBg;

    private static bool UsesSystem(DuVayAccentSource source) => source == DuVayAccentSource.System;
}
