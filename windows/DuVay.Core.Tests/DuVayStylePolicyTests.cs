using DuVay.Core;
using Xunit;

namespace DuVay.Core.Tests;

public class DuVayStylePolicyTests
{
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
