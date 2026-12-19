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
        DuVayMaterials.Choose(surface, environment) switch
        {
            DuVayMaterialKind.Mica => new MicaBackdrop(),
            DuVayMaterialKind.Acrylic => new DesktopAcrylicBackdrop(),
            _ => null,
        };

    public static void ApplyToWindow(Window window) =>
        window.SystemBackdrop = Create(DuVaySurfaceKind.Window, ReadEnvironment());

    public static void ApplyToFlyout(FlyoutBase flyout) =>
        flyout.SystemBackdrop = Create(DuVaySurfaceKind.Transient, ReadEnvironment());

    private static bool IsBatterySaver() =>
        Windows.System.Power.PowerManager.EnergySaverStatus == Windows.System.Power.EnergySaverStatus.On;
}
