package ma.del.duvay.gallery

import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.rememberTimePickerState
import androidx.compose.runtime.Composable
import ma.del.duvay.compose.DuVayTimePicker

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TimeScreen() {
    ScrollingColumn {
        Specimen("w-time-picker") {
            DuVayTimePicker(rememberTimePickerState(initialHour = 9, initialMinute = 30))
        }
    }
}
