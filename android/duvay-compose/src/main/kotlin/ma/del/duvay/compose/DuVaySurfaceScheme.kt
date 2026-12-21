package ma.del.duvay.compose

import androidx.compose.material3.ColorScheme
import ma.del.duvay.DuVayTokens

object DuVaySurfaceScheme {
    fun apply(scheme: ColorScheme, palette: DuVayTokens.Palette): ColorScheme = scheme.copy(
        background = palette.surface.toComposeColor(),
        onBackground = palette.text.toComposeColor(),
        surface = palette.surface.toComposeColor(),
        onSurface = palette.text.toComposeColor(),
        surfaceVariant = palette.surfaceContainer.toComposeColor(),
        onSurfaceVariant = palette.textSubtle.toComposeColor(),
        surfaceContainerLowest = palette.surface.toComposeColor(),
        surfaceContainerLow = palette.surfaceContainerLow.toComposeColor(),
        surfaceContainer = palette.surfaceContainer.toComposeColor(),
        surfaceContainerHigh = palette.surfaceContainerHigh.toComposeColor(),
        surfaceContainerHighest = palette.surfaceContainerHigh.toComposeColor(),
        outline = palette.outline.toComposeColor(),
        outlineVariant = palette.border.toComposeColor(),
    )
}
