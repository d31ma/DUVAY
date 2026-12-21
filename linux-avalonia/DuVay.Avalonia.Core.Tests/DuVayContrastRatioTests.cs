using DuVay.Core;
using Xunit;

namespace DuVay.Core.Tests;

public class DuVayContrastRatioTests
{
    private const double EnhancedContrast = 7;

    public static TheoryData<string, string> Pairs => new()
    {
        { "Surface", "Text" }, { "SurfaceContainerLow", "TextSubtle" }, { "SurfaceContainer", "TextVerySubtle" },
        { "SurfaceContainerHigh", "Text" }, { "SurfaceContainerHigh", "TextVerySubtle" }, { "SurfaceRaised", "TextMuted" },
        { "Sidebar", "Text" }, { "Toolbar", "Text" }, { "AppBarFrosted", "Text" }, { "Hover", "OnHover" },
        { "HighlightColor", "OnHighlightColor" }, { "Selected", "SelectedText" }, { "Primary", "OnPrimary" },
        { "PrimaryContainer", "OnPrimaryContainer" }, { "PrimaryMuted", "OnPrimaryContainer" },
        { "Accent", "OnAccent" }, { "AccentBg", "OnAccent" }, { "Surface", "Accent" }, { "Surface", "Secondary" },
        { "SecondaryContainer", "OnSecondaryContainer" }, { "TertiaryContainer", "OnTertiaryContainer" },
        { "Error", "OnError" }, { "Surface", "Error" }, { "ErrorContainer", "OnErrorContainer" },
        { "Success", "OnSuccess" }, { "Surface", "Success" }, { "SuccessContainer", "OnSuccessContainer" },
        { "Info", "OnInfo" }, { "Surface", "Info" }, { "InfoContainer", "OnInfoContainer" },
        { "Warning", "OnWarning" }, { "Surface", "Warning" }, { "WarningContainer", "OnWarningContainer" },
        { "InverseSurface", "InverseOnSurface" }, { "InverseSurface", "InversePrimary" },
    };

    [Theory]
    [MemberData(nameof(Pairs))]
    public void FixedHighContrastPairsReachSevenToOne(string background, string text)
    {
        Assert.True(Ratio(Colour(background), Colour(text)) >= EnhancedContrast);
    }

    private static DuVayColor Colour(string name) =>
        (DuVayColor)typeof(DuVayPalette).GetProperty(name)!.GetValue(DuVayPalette.FixedHighContrast)!;

    private static double Ratio(DuVayColor first, DuVayColor second) =>
        (Math.Max(Luminance(first), Luminance(second)) + 0.05) / (Math.Min(Luminance(first), Luminance(second)) + 0.05);

    private static double Luminance(DuVayColor color) =>
        0.2126 * Channel(color.R) + 0.7152 * Channel(color.G) + 0.0722 * Channel(color.B);

    private static double Channel(byte value) =>
        value / 255.0 <= 0.04045 ? value / 255.0 / 12.92 : Math.Pow((value / 255.0 + 0.055) / 1.055, 2.4);
}
