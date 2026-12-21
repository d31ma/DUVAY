package ma.del.duvay.compose

import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import ma.del.duvay.DuVayTokens
import org.junit.Assert.assertEquals
import org.junit.Test

class DuVaySurfaceSchemeTest {
    private val palette = DuVayTokens.palette(DuVayTokens.Theme.LIGHT)
    private val system = lightColorScheme()
    private val applied = DuVaySurfaceScheme.apply(system, palette)

    @Test
    fun windowComesFromTheSurfaceToken() {
        assertEquals(palette.surface.toComposeColor(), applied.background)
        assertEquals(palette.surface.toComposeColor(), applied.surface)
    }

    @Test
    fun cardComesFromTheSurfaceContainerHighToken() {
        assertEquals(palette.surfaceContainerHigh.toComposeColor(), applied.surfaceContainerHighest)
        assertEquals(palette.surfaceContainerHigh.toComposeColor(), applied.surfaceContainerHigh)
    }

    @Test
    fun otherSurfaceLevelsComeFromTokens() {
        assertEquals(palette.surfaceContainerLow.toComposeColor(), applied.surfaceContainerLow)
        assertEquals(palette.surfaceContainer.toComposeColor(), applied.surfaceContainer)
    }

    @Test
    fun textAndOutlinesOnTheSurfacesComeFromTokens() {
        assertEquals(palette.text.toComposeColor(), applied.onSurface)
        assertEquals(palette.textSubtle.toComposeColor(), applied.onSurfaceVariant)
        assertEquals(palette.outline.toComposeColor(), applied.outline)
        assertEquals(palette.border.toComposeColor(), applied.outlineVariant)
    }

    @Test
    fun accentColoursStayWithTheSystemScheme() {
        assertEquals(system.primary, applied.primary)
        assertEquals(system.onPrimary, applied.onPrimary)
        assertEquals(system.primaryContainer, applied.primaryContainer)
        assertEquals(system.secondaryContainer, applied.secondaryContainer)
    }

    @Test
    fun darkSchemeSurfacesComeFromTheDarkTokens() {
        val dark = DuVayTokens.palette(DuVayTokens.Theme.DARK)
        assertEquals(dark.surface.toComposeColor(), DuVaySurfaceScheme.apply(darkColorScheme(), dark).background)
    }
}
