using DuVay.Core;
using Microsoft.UI.Composition.SystemBackdrops;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Microsoft.UI.Xaml.Media;
using Windows.UI.ViewManagement;

namespace DuVay;

/// <summary>Applies Mica to windows and Acrylic to transient surfaces, and falls back to a solid surface.</summary>
public static class DuVayMaterialBackdrop
{
    public static DuVayMaterialEnvironment ReadEnvironment() => new(
        MicaController.IsSupported(),
        DesktopAcrylicController.IsSupported(),
        new AccessibilitySettings().HighContrast,
        IsBatterySaver(),
        new UISettings().AdvancedEffectsEnabled);

    public static SystemBackdrop? Create(DuVaySurfaceKind surface, DuVayMaterialEnvironment environment) =>
        Create(DuVayStyle.Native, surface, environment);

    public static SystemBackdrop? Create(DuVayStyle style, DuVaySurfaceKind surface, DuVayMaterialEnvironment environment) =>
        DuVayStylePolicy.Material(style, surface, environment) switch
        {
            DuVayMaterialKind.Mica => new MicaBackdrop(),
            DuVayMaterialKind.Acrylic => new DesktopAcrylicBackdrop(),
            _ => null,
        };

    public static void ApplyToWindow(Window window) => ApplyToWindow(window, DuVayStyle.Native);

    public static void ApplyToWindow(Window window, DuVayStyle style) =>
        window.SystemBackdrop = Create(style, DuVaySurfaceKind.Window, ReadEnvironment());

    public static DuVayStyle AppStyle() =>
        DuVayStylePolicy.OfApp(DuVayThemeDictionaries(Application.Current?.Resources).Select(dictionary => dictionary.DuVayStyle));

    public static void ApplyToFlyout(FlyoutBase flyout) => ApplyToFlyout(flyout, AppStyle());

    public static void ApplyToFlyout(FlyoutBase flyout, DuVayStyle style) =>
        flyout.SystemBackdrop = Create(style, DuVaySurfaceKind.Transient, ReadEnvironment());

    private static IEnumerable<DuVayThemeDictionary> DuVayThemeDictionaries(ResourceDictionary? resources) =>
        resources?.MergedDictionaries.OfType<DuVayThemeDictionary>() ?? Enumerable.Empty<DuVayThemeDictionary>();

    private static bool IsBatterySaver() =>
        Windows.System.Power.PowerManager.EnergySaverStatus == Windows.System.Power.EnergySaverStatus.On;
}
