package ma.del.duvay.gallery

import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import ma.del.duvay.compose.DuVayCheckbox
import ma.del.duvay.compose.DuVayDropdown
import ma.del.duvay.compose.DuVayRadioGroup
import ma.del.duvay.compose.DuVayRating
import ma.del.duvay.compose.DuVaySlider
import ma.del.duvay.compose.DuVaySwitch

@Composable
fun SelectionScreen() {
    ScrollingColumn {
        CheckboxSpecimen()
        SwitchSpecimen()
        RadioGroupSpecimen()
        SliderSpecimen()
        RatingSpecimen()
        SelectSpecimen()
    }
}

@Composable
private fun CheckboxSpecimen() {
    var checked by remember { mutableStateOf(true) }
    Specimen("w-checkbox") {
        DuVayCheckbox("Send me updates", checked, onCheckedChange = { checked = it })
    }
}

@Composable
private fun SwitchSpecimen() {
    var switched by remember { mutableStateOf(true) }
    Specimen("w-switch") {
        DuVaySwitch("Wi-Fi", switched, onCheckedChange = { switched = it })
    }
}

@Composable
private fun RadioGroupSpecimen() {
    var choice by remember { mutableStateOf("a") }
    Specimen("w-radio-group") {
        DuVayRadioGroup(
            label = "Delivery",
            selected = choice,
            options = listOf("a" to "Standard", "b" to "Express"),
            onSelect = { choice = it },
        )
    }
}

@Composable
private fun SliderSpecimen() {
    var level by remember { mutableFloatStateOf(0.4f) }
    Specimen("w-slider") {
        Text("Volume")
        DuVaySlider(level, onValueChange = { level = it }, modifier = Modifier.fillMaxWidth())
    }
}

@Composable
private fun RatingSpecimen() {
    var stars by remember { mutableIntStateOf(3) }
    Specimen("w-rating") {
        DuVayRating(stars, onValueChange = { stars = it })
    }
}

@Composable
private fun SelectSpecimen() {
    var fruit by remember { mutableStateOf("apple") }
    Specimen("w-select") {
        DuVayDropdown(
            label = "Fruit",
            selected = fruit,
            options = listOf("apple" to "Apple", "pear" to "Pear", "plum" to "Plum"),
            onSelect = { fruit = it },
            modifier = Modifier.fillMaxWidth(),
        )
    }
}
