package ma.del.duvay.compose

import ma.del.duvay.DuVayTokens

object DuVayContrastPolicy {
    fun resolve(theme: DuVayTokens.Theme, systemDark: Boolean, systemHighContrast: Boolean): DuVayTokens.Theme {
        val concrete = concrete(theme, fromSystem(systemDark))
        return withContrast(concrete, systemHighContrast)
    }

    private fun fromSystem(systemDark: Boolean): DuVayTokens.Theme =
        if (systemDark) DuVayTokens.Theme.DARK else DuVayTokens.Theme.LIGHT

    private fun concrete(theme: DuVayTokens.Theme, system: DuVayTokens.Theme): DuVayTokens.Theme =
        if (theme == DuVayTokens.Theme.AUTO) system else theme

    private fun withContrast(theme: DuVayTokens.Theme, systemHighContrast: Boolean): DuVayTokens.Theme =
        if (systemHighContrast && theme == DuVayTokens.Theme.LIGHT) DuVayTokens.Theme.HIGH_CONTRAST else theme
}
