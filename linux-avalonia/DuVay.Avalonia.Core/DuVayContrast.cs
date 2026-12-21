namespace DuVay.Core;

public static class DuVayContrast
{
    private const double LinearThreshold = 0.03928;
    private const double LinearDivisor = 12.92;
    private const double GammaOffset = 0.055;
    private const double GammaScale = 1.055;
    private const double GammaPower = 2.4;
    private const double RedWeight = 0.2126;
    private const double GreenWeight = 0.7152;
    private const double BlueWeight = 0.0722;
    private const double FlareOffset = 0.05;
    private const double ChannelMax = 255;
    private const byte FullChannel = 255;
    private const byte NoChannel = 0;

    private static readonly DuVayColor White = new(FullChannel, FullChannel, FullChannel, 1);
    private static readonly DuVayColor Black = new(NoChannel, NoChannel, NoChannel, 1);

    public static bool IsDark(DuVayColor color) => Ratio(color, White) > Ratio(color, Black);

    public static double Ratio(DuVayColor first, DuVayColor second)
    {
        double lighter = Math.Max(Luminance(first), Luminance(second));
        double darker = Math.Min(Luminance(first), Luminance(second));
        return (lighter + FlareOffset) / (darker + FlareOffset);
    }

    public static DuVayColor Readable(DuVayColor background, DuVayColor first, DuVayColor second) =>
        Ratio(background, first) >= Ratio(background, second) ? first : second;

    private static double Luminance(DuVayColor color) =>
        RedWeight * Linear(color.R) + GreenWeight * Linear(color.G) + BlueWeight * Linear(color.B);

    private static double Linear(byte channel)
    {
        double value = channel / ChannelMax;
        return value <= LinearThreshold ? value / LinearDivisor : Math.Pow((value + GammaOffset) / GammaScale, GammaPower);
    }
}
