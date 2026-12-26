package ma.del.duvay.gallery

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import ma.del.duvay.DuVayTokens
import ma.del.duvay.compose.DuVayDivider
import ma.del.duvay.compose.DuVayList
import ma.del.duvay.compose.DuVayListItem
import ma.del.duvay.compose.duvayDp

@Composable
fun HomeScreen(onOpen: (GalleryScreen) -> Unit) {
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState())) {
        Text(
            text = "DuVay gallery",
            style = MaterialTheme.typography.headlineSmall,
            modifier = Modifier.padding(DuVayTokens.space4.duvayDp),
        )
        ScreenList(onOpen)
    }
}

@Composable
private fun ScreenList(onOpen: (GalleryScreen) -> Unit) {
    DuVayList {
        GalleryScreen.entries.forEach { screen ->
            DuVayListItem(screen.title, Modifier.clickable { onOpen(screen) }, screen.components)
            DuVayDivider()
        }
    }
}
