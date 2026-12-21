using DuVay.Core;
using Xunit;

namespace DuVay.Core.Tests;

public class DuVayContrastPaletteTests
{
    private static readonly DuVayColor Window = new(1, 0, 0, 1);
    private static readonly DuVayColor WindowText = new(2, 0, 0, 1);
    private static readonly DuVayColor Highlight = new(3, 0, 0, 1);
    private static readonly DuVayColor HighlightText = new(4, 0, 0, 1);

    private static DuVayColor Read(DuVaySystemColor color) => color switch
    {
        DuVaySystemColor.Window => Window,
        DuVaySystemColor.WindowText => WindowText,
        DuVaySystemColor.Highlight => Highlight,
        _ => HighlightText,
    };

    [Fact]
    public void StatesUseTheHighlightPair()
    {
        var palette = DuVayPalette.FromSystem(Read);
        Assert.Equal(
            [Highlight, HighlightText, Highlight, HighlightText, Highlight, HighlightText],
            [palette.Hover, palette.OnHover, palette.HighlightColor, palette.OnHighlightColor, palette.Selected, palette.SelectedText]);
    }

    [Fact]
    public void SurfaceAndTextUseTheWindowPair()
    {
        var palette = DuVayPalette.FromSystem(Read);
        Assert.Equal([Window, WindowText], [palette.Surface, palette.Text]);
    }

    [Fact]
    public void EveryColourComesFromTheSystem()
    {
        var palette = DuVayPalette.FromSystem(Read);
        var colors = typeof(DuVayPalette).GetProperties()
            .Where(property => property.PropertyType == typeof(DuVayColor))
            .Select(property => (DuVayColor)property.GetValue(palette)!);
        Assert.All(colors, color => Assert.Contains(color, new[] { Window, WindowText, Highlight, HighlightText }));
    }

    [Fact]
    public void WindowsReadsTheSystemAndOtherSystemsKeepTheFixedColours()
    {
        Assert.Equal(OperatingSystem.IsWindows(), DuVayPalette.HighContrast != DuVayPalette.FixedHighContrast);
    }

    [Fact]
    public void TheSystemIsReadAgainOnEveryCall()
    {
        var reads = 0;
        DuVayColor Count(DuVaySystemColor color) => new((byte)++reads, 0, 0, 1);
        Assert.NotEqual(DuVayPalette.FromSystem(Count), DuVayPalette.FromSystem(Count));
    }
}
