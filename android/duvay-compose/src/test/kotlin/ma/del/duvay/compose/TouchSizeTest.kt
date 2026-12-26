package ma.del.duvay.compose

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.foundation.layout.height
import androidx.compose.material3.DrawerValue
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.material3.rememberDrawerState
import androidx.compose.material3.rememberTimePickerState
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.ViewRootForTest
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsNode
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getAllSemanticsNodes
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.unit.dp
import app.cash.paparazzi.DeviceConfig
import app.cash.paparazzi.Paparazzi
import ma.del.duvay.DuVayTokens
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test

private const val ANDROID_TOUCH_FLOOR_DP = 48f
private const val ROUNDING_DP = 0.5f

// Known fault: the AM and PM buttons are drawn inside Material's TimePicker at a fixed 52 x 40 dp.
// Reaching 48 needs our own time picker layout. Remove these names when that is done.
private val KNOWN_SMALL_TARGETS = setOf("timePicker#2", "timePicker#3")

class TouchSizeTest {

    @get:Rule
    val paparazzi: Paparazzi = Paparazzi(deviceConfig = DeviceConfig.PIXEL_5, showSystemUi = false)

    private val measured = linkedMapOf<String, Pair<Float, Float>>()
    private val named = linkedSetOf<String>()

    @Test
    fun buttonsAndChoices() = assertTouchFloor {
        Measured("button") { DuVayButton(text = "Save", onClick = {}) }
        Measured("iconButton") { DuVayIconButton(icon = Icons.Filled.Settings, label = "Settings", onClick = {}) }
        Measured("chip") { DuVayChip(text = "Open", onClick = {}) }
        Measured("checkbox") { DuVayCheckbox(label = "Email updates", checked = true, onCheckedChange = {}) }
        Measured("switch") { DuVaySwitch(label = "Dark theme", checked = false, onCheckedChange = {}) }
        Measured("radioGroup") {
            DuVayRadioGroup(label = "Plan", selected = 1, options = listOf(1 to "Monthly", 2 to "Yearly"), onSelect = {})
        }
        Measured("slider") { DuVaySlider(value = 0.5f, onValueChange = {}) }
        Measured("rating") { DuVayRating(value = 2, onValueChange = {}) }
        Measured("pagination") { DuVayPagination(page = 2, pageCount = 5) }
    }

    @Test
    fun fields() = assertTouchFloor {
        Measured("textField") { DuVayTextField(label = "Name", value = "Ada", onValueChange = {}) }
        Measured("textArea") { DuVayTextArea(label = "Note", value = "Hello", onValueChange = {}) }
        Measured("dropdown") { DuVayDropdown(label = "Size", selected = 1, options = listOf(1 to "Small"), onSelect = {}) }
        Measured("autocomplete") { DuVayAutocomplete(label = "City", value = "", suggestions = listOf("Fez")) }
        Measured("numberField") { DuVayNumberField(label = "Guests", value = 4.0) }
        Measured("otpField") { DuVayOTPField(code = "123") }
    }

    @Test
    fun navigation() = assertTouchFloor {
        val tabs = listOf(DuVayTabItem("home", "Home"), DuVayTabItem("files", "Files"))
        Measured("breadcrumbs") {
            DuVayBreadcrumbs(items = listOf(DuVayBreadcrumbItem("home", "A"), DuVayBreadcrumbItem("files", "B")))
        }
        Measured("tabRow") { DuVayTabRow(items = tabs, selectedId = "home") }
        Measured("expansionPanel") { DuVayExpansionPanel(title = "Details", expanded = false) {} }
        Measured("topAppBar") {
            DuVayTopAppBar(
                title = "Files",
                navigationIcon = { DuVayIconButton(Icons.Filled.Home, "Home", onClick = {}) },
            )
        }
        Measured("toolbar") { DuVayToolbar { TextButton(onClick = {}) { Text("B") } } }
        Measured("navigationBar") {
            DuVayNavigationBar(items = tabs, selectedId = "home")
        }
    }

    @OptIn(ExperimentalMaterial3Api::class)
    @Test
    fun datePickerAndDrawer() = assertTouchFloor {
        // A fixed month in the past keeps the picture free of the "today" ring.
        Measured("datePicker") {
            DuVayDatePicker(state = rememberDatePickerState(initialDisplayedMonthMillis = 0L, yearRange = 1970..1970))
        }
        Measured("navigationDrawer") {
            DuVayNavigationDrawer(
                items = listOf(DuVayTabItem("home", "Home")),
                selectedId = "home",
                drawerState = rememberDrawerState(DrawerValue.Open),
                modifier = Modifier.height(200.dp),
            ) {}
        }
    }

    // On its own screen: below the date picker the clock would be cut off.
    @OptIn(ExperimentalMaterial3Api::class)
    @Test
    fun timePicker() = assertTouchFloor {
        Measured("timePicker") { DuVayTimePicker(state = rememberTimePickerState(initialHour = 9, is24Hour = false)) }
    }

    @Composable
    private fun Measured(name: String, content: @Composable () -> Unit) {
        val view = LocalView.current
        val density = LocalDensity.current.density
        named += name
        Box(
            Modifier.onGloballyPositioned { coordinates ->
                val owner = (view as ViewRootForTest).semanticsOwner
                val area = coordinates.boundsInRoot()
                owner.getAllSemanticsNodes(mergingEnabled = false)
                    .filter { it.isTouchTarget() && area.contains(it.boundsInRoot.center) }
                    .forEachIndexed { index, node ->
                        measured["$name#$index"] =
                            node.layoutInfo.width / density to node.layoutInfo.height / density
                    }
            },
        ) { content() }
    }

    private fun SemanticsNode.isTouchTarget(): Boolean =
        config.getOrNull(SemanticsProperties.Disabled) == null &&
            listOf(SemanticsActions.OnClick, SemanticsActions.SetText, SemanticsActions.SetProgress)
                .any { config.contains(it) }

    private fun assertTouchFloor(content: @Composable () -> Unit) {
        paparazzi.snapshot {
            DuVayTheme(theme = DuVayTokens.Theme.LIGHT) {
                Column(
                    modifier = Modifier.background(Color.White).padding(8.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) { content() }
            }
        }
        measured.forEach { (name, size) -> println("TOUCH $name ${size.first} x ${size.second} dp") }
        assertTrue("nothing was measured", measured.isNotEmpty())
        val unmeasured = named - measured.keys.map { it.substringBefore('#') }.toSet()
        assertEquals("components with no measured target", emptySet<String>(), unmeasured)
        val small = measured.filterValues { (width, height) ->
            minOf(width, height) < ANDROID_TOUCH_FLOOR_DP - ROUNDING_DP
        }
        val expected = KNOWN_SMALL_TARGETS.filter { it in measured }.toSet()
        assertEquals("touch targets under 48 dp: $small", expected, small.keys)
    }
}
