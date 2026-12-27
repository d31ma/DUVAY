package ma.del.duvay.compose

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import ma.del.duvay.DuVayTokens

@Composable
internal fun ValueStateSpecimens() {
    DuVayTheme(theme = DuVayTokens.Theme.LIGHT) {
        Column(
            modifier = Modifier.background(Color.White).padding(8.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            DuVaySlider(value = 0.25f, onValueChange = {}, label = "Volume")
            DuVayLinearProgress(progress = 0.6f, label = "Upload")
            DuVayLinearProgress(label = "Sync")
            DuVayCircularProgress(progress = 0.6f, label = "Download")
            DuVayCircularProgress(label = "Search")
            DuVayButton(text = "Save", onClick = {}, loading = true)
            DuVayAvatar("Ada Lovelace")
            DuVayAvatar("Grace Hopper", decorative = true)
        }
    }
}
