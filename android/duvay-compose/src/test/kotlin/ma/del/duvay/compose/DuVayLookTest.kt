package ma.del.duvay.compose

import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.unit.dp
import ma.del.duvay.DuVaySkin
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertSame
import org.junit.Assert.assertTrue
import org.junit.Test

class DuVayLookTest {
    private val brand = DuVayLook(DuVayStyle.Brand)
    private val native = DuVayLook(DuVayStyle.Native)

    @Test
    fun brandUsesTheBrandRadius() {
        assertEquals(RoundedCornerShape(DuVaySkin.Brand.radius.dp), brand.shape(DuVayCornerRole.Medium, CircleShape))
        assertEquals(RoundedCornerShape(DuVaySkin.Brand.radiusLg.dp), brand.shape(DuVayCornerRole.Large, CircleShape))
    }

    @Test
    fun brandControlsUseTheBrandRadius() {
        assertEquals(RoundedCornerShape(DuVaySkin.Brand.radius.dp), brand.controlShape(CircleShape))
    }

    @Test
    fun nativeControlsKeepThePlatformShape() {
        assertSame(CircleShape, native.controlShape(CircleShape))
    }

    @Test
    fun nativeKeepsThePlatformShape() {
        assertSame(CircleShape, native.shape(DuVayCornerRole.Medium, CircleShape))
    }

    @Test
    fun brandUsesTheBrandElevation() {
        assertEquals(8.dp, brand.elevation(DuVayElevationLevel.Medium))
    }

    @Test
    fun nativeKeepsThePlatformElevation() {
        assertNull(native.elevation(DuVayElevationLevel.Medium))
    }

    @Test
    fun brandUsesTheBrandCurve() {
        assertEquals(CubicBezierEasing(0.2f, 0f, 0f, 1f), brand.easing())
    }

    @Test
    fun nativeUsesThePlatformCurve() {
        assertSame(FastOutSlowInEasing, native.easing())
    }

    @Test
    fun reduceMotionStopsAnimationUnderBrand() {
        assertFalse(brand.isAnimated(0f))
    }

    @Test
    fun reduceMotionStopsAnimationUnderNative() {
        assertFalse(native.isAnimated(0f))
    }

    @Test
    fun normalScaleAnimates() {
        assertTrue(native.isAnimated(1f))
    }
}
