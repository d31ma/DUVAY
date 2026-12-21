namespace DuVay.Core;

/// <summary>Decides whether DuVay replaces the Windows accent colour.</summary>
public static class DuVayAccent
{
    public static DuVayColor? Override(DuVayAccentSource source, DuVayPalette palette) => Choose(source, palette);

    /// <summary>High contrast always keeps the system colours.</summary>
    public static DuVayColor? ForTheme(DuVayTheme theme, DuVayColor? accent) => KeepSystem(theme, accent);

    private static DuVayColor? KeepSystem(DuVayTheme theme, DuVayColor? accent) =>
        theme == DuVayTheme.HighContrast ? null : accent;

    private static DuVayColor? Choose(DuVayAccentSource source, DuVayPalette palette) =>
        source == DuVayAccentSource.Brand ? palette.AccentBg : null;
}
