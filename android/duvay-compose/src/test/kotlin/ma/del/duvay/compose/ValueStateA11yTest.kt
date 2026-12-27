package ma.del.duvay.compose

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.ViewRootForTest
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.Role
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

private const val SLIDER_VALUE = 2.5f
private const val SLIDER_END = 10f
private const val PROGRESS = 0.6f

class ValueStateA11yTest {

    @get:Rule
    val paparazzi: Paparazzi = Paparazzi(deviceConfig = DeviceConfig.PIXEL_5, showSystemUi = false)

    @Test
    fun sliderHasNameValueRangeAndCanBeSet() {
        val node = nodes {
            DuVaySlider(value = SLIDER_VALUE, onValueChange = {}, valueRange = 0f..SLIDER_END, label = "Volume")
        }.single { it.config.contains(SemanticsActions.SetProgress) }

        assertEquals(listOf("Volume"), node.names())
        val range = node.config[SemanticsProperties.ProgressBarRangeInfo]
        assertEquals(SLIDER_VALUE, range.current)
        assertEquals(0f..SLIDER_END, range.range)
    }

    @Test
    fun linearProgressHasNameAndValue() = assertProgress(PROGRESS, ProgressBarRangeInfo(PROGRESS, 0f..1f)) {
        DuVayLinearProgress(progress = PROGRESS, label = "Upload")
    }

    @Test
    fun circularProgressHasNameAndValue() = assertProgress(PROGRESS, ProgressBarRangeInfo(PROGRESS, 0f..1f)) {
        DuVayCircularProgress(progress = PROGRESS, label = "Upload")
    }

    @Test
    fun linearProgressWithoutValueIsBusy() = assertProgress(null, ProgressBarRangeInfo.Indeterminate) {
        DuVayLinearProgress(label = "Upload")
    }

    @Test
    fun circularProgressWithoutValueIsBusy() = assertProgress(null, ProgressBarRangeInfo.Indeterminate) {
        DuVayCircularProgress(label = "Upload")
    }

    @Test
    fun loadingButtonIsOneBusyDisabledButton() {
        val all = nodes { DuVayButton(text = "Save", onClick = {}, loading = true) }
        val button = all.single { it.config.getOrNull(SemanticsProperties.Role) == Role.Button }

        assertEquals("Busy", button.config.getOrNull(SemanticsProperties.StateDescription))
        assertTrue(button.config.contains(SemanticsProperties.Disabled))
        assertTrue(all.none { it.config.contains(SemanticsProperties.ProgressBarRangeInfo) })
    }

    @Test
    fun readyButtonHasNoBusyState() {
        val button = nodes { DuVayButton(text = "Save", onClick = {}) }
            .single { it.config.getOrNull(SemanticsProperties.Role) == Role.Button }

        assertEquals(null, button.config.getOrNull(SemanticsProperties.StateDescription))
        assertTrue(!button.config.contains(SemanticsProperties.Disabled))
    }

    @Test
    fun avatarWithANameIsAnImageWithThatName() {
        val node = nodes { DuVayAvatar("Ada Lovelace") }.single { it.names().isNotEmpty() }

        assertEquals(listOf("Ada Lovelace"), node.names())
        assertEquals(Role.Image, node.config.getOrNull(SemanticsProperties.Role))
        assertTrue("initials are read", nodes { DuVayAvatar("Ada Lovelace") }.none { it.hasText() })
    }

    @Test
    fun decorativeAvatarIsHidden() = assertHidden { DuVayAvatar("Ada Lovelace", decorative = true) }

    @Test
    fun avatarWithoutANameIsHidden() = assertHidden { DuVayAvatar(null) }

    @Test
    fun avatarWithABlankNameIsHidden() = assertHidden { DuVayAvatar("  ") }

    private fun assertProgress(value: Float?, expected: ProgressBarRangeInfo, content: @Composable () -> Unit) {
        val node = nodes(content).single { it.config.contains(SemanticsProperties.ProgressBarRangeInfo) }

        assertEquals("value $value", listOf("Upload"), node.names())
        assertEquals(expected, node.config[SemanticsProperties.ProgressBarRangeInfo])
    }

    private fun assertHidden(content: @Composable () -> Unit) {
        assertTrue(nodes(content).none { it.names().isNotEmpty() || it.hasText() })
    }

    private fun SemanticsNode.names(): List<String> =
        config.getOrNull(SemanticsProperties.ContentDescription).orEmpty()

    private fun SemanticsNode.hasText(): Boolean = config.contains(SemanticsProperties.Text)

    private fun nodes(content: @Composable () -> Unit): List<SemanticsNode> {
        var found = emptyList<SemanticsNode>()
        paparazzi.snapshot {
            DuVayTheme(theme = DuVayTokens.Theme.LIGHT) {
                val view = LocalView.current
                Column(
                    modifier = Modifier.background(Color.White).padding(8.dp).onGloballyPositioned {
                        found = (view as ViewRootForTest).semanticsOwner.getAllSemanticsNodes(mergingEnabled = true)
                    },
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) { content() }
            }
        }
        assertTrue("no semantics were read", found.isNotEmpty())
        return found
    }
}
