using Avalonia;
using Avalonia.Headless.XUnit;
using Avalonia.Media;
using Avalonia.Styling;
using DuVay.Core;
using Xunit;

namespace DuVay.Avalonia.Tests;

public class DuVayHighContrastVariantTests
{
    private static readonly DuVayColor Black = new(0, 0, 0, 1);
    private static readonly DuVayColor White = new(255, 255, 255, 1);

    [Fact]
    public void ADarkWindowColourPicksTheDarkBase() =>
        Assert.Equal(DuVayTheme.HighContrastDark, DuVayTheme.HighContrastFor(DuVayPalette.FixedHighContrast with { Surface = Black }));

    [Fact]
    public void ALightWindowColourPicksTheLightBase() =>
        Assert.Equal(DuVayTheme.HighContrast, DuVayTheme.HighContrastFor(DuVayPalette.FixedHighContrast with { Surface = White }));

    [Fact]
    public void TheDarkVariantInheritsFromDark() =>
        Assert.Equal(ThemeVariant.Dark, DuVayTheme.HighContrastDark.InheritVariant);

    [AvaloniaFact]
    public void TheSystemColoursReachTheDarkVariantToo()
    {
        Application app = Application.Current!;
        DuVayTheme.Apply(app, DuVayAccentSource.System);
        DuVayColor pink = new(255, 0, 255, 1);
        DuVayTheme.ApplyHighContrast(app, DuVayPalette.FixedHighContrast with { Text = pink });
        Assert.True(app.TryGetResource("DuVayTextBrush", DuVayTheme.HighContrastDark, out object? brush));
        Assert.Equal(Color.FromRgb(255, 0, 255), ((ISolidColorBrush)brush!).Color);
    }
}
