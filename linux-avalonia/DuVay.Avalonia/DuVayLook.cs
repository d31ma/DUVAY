using Avalonia;
using Avalonia.Animation;
using Avalonia.Animation.Easings;
using Avalonia.Controls;
using Avalonia.Controls.Primitives;
using Avalonia.Markup.Xaml.MarkupExtensions;
using Avalonia.Media;
using Avalonia.Media.Transformation;
using Avalonia.Styling;
using DuVay.Core;

namespace DuVay.Avalonia;

public sealed class DuVayLook
{
    private const string ControlRadiusKey = "ControlCornerRadius";
    private const string OverlayRadiusKey = "OverlayCornerRadius";
    private const string ShadowKey = "DuVayOverlayShadow";

    private readonly DuVayStyle _style;
    private readonly bool _reduceMotion;

    public DuVayLook(DuVayStyle style, bool reduceMotion)
    {
        _style = style;
        _reduceMotion = reduceMotion;
    }

    public ResourceDictionary Resources()
    {
        ResourceDictionary resources = new();
        AddBrandResources(resources);
        return resources;
    }

    public Styles Styles()
    {
        Styles styles = new();
        AddBrandShadows(styles);
        AddMotion(styles);
        return styles;
    }

    public static BoxShadows Shadow(IReadOnlyList<DuVayShadowLayer> layers, DuVayColor colour)
    {
        BoxShadow[] shadows = layers.Select(layer => Layer(layer, colour)).ToArray();
        return new BoxShadows(shadows[0], shadows[1..]);
    }

    private static BoxShadow Layer(DuVayShadowLayer layer, DuVayColor colour) => new()
    {
        OffsetX = layer.OffsetX,
        OffsetY = layer.OffsetY,
        Blur = layer.Blur,
        Spread = layer.Spread,
        Color = Color.FromArgb((byte)Math.Round(colour.A * byte.MaxValue), colour.R, colour.G, colour.B),
    };

    private void AddBrandResources(ResourceDictionary resources)
    {
        if (_style != DuVayStyle.Brand)
        {
            return;
        }

        resources[ControlRadiusKey] = new CornerRadius(DuVaySkin.Brand.Radius);
        resources[OverlayRadiusKey] = new CornerRadius(DuVaySkin.Brand.RadiusLg);
        resources.ThemeDictionaries[ThemeVariant.Light] = ShadowResources(DuVayPalette.Light);
        resources.ThemeDictionaries[ThemeVariant.Dark] = ShadowResources(DuVayPalette.Dark);
    }

    private static ResourceDictionary ShadowResources(DuVayPalette palette) =>
        new() { [ShadowKey] = Shadow(DuVaySkin.Brand.ShadowMd, palette.ShadowColor) };

    private void AddBrandShadows(Styles styles)
    {
        if (_style != DuVayStyle.Brand)
        {
            return;
        }

        styles.Add(ShadowStyle(selector => selector.OfType<FlyoutPresenter>().Template().OfType<Border>().Name("LayoutRoot")));
        styles.Add(ShadowStyle(selector => selector.OfType<ToolTip>().Template().OfType<Border>().Name("PART_LayoutRoot")));
        styles.Add(ShadowStyle(selector => selector.OfType<ContextMenu>().Template().OfType<Border>()));
    }

    private static Style ShadowStyle(Func<Selector?, Selector> selector) =>
        new(selector) { Setters = { new Setter(Border.BoxShadowProperty, new DynamicResourceExtension(ShadowKey)) } };

    private void AddMotion(Styles styles)
    {
        if (_reduceMotion)
        {
            styles.Add(TransitionStyle(selector => selector.Is<TemplatedControl>(), new Transitions()));
            return;
        }

        AddBrandMotion(styles);
    }

    private void AddBrandMotion(Styles styles)
    {
        if (_style != DuVayStyle.Brand)
        {
            return;
        }

        styles.Add(TransitionStyle(selector => selector.OfType<Button>(), BrandPress()));
    }

    private static Transitions BrandPress()
    {
        DuVayEasing curve = DuVaySkin.Brand.MotionEaseStandard;
        return new Transitions
        {
            new TransformOperationsTransition
            {
                Property = Visual.RenderTransformProperty,
                Duration = TimeSpan.FromMilliseconds(DuVaySkin.Brand.MotionDurationDuration),
                Easing = new SplineEasing(curve.X1, curve.Y1, curve.X2, curve.Y2),
            },
        };
    }

    private static Style TransitionStyle(Func<Selector?, Selector> selector, Transitions transitions) =>
        new(selector) { Setters = { new Setter(Animatable.TransitionsProperty, transitions) } };
}
