using DuVay.Core;
using Microsoft.UI.Xaml;

namespace DuVay;

/// <summary>
/// The theme resource dictionary. Its DuVayStyle property picks Native (default) or Brand.
/// Brand writes the brand fonts and motion times into the resources and the accent
/// is always the brand accent. Native writes the Fluent values.
/// The accent follows the Light or Dark theme unless Palette is set. High contrast
/// keeps the system colours.
/// </summary>
public sealed class DuVayThemeDictionary : ResourceDictionary
{
    private DuVayStyle _style = DuVayStyle.Native;
    private DuVayAccentSource _accentSource = DuVayAccentSource.System;
    private DuVayPalette? _palette;

    public DuVayStyle DuVayStyle
    {
        get => _style;
        set
        {
            _style = value;
            Refresh();
        }
    }

    public DuVayAccentSource AccentSource
    {
        get => _accentSource;
        set
        {
            _accentSource = value;
            Refresh();
        }
    }

    public DuVayPalette Palette
    {
        get => PinnedOrLight();
        set
        {
            _palette = value;
            Refresh();
        }
    }

    public DuVayThemeDictionary()
    {
        Refresh();
    }

    public DuVayMaterialKind Material(DuVaySurfaceKind surface, DuVayMaterialEnvironment environment) =>
        DuVayStylePolicy.Material(_style, surface, environment);

    private void Refresh()
    {
        this["DuVaySkinFontFamily"] = DuVayStylePolicy.FontFamily(_style);
        this["DuVaySkinFontFamilyHeading"] = DuVayStylePolicy.FontFamilyHeading(_style);
        this["DuVaySkinFontFamilyMono"] = DuVayStylePolicy.FontFamilyMono(_style);
        this["DuVaySkinMotionDurationFastDuration"] = ToDuration(DuVayStylePolicy.MotionFastMilliseconds(_style));
        this["DuVaySkinMotionDurationDuration"] = ToDuration(DuVayStylePolicy.MotionMilliseconds(_style));
        this["DuVaySkinMotionDurationSlowDuration"] = ToDuration(DuVayStylePolicy.MotionSlowMilliseconds(_style));
        DuVayAccentResources.Apply(this, theme => DuVayStylePolicy.ThemeAccent(_style, _accentSource, _palette, theme));
    }

    private DuVayPalette PinnedOrLight() => _palette ?? DuVayPalette.Light;

    private static Duration ToDuration(int milliseconds) => new(TimeSpan.FromMilliseconds(milliseconds));
}
