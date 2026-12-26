package ma.del.duvay.gallery

import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import ma.del.duvay.compose.DuVayCard
import ma.del.duvay.compose.DuVayDivider
import ma.del.duvay.compose.DuVayExpansionPanel
import ma.del.duvay.compose.DuVayList
import ma.del.duvay.compose.DuVayListItem
import ma.del.duvay.compose.DuVayTable
import ma.del.duvay.compose.DuVayTableColumn

@Composable
fun ContentScreen() {
    ScrollingColumn {
        CardSpecimen()
        Specimen("w-divider") { DuVayDivider(Modifier.fillMaxWidth()) }
        Specimen("w-list") {
            DuVayList {
                DuVayListItem("Inbox")
                DuVayListItem("Archive")
            }
        }
        Specimen("w-list-item") { DuVayListItem("Ada Lovelace", subtitle = "Supporting text") }
        TableSpecimen()
        PanelSpecimen()
    }
}

@Composable
private fun CardSpecimen() {
    Specimen("w-card") {
        DuVayCard(Modifier.fillMaxWidth()) { Text("Flat card") }
        DuVayCard(Modifier.fillMaxWidth(), elevated = true) { Text("Raised card") }
    }
}

@Composable
private fun TableSpecimen() {
    Specimen("w-table") {
        DuVayTable(
            rows = listOf("Ada" to "Engineer", "Grace" to "Admiral"),
            columns = listOf(
                DuVayTableColumn("Name") { it.first },
                DuVayTableColumn("Role") { it.second },
            ),
        )
    }
}

@Composable
private fun PanelSpecimen() {
    var expanded by remember { mutableStateOf(true) }
    Specimen("w-expansion-panel") {
        DuVayExpansionPanel("Shipping details", expanded, onExpandedChange = { expanded = it }) {
            Text("Orders leave within two days.")
        }
    }
}
