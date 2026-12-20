package ma.del.duvay.compose

import ma.del.duvay.DuVaySkin

/** Motion durations of the chosen style's skin. */
class DuVayMotion private constructor(val fastMs: Int, val normalMs: Int, val slowMs: Int) {
    companion object {
        fun forStyle(style: DuVayStyle): DuVayMotion = when (style) {
            DuVayStyle.Brand -> DuVayMotion(
                DuVaySkin.Brand.motionDurationFastMs,
                DuVaySkin.Brand.motionDurationMs,
                DuVaySkin.Brand.motionDurationSlowMs,
            )
            DuVayStyle.Native -> DuVayMotion(
                DuVaySkin.Material.motionDurationFastMs,
                DuVaySkin.Material.motionDurationMs,
                DuVaySkin.Material.motionDurationSlowMs,
            )
        }
    }
}

val LocalDuVayMotion = androidx.compose.runtime.staticCompositionLocalOf { DuVayMotion.forStyle(DuVayStyle.Native) }
