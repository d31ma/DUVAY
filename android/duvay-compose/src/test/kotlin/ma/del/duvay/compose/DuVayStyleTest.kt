package ma.del.duvay.compose

import androidx.compose.ui.text.font.FontFamily
import ma.del.duvay.DuVaySkin
import ma.del.duvay.DuVayTokens
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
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
    fun motionDurationsComeFromSkin() {
        assertEquals(DuVaySkin.Material.motionDurationFastMs, DuVayMotion.fastMs)
        assertEquals(DuVaySkin.Material.motionDurationMs, DuVayMotion.normalMs)
        assertEquals(DuVaySkin.Material.motionDurationSlowMs, DuVayMotion.slowMs)
    }
}
