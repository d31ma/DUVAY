using DuVay.Core;
using Xunit;

namespace DuVay.Core.Tests;

public class DuVayTokenTests
{
    [Fact]
    public void LightAndDarkPalettesDiffer()
    {
        Assert.NotEqual(DuVayPalette.Light.AccentBg, DuVayPalette.Dark.AccentBg);
    }

    [Fact]
    public void HighContrastPaletteExists()
    {
        Assert.Equal(DuVayPalette.HighContrast, DuVayPalette.For(DuVayTheme.HighContrast));
    }

    [Fact]
    public void TouchTargetIsAtLeast44()
    {
        Assert.True(DuVayTokens.TouchMin >= 44);
    }
}
