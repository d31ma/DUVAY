namespace DuVay.Core;

public enum DuVaySurfaceKind { Window, Transient }

public enum DuVayMaterialKind { Solid, Mica, Acrylic }

/// <summary>What the current Windows session allows.</summary>
public readonly record struct DuVayMaterialEnvironment(
    bool MicaSupported,
    bool AcrylicSupported,
    bool HighContrast,
    bool BatterySaver,
    bool TransparencyEnabled);

/// <summary>Chooses the material for a surface: Mica for windows, Acrylic for transient surfaces.</summary>
public static class DuVayMaterials
{
    public static DuVayMaterialKind Choose(DuVaySurfaceKind surface, DuVayMaterialEnvironment environment) =>
        AllowsMaterial(environment) ? Wanted(surface, environment) : DuVayMaterialKind.Solid;

    private static bool AllowsMaterial(DuVayMaterialEnvironment environment) =>
        environment.TransparencyEnabled && !environment.HighContrast && !environment.BatterySaver;

    private static DuVayMaterialKind Wanted(DuVaySurfaceKind surface, DuVayMaterialEnvironment environment) =>
        surface == DuVaySurfaceKind.Window
            ? Or(environment.MicaSupported, DuVayMaterialKind.Mica)
            : Or(environment.AcrylicSupported, DuVayMaterialKind.Acrylic);

    private static DuVayMaterialKind Or(bool supported, DuVayMaterialKind kind) =>
        supported ? kind : DuVayMaterialKind.Solid;
}
