package ma.del.duvay.gallery

import androidx.compose.material3.DrawerValue
import androidx.compose.material3.rememberDrawerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import kotlinx.coroutines.launch
import ma.del.duvay.compose.DuVayButton
import ma.del.duvay.compose.DuVayNavigationDrawer
import ma.del.duvay.compose.DuVayTabItem

@Composable
fun DrawerScreen() {
    val drawer = rememberDrawerState(DrawerValue.Closed)
    val scope = rememberCoroutineScope()
    var place by remember { mutableStateOf("home") }
    DuVayNavigationDrawer(
        items = listOf(DuVayTabItem("home", "Home"), DuVayTabItem("settings", "Settings")),
        selectedId = place,
        drawerState = drawer,
        onSelect = {
            place = it.id
            scope.launch { drawer.close() }
        },
    ) {
        ScrollingColumn {
            Specimen("w-navigation-drawer") {
                DuVayButton("Open drawer", onClick = { scope.launch { drawer.open() } })
            }
        }
    }
}
