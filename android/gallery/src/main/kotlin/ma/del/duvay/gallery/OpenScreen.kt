package ma.del.duvay.gallery

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import ma.del.duvay.compose.DuVayIconButton

@Composable
fun OpenScreen(screen: GalleryScreen, onBack: () -> Unit) {
    Column {
        Row(verticalAlignment = Alignment.CenterVertically) {
            DuVayIconButton(Icons.AutoMirrored.Filled.ArrowBack, label = "Back to gallery", onClick = onBack)
            Text(screen.title, style = MaterialTheme.typography.titleLarge, modifier = Modifier.weight(1f))
        }
        ScreenBody(screen)
    }
}

@Composable
private fun ScreenBody(screen: GalleryScreen) {
    when (screen) {
        GalleryScreen.Actions -> ActionsScreen()
        GalleryScreen.Selection -> SelectionScreen()
        GalleryScreen.Entry -> EntryScreen()
        GalleryScreen.Feedback -> FeedbackScreen()
        GalleryScreen.Content -> ContentScreen()
        GalleryScreen.Navigation -> NavigationScreen()
        GalleryScreen.Drawer -> DrawerScreen()
        GalleryScreen.Overlays -> OverlaysScreen()
        GalleryScreen.Date -> DateScreen()
        GalleryScreen.Time -> TimeScreen()
        GalleryScreen.Motion -> MotionScreen()
    }
}
