namespace DuVay.Core;

/// <summary>Decides whether DuVay replaces the Windows accent colour.</summary>
public static class DuVayAccent
{
    public static DuVayColor? Override(DuVayAccentSource source, DuVayPalette palette) => Choose(source, palette);

    private static DuVayColor? Choose(DuVayAccentSource source, DuVayPalette palette) =>
        source == DuVayAccentSource.Brand ? palette.AccentBg : null;
}
