package ma.del.duvay.compose

import app.cash.paparazzi.DeviceConfig
import app.cash.paparazzi.Paparazzi
import app.cash.paparazzi.accessibility.AccessibilityRenderExtension
import org.junit.Rule
import org.junit.Test

class ValueStateA11yPictureTest {

    @get:Rule
    val paparazzi: Paparazzi = Paparazzi(
        deviceConfig = DeviceConfig.PIXEL_5,
        showSystemUi = false,
        renderExtensions = setOf(AccessibilityRenderExtension()),
    )

    @Test
    fun valueStateNames() {
        paparazzi.snapshot { ValueStateSpecimens() }
    }
}
