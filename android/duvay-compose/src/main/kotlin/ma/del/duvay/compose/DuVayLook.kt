package ma.del.duvay.compose

import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.Easing
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.unit.Dp
import ma.del.duvay.DuVayShadowLayer
import ma.del.duvay.DuVaySkin

class DuVayLook(private val style: DuVayStyle) {
    fun controlShape(platformShape: Shape): Shape = shape(DuVayCornerRole.Medium, platformShape)

    fun shape(role: DuVayCornerRole, platformShape: Shape): Shape =
        pick<Shape>(RoundedCornerShape(brandRadius(role).duvayDp), platformShape)

    fun elevation(level: DuVayElevationLevel): Dp? =
        pick<Dp?>(brandLayers(level).first().offsetY.duvayDp, null)

    fun easing(): Easing = pick(brandEasing(), FastOutSlowInEasing)

    fun isAnimated(animatorDurationScale: Float): Boolean = animatorDurationScale != 0f

    private fun <Choice> pick(brand: Choice, native: Choice): Choice =
        if (style == DuVayStyle.Brand) brand else native

    private fun brandRadius(role: DuVayCornerRole): Double = when (role) {
        DuVayCornerRole.Small -> DuVaySkin.Brand.radiusSm
        DuVayCornerRole.Medium -> DuVaySkin.Brand.radius
        DuVayCornerRole.Large -> DuVaySkin.Brand.radiusLg
        DuVayCornerRole.ExtraLarge -> DuVaySkin.Brand.radiusXl
    }

    private fun brandLayers(level: DuVayElevationLevel): List<DuVayShadowLayer> = when (level) {
        DuVayElevationLevel.Low -> DuVaySkin.Brand.shadowSm
        DuVayElevationLevel.Medium -> DuVaySkin.Brand.shadowMd
        DuVayElevationLevel.High -> DuVaySkin.Brand.shadowLg
    }

    private fun brandEasing(): Easing {
        val curve = DuVaySkin.Brand.motionEaseStandard
        return CubicBezierEasing(curve.x1.toFloat(), curve.y1.toFloat(), curve.x2.toFloat(), curve.y2.toFloat())
    }
}

val LocalDuVayLook = staticCompositionLocalOf { DuVayLook(DuVayStyle.Native) }
