using Avalonia;
using Avalonia.Animation;
using Avalonia.Animation.Easings;
using Avalonia.Controls;
using Avalonia.Controls.Primitives;
using Avalonia.Headless;
using Avalonia.Headless.XUnit;
using Avalonia.Media;
using Avalonia.VisualTree;
using DuVay.Core;
using Xunit;

namespace DuVay.Avalonia.Tests;

public class DuVayLookTests
{
    [AvaloniaFact]
    public void BrandButtonUsesTheBrandRadius()
    {
        Button button = ShowButton(DuVayStyle.Brand, false);
        Assert.Equal(new CornerRadius(DuVaySkin.Brand.Radius), button.CornerRadius);
    }

    [AvaloniaFact]
    public void BrandOverlaysUseTheBrandLargeRadius()
    {
        ResourceDictionary resources = new DuVayLook(DuVayStyle.Brand, false).Resources();
        Assert.Equal(new CornerRadius(DuVaySkin.Brand.RadiusLg), resources["OverlayCornerRadius"]);
    }

    [AvaloniaFact]
    public void NativeOverridesNoThemeValue()
    {
        DuVayLook look = new(DuVayStyle.Native, false);
        Assert.Empty(look.Resources());
        Assert.Empty(look.Styles());
    }

    [AvaloniaFact]
    public void BrandShadowsUseTheBrandOffsetsAndTheThemeColour()
    {
        BoxShadows shadow = DuVayLook.Shadow(DuVaySkin.Brand.ShadowMd, DuVayPalette.Light.ShadowColor);
        Assert.Equal(DuVaySkin.Brand.ShadowMd[0].OffsetY, shadow[0].OffsetY);
        Assert.Equal(DuVaySkin.Brand.ShadowMd[0].Blur, shadow[0].Blur);
        Assert.Equal(DuVayPalette.Light.ShadowColor.R, shadow[0].Color.R);
    }

    [AvaloniaFact]
    public void BrandButtonAnimatesWithTheBrandTime()
    {
        Button button = ShowButton(DuVayStyle.Brand, false);
        ITransition transition = Assert.Single(button.Transitions!);
        TransformOperationsTransition press = Assert.IsType<TransformOperationsTransition>(transition);
        Assert.Equal(TimeSpan.FromMilliseconds(DuVaySkin.Brand.MotionDurationDuration), press.Duration);
        Assert.IsType<SplineEasing>(press.Easing);
    }

    [AvaloniaFact]
    public void ReducedMotionRemovesBrandAnimations()
    {
        Button button = ShowButton(DuVayStyle.Brand, true);
        Assert.Empty(button.Transitions!);
    }

    [AvaloniaFact]
    public void ReducedMotionRemovesNativeAnimations()
    {
        Button button = ShowButton(DuVayStyle.Native, true);
        Assert.Empty(button.Transitions!);
    }

    [AvaloniaFact]
    public void BrandFlyoutCastsTheBrandShadow()
    {
        Border border = ShowFlyoutBorder(DuVayStyle.Brand);
        Assert.Equal(DuVaySkin.Brand.ShadowMd[0].OffsetY, border.BoxShadow[0].OffsetY);
    }

    [AvaloniaFact]
    public void NativeFlyoutKeepsTheThemeShadow()
    {
        Border border = ShowFlyoutBorder(DuVayStyle.Native);
        Assert.Equal(default, border.BoxShadow);
    }

    [AvaloniaFact]
    public void BrandMotionLeavesTheCheckBoxAlone()
    {
        Application app = Application.Current!;
        DuVayTheme.Apply(app, DuVayAccentSource.System, DuVayStyle.Brand, false);
        CheckBox box = new() { Content = "Save" };
        Window window = new() { Content = box };
        window.Show();
        window.CaptureRenderedFrame();
        Assert.Empty(box.Transitions ?? new Transitions());
    }

    [AvaloniaFact]
    public void BrandToolTipCastsTheBrandShadow()
    {
        Border border = ShowBorder(new ToolTip { Content = "Save" });
        Assert.Equal(DuVaySkin.Brand.ShadowMd[0].OffsetY, border.BoxShadow[0].OffsetY);
    }

    [AvaloniaFact]
    public void BrandContextMenuCastsTheBrandShadow()
    {
        Border border = ShowBorder(new ContextMenu());
        Assert.Equal(DuVaySkin.Brand.ShadowMd[0].OffsetY, border.BoxShadow[0].OffsetY);
    }

    private static Border ShowBorder(Control control)
    {
        Application app = Application.Current!;
        DuVayTheme.Apply(app, DuVayAccentSource.System, DuVayStyle.Brand, false);
        Window window = new() { Content = control };
        window.Show();
        window.CaptureRenderedFrame();
        return control.GetVisualDescendants().OfType<Border>().First();
    }

    private static Border ShowFlyoutBorder(DuVayStyle style)
    {
        Application app = Application.Current!;
        DuVayTheme.Apply(app, DuVayAccentSource.System, style, false);
        FlyoutPresenter presenter = new() { Content = "Save" };
        Window window = new() { Content = presenter };
        window.Show();
        window.CaptureRenderedFrame();
        return presenter.GetVisualDescendants().OfType<Border>().First(border => border.Name == "LayoutRoot");
    }

    private static Button ShowButton(DuVayStyle style, bool reduceMotion)
    {
        Application app = Application.Current!;
        DuVayTheme.Apply(app, DuVayAccentSource.System, style, reduceMotion);
        Button button = new() { Content = "Save", Classes = { "duvay-filled" } };
        Window window = new() { Content = button };
        window.Show();
        window.CaptureRenderedFrame();
        return button;
    }
}
