using System.Runtime.CompilerServices;
using System.Text.RegularExpressions;
using DuVay.Core;
using Xunit;

namespace DuVay.Core.Tests;

public class DuVayHighContrastColorsTests
{
    private const string TokensPath = "../DuVay.Avalonia/Tokens.axaml";
    private const string HighContrastStart = "DuVayTheme.HighContrast}\">";
    private const string DictionaryEnd = "</ResourceDictionary>";
    private static readonly Regex ColorLine = new("<Color x:Key=\"(?<key>[A-Za-z0-9]+)\">#(?<hex>[0-9A-F]{8})</Color>");

    [Fact]
    public void EveryColourOfTheHighContrastVariantInTokensFileComesFromTheFixedPalette()
    {
        Dictionary<string, string> expected = HighContrastLinesOfTokensFile();
        Dictionary<string, string> actual = DuVayHighContrastColors.ByKey(DuVayPalette.FixedHighContrast)
            .ToDictionary(pair => pair.Key, pair => Hex(pair.Value));
        Assert.All(expected, pair => Assert.Equal(pair.Value, actual[pair.Key]));
    }

    [Fact]
    public void ThePaletteValuesReachTheKeys()
    {
        DuVayColor pink = new(255, 0, 255, 1);
        DuVayPalette palette = DuVayPalette.FixedHighContrast with { Text = pink, HighlightColor = pink };
        IReadOnlyDictionary<string, DuVayColor> colors = DuVayHighContrastColors.ByKey(palette);
        Assert.Equal(pink, colors["DuVayTextColor"]);
        Assert.Equal(pink, colors["DuVayHighlightColor"]);
    }

    private static Dictionary<string, string> HighContrastLinesOfTokensFile([CallerFilePath] string here = "")
    {
        string text = File.ReadAllText(Path.Combine(Path.GetDirectoryName(here)!, TokensPath));
        string tail = text[(text.IndexOf(HighContrastStart, StringComparison.Ordinal) + HighContrastStart.Length)..];
        string block = tail[..tail.IndexOf(DictionaryEnd, StringComparison.Ordinal)];
        return ColorLine.Matches(block).ToDictionary(match => match.Groups["key"].Value, match => match.Groups["hex"].Value);
    }

    private static string Hex(DuVayColor color) =>
        $"{(color.A >= 1 ? 255 : (int)Math.Round(color.A * 255)):X2}{color.R:X2}{color.G:X2}{color.B:X2}";
}
