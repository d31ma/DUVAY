package ma.del.duvay.compose

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import app.cash.paparazzi.DeviceConfig
import app.cash.paparazzi.Paparazzi
import app.cash.paparazzi.accessibility.AccessibilityRenderExtension
import ma.del.duvay.DuVayTokens
import org.junit.Rule
import org.junit.Test

class TierTwoA11yTest {

    @get:Rule
    val paparazzi: Paparazzi = Paparazzi(
        deviceConfig = DeviceConfig.PIXEL_5,
        showSystemUi = false,
        renderExtensions = setOf(AccessibilityRenderExtension()),
    )

    @Test
    fun ratingAndStepper() {
        snapshotColumn {
            DuVayRating(value = 3)
            DuVayRating(value = 2, count = 3, onValueChange = {})
            DuVayStepper(
                steps = listOf(
                    DuVayStepItem(id = "cart", title = "Basket"),
                    DuVayStepItem(id = "pay", title = "Payment"),
                    DuVayStepItem(id = "done", title = "Receipt"),
                ),
                current = 1,
            )
        }
    }

    @Test
    fun numberFieldAndToolbar() {
        snapshotColumn {
            DuVayNumberField(label = "Guests", value = 4.0)
            DuVayToolbar {
                Text("Draft letter")
                TextButton(onClick = {}) { Text("Bold") }
                TextButton(onClick = {}) { Text("Italic") }
            }
        }
    }

    @Test
    fun breadcrumbsAndPagination() {
        snapshotColumn {
            DuVayBreadcrumbs(
                items = listOf(
                    DuVayBreadcrumbItem(id = "home", title = "Home"),
                    DuVayBreadcrumbItem(id = "files", title = "Files"),
                    DuVayBreadcrumbItem(id = "report", title = "Report"),
                ),
            )
            DuVayPagination(page = 2, pageCount = 5)
        }
    }

    private fun snapshotColumn(content: @Composable () -> Unit) {
        paparazzi.snapshot {
            DuVayTheme(theme = DuVayTokens.Theme.LIGHT) {
                Column(
                    modifier = Modifier.background(Color.White).padding(8.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    content()
                }
            }
        }
    }
}
