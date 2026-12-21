namespace DuVay.Core;

/// <summary>Decides accent, material, fonts and motion for a style.</summary>
public static class DuVayStylePolicy
{
    public static DuVayColor? AccentOverride(DuVayStyle style, DuVayAccentSource source, DuVayPalette palette) =>
        DuVayAccent.Override(EffectiveSource(style, source), palette);

    public static DuVayColor? ThemeAccent(DuVayStyle style, DuVayAccentSource source, DuVayPalette? pinned, DuVayTheme theme) =>
        DuVayAccent.ForTheme(theme, AccentOverride(style, source, PaletteFor(pinned, theme)));

    public static DuVayMaterialKind Material(DuVayStyle style, DuVaySurfaceKind surface, DuVayMaterialEnvironment environment) =>
        IsBrand(style) ? DuVayMaterialKind.Solid : DuVayMaterials.Choose(surface, environment);

    public static DuVayStyle OfApp(IEnumerable<DuVayStyle> dictionaryStyles) =>
        dictionaryStyles.DefaultIfEmpty(DuVayStyle.Native).Last();

    public static string FontFamily(DuVayStyle style) =>
        IsBrand(style) ? DuVaySkin.Brand.FontFamily : DuVaySkin.Fluent.FontFamily;

    public static string FontFamilyHeading(DuVayStyle style) =>
        IsBrand(style) ? DuVaySkin.Brand.FontFamilyHeading : DuVaySkin.Fluent.FontFamilyHeading;

    public static string FontFamilyMono(DuVayStyle style) =>
        IsBrand(style) ? DuVaySkin.Brand.FontFamilyMono : DuVaySkin.Fluent.FontFamilyMono;

    public static int MotionFastMilliseconds(DuVayStyle style) =>
        IsBrand(style) ? DuVaySkin.Brand.MotionDurationFastDuration : DuVaySkin.Fluent.MotionDurationFastDuration;

    public static int MotionMilliseconds(DuVayStyle style) =>
        IsBrand(style) ? DuVaySkin.Brand.MotionDurationDuration : DuVaySkin.Fluent.MotionDurationDuration;

    public static int MotionSlowMilliseconds(DuVayStyle style) =>
        IsBrand(style) ? DuVaySkin.Brand.MotionDurationSlowDuration : DuVaySkin.Fluent.MotionDurationSlowDuration;

    private static DuVayPalette PaletteFor(DuVayPalette? pinned, DuVayTheme theme) => pinned ?? DuVayPalette.For(theme);

    private static DuVayAccentSource EffectiveSource(DuVayStyle style, DuVayAccentSource source) =>
        IsBrand(style) ? DuVayAccentSource.Brand : source;

    private static bool IsBrand(DuVayStyle style) => style == DuVayStyle.Brand;
}
