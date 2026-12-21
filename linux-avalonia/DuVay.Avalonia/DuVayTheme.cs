using Avalonia;
using Avalonia.Controls;
using Avalonia.Media;
using Avalonia.Platform;
using Avalonia.Styling;
using Avalonia.Themes.Fluent;
using DuVay.Core;

namespace DuVay.Avalonia;

public sealed class DuVayTheme : Styles
{
    private const string FontFamilyName = "fonts:Inter#Inter";
    private const string BrandFontFolderUri = "avares://DuVay.Avalonia/Fonts";
    private const string FontResourceKey = "ContentControlThemeFontFamily";
    private const string TokensUri = "avares://DuVay.Avalonia/Tokens.axaml";
    private const string StylesUri = "avares://DuVay.Avalonia/DuVayStyles.axaml";

    private static readonly ThemeVariant[] FillVariants = { ThemeVariant.Light, ThemeVariant.Dark };

    public static readonly ThemeVariant HighContrast = new("HighContrast", ThemeVariant.Light);

    public static readonly ThemeVariant HighContrastDark = new("HighContrastDark", ThemeVariant.Dark);

    private static readonly ThemeVariant[] HighContrastVariants = { HighContrast, HighContrastDark };

    public static void Apply(Application application, DuVayAccentSource source) =>
        Apply(application, source, DuVayStyle.Native);

    public static void Apply(Application application, DuVayAccentSource source, DuVayStyle style) =>
        Apply(application, source, style, false);

    public static void Apply(Application application, DuVayAccentSource source, DuVayStyle style, bool reduceMotion)
    {
        DuVayLook look = new(style, reduceMotion);
        application.Styles.Add(new FluentTheme());
        application.Resources[FontResourceKey] = FontFor(style);
        application.Resources.MergedDictionaries.Add(LoadTokens());
        application.Resources.MergedDictionaries.Add(look.Resources());
        application.Styles.Add(LoadStyles());
        application.Styles.Add(look.Styles());
        ApplyAccent(application, source, style);
        ApplySystemContrast(application);
    }

    public static ThemeVariant HighContrastFor(DuVayPalette palette) =>
        PickHighContrast(DuVayContrast.IsDark(palette.Surface));

    public static void ApplyHighContrast(Application application, DuVayPalette palette)
    {
        foreach (ThemeVariant variant in HighContrastVariants)
        {
            application.Resources.ThemeDictionaries[variant] = HighContrastDictionary(palette);
        }
    }

    private static ThemeVariant PickHighContrast(bool darkWindow) => darkWindow ? HighContrastDark : HighContrast;

    private static ResourceDictionary HighContrastDictionary(DuVayPalette palette)
    {
        ResourceDictionary variant = new();
        foreach (DuVayHighContrastEntry entry in DuVayHighContrastColors.Entries(palette))
        {
            Color color = ToColor(entry.Color);
            variant[entry.ColorKey] = color;
            variant[entry.BrushKey] = new SolidColorBrush(color);
        }
        return variant;
    }

    public static FontFamily InterFont() => new(FontFamilyName);

    public static FontFamily FontFor(DuVayStyle style) =>
        style == DuVayStyle.Brand ? new FontFamily($"{BrandFontFolderUri}#{DuVaySkin.Brand.FontFamily}") : InterFont();

    public static void ApplyAccent(Application application, DuVayAccentSource source) =>
        ApplyAccent(application, source, DuVayStyle.Native);

    public static void ApplyAccent(Application application, DuVayAccentSource source, DuVayStyle style)
    {
        DuVayColor color = DuVayAccentChoice.Resolve(style, source, ReadSystemAccent(application), PaletteFor(application));
        application.Resources["SystemAccentColor"] = ToColor(color);
        ApplyFill(application, source, style, color);
    }

    private static void ApplyFill(Application application, DuVayAccentSource source, DuVayStyle style, DuVayColor color)
    {
        bool followsSystem = style == DuVayStyle.Native && source == DuVayAccentSource.System;
        foreach (ThemeVariant variant in FillVariants)
        {
            ApplyFill(application, variant, followsSystem, color);
        }

        if (followsSystem)
        {
            KeepHighContrastFill(application);
        }
    }

    private static void KeepHighContrastFill(Application application)
    {
        foreach (ThemeVariant variant in HighContrastVariants)
        {
            KeepHighContrastFill(application, variant);
        }
    }

    private static void KeepHighContrastFill(Application application, ThemeVariant variant)
    {
        if (!application.Resources.ThemeDictionaries.ContainsKey(variant))
        {
            FillEntries(FillDictionary(application, variant), DuVayPalette.HighContrast.AccentBg);
        }
    }

    private static void ApplyFill(Application application, ThemeVariant variant, bool followsSystem, DuVayColor color)
    {
        ResourceDictionary fill = FillDictionary(application, variant);
        fill.Clear();
        if (followsSystem)
        {
            FillEntries(fill, color);
        }
    }

    private static ResourceDictionary FillDictionary(Application application, ThemeVariant variant)
    {
        if (application.Resources.ThemeDictionaries.TryGetValue(variant, out IThemeVariantProvider? existing) && existing is ResourceDictionary dictionary)
        {
            return dictionary;
        }

        ResourceDictionary created = new();
        application.Resources.ThemeDictionaries[variant] = created;
        return created;
    }

    private static void FillEntries(ResourceDictionary fill, DuVayColor color)
    {
        Color background = ToColor(color);
        Color text = ToColor(DuVayContrast.Readable(color, DuVayPalette.Light.OnAccent, DuVayPalette.Dark.OnAccent));
        fill["DuVayAccentBgColor"] = background;
        fill["DuVayAccentBgBrush"] = new SolidColorBrush(background);
        fill["DuVayOnAccentColor"] = text;
        fill["DuVayOnAccentBrush"] = new SolidColorBrush(text);
    }

    private static void ApplySystemContrast(Application application)
    {
        if (OperatingSystem.IsWindows())
        {
            ApplyHighContrast(application, DuVayPalette.HighContrast);
            SelectHighContrast(application);
        }
    }

    private static void SelectHighContrast(Application application)
    {
        if (PrefersHighContrast(application))
        {
            application.RequestedThemeVariant = HighContrastFor(DuVayPalette.HighContrast);
        }
    }

    private static bool PrefersHighContrast(Application application) =>
        application.PlatformSettings?.GetColorValues().ContrastPreference == ColorContrastPreference.High;

    private static ResourceDictionary LoadTokens() => (ResourceDictionary)AvaloniaXamlLoaderLoad(TokensUri);

    private static Styles LoadStyles() => (Styles)AvaloniaXamlLoaderLoad(StylesUri);

    private static object AvaloniaXamlLoaderLoad(string uri) => global::Avalonia.Markup.Xaml.AvaloniaXamlLoader.Load(new Uri(uri));

    private static DuVayColor? ReadSystemAccent(Application application)
    {
        IPlatformSettings? settings = application.PlatformSettings;
        return settings is null ? null : FromColor(settings.GetColorValues().AccentColor1);
    }

    private static DuVayPalette PaletteFor(Application application) =>
        application.ActualThemeVariant == ThemeVariant.Dark ? DuVayPalette.Dark : DuVayPalette.Light;

    private static DuVayColor FromColor(Color color) => new(color.R, color.G, color.B, color.A / 255.0);

    private static Color ToColor(DuVayColor color) => Color.FromArgb((byte)Math.Round(color.A * 255), color.R, color.G, color.B);
}
