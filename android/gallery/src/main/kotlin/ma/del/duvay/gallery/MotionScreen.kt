package ma.del.duvay.gallery

import androidx.compose.runtime.Composable
import ma.del.duvay.compose.DuVayButton
import ma.del.duvay.compose.DuVaySkeleton

@Composable
fun MotionScreen() {
    ScrollingColumn {
        Specimen("w-skeleton-loader") {
            DuVaySkeleton(height = 24.0)
            DuVaySkeleton()
            DuVaySkeleton()
        }
        Specimen("Loading button") { DuVayButton("Saving", onClick = {}, loading = true) }
    }
}
