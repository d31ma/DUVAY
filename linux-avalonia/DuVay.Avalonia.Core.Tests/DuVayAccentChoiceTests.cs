using DuVay.Core;
using Xunit;

namespace DuVay.Core.Tests;

public class DuVayAccentChoiceTests
{
    private static readonly DuVayColor SystemColor = new(10, 20, 30, 1);

    [Fact]
    public void SystemSourceUsesTheSystemAccent()
    {
        Assert.Equal(SystemColor, DuVayAccentChoice.Resolve(DuVayAccentSource.System, SystemColor, DuVayPalette.Light));
    }

    [Fact]
    public void SystemSourceFallsBackToTheBrandAccentWhenTheSystemHasNone()
    {
        Assert.Equal(DuVayPalette.Light.AccentBg, DuVayAccentChoice.Resolve(DuVayAccentSource.System, null, DuVayPalette.Light));
    }

    [Fact]
    public void BrandSourceUsesTheAccentFillOfThePalette()
    {
        Assert.Equal(DuVayPalette.Dark.AccentBg, DuVayAccentChoice.Resolve(DuVayAccentSource.Brand, SystemColor, DuVayPalette.Dark));
    }

    [Fact]
    public void SystemIsTheDefaultSource()
    {
        Assert.Equal(DuVayAccentSource.System, default(DuVayAccentSource));
    }
}
