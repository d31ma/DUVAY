package ma.del.duvay.gallery

import androidx.activity.compose.BackHandler
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue

@Composable
fun GalleryApp(first: GalleryScreen?) {
    var open by rememberSaveable { mutableStateOf(first) }
    BackHandler(enabled = open != null) { open = null }
    GalleryRoute(open, onOpen = { open = it })
}

@Composable
private fun GalleryRoute(open: GalleryScreen?, onOpen: (GalleryScreen?) -> Unit) {
    if (open == null) HomeScreen(onOpen) else OpenScreen(open, onBack = { onOpen(null) })
}
