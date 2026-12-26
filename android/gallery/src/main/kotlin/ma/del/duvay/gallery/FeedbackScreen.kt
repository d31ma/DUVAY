package ma.del.duvay.gallery

import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import ma.del.duvay.compose.DuVayBanner
import ma.del.duvay.compose.DuVayButton
import ma.del.duvay.compose.DuVayCircularProgress
import ma.del.duvay.compose.DuVayEmptyState
import ma.del.duvay.compose.DuVayLinearProgress
import ma.del.duvay.compose.DuVaySnackbar

@Composable
fun FeedbackScreen() {
    ScrollingColumn {
        Specimen("w-alert") { DuVayBanner("Your changes were saved.") }
        Specimen("w-snackbar") { DuVaySnackbar("Message sent.") }
        Specimen("w-progress-linear") { DuVayLinearProgress(0.6f, modifier = Modifier.fillMaxWidth()) }
        Specimen("w-progress-circular") { DuVayCircularProgress(0.6f) }
        Specimen("w-empty-state") {
            DuVayEmptyState(
                title = "No messages",
                message = "New messages show here.",
                action = { DuVayButton("Write a message", onClick = {}) },
            )
        }
    }
}
