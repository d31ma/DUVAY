package ma.del.duvay.compose

/** Material window width classes, for phones, tablets and foldables. */
enum class DuVayWindowClass(val usesBottomBar: Boolean) {
    Compact(true),
    Medium(false),
    Expanded(false);

    companion object {
        private const val MEDIUM_MIN_DP: Double = 600.0
        private const val EXPANDED_MIN_DP: Double = 840.0

        fun fromWidthDp(widthDp: Double): DuVayWindowClass = when {
            widthDp >= EXPANDED_MIN_DP -> Expanded
            widthDp >= MEDIUM_MIN_DP -> Medium
            else -> Compact
        }
    }
}
