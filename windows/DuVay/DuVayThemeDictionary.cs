using DuVay.Core;
using Microsoft.UI.Xaml;

namespace DuVay;

/// <summary>
/// The theme resource dictionary. Its DuVayStyle property picks Native (default) or Brand.
/// Brand writes the brand fonts and motion times into the resources and the accent
/// is always the brand accent. Native writes the Fluent values.
/// </summary>
public sealed class DuVayThemeDictionary : ResourceDictionary
{
    private DuVayStyle _style = DuVayStyle.Native;
    private DuVayAccentSource _accentSource = DuVayAccentSource.System;
    private DuVayPalette _palette = DuVayPalette.Light;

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
        get => _palette;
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
        DuVayAccentResources.Apply(this, DuVayStylePolicy.AccentOverride(_style, _accentSource, _palette));
    }

    private static Duration ToDuration(int milliseconds) => new(TimeSpan.FromMilliseconds(milliseconds));
}
