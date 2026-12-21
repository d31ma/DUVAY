using DuVay.Core;
using Microsoft.UI;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Media;

namespace DuVay;

/// <summary>
/// Puts the chosen accent source into the app resources. Fluent's own styles,
/// such as AccentButtonStyle, read SystemAccentColor, so replacing that one key
/// is how the Brand source reaches every control. It is replaced for the Light
/// and Dark themes only: high contrast keeps the system colours.
/// </summary>
public static class DuVayAccentResources
{
    private const string AccentKey = "SystemAccentColor";
    private const string AccentBgKey = "DuVayAccentBgBrush";
    private const string OverlayKey = "DuVayAccentOverlay";

    private static readonly DuVayTheme[] Themes = [DuVayTheme.Light, DuVayTheme.Dark, DuVayTheme.HighContrast];

    public static void Apply(ResourceDictionary resources, DuVayAccentSource source, DuVayPalette palette) =>
        Apply(resources, DuVayAccent.Override(source, palette));

    public static void Apply(ResourceDictionary resources, DuVayColor? color) =>
        Apply(resources, theme => DuVayAccent.ForTheme(theme, color));

    internal static void Apply(ResourceDictionary resources, Func<DuVayTheme, DuVayColor?> accent)
    {
        RemoveOverlays(resources);
        resources.MergedDictionaries.Add(Overlay(accent));
    }

    private static void RemoveOverlays(ResourceDictionary resources)
    {
        foreach (var overlay in resources.MergedDictionaries.Where(IsOverlay).ToList())
        {
            resources.MergedDictionaries.Remove(overlay);
        }
    }

    private static bool IsOverlay(ResourceDictionary dictionary) =>
        dictionary.MergedDictionaries.Count == 0 && dictionary.ContainsKey(OverlayKey);

    private static ResourceDictionary Overlay(Func<DuVayTheme, DuVayColor?> accent)
    {
        var overlay = new ResourceDictionary { [OverlayKey] = true };
        foreach (var theme in Themes)
        {
            overlay.ThemeDictionaries[theme.ToString()] = ThemeAccent(accent(theme));
        }
        return overlay;
    }

    private static ResourceDictionary ThemeAccent(DuVayColor? color)
    {
        var resources = new ResourceDictionary();
        if (color is { } value)
        {
            resources[AccentKey] = ToColor(value);
            resources[AccentBgKey] = new SolidColorBrush(ToColor(value));
        }
        return resources;
    }

    private static Windows.UI.Color ToColor(DuVayColor color) =>
        ColorHelper.FromArgb(255, color.R, color.G, color.B);
}
