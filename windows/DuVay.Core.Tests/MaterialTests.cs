using DuVay.Core;
using Xunit;

namespace DuVay.Core.Tests;

public class MaterialTests
{
    private static readonly DuVayMaterialEnvironment Full = new(true, true, false, false, true);

    [Fact]
    public void WindowUsesMica() =>
        Assert.Equal(DuVayMaterialKind.Mica, DuVayMaterials.Choose(DuVaySurfaceKind.Window, Full));

    [Fact]
    public void TransientSurfaceUsesAcrylic() =>
        Assert.Equal(DuVayMaterialKind.Acrylic, DuVayMaterials.Choose(DuVaySurfaceKind.Transient, Full));

    [Fact]
    public void OlderWindowsWithoutMicaIsSolid() =>
        Assert.Equal(DuVayMaterialKind.Solid, DuVayMaterials.Choose(DuVaySurfaceKind.Window, Full with { MicaSupported = false }));

    [Fact]
    public void MissingAcrylicIsSolid() =>
        Assert.Equal(DuVayMaterialKind.Solid, DuVayMaterials.Choose(DuVaySurfaceKind.Transient, Full with { AcrylicSupported = false }));

    [Fact]
    public void HighContrastIsSolid() =>
        Assert.Equal(DuVayMaterialKind.Solid, DuVayMaterials.Choose(DuVaySurfaceKind.Window, Full with { HighContrast = true }));

    [Fact]
    public void BatterySaverIsSolid() =>
        Assert.Equal(DuVayMaterialKind.Solid, DuVayMaterials.Choose(DuVaySurfaceKind.Transient, Full with { BatterySaver = true }));

    [Fact]
    public void TransparencyOffIsSolid() =>
        Assert.Equal(DuVayMaterialKind.Solid, DuVayMaterials.Choose(DuVaySurfaceKind.Window, Full with { TransparencyEnabled = false }));
}
