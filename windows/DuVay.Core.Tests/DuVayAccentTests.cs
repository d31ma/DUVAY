using DuVay.Core;
using Xunit;

namespace DuVay.Core.Tests;

public class DuVayAccentTests
{
    [Fact]
    public void SystemSourceKeepsTheWindowsAccent()
    {
        Assert.Null(DuVayAccent.Override(DuVayAccentSource.System, DuVayPalette.Light));
    }

    [Fact]
    public void BrandSourceUsesTheAccentFillOfThePalette()
    {
        Assert.Equal(DuVayPalette.Dark.AccentBg, DuVayAccent.Override(DuVayAccentSource.Brand, DuVayPalette.Dark));
    }

    [Fact]
    public void SystemIsTheDefaultSource()
    {
        Assert.Equal(DuVayAccentSource.System, default(DuVayAccentSource));
    }
}
