package ma.del.duvay.compose

import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import ma.del.duvay.DuVaySkin

/** Material typography whose font families come from the Material skin. */
object DuVayTypography {
    fun familyFor(name: String): FontFamily = when {
        name.contains("Mono") -> FontFamily.Monospace
        else -> FontFamily.SansSerif
    }

    fun material(): Typography {
        val base = Typography()
        val body = familyFor(DuVaySkin.Material.fontFamily)
        val heading = familyFor(DuVaySkin.Material.fontFamilyHeading)
        return base.copy(
            displayLarge = base.displayLarge.withFamily(heading),
            displayMedium = base.displayMedium.withFamily(heading),
            displaySmall = base.displaySmall.withFamily(heading),
            headlineLarge = base.headlineLarge.withFamily(heading),
            headlineMedium = base.headlineMedium.withFamily(heading),
            headlineSmall = base.headlineSmall.withFamily(heading),
            titleLarge = base.titleLarge.withFamily(heading),
            titleMedium = base.titleMedium.withFamily(body),
            titleSmall = base.titleSmall.withFamily(body),
            bodyLarge = base.bodyLarge.withFamily(body),
            bodyMedium = base.bodyMedium.withFamily(body),
            bodySmall = base.bodySmall.withFamily(body),
            labelLarge = base.labelLarge.withFamily(body),
            labelMedium = base.labelMedium.withFamily(body),
            labelSmall = base.labelSmall.withFamily(body),
        )
    }

    private fun TextStyle.withFamily(family: FontFamily): TextStyle = copy(fontFamily = family)
}
