using DuVay.Core;
using Xunit;

namespace DuVay.Core.Tests;

public class DuVayStyleAccentTests
{
    private static readonly DuVayColor SystemColor = new(10, 20, 30, 1);

    [Fact]
    public void NativeIsTheDefaultStyle()
    {
        Assert.Equal(DuVayStyle.Native, default(DuVayStyle));
    }

    [Fact]
    public void NativeKeepsTheSystemAccentChoice()
    {
        Assert.Equal(SystemColor, DuVayAccentChoice.Resolve(DuVayStyle.Native, DuVayAccentSource.System, SystemColor, DuVayPalette.Light));
    }

    [Fact]
    public void NativeKeepsTheBrandAccentChoice()
    {
        Assert.Equal(DuVayPalette.Light.AccentBg, DuVayAccentChoice.Resolve(DuVayStyle.Native, DuVayAccentSource.Brand, SystemColor, DuVayPalette.Light));
    }

    [Fact]
    public void BrandStyleForcesTheBrandAccentWhateverTheSource()
    {
        Assert.Equal(DuVayPalette.Dark.AccentBg, DuVayAccentChoice.Resolve(DuVayStyle.Brand, DuVayAccentSource.System, SystemColor, DuVayPalette.Dark));
    }

    [Fact]
    public void BrandStyleWithBrandSourceUsesTheBrandAccent()
    {
        Assert.Equal(DuVayPalette.Dark.AccentBg, DuVayAccentChoice.Resolve(DuVayStyle.Brand, DuVayAccentSource.Brand, SystemColor, DuVayPalette.Dark));
    }
}
