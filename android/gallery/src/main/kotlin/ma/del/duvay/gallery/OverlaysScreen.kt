package ma.del.duvay.gallery

import androidx.compose.foundation.layout.Box
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Info
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import ma.del.duvay.compose.DuVayAlertDialog
import ma.del.duvay.compose.DuVayButton
import ma.del.duvay.compose.DuVayDialog
import ma.del.duvay.compose.DuVayIconButton
import ma.del.duvay.compose.DuVayMenu
import ma.del.duvay.compose.DuVayMenuItem
import ma.del.duvay.compose.DuVayModalBottomSheet
import ma.del.duvay.compose.DuVayPopup
import ma.del.duvay.compose.DuVayTooltip

@Composable
fun OverlaysScreen() {
    ScrollingColumn {
        AlertDialogSpecimen()
        DialogSpecimen()
        BottomSheetSpecimen()
        MenuSpecimen()
        PopoverSpecimen()
        Specimen("w-tooltip") {
            DuVayTooltip("More information") {
                DuVayIconButton(Icons.Filled.Info, label = "Hold for a tooltip", onClick = {})
            }
        }
    }
}

@Composable
private fun AlertDialogSpecimen() {
    var open by remember { mutableStateOf(false) }
    Specimen("w-alert-dialog") {
        DuVayButton("Open alert dialog", onClick = { open = true })
        if (open) {
            DuVayAlertDialog(
                title = "Delete draft?",
                message = "You cannot undo this.",
                confirmLabel = "Delete",
                onConfirm = { open = false },
                onDismiss = { open = false },
            )
        }
    }
}

@Composable
private fun DialogSpecimen() {
    var open by remember { mutableStateOf(false) }
    Specimen("w-dialog") {
        DuVayButton("Open dialog", onClick = { open = true })
        if (open) {
            DuVayDialog(onDismiss = { open = false }, title = "Share") {
                Text("Choose who can see this page.")
                DuVayButton("Close", onClick = { open = false })
            }
        }
    }
}

@Composable
private fun BottomSheetSpecimen() {
    var open by remember { mutableStateOf(false) }
    Specimen("w-bottom-sheet") {
        DuVayButton("Open bottom sheet", onClick = { open = true })
        DuVayModalBottomSheet(visible = open, onDismissRequest = { open = false }) {
            Text("Bottom sheet content")
            DuVayButton("Close", onClick = { open = false })
        }
    }
}

@Composable
private fun MenuSpecimen() {
    var open by remember { mutableStateOf(false) }
    Specimen("w-menu") {
        Box {
            DuVayButton("Open menu", onClick = { open = true })
            DuVayMenu(
                expanded = open,
                items = listOf(DuVayMenuItem("Rename") { open = false }, DuVayMenuItem("Move", enabled = false) {}),
                onDismiss = { open = false },
            )
        }
    }
}

@Composable
private fun PopoverSpecimen() {
    var open by remember { mutableStateOf(false) }
    Specimen("w-popover") {
        Box {
            DuVayButton("Open popover", onClick = { open = true })
            DuVayPopup(expanded = open, onDismissRequest = { open = false }) {
                Text("Popover content")
            }
        }
    }
}
