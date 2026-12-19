using DuVay.Core;
using Microsoft.UI;
using Microsoft.UI.Xaml;

namespace DuVay;

/// <summary>
/// Puts the chosen accent source into the app resources. Fluent's own styles,
/// such as AccentButtonStyle, read SystemAccentColor, so replacing that one key
/// is how the Brand source reaches every control.
/// </summary>
public static class DuVayAccentResources
{
    private const string AccentKey = "SystemAccentColor";

    public static void Apply(ResourceDictionary resources, DuVayAccentSource source, DuVayPalette palette)
    {
        var color = DuVayAccent.Override(source, palette);
        Replace(resources, color);
    }

    private static void Replace(ResourceDictionary resources, DuVayColor? color)
    {
        if (color is null)
        {
            resources.Remove(AccentKey);
            return;
        }
        resources[AccentKey] = ColorHelper.FromArgb(255, color.Value.R, color.Value.G, color.Value.B);
    }
}
