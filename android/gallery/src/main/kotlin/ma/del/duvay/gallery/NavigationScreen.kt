package ma.del.duvay.gallery

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import ma.del.duvay.compose.DuVayBreadcrumbItem
import ma.del.duvay.compose.DuVayBreadcrumbs
import ma.del.duvay.compose.DuVayNavigationBar
import ma.del.duvay.compose.DuVayPagination
import ma.del.duvay.compose.DuVayStepItem
import ma.del.duvay.compose.DuVayStepper
import ma.del.duvay.compose.DuVayTabItem
import ma.del.duvay.compose.DuVayTabRow
import ma.del.duvay.compose.DuVayTopAppBar

@Composable
fun NavigationScreen() {
    ScrollingColumn {
        Specimen("w-app-bar") { DuVayTopAppBar("Page title") }
        Specimen("w-breadcrumbs") {
            DuVayBreadcrumbs(listOf(DuVayBreadcrumbItem("home", "Home"), DuVayBreadcrumbItem("docs", "Docs")))
        }
        TabsSpecimen()
        PaginationSpecimen()
        Specimen("w-stepper") {
            DuVayStepper(
                steps = listOf(DuVayStepItem("cart", "Cart"), DuVayStepItem("pay", "Pay"), DuVayStepItem("done", "Done")),
                current = 1,
            )
        }
        BottomNavigationSpecimen()
    }
}

@Composable
private fun TabsSpecimen() {
    var tab by remember { mutableStateOf("all") }
    Specimen("w-tabs") {
        DuVayTabRow(
            items = listOf(DuVayTabItem("all", "All"), DuVayTabItem("unread", "Unread")),
            selectedId = tab,
            onSelect = { tab = it.id },
        )
        Text("Selected: $tab")
    }
}

@Composable
private fun PaginationSpecimen() {
    var page by remember { mutableIntStateOf(2) }
    Specimen("w-pagination") {
        DuVayPagination(page, pageCount = 5, onPageChange = { page = it })
    }
}

@Composable
private fun BottomNavigationSpecimen() {
    var place by remember { mutableStateOf("home") }
    Specimen("w-bottom-navigation") {
        DuVayNavigationBar(
            items = listOf(DuVayTabItem("home", "Home"), DuVayTabItem("search", "Search"), DuVayTabItem("you", "You")),
            selectedId = place,
            onSelect = { place = it.id },
        )
    }
}
