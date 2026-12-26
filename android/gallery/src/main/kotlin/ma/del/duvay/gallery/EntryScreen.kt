package ma.del.duvay.gallery

import android.net.Uri
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableDoubleStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import ma.del.duvay.compose.DuVayAutocomplete
import ma.del.duvay.compose.DuVayFilePicker
import ma.del.duvay.compose.DuVayNumberField
import ma.del.duvay.compose.DuVayOTPField
import ma.del.duvay.compose.DuVayTextArea
import ma.del.duvay.compose.DuVayTextField

@Composable
fun EntryScreen() {
    ScrollingColumn {
        TextFieldSpecimen()
        TextAreaSpecimen()
        AutocompleteSpecimen()
        NumberSpecimen()
        OtpSpecimen()
        FileSpecimen()
    }
}

@Composable
private fun TextFieldSpecimen() {
    var name by remember { mutableStateOf("") }
    Specimen("w-text-field") {
        DuVayTextField("Name", name, onValueChange = { name = it }, modifier = Modifier.fillMaxWidth(), placeholder = "Ada")
        DuVayTextField("Email", "ada", onValueChange = {}, modifier = Modifier.fillMaxWidth(), error = "Enter a full address")
    }
}

@Composable
private fun TextAreaSpecimen() {
    var notes by remember { mutableStateOf("") }
    Specimen("w-textarea") {
        DuVayTextArea("Notes", notes, onValueChange = { notes = it }, modifier = Modifier.fillMaxWidth())
    }
}

@Composable
private fun AutocompleteSpecimen() {
    var city by remember { mutableStateOf("") }
    Specimen("w-autocomplete") {
        DuVayAutocomplete(
            label = "City",
            value = city,
            suggestions = listOf("Lagos", "Lima", "Lisbon", "London"),
            modifier = Modifier.fillMaxWidth(),
            onValueChange = { city = it },
            onSelect = { city = it },
        )
    }
}

@Composable
private fun NumberSpecimen() {
    var count by remember { mutableDoubleStateOf(2.0) }
    Specimen("w-number-input") {
        DuVayNumberField("Guests", count, range = 0.0..10.0, onValueChange = { count = it })
    }
}

@Composable
private fun OtpSpecimen() {
    var code by remember { mutableStateOf("123") }
    Specimen("w-otp") {
        DuVayOTPField(code, onCodeChange = { code = it })
    }
}

@Composable
private fun FileSpecimen() {
    var picked by remember { mutableStateOf<Uri?>(null) }
    Specimen("w-file-input") {
        DuVayFilePicker(onPick = { picked = it })
        Text(picked?.lastPathSegment ?: "No file chosen")
    }
}
