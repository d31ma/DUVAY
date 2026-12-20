using Avalonia;
using Avalonia.Controls;
using Avalonia.Headless;
using Avalonia.Headless.XUnit;
using Avalonia.Media;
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
