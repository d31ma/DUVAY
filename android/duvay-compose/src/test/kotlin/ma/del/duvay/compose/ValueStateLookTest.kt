package ma.del.duvay.compose

import app.cash.paparazzi.DeviceConfig
import app.cash.paparazzi.Paparazzi
import org.junit.Rule
import org.junit.Test

class ValueStateLookTest {

    @get:Rule
    val paparazzi: Paparazzi = Paparazzi(deviceConfig = DeviceConfig.PIXEL_5, showSystemUi = false)

    @Test
    fun valueStateLook() {
        paparazzi.snapshot { ValueStateSpecimens() }
    }
}
