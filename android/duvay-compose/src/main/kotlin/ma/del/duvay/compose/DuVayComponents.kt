// DuVay — Tier 1 components (Android / Jetpack Compose)
//
// Contracts: spec/components/*.json
//
// These wrap Material 3 rather than redrawing it. M3's widgets already carry
// the platform's ripple, touch-target expansion, TalkBack semantics and
// motion-physics; DuVay's job here is naming, token mapping and the accessible
// defaults the contract requires.

package ma.del.duvay.compose

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.AlertDialogDefaults
import androidx.compose.material3.AssistChip
import androidx.compose.material3.AssistChipDefaults
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CardElevation
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.ListItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.MenuDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.PlainTooltip
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Snackbar
import androidx.compose.material3.SnackbarDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TooltipBox
import androidx.compose.material3.TooltipDefaults
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.material3.rememberTooltipState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsPropertyReceiver
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import ma.del.duvay.DuVayTokens
import androidx.compose.material3.Button as M3Button
import androidx.compose.material3.Checkbox as M3Checkbox
import androidx.compose.material3.Switch as M3Switch
import androidx.compose.material3.Slider as M3Slider
import androidx.compose.material3.Badge as M3Badge

enum class DuVayButtonVariant { Filled, Tonal, Outlined, Text }

private const val BUSY_STATE = "Busy"

private fun Modifier.named(name: String?): Modifier =
    if (name == null) this else semantics { contentDescription = name }

// MARK: Button

@Composable
fun DuVayButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    variant: DuVayButtonVariant = DuVayButtonVariant.Filled,
    enabled: Boolean = true,
    loading: Boolean = false,
) {
    // A loading button stays announced but stops responding, matching the web
    // component's `loading` semantics.
    val active = enabled && !loading
    val content: @Composable RowScope.() -> Unit = {
        if (loading) {
            CircularProgressIndicator(
                modifier = Modifier.clearAndSetSemantics {}.size(DuVayTokens.iconGlyphSm.duvayDp),
                strokeWidth = 2.dpCompat(),
            )
        }
        Text(text)
    }
    val look = LocalDuVayLook.current
    val announced = modifier.busy(loading)
    when (variant) {
        DuVayButtonVariant.Filled ->
            M3Button(onClick, announced, active, shape = look.controlShape(ButtonDefaults.shape), content = content)
        DuVayButtonVariant.Tonal ->
            FilledTonalButton(onClick, announced, active, shape = look.controlShape(ButtonDefaults.filledTonalShape), content = content)
        DuVayButtonVariant.Outlined ->
            OutlinedButton(onClick, announced, active, shape = look.controlShape(ButtonDefaults.outlinedShape), content = content)
        DuVayButtonVariant.Text ->
            TextButton(onClick, announced, active, shape = look.controlShape(ButtonDefaults.textShape), content = content)
    }
}

private fun Int.dpCompat() = this.toDouble().duvayDp

private fun Modifier.busy(loading: Boolean): Modifier =
    if (loading) semantics { stateDescription = BUSY_STATE } else this

// MARK: IconButton

/**
 * An icon-only button. [label] is required rather than optional: the control
 * carries no text, so there is no fallback for TalkBack.
 */
@Composable
fun DuVayIconButton(
    icon: ImageVector,
    label: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) {
    IconButton(onClick = onClick, modifier = modifier, enabled = enabled) {
        Icon(imageVector = icon, contentDescription = label)
    }
}

// MARK: Icon

/** Decorative by default — a null description hides it from TalkBack. */
@Composable
fun DuVayIcon(icon: ImageVector, modifier: Modifier = Modifier, label: String? = null) {
    Icon(imageVector = icon, contentDescription = label, modifier = modifier)
}

// MARK: Divider

@Composable
fun DuVayDivider(modifier: Modifier = Modifier) {
    HorizontalDivider(modifier = modifier, color = MaterialTheme.colorScheme.outlineVariant)
}

// MARK: Card

@Composable
fun DuVayCard(
    modifier: Modifier = Modifier,
    elevated: Boolean = false,
    content: @Composable ColumnScope.() -> Unit,
) {
    Card(
        modifier = modifier,
        shape = LocalDuVayLook.current.shape(DuVayCornerRole.Large, CardDefaults.shape),
        elevation = duvayCardElevation(elevated),
    ) {
        Column(Modifier.padding(DuVayTokens.space4.duvayDp), content = content)
    }
}

@Composable
private fun duvayCardElevation(elevated: Boolean): CardElevation {
    val brand = LocalDuVayLook.current.elevation(DuVayElevationLevel.Medium)
    return when {
        !elevated -> CardDefaults.cardElevation()
        brand == null -> CardDefaults.elevatedCardElevation()
        else -> CardDefaults.cardElevation(defaultElevation = brand)
    }
}

// MARK: Chip

@Composable
fun DuVayChip(
    text: String,
    modifier: Modifier = Modifier,
    selected: Boolean = false,
    onClick: (() -> Unit)? = null,
) {
    // A chip with no handler is a label, not a button, and must not claim a
    // clickable role that does nothing.
    if (onClick == null) {
        AssistChip(
            onClick = {},
            label = { Text(text) },
            modifier = modifier,
            enabled = false,
            shape = LocalDuVayLook.current.controlShape(AssistChipDefaults.shape),
        )
    } else {
        FilterChip(
            selected = selected,
            onClick = onClick,
            label = { Text(text) },
            modifier = modifier,
            shape = LocalDuVayLook.current.controlShape(FilterChipDefaults.shape),
        )
    }
}

// MARK: Badge

@Composable
fun DuVayBadge(text: String, modifier: Modifier = Modifier) {
    M3Badge(modifier = modifier) { Text(text) }
}

// MARK: Avatar

@Composable
fun DuVayAvatar(name: String?, modifier: Modifier = Modifier, decorative: Boolean = false) {
    // Initials come from duvay-core so web and native agree on the algorithm —
    // the same rule the conformance suite pins.
    val initials = ma.del.duvay.DuVayValues.initials(name)
    Surface(
        modifier = modifier.size(DuVayTokens.sizeMd.duvayDp).avatarSemantics(name, decorative),
        shape = CircleShape,
        color = MaterialTheme.colorScheme.primaryContainer,
    ) {
        Box(contentAlignment = Alignment.Center) {
            Text(
                text = initials,
                color = MaterialTheme.colorScheme.onPrimaryContainer,
            )
        }
    }
}

private fun Modifier.avatarSemantics(name: String?, decorative: Boolean): Modifier {
    val spoken = name?.takeUnless { decorative || it.isBlank() }
    return clearAndSetSemantics { spoken?.let { image(it) } }
}

private fun SemanticsPropertyReceiver.image(name: String) {
    contentDescription = name
    role = Role.Image
}

// MARK: Checkbox

@Composable
fun DuVayCheckbox(
    label: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) {
    Row(
        modifier = modifier
            .defaultMinSize(minHeight = DuVayTokens.touchMin.duvayDp)
            .toggleable(value = checked, enabled = enabled, role = Role.Checkbox, onValueChange = onCheckedChange),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        M3Checkbox(
            checked = checked,
            onCheckedChange = null,
            modifier = Modifier.minimumInteractiveComponentSize(),
            enabled = enabled,
        )
        Text(label)
    }
}

// MARK: Switch

@Composable
fun DuVaySwitch(
    label: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) {
    Row(
        modifier = modifier
            .fillMaxWidth()
            .defaultMinSize(minHeight = DuVayTokens.touchMin.duvayDp)
            .toggleable(value = checked, enabled = enabled, role = Role.Switch, onValueChange = onCheckedChange),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        Text(label)
        M3Switch(
            checked = checked,
            onCheckedChange = null,
            modifier = Modifier.minimumInteractiveComponentSize(),
            enabled = enabled,
        )
    }
}

// MARK: RadioGroup

@Composable
fun <T> DuVayRadioGroup(
    label: String,
    selected: T,
    options: List<Pair<T, String>>,
    onSelect: (T) -> Unit,
    modifier: Modifier = Modifier,
) {
    Column(modifier.selectableGroup()) {
        Text(label, style = MaterialTheme.typography.labelLarge)
        options.forEach { (value, text) ->
            val chosen = selected == value
            Row(
                modifier = Modifier
                    .defaultMinSize(minHeight = DuVayTokens.touchMin.duvayDp)
                    .selectable(selected = chosen, role = Role.RadioButton, onClick = { onSelect(value) }),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                RadioButton(selected = chosen, onClick = null, modifier = Modifier.minimumInteractiveComponentSize())
                Text(text)
            }
        }
    }
}

// MARK: Slider

@Composable
fun DuVaySlider(
    value: Float,
    onValueChange: (Float) -> Unit,
    modifier: Modifier = Modifier,
    valueRange: ClosedFloatingPointRange<Float> = 0f..1f,
    label: String? = null,
) {
    M3Slider(
        value = value,
        onValueChange = onValueChange,
        modifier = modifier.named(label),
        valueRange = valueRange,
    )
}

// MARK: TextField

@Composable
fun DuVayTextField(
    label: String,
    value: String,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    placeholder: String = "",
    error: String? = null,
    secure: Boolean = false,
    enabled: Boolean = true,
) {
    OutlinedTextField(
        value = value,
        onValueChange = onValueChange,
        modifier = modifier,
        enabled = enabled,
        label = { Text(label) },
        placeholder = { Text(placeholder) },
        isError = error != null,
        // The message is wired as supporting text so TalkBack reads it as part
        // of the field rather than as a stray node it may never reach.
        supportingText = error?.let { { Text(it) } },
        visualTransformation = if (secure) PasswordVisualTransformation() else VisualTransformation.None,
        singleLine = true,
        shape = LocalDuVayLook.current.controlShape(OutlinedTextFieldDefaults.shape),
    )
}

// MARK: TextArea

@Composable
fun DuVayTextArea(
    label: String,
    value: String,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    minLines: Int = 4,
) {
    OutlinedTextField(
        value = value,
        onValueChange = onValueChange,
        modifier = modifier,
        label = { Text(label) },
        minLines = minLines,
        singleLine = false,
        shape = LocalDuVayLook.current.controlShape(OutlinedTextFieldDefaults.shape),
    )
}

// MARK: Select

@OptIn(androidx.compose.material3.ExperimentalMaterial3Api::class)
@Composable
fun <T> DuVayDropdown(
    label: String,
    selected: T,
    options: List<Pair<T, String>>,
    onSelect: (T) -> Unit,
    modifier: Modifier = Modifier,
) {
    var expanded by remember { mutableStateOf(false) }
    val selectedLabel = options.firstOrNull { it.first == selected }?.second ?: ""

    ExposedDropdownMenuBox(expanded = expanded, onExpandedChange = { expanded = it }, modifier = modifier) {
        OutlinedTextField(
            value = selectedLabel,
            onValueChange = {},
            readOnly = true,
            shape = LocalDuVayLook.current.controlShape(OutlinedTextFieldDefaults.shape),
            label = { Text(label) },
            trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = expanded) },
            modifier = Modifier.menuAnchor(androidx.compose.material3.MenuAnchorType.PrimaryNotEditable),
        )
        // ExposedDropdownMenu is a member of ExposedDropdownMenuBoxScope, not
        // of ExposedDropdownMenuDefaults.
        ExposedDropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
            options.forEach { (value, text) ->
                DropdownMenuItem(text = { Text(text) }, onClick = {
                    onSelect(value)
                    expanded = false
                })
            }
        }
    }
}

// MARK: Menu

data class DuVayMenuItem(val title: String, val enabled: Boolean = true, val onClick: () -> Unit)

@Composable
fun DuVayMenu(expanded: Boolean, items: List<DuVayMenuItem>, onDismiss: () -> Unit) {
    DropdownMenu(
        expanded = expanded,
        onDismissRequest = onDismiss,
        shape = LocalDuVayLook.current.controlShape(MenuDefaults.shape),
    ) {
        items.forEach { item ->
            DropdownMenuItem(text = { Text(item.title) }, enabled = item.enabled, onClick = item.onClick)
        }
    }
}

// MARK: Progress

@Composable
fun DuVayLinearProgress(progress: Float? = null, modifier: Modifier = Modifier, label: String? = null) {
    if (progress == null) LinearProgressIndicator(modifier.named(label))
    else LinearProgressIndicator(progress = { progress }, modifier = modifier.named(label))
}

@Composable
fun DuVayCircularProgress(progress: Float? = null, modifier: Modifier = Modifier, label: String? = null) {
    if (progress == null) CircularProgressIndicator(modifier.named(label))
    else CircularProgressIndicator(progress = { progress }, modifier = modifier.named(label))
}

// MARK: List

@Composable
fun DuVayList(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    Column(modifier, content = content)
}

@Composable
fun DuVayListItem(
    title: String,
    modifier: Modifier = Modifier,
    subtitle: String? = null,
) {
    ListItem(
        modifier = modifier,
        headlineContent = { Text(title) },
        supportingContent = subtitle?.let { { Text(it) } },
    )
}

// MARK: Feedback

@Composable
fun DuVayBanner(text: String, modifier: Modifier = Modifier) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = LocalDuVayLook.current.shape(DuVayCornerRole.Medium, MaterialTheme.shapes.extraSmall),
        color = MaterialTheme.colorScheme.primaryContainer,
    ) {
        Text(text, Modifier.padding(DuVayTokens.space3.duvayDp))
    }
}

@Composable
fun DuVaySnackbar(message: String, modifier: Modifier = Modifier) {
    val shape = LocalDuVayLook.current.shape(DuVayCornerRole.Medium, SnackbarDefaults.shape)
    Snackbar(modifier, shape = shape) { Text(message) }
}

@Composable
fun DuVayAlertDialog(
    title: String,
    message: String? = null,
    confirmLabel: String = "OK",
    onConfirm: () -> Unit,
    onDismiss: () -> Unit,
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        shape = LocalDuVayLook.current.shape(DuVayCornerRole.ExtraLarge, AlertDialogDefaults.shape),
        title = { Text(title) },
        text = message?.let { { Text(it) } },
        confirmButton = {
            TextButton(onClick = onConfirm, shape = LocalDuVayLook.current.controlShape(ButtonDefaults.textShape)) {
                Text(confirmLabel)
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss, shape = LocalDuVayLook.current.controlShape(ButtonDefaults.textShape)) {
                Text("Cancel")
            }
        },
    )
}

@OptIn(androidx.compose.material3.ExperimentalMaterial3Api::class)
@Composable
fun DuVayTooltip(text: String, content: @Composable () -> Unit) {
    TooltipBox(
        positionProvider = TooltipDefaults.rememberPlainTooltipPositionProvider(),
        tooltip = {
            val shape = LocalDuVayLook.current.shape(DuVayCornerRole.Medium, TooltipDefaults.plainTooltipContainerShape)
            PlainTooltip(shape = shape) { Text(text) }
        },
        state = rememberTooltipState(),
        content = content,
    )
}

// MARK: Dialog

/**
 * A modal surface for arbitrary content.
 *
 * Distinct from [DuVayAlertDialog], which is the confirm/cancel shape. This one
 * carries whatever the caller puts in it, matching the web `w-dialog`.
 */
@Composable
fun DuVayDialog(
    onDismiss: () -> Unit,
    modifier: Modifier = Modifier,
    title: String? = null,
    content: @Composable ColumnScope.() -> Unit,
) {
    androidx.compose.ui.window.Dialog(onDismissRequest = onDismiss) {
        Surface(
            modifier = modifier,
            shape = LocalDuVayLook.current.shape(DuVayCornerRole.ExtraLarge, AlertDialogDefaults.shape),
            color = MaterialTheme.colorScheme.surface,
        ) {
            Column(Modifier.padding(DuVayTokens.space5.duvayDp)) {
                title?.let {
                    Text(it, style = MaterialTheme.typography.headlineSmall)
                }
                content()
            }
        }
    }
}
