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
}
