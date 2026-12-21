using System.Reflection;

namespace DuVay.Core;

public static class DuVayHighContrastColors
{
    private const string KeyPrefix = "DuVay";
    private const string ColorSuffix = "Color";
    private const string BrushSuffix = "Brush";

    public static IReadOnlyDictionary<string, DuVayColor> ByKey(DuVayPalette palette) =>
        Entries(palette).ToDictionary(entry => entry.ColorKey, entry => entry.Color);

    public static IReadOnlyList<DuVayHighContrastEntry> Entries(DuVayPalette palette) =>
        ColorProperties().Select(property => EntryOf(property, palette)).ToList();

    private static DuVayHighContrastEntry EntryOf(PropertyInfo property, DuVayPalette palette) =>
        new(ColorKey(property.Name), KeyPrefix + property.Name + BrushSuffix, (DuVayColor)property.GetValue(palette)!);

    private static IEnumerable<PropertyInfo> ColorProperties() =>
        typeof(DuVayPalette).GetProperties().Where(property => property.PropertyType == typeof(DuVayColor));

    private static string ColorKey(string name) =>
        name.EndsWith(ColorSuffix, StringComparison.Ordinal) ? KeyPrefix + name : KeyPrefix + name + ColorSuffix;
}

public sealed record DuVayHighContrastEntry(string ColorKey, string BrushKey, DuVayColor Color);
