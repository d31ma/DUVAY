package ma.del.duvay.gallery

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.ui.Modifier
import ma.del.duvay.compose.DuVayAccentSource
import ma.del.duvay.compose.DuVayTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        val first = GalleryScreen.named(intent.getStringExtra("screen"))
        setContent {
            DuVayTheme(accentSource = DuVayAccentSource.Brand) {
                Surface(
                    Modifier.fillMaxSize().safeDrawingPadding(),
                    color = MaterialTheme.colorScheme.background,
                ) {
                    GalleryApp(first)
                }
            }
        }
    }
}
