package ma.del.duvay.gallery

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import ma.del.duvay.DuVayTokens
import ma.del.duvay.compose.DuVayDatePicker
import ma.del.duvay.compose.duvayDp

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DateScreen() {
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState())) {
        Specimen("w-date-picker", labelInset = DuVayTokens.space4.duvayDp) { DuVayDatePicker(rememberDatePickerState()) }
    }
}
