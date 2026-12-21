package ma.del.duvay.compose

import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.DeviceFontFamilyName
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import ma.del.duvay.DuVaySkin

/** Typography whose font families come from the skin of the chosen style. */
object DuVayTypography {
    fun familyFor(name: String): FontFamily = when {
        name.contains("Mono") -> FontFamily.Monospace
        else -> FontFamily.SansSerif
    }

    fun bodyFamily(style: DuVayStyle): FontFamily = when (style) {
        DuVayStyle.Brand -> brandSansFamily()
        DuVayStyle.Native -> familyFor(DuVaySkin.Material.fontFamily)
    }

    fun headingFamily(style: DuVayStyle): FontFamily = when (style) {
        DuVayStyle.Brand -> brandSansFamily()
        DuVayStyle.Native -> familyFor(DuVaySkin.Material.fontFamilyHeading)
    }

    fun monoFamily(style: DuVayStyle): FontFamily = when (style) {
        DuVayStyle.Brand -> brandFamily(DuVaySkin.Brand.fontFamilyMono)
        DuVayStyle.Native -> familyFor(DuVaySkin.Material.fontFamilyMono)
    }

    private fun brandSansFamily(): FontFamily = FontFamily(
        Font(R.font.ibm_plex_sans_regular, FontWeight.Normal),
        Font(R.font.ibm_plex_sans_medium, FontWeight.Medium),
        Font(R.font.ibm_plex_sans_semibold, FontWeight.SemiBold),
        Font(R.font.ibm_plex_sans_bold, FontWeight.Bold),
    )

    private fun brandFamily(name: String): FontFamily =
        FontFamily(Font(DeviceFontFamilyName(name)), Font(DeviceFontFamilyName(fallbackName(name))))

    private fun fallbackName(name: String): String = if (name.contains("Mono")) "monospace" else "sans-serif"

    fun material(style: DuVayStyle = DuVayStyle.Native): Typography {
        val base = Typography()
        val body = bodyFamily(style)
        val heading = headingFamily(style)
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
