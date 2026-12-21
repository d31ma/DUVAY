package ma.del.duvay.compose

import ma.del.duvay.DuVayTokens
import org.junit.Assert.assertEquals
import org.junit.Test

class DuVayContrastPolicyTest {
    private fun resolve(theme: DuVayTokens.Theme, dark: Boolean, highContrast: Boolean) =
        DuVayContrastPolicy.resolve(theme, dark, highContrast)

    @Test
    fun autoInLightWithSystemHighContrastUsesTheHighContrastTokens() {
        assertEquals(DuVayTokens.Theme.HIGH_CONTRAST, resolve(DuVayTokens.Theme.AUTO, dark = false, highContrast = true))
    }

    @Test
    fun lightWithSystemHighContrastUsesTheHighContrastTokens() {
        assertEquals(DuVayTokens.Theme.HIGH_CONTRAST, resolve(DuVayTokens.Theme.LIGHT, dark = false, highContrast = true))
    }

    @Test
    fun autoInLightWithoutHighContrastStaysLight() {
        assertEquals(DuVayTokens.Theme.LIGHT, resolve(DuVayTokens.Theme.AUTO, dark = false, highContrast = false))
    }

    @Test
    fun autoInDarkKeepsTheDarkPaletteBecauseTheTokensHaveNoDarkHighContrast() {
        assertEquals(DuVayTokens.Theme.DARK, resolve(DuVayTokens.Theme.AUTO, dark = true, highContrast = true))
    }

    @Test
    fun explicitDarkIgnoresTheSystemHighContrast() {
        assertEquals(DuVayTokens.Theme.DARK, resolve(DuVayTokens.Theme.DARK, dark = false, highContrast = true))
    }

    @Test
    fun explicitHighContrastStaysHighContrastWithoutTheSystemSetting() {
        assertEquals(DuVayTokens.Theme.HIGH_CONTRAST, resolve(DuVayTokens.Theme.HIGH_CONTRAST, dark = false, highContrast = false))
    }
}
