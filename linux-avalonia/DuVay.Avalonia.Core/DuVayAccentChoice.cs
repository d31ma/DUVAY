namespace DuVay.Core;

public static class DuVayAccentChoice
{
    public static DuVayColor Resolve(DuVayAccentSource source, DuVayColor? systemColor, DuVayPalette palette) =>
        UsesSystem(source) ? systemColor ?? palette.AccentBg : palette.AccentBg;

    public static DuVayColor Resolve(DuVayStyle style, DuVayAccentSource source, DuVayColor? systemColor, DuVayPalette palette) =>
        Resolve(EffectiveSource(style, source), systemColor, palette);

    private static DuVayAccentSource EffectiveSource(DuVayStyle style, DuVayAccentSource source) =>
        style == DuVayStyle.Brand ? DuVayAccentSource.Brand : source;

    private static bool UsesSystem(DuVayAccentSource source) => source == DuVayAccentSource.System;
}
