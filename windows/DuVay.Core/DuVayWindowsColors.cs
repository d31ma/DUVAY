using System.Runtime.InteropServices;

namespace DuVay.Core;

public static class DuVayWindowsColors
{
    private const int WindowIndex = 5;
    private const int WindowTextIndex = 8;
    private const int HighlightIndex = 13;
    private const int HighlightTextIndex = 14;
    private const int GreenShift = 8;
    private const int BlueShift = 16;

    public static DuVayColor Read(DuVaySystemColor color) => FromReference(GetSysColor(Index(color)));

    [DllImport("user32.dll")]
    private static extern uint GetSysColor(int index);

    private static int Index(DuVaySystemColor color) => color switch
    {
        DuVaySystemColor.Window => WindowIndex,
        DuVaySystemColor.WindowText => WindowTextIndex,
        DuVaySystemColor.Highlight => HighlightIndex,
        DuVaySystemColor.HighlightText => HighlightTextIndex,
        _ => throw new ArgumentOutOfRangeException(nameof(color)),
    };

    private static DuVayColor FromReference(uint reference) =>
        new((byte)reference, (byte)(reference >> GreenShift), (byte)(reference >> BlueShift), 1);
}
