using DuVay.Core;
using Xunit;

namespace DuVay.Core.Tests;

public class DuVayContrastTests
{
    private static readonly DuVayColor White = new(255, 255, 255, 1);
    private static readonly DuVayColor Black = new(0, 0, 0, 1);

    [Fact]
    public void BlackOnWhiteIsTwentyOneToOne()
    {
        Assert.Equal(21, DuVayContrast.Ratio(White, Black), 3);
    }

    [Fact]
    public void ReadablePicksWhiteOnADarkFill()
    {
        Assert.Equal(White, DuVayContrast.Readable(new DuVayColor(31, 111, 139, 1), White, Black));
    }

    [Fact]
    public void ReadablePicksTheDarkTextOnALightFill()
    {
        Assert.Equal(Black, DuVayContrast.Readable(new DuVayColor(255, 220, 90, 1), White, Black));
    }
}
