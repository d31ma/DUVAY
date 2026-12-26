package ma.del.duvay.compose

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Home
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import app.cash.paparazzi.DeviceConfig
import app.cash.paparazzi.Paparazzi
import ma.del.duvay.DuVayTokens
import org.junit.Rule
import org.junit.Test

private const val NARROW_WIDTH_PX = 880

class LargeTextTest {

    @get:Rule
    val paparazzi: Paparazzi = Paparazzi(
        deviceConfig = DeviceConfig.PIXEL_5.copy(screenWidth = NARROW_WIDTH_PX, fontScale = 2f),
        showSystemUi = false,
    )

    @Test
    fun starsCodeFieldAndBars() {
        paparazzi.snapshot {
            DuVayTheme(theme = DuVayTokens.Theme.LIGHT) {
                Column(
                    modifier = Modifier.background(Color.White).padding(8.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    DuVayTopAppBar(title = "Files")
                    DuVayRating(value = 3, onValueChange = {})
                    DuVayOTPField(code = "123456")
                    DuVayNavigationBar(
                        items = listOf(
                            DuVayTabItem("home", "Home"),
                            DuVayTabItem("files", "Files"),
                        ),
                        selectedId = "home",
                    )
                }
            }
        }
    }
}
