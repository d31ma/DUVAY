package ma.del.duvay.gallery

enum class GalleryScreen(val title: String, val components: String) {
    Actions("Actions", "w-btn, w-icon-btn, w-icon, w-chip, w-badge, w-avatar, w-toolbar"),
    Selection("Selection", "w-checkbox, w-switch, w-radio-group, w-slider, w-rating, w-select"),
    Entry("Entry", "w-text-field, w-textarea, w-autocomplete, w-number-input, w-otp, w-file-input"),
    Feedback("Feedback", "w-alert, w-snackbar, w-progress-linear, w-progress-circular, w-empty-state"),
    Content("Content", "w-card, w-divider, w-list, w-list-item, w-table, w-expansion-panel"),
    Navigation("Navigation", "w-app-bar, w-breadcrumbs, w-tabs, w-pagination, w-stepper, w-bottom-navigation"),
    Drawer("Drawer", "w-navigation-drawer"),
    Overlays("Overlays", "w-alert-dialog, w-dialog, w-bottom-sheet, w-menu, w-popover, w-tooltip"),
    Date("Date", "w-date-picker"),
    Time("Time", "w-time-picker"),
    Motion("Motion", "w-skeleton-loader");

    companion object {
        fun named(name: String?): GalleryScreen? = entries.firstOrNull { it.name.equals(name, ignoreCase = true) }
    }
}
