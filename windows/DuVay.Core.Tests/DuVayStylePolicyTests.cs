using DuVay.Core;
using Xunit;

namespace DuVay.Core.Tests;

public class DuVayStylePolicyTests
{
    [Fact]
    public void AnAppWithNoDuVayDictionaryIsNative()
    {
        Assert.Equal(DuVayStyle.Native, DuVayStylePolicy.OfApp(Array.Empty<DuVayStyle>()));
    }

    [Fact]
    public void AnAppFollowsItsDuVayDictionary()
    {
        Assert.Equal(DuVayStyle.Brand, DuVayStylePolicy.OfApp(new[] { DuVayStyle.Brand }));
    }

    [Fact]
    public void TheDictionaryMergedLastWins()
    {
        Assert.Equal(DuVayStyle.Native, DuVayStylePolicy.OfApp(new[] { DuVayStyle.Brand, DuVayStyle.Native }));
    }

    [Theory]
    [InlineData(DuVayStyle.Native, DuVayMaterialKind.Acrylic)]
    [InlineData(DuVayStyle.Brand, DuVayMaterialKind.Solid)]
    public void ATransientSurfaceTakesItsMaterialFromTheAppStyle(DuVayStyle appStyle, DuVayMaterialKind expected)
    {
        var environment = new DuVayMaterialEnvironment(true, true, false, false, true);
        DuVayStyle style = DuVayStylePolicy.OfApp(new[] { appStyle });
        Assert.Equal(expected, DuVayStylePolicy.Material(style, DuVaySurfaceKind.Transient, environment));
    }

    [Fact]
    public void NativeIsTheDefaultStyle()
    {
        Assert.Equal(DuVayStyle.Native, default(DuVayStyle));
    }

    [Fact]
    public void NativeWithSystemAccentKeepsTheWindowsAccent()
    {
        Assert.Null(DuVayStylePolicy.AccentOverride(DuVayStyle.Native, DuVayAccentSource.System, DuVayPalette.Light));
    }

    [Fact]
    public void NativeWithBrandAccentUsesTheBrandAccent()
    {
        Assert.Equal(DuVayPalette.Light.AccentBg, DuVayStylePolicy.AccentOverride(DuVayStyle.Native, DuVayAccentSource.Brand, DuVayPalette.Light));
    }

    [Theory]
    [InlineData(DuVayAccentSource.System)]
    [InlineData(DuVayAccentSource.Brand)]
    public void BrandStyleAlwaysUsesTheBrandAccent(DuVayAccentSource source)
    {
        Assert.Equal(DuVayPalette.Dark.AccentBg, DuVayStylePolicy.AccentOverride(DuVayStyle.Brand, source, DuVayPalette.Dark));
    }

    [Theory]
    [InlineData(DuVayMaterialKind.Mica, DuVaySurfaceKind.Window)]
    [InlineData(DuVayMaterialKind.Acrylic, DuVaySurfaceKind.Transient)]
    public void NativeKeepsTheSystemMaterial(DuVayMaterialKind expected, DuVaySurfaceKind surface)
    {
        var environment = new DuVayMaterialEnvironment(true, true, false, false, true);
        Assert.Equal(expected, DuVayStylePolicy.Material(DuVayStyle.Native, surface, environment));
    }

    [Theory]
    [InlineData(DuVaySurfaceKind.Window)]
    [InlineData(DuVaySurfaceKind.Transient)]
    public void BrandNeverUsesMicaOrAcrylic(DuVaySurfaceKind surface)
    {
        var environment = new DuVayMaterialEnvironment(true, true, false, false, true);
        Assert.Equal(DuVayMaterialKind.Solid, DuVayStylePolicy.Material(DuVayStyle.Brand, surface, environment));
    }

    [Fact]
    public void NativeReadsTheFluentFonts()
    {
        Assert.Equal(DuVaySkin.Fluent.FontFamily, DuVayStylePolicy.FontFamily(DuVayStyle.Native));
        Assert.Equal(DuVaySkin.Fluent.FontFamilyHeading, DuVayStylePolicy.FontFamilyHeading(DuVayStyle.Native));
        Assert.Equal(DuVaySkin.Fluent.FontFamilyMono, DuVayStylePolicy.FontFamilyMono(DuVayStyle.Native));
    }

    [Fact]
    public void BrandReadsTheBrandFonts()
    {
        Assert.Equal(DuVaySkin.Brand.FontFamily, DuVayStylePolicy.FontFamily(DuVayStyle.Brand));
        Assert.Equal(DuVaySkin.Brand.FontFamilyHeading, DuVayStylePolicy.FontFamilyHeading(DuVayStyle.Brand));
        Assert.Equal(DuVaySkin.Brand.FontFamilyMono, DuVayStylePolicy.FontFamilyMono(DuVayStyle.Brand));
    }

    [Fact]
    public void TheTwoStylesUseDifferentFonts()
    {
        Assert.NotEqual(DuVayStylePolicy.FontFamily(DuVayStyle.Native), DuVayStylePolicy.FontFamily(DuVayStyle.Brand));
    }

    [Theory]
    [InlineData(DuVayStyle.Native, DuVayAccentSource.System)]
    [InlineData(DuVayStyle.Native, DuVayAccentSource.Brand)]
    [InlineData(DuVayStyle.Brand, DuVayAccentSource.System)]
    [InlineData(DuVayStyle.Brand, DuVayAccentSource.Brand)]
    public void HighContrastAlwaysKeepsTheSystemColours(DuVayStyle style, DuVayAccentSource source)
    {
        Assert.Null(DuVayStylePolicy.ThemeAccent(style, source, null, DuVayTheme.HighContrast));
        Assert.Null(DuVayStylePolicy.ThemeAccent(style, source, DuVayPalette.Light, DuVayTheme.HighContrast));
    }

    [Fact]
    public void HighContrastRefusesAnAccentTheAppPassesIn()
    {
        Assert.Null(DuVayAccent.ForTheme(DuVayTheme.HighContrast, DuVayPalette.Light.AccentBg));
    }

    [Fact]
    public void TheBrandAccentFollowsTheTheme()
    {
        Assert.Equal(DuVayPalette.Light.AccentBg, DuVayStylePolicy.ThemeAccent(DuVayStyle.Brand, DuVayAccentSource.System, null, DuVayTheme.Light));
        Assert.Equal(DuVayPalette.Dark.AccentBg, DuVayStylePolicy.ThemeAccent(DuVayStyle.Brand, DuVayAccentSource.System, null, DuVayTheme.Dark));
    }

    [Fact]
    public void APaletteTheAppSetsIsUsedInLightAndDark()
    {
        Assert.Equal(DuVayPalette.Light.AccentBg, DuVayStylePolicy.ThemeAccent(DuVayStyle.Brand, DuVayAccentSource.System, DuVayPalette.Light, DuVayTheme.Dark));
    }

    [Fact]
    public void NativeReadsTheFluentMotionTimes()
    {
        Assert.Equal(DuVaySkin.Fluent.MotionDurationFastDuration, DuVayStylePolicy.MotionFastMilliseconds(DuVayStyle.Native));
        Assert.Equal(DuVaySkin.Fluent.MotionDurationDuration, DuVayStylePolicy.MotionMilliseconds(DuVayStyle.Native));
        Assert.Equal(DuVaySkin.Fluent.MotionDurationSlowDuration, DuVayStylePolicy.MotionSlowMilliseconds(DuVayStyle.Native));
    }

    [Fact]
    public void BrandReadsTheBrandMotionTimes()
    {
        Assert.Equal(DuVaySkin.Brand.MotionDurationFastDuration, DuVayStylePolicy.MotionFastMilliseconds(DuVayStyle.Brand));
        Assert.Equal(DuVaySkin.Brand.MotionDurationDuration, DuVayStylePolicy.MotionMilliseconds(DuVayStyle.Brand));
        Assert.Equal(DuVaySkin.Brand.MotionDurationSlowDuration, DuVayStylePolicy.MotionSlowMilliseconds(DuVayStyle.Brand));
    }
}
