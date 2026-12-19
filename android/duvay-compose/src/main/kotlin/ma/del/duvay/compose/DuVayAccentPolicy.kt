package ma.del.duvay.compose

import ma.del.duvay.DuVayTokens

/** Decides whether the system (Material You) accent drives the colour scheme. */
object DuVayAccentPolicy {
    private const val DYNAMIC_COLOUR_SDK: Int = 31

    /** High contrast always uses DuVay's palette: dynamic colour has no high contrast variant. */
    fun useDynamic(source: DuVayAccentSource, theme: DuVayTokens.Theme, sdk: Int): Boolean {
        if (theme == DuVayTokens.Theme.HIGH_CONTRAST) return false
        return source == DuVayAccentSource.System && sdk >= DYNAMIC_COLOUR_SDK
    }
}
