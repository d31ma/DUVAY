package ma.del.duvay.gallery

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Settings
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import ma.del.duvay.DuVayTokens
import ma.del.duvay.compose.DuVayAvatar
import ma.del.duvay.compose.DuVayBadge
import ma.del.duvay.compose.DuVayButton
import ma.del.duvay.compose.DuVayButtonVariant
import ma.del.duvay.compose.DuVayChip
import ma.del.duvay.compose.DuVayIcon
import ma.del.duvay.compose.DuVayIconButton
import ma.del.duvay.compose.DuVayToolbar
import ma.del.duvay.compose.duvayDp

@Composable
fun ActionsScreen() {
    ScrollingColumn {
        ButtonSpecimen()
        Specimen("w-icon-btn") { DuVayIconButton(Icons.Filled.Settings, label = "Settings", onClick = {}) }
        Specimen("w-icon") { DuVayIcon(Icons.Filled.Settings, label = "Settings icon") }
        ChipSpecimen()
        Specimen("w-badge") { DuVayBadge("7") }
        Specimen("w-avatar") { DuVayAvatar("Ada Lovelace") }
        Specimen("w-toolbar") {
            DuVayToolbar {
                DuVayButton("Cut", onClick = {}, variant = DuVayButtonVariant.Text)
                DuVayButton("Copy", onClick = {}, variant = DuVayButtonVariant.Text)
                DuVayButton("Paste", onClick = {}, variant = DuVayButtonVariant.Text)
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun ButtonSpecimen() {
    Specimen("w-btn") {
        FlowRow(horizontalArrangement = Arrangement.spacedBy(DuVayTokens.space2.duvayDp)) {
            DuVayButtonVariant.entries.forEach { variant ->
                DuVayButton(variant.name, onClick = {}, variant = variant)
            }
            DuVayButton("Disabled", onClick = {}, enabled = false)
        }
    }
}

@Composable
private fun ChipSpecimen() {
    var selected by remember { mutableStateOf(true) }
    Specimen("w-chip") {
        DuVayChip("Filter chip", selected = selected, onClick = { selected = !selected })
        DuVayChip("Plain chip")
    }
}
