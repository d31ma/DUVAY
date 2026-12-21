package ma.del.duvay.compose

import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import ma.del.duvay.DuVaySkin
import ma.del.duvay.DuVayTokens
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class DuVayStyleTest {
    @Test
    fun systemAccentUsesDynamicColourOnAndroid12() {
        assertTrue(DuVayAccentPolicy.useDynamic(DuVayAccentSource.System, DuVayTokens.Theme.LIGHT, 31))
    }

    @Test
    fun systemAccentUsesBrandBelowAndroid12() {
        assertFalse(DuVayAccentPolicy.useDynamic(DuVayAccentSource.System, DuVayTokens.Theme.LIGHT, 30))
    }

    @Test
    fun brandAccentNeverUsesDynamicColour() {
        assertFalse(DuVayAccentPolicy.useDynamic(DuVayAccentSource.Brand, DuVayTokens.Theme.DARK, 34))
    }

    @Test
    fun highContrastKeepsDuVayPaletteEvenWithSystemAccent() {
        assertFalse(DuVayAccentPolicy.useDynamic(DuVayAccentSource.System, DuVayTokens.Theme.HIGH_CONTRAST, 34))
    }

    @Test
    fun brandStyleForcesTheBrandAccentOverSystem() {
        assertEquals(
            DuVayAccentSource.Brand,
            DuVayAccentPolicy.effectiveAccent(DuVayStyle.Brand, DuVayAccentSource.System),
        )
    }

    @Test
    fun nativeStyleKeepsTheSystemAccent() {
        assertEquals(
            DuVayAccentSource.System,
            DuVayAccentPolicy.effectiveAccent(DuVayStyle.Native, DuVayAccentSource.System),
        )
    }

    @Test
    fun nativeStyleKeepsTheBrandAccentTheAppAskedFor() {
        assertEquals(
            DuVayAccentSource.Brand,
            DuVayAccentPolicy.effectiveAccent(DuVayStyle.Native, DuVayAccentSource.Brand),
        )
    }

    @Test
    fun brandStyleNeverUsesDynamicColour() {
        val accent = DuVayAccentPolicy.effectiveAccent(DuVayStyle.Brand, DuVayAccentSource.System)
        assertFalse(DuVayAccentPolicy.useDynamic(accent, DuVayTokens.Theme.LIGHT, 34))
    }

    @Test
    fun nativeIsTheFirstStyle() {
        assertEquals(DuVayStyle.Native, DuVayStyle.values().first())
    }

    @Test
    fun widthUnder600IsCompact() {
        assertEquals(DuVayWindowClass.Compact, DuVayWindowClass.fromWidthDp(599.0))
    }

    @Test
    fun width600IsMedium() {
        assertEquals(DuVayWindowClass.Medium, DuVayWindowClass.fromWidthDp(600.0))
    }

    @Test
    fun width840IsExpanded() {
        assertEquals(DuVayWindowClass.Expanded, DuVayWindowClass.fromWidthDp(840.0))
    }

    @Test
    fun navigationRailReplacesBottomBarWhenNotCompact() {
        assertTrue(DuVayWindowClass.Compact.usesBottomBar)
        assertFalse(DuVayWindowClass.Medium.usesBottomBar)
    }

    @Test
    fun typographyReadsSkinFontFamily() {
        assertEquals(DuVayTypography.familyFor(DuVaySkin.Material.fontFamily), FontFamily.SansSerif)
        assertEquals(DuVayTypography.familyFor(DuVaySkin.Material.fontFamilyMono), FontFamily.Monospace)
    }

    @Test
    fun materialTypographyUsesSkinFamilyForBody() {
        assertEquals(FontFamily.SansSerif, DuVayTypography.material().bodyMedium.fontFamily)
    }

    @Test
    fun nativeStyleUsesTheMaterialFontFamily() {
        assertEquals(FontFamily.SansSerif, DuVayTypography.bodyFamily(DuVayStyle.Native))
        assertEquals(FontFamily.Monospace, DuVayTypography.monoFamily(DuVayStyle.Native))
    }

    @Test
    fun brandStyleUsesTheBrandFontFamily() {
        assertNotEquals(FontFamily.SansSerif, DuVayTypography.bodyFamily(DuVayStyle.Brand))
        assertNotEquals(FontFamily.Monospace, DuVayTypography.monoFamily(DuVayStyle.Brand))
    }

    @Test
    fun brandTypographyAppliesTheBrandFamilyToBody() {
        assertEquals(DuVayTypography.bodyFamily(DuVayStyle.Brand), DuVayTypography.material(DuVayStyle.Brand).bodyMedium.fontFamily)
    }

    @Test
    fun brandSansFamilyIsTheBundledFont() {
        val bundled = FontFamily(
            Font(R.font.ibm_plex_sans_regular, FontWeight.Normal),
            Font(R.font.ibm_plex_sans_medium, FontWeight.Medium),
            Font(R.font.ibm_plex_sans_semibold, FontWeight.SemiBold),
            Font(R.font.ibm_plex_sans_bold, FontWeight.Bold),
        )
        assertEquals(bundled, DuVayTypography.bodyFamily(DuVayStyle.Brand))
        assertEquals(bundled, DuVayTypography.headingFamily(DuVayStyle.Brand))
        assertNotEquals(bundled, DuVayTypography.bodyFamily(DuVayStyle.Native))
    }

    @Test
    fun nativeMotionUsesTheMaterialTimes() {
        val motion = DuVayMotion.forStyle(DuVayStyle.Native)
        assertEquals(DuVaySkin.Material.motionDurationFastMs, motion.fastMs)
        assertEquals(DuVaySkin.Material.motionDurationMs, motion.normalMs)
        assertEquals(DuVaySkin.Material.motionDurationSlowMs, motion.slowMs)
    }

    @Test
    fun brandMotionUsesTheBrandTimes() {
        val motion = DuVayMotion.forStyle(DuVayStyle.Brand)
        assertEquals(DuVaySkin.Brand.motionDurationFastMs, motion.fastMs)
        assertEquals(DuVaySkin.Brand.motionDurationMs, motion.normalMs)
        assertEquals(DuVaySkin.Brand.motionDurationSlowMs, motion.slowMs)
    }
}
