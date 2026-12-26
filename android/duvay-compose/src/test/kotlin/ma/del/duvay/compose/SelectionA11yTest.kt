package ma.del.duvay.compose

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import app.cash.paparazzi.DeviceConfig
import app.cash.paparazzi.Paparazzi
import app.cash.paparazzi.accessibility.AccessibilityRenderExtension
import ma.del.duvay.DuVayTokens
import org.junit.Rule
import org.junit.Test

class SelectionA11yTest {

    @get:Rule
    val paparazzi: Paparazzi = Paparazzi(
        deviceConfig = DeviceConfig.PIXEL_5,
        showSystemUi = false,
        renderExtensions = setOf(AccessibilityRenderExtension()),
    )

    @Test
    fun selectionControlNames() {
        paparazzi.snapshot {
            DuVayTheme(theme = DuVayTokens.Theme.LIGHT) {
                Column(
                    modifier = Modifier.background(Color.White).padding(8.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    DuVayCheckbox(label = "Email updates", checked = true, onCheckedChange = {})
                    DuVaySwitch(label = "Dark theme", checked = false, onCheckedChange = {})
                    DuVayRadioGroup(
                        label = "Plan",
                        selected = 1,
                        options = listOf(1 to "Monthly", 2 to "Yearly"),
                        onSelect = {},
                    )
                }
            }
        }
    }
}
