using Avalonia;
using Avalonia.Controls;
using Avalonia.Headless;
using Avalonia.Headless.XUnit;
using Avalonia.Media;
using Avalonia.Styling;
using DuVay.Core;
using Xunit;

namespace DuVay.Avalonia.Tests;

public class DuVayLookFaultTests
{
    [AvaloniaTheory]
    [InlineData("Light")]
    [InlineData("Dark")]
    public void NativeFilledButtonFillsWithTheSystemAccent(string variantName)
    {
        Application app = Application.Current!;
        DuVayTheme.Apply(app, DuVayAccentSource.System, DuVayStyle.Native);
        Color system = app.PlatformSettings!.GetColorValues().AccentColor1;
        Assert.Equal(system, FillOf(app, VariantOf(variantName)));
    }

    [AvaloniaTheory]
    [InlineData("Light")]
    [InlineData("Dark")]
    public void BrandFilledButtonKeepsTheBrandFill(string variantName)
    {
        Application app = Application.Current!;
        DuVayTheme.Apply(app, DuVayAccentSource.System, DuVayStyle.Brand);
        DuVayPalette palette = variantName == "Dark" ? DuVayPalette.Dark : DuVayPalette.Light;
        Assert.Equal(ColorOf(palette.AccentBg), FillOf(app, VariantOf(variantName)));
    }

    [AvaloniaFact]
    public void AccentFillGoesBackToTheTokenWhenTheBrandIsChosenAfterwards()
    {
        Application app = Application.Current!;
        DuVayTheme.Apply(app, DuVayAccentSource.System, DuVayStyle.Native);
        DuVayTheme.ApplyAccent(app, DuVayAccentSource.Brand, DuVayStyle.Native);
        Assert.Equal(ColorOf(DuVayPalette.Light.AccentBg), FillOf(app, ThemeVariant.Light));
    }

    [AvaloniaFact]
    public void HighContrastNeverGetsTheSystemFill()
    {
        Application app = Application.Current!;
        DuVayTheme.Apply(app, DuVayAccentSource.System, DuVayStyle.Native);
        DuVayTheme.ApplyHighContrast(app, DuVayPalette.FixedHighContrast);
        Assert.Equal(ColorOf(DuVayPalette.FixedHighContrast.AccentBg), FillOf(app, DuVayTheme.HighContrast));
    }

    [AvaloniaFact]
    public void HighContrastKeepsItsTokenFillWithoutAnExplicitHighContrastCall()
    {
        Application app = Application.Current!;
        app.Resources.ThemeDictionaries.Remove(DuVayTheme.HighContrast);
        DuVayTheme.ApplyAccent(app, DuVayAccentSource.System, DuVayStyle.Native);
        Assert.Equal(ColorOf(DuVayPalette.HighContrast.AccentBg), FillOf(app, DuVayTheme.HighContrast));
    }

    [AvaloniaTheory]
    [InlineData(DuVayStyle.Native, "Light")]
    [InlineData(DuVayStyle.Native, "Dark")]
    [InlineData(DuVayStyle.Brand, "Light")]
    [InlineData(DuVayStyle.Brand, "Dark")]
    public void WindowUsesTheSurfaceToken(DuVayStyle style, string variantName)
    {
        Application app = Application.Current!;
        DuVayTheme.Apply(app, DuVayAccentSource.System, style);
        app.RequestedThemeVariant = VariantOf(variantName);
        Window window = new() { Content = new Border() };
        window.Show();
        DuVayPalette palette = variantName == "Dark" ? DuVayPalette.Dark : DuVayPalette.Light;
        Assert.Equal(ColorOf(palette.Surface), ((ISolidColorBrush)window.Background!).Color);
    }

    [AvaloniaTheory]
    [InlineData("Light")]
    [InlineData("Dark")]
    public void CardUsesTheSurfaceContainerAndBorderTokens(string variantName)
    {
        Application app = Application.Current!;
        DuVayTheme.Apply(app, DuVayAccentSource.System, DuVayStyle.Native);
        app.RequestedThemeVariant = VariantOf(variantName);
        Border card = new() { Classes = { "duvay-card" } };
        Window window = new() { Content = card };
        window.Show();
        DuVayPalette palette = variantName == "Dark" ? DuVayPalette.Dark : DuVayPalette.Light;
        Assert.Equal(ColorOf(palette.SurfaceContainerHigh), ((ISolidColorBrush)card.Background!).Color);
        Assert.Equal(ColorOf(palette.Border), ((ISolidColorBrush)card.BorderBrush!).Color);
        Assert.Equal(new Thickness(1), card.BorderThickness);
    }

    [AvaloniaTheory]
    [InlineData("Light")]
    [InlineData("Dark")]
    public void CardIsToldApartFromTheWindowByRealPixelDifference(string variantName)
    {
        DuVayPalette palette = variantName == "Dark" ? DuVayPalette.Dark : DuVayPalette.Light;
        Assert.NotEqual(palette.Surface, palette.SurfaceContainerHigh);
        Assert.NotEqual(palette.Surface, palette.Border);
    }

    private static ThemeVariant VariantOf(string name) => name == "Dark" ? ThemeVariant.Dark : ThemeVariant.Light;

    private static Color ColorOf(DuVayColor colour) => Color.FromArgb((byte)Math.Round(colour.A * 255), colour.R, colour.G, colour.B);

    private static Color FillOf(Application app, ThemeVariant variant)
    {
        Assert.True(app.TryGetResource("DuVayAccentBgBrush", variant, out object? brush));
        return ((ISolidColorBrush)brush!).Color;
    }
}
