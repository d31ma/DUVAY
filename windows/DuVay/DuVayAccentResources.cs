using DuVay.Core;
using Microsoft.UI;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Media;

namespace DuVay;

/// <summary>
/// Puts the chosen accent source into the app resources. Fluent's own styles,
/// such as AccentButtonStyle, read SystemAccentColor, so replacing that one key
/// is how the Brand source reaches every control.
/// </summary>
public static class DuVayAccentResources
{
    private const string AccentKey = "SystemAccentColor";
    private const string AccentBgKey = "DuVayAccentBgBrush";

    public static void Apply(ResourceDictionary resources, DuVayAccentSource source, DuVayPalette palette) =>
        Apply(resources, DuVayAccent.Override(source, palette));

    public static void Apply(ResourceDictionary resources, DuVayColor? color)
    {
        Replace(resources, AccentKey, color is null ? null : ToColor(color.Value));
        Replace(resources, AccentBgKey, color is null ? null : new SolidColorBrush(ToColor(color.Value)));
    }

    private static Windows.UI.Color ToColor(DuVayColor color) =>
        ColorHelper.FromArgb(255, color.R, color.G, color.B);

    private static void Replace(ResourceDictionary resources, string key, object? value)
    {
        if (value is null)
        {
            resources.Remove(key);
            return;
        }
        resources[key] = value;
    }
}
