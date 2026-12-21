using Avalonia;
using Avalonia.Controls;
using Avalonia.Headless;
using Avalonia.Headless.XUnit;
using Avalonia.Media;
using Avalonia.Styling;
using DuVay.Core;
using Xunit;

namespace DuVay.Avalonia.Tests;

public class DuVayThemeTests
{
    [AvaloniaFact]
    public void BrandAccentReplacesTheSystemAccent()
    {
        Application app = Application.Current!;
        DuVayTheme.Apply(app, DuVayAccentSource.Brand);
        Color accent = (Color)app.Resources["SystemAccentColor"]!;
        Assert.Equal(DuVayPalette.Light.AccentBg.R, accent.R);
    }

    [AvaloniaFact]
    public void TokenBrushesResolve()
    {
        Application app = Application.Current!;
        DuVayTheme.Apply(app, DuVayAccentSource.System);
        Assert.True(app.TryGetResource("DuVayAccentBgBrush", app.ActualThemeVariant, out object? brush));
        Assert.IsAssignableFrom<IBrush>(brush);
    }

    [AvaloniaFact]
    public void SystemContrastColoursReplaceTheFixedHighContrastVariant()
    {
        Application app = Application.Current!;
        DuVayTheme.Apply(app, DuVayAccentSource.System);
        DuVayColor pink = new(255, 0, 255, 1);
        DuVayTheme.ApplyHighContrast(app, DuVayPalette.FixedHighContrast with { Text = pink });
        Assert.True(app.TryGetResource("DuVayTextBrush", DuVayTheme.HighContrast, out object? brush));
        Assert.Equal(Color.FromRgb(255, 0, 255), ((ISolidColorBrush)brush!).Color);
    }

    [AvaloniaFact]
    public void TheLightVariantKeepsItsColoursWhenHighContrastIsReplaced()
    {
        Application app = Application.Current!;
        DuVayTheme.Apply(app, DuVayAccentSource.System);
        DuVayTheme.ApplyHighContrast(app, DuVayPalette.FixedHighContrast);
        Assert.True(app.TryGetResource("DuVayTextBrush", ThemeVariant.Light, out object? brush));
        Assert.Equal(Color.FromRgb(DuVayPalette.Light.Text.R, DuVayPalette.Light.Text.G, DuVayPalette.Light.Text.B), ((ISolidColorBrush)brush!).Color);
    }

    [AvaloniaFact]
    public void FilledButtonRendersWithoutError()
    {
        Application app = Application.Current!;
        DuVayTheme.Apply(app, DuVayAccentSource.System);
        Window window = new() { Content = new Button { Content = "Save", Classes = { "duvay-filled" } } };
        window.Show();
        Assert.NotNull(window.CaptureRenderedFrame());
    }

    [AvaloniaFact]
    public void StylesUseDifferentFontFamilies()
    {
        string native = FontOf(DuVayStyle.Native);
        string brand = FontOf(DuVayStyle.Brand);
        Assert.NotEqual(native, brand);
        Assert.Contains("Inter", native);
        Assert.Contains(DuVaySkin.Brand.FontFamily, brand);
    }

    [AvaloniaFact]
    public void BrandStyleForcesTheBrandAccent()
    {
        Application app = Application.Current!;
        DuVayTheme.Apply(app, DuVayAccentSource.System, DuVayStyle.Brand);
        Color accent = (Color)app.Resources["SystemAccentColor"]!;
        Assert.Equal(DuVayPalette.Light.AccentBg.R, accent.R);
    }

    [AvaloniaFact]
    public void BrandStyleRendersWithoutError()
    {
        Application app = Application.Current!;
        DuVayTheme.Apply(app, DuVayAccentSource.System, DuVayStyle.Brand);
        Window window = new() { Content = new Button { Content = "Save", Classes = { "duvay-filled" } } };
        window.Show();
        Assert.NotNull(window.CaptureRenderedFrame());
    }

    [AvaloniaTheory]
    [InlineData(FontWeight.Normal)]
    [InlineData(FontWeight.Medium)]
    [InlineData(FontWeight.SemiBold)]
    [InlineData(FontWeight.Bold)]
    public void BrandFontResolvesToTheBundledFace(FontWeight weight)
    {
        Typeface typeface = new(DuVayTheme.FontFor(DuVayStyle.Brand), FontStyle.Normal, weight);
        Assert.True(FontManager.Current.TryGetGlyphTypeface(typeface, out GlyphTypeface? face));
        Assert.StartsWith(DuVaySkin.Brand.FontFamily, face!.FamilyName);
        Assert.Equal(weight, face.Weight);
    }

    [AvaloniaFact]
    public void NativeFontIsNotTheBundledFont()
    {
        Assert.DoesNotContain(DuVaySkin.Brand.FontFamily, DuVayTheme.FontFor(DuVayStyle.Native).ToString());
    }

    [AvaloniaFact]
    public void HighContrastInheritsTheLightControls()
    {
        Assert.Equal(ThemeVariant.Light, DuVayTheme.HighContrast.InheritVariant);
    }

    private static string FontOf(DuVayStyle style)
    {
        Application app = Application.Current!;
        DuVayTheme.Apply(app, DuVayAccentSource.System, style);
        Button button = new() { Content = "Save" };
        Window window = new() { Content = button };
        window.Show();
        window.CaptureRenderedFrame();
        return button.FontFamily.ToString();
    }
}
