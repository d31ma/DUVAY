package ma.del.duvay.compose

import android.content.Context
import android.provider.Settings

object DuVaySystemContrast {
    private const val HIGH_TEXT_CONTRAST_SETTING: String = "high_text_contrast_enabled"
    private const val ENABLED: Int = 1
    private const val DISABLED: Int = 0

    fun isHighTextContrast(context: Context): Boolean =
        Settings.Secure.getInt(context.contentResolver, HIGH_TEXT_CONTRAST_SETTING, DISABLED) == ENABLED
}
