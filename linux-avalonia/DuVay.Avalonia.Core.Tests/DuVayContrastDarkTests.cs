using DuVay.Core;
using Xunit;

namespace DuVay.Core.Tests;

public class DuVayContrastDarkTests
{
    private static readonly DuVayColor Black = new(0, 0, 0, 1);
    private static readonly DuVayColor White = new(255, 255, 255, 1);

    [Fact]
    public void BlackIsDark() => Assert.True(DuVayContrast.IsDark(Black));

    [Fact]
    public void WhiteIsNotDark() => Assert.False(DuVayContrast.IsDark(White));

    [Fact]
    public void TheDarkSurfaceTokenIsDark() => Assert.True(DuVayContrast.IsDark(DuVayPalette.Dark.Surface));

    [Fact]
    public void TheLightSurfaceTokenIsNotDark() => Assert.False(DuVayContrast.IsDark(DuVayPalette.Light.Surface));
}
