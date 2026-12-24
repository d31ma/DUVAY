/* Rows that the generator copied with another library's words. Each text here
 * is written from the component source. api-data.js applies them;
 * tests/sdk/api-reference.test.js fails when such a name comes back. */
export class ReferenceTexts {
  static unconfirmed = 'The element lists this attribute. No effect is documented for it yet.';

  static byName = {
    'w-app-bar-nav-icon append-icon': 'Icon text or glyph shown after the label.',
    'w-app-bar-nav-icon prepend-icon': 'Icon text or glyph shown before the label.',
    'w-app-bar-nav-icon icon': 'Icon text or glyph of the button.',
    'w-app-bar-nav-icon ripple': 'Present: shows a ripple where the button is pressed.',
    'w-breadcrumbs-item active-class': 'Extra class name for the item while it is the current one.',
    'w-btn-group divided': 'Present: draws dividers between the buttons.',
    'w-hotkey key-map': 'A JSON object of extra or replaced keys. It is added to the built-in key table.',
    'w-icon icon': 'Icon to show. name wins over it.',
    'w-input prepend-icon': 'Icon text or glyph before the control.',
    'w-text-field prepend-icon': 'Icon text or glyph before the control.',
    'w-select append-inner-icon': 'Icon inside the control, after the value.',
    'w-select prepend-inner-icon': 'Icon inside the control, before the value.',
    'w-select closable-chips': 'Present: each selected chip gets a close button.',
    'w-select items': 'The options: an array of strings or objects, or the same as a JSON string. item-title and item-value name the keys.',
    'w-select min-width': 'Smallest width, as a CSS length.',
    'w-date-input picker-props': 'Extra settings that are passed on to the date picker.',
    'w-color-input mode': 'Colour format of the value. Default: hex.',
    'w-slider label': 'Text of the slider label.',
    'w-chip append-avatar': 'Image URL of an avatar after the chip text.',
    'w-chip prepend-avatar': 'Image URL of an avatar before the chip text.',
    'w-chip pill': 'Present: pill style (adds the class w-chip--pill).',
    'w-list filterable': 'Present: the list handles keys for a text input that filters it.',
    'w-list items': 'The rows: an array of objects, or the same as a JSON string. item-title and item-value name the keys.',
    'w-list navigation-index': 'Index of the row that keyboard navigation marks.',
    'w-list opened': 'Values of the open groups.',
    'w-list selected': 'Values of the selected rows.',
    'w-list-item nav': 'Present: styles the row as a navigation entry.',
    'w-list-item tabindex': 'Tab order of the row, as the HTML tabindex.',
    'w-list-item to': 'Address the row links to. href wins over it.',
    'w-list-group raw-id': 'Text used to build the ids of the group. Default: value, then title.',
    'w-toolbar image': 'Image URL used as the background.',
    'w-speed-dial content-class': 'Class names added to the content box.',
    'w-speed-dial disable-initial-focus': 'Present: focus does not move into the content when it opens.',
    'w-speed-dial update:open': 'Second name for toggle.',
    'w-pagination update:modelValue': 'Second name for change.',
    'w-treeview lines': 'Text lines per row: one, two or three.',
    'w-treeview return-object': 'Present: values are the whole item objects, not only their keys.',
    'w-data-table expanded': 'Keys of the expanded rows.',
    'w-data-table open-all': 'Present: all groups are open.',
    'w-data-table opened': 'Keys of the open groups.',
    'w-time-picker view / view-mode': 'Part of the clock that is shown: hours (default), minutes or seconds.',
    'w-rating model-value': 'The rating. It wins over value.',
    'w-avatar badge': 'Present: shows a badge on the avatar.',
    'w-avatar image': 'Image URL. src is used when image is absent.',
    'w-tab inset': 'Present: inset style (adds the class w-tab--inset).',
    'w-dialog no-click-animation': 'Present: no bounce after a click outside a persistent dialog.',
    'w-dialog scrollable': 'Present: scrollable style, for a dialog with long content.',
    'w-calendar eventOverlapMode': 'Accepts stack, column, or a layout function of your own.',
    'w-calendar dayContent / dayHeaderContent / dayBodyContent': 'Functions that return the content of a day, its header and its body.',
    'w-avatar-group border': 'Present: draws a border around each avatar.',
    'w-command-palette model-value': 'Present and not "false": the palette is open.',
    'w-command-palette search': 'Text in the search field.',
    'w-file-upload-item lines': 'Text lines of the item: one, two or three.',
    'w-file-upload-item title': 'Name shown for the file. Default: the file name.',
    'w-file-upload-item value': 'Value of the item. Default: the title.',
    'w-file-upload-list files': 'The files to list: an array, or the same as a JSON string.',
    'w-file-upload-list nav': 'Present: navigation style.',
    'w-treeview-item nav': 'Present: navigation style.',
    'w-treeview-item slim': 'Present: less vertical space.',
    'w-color-picker mode': 'Colour format shown in the inputs.',
    'w-video controls-variant': 'Look of the video controls. default without custom settings keeps the browser controls.',
  };

  static byAttribute = {
    'append-icon': 'Icon text or glyph shown after the content.',
    'prepend-icon': 'Icon text or glyph shown before the content.',
    'append-inner-icon': 'Icon inside the control, after the value.',
    'prepend-inner-icon': 'Icon inside the control, before the value.',
    'icon': 'Icon to show.',
    'ripple': 'Present: shows a ripple where the element is pressed.',
    'item-value': 'Key of the value in each item.',
    'closable-chips': 'Present: each selected chip gets a close button.',
    'picker-props': 'Extra settings that are passed on to the picker.',
    'active-class': 'Extra class name while the element is active.',
    'gap': 'Space between the columns.',
    'append-avatar': 'Image URL of an avatar after the content.',
    'prepend-avatar': 'Image URL of an avatar before the content.',
    'close-on-back': 'Present: the browser back button closes it.',
    'filterable': 'Present: handles keys for a text input that filters the rows.',
    'navigation-index': 'Index of the row that keyboard navigation marks.',
    'expanded': 'Keys of the expanded rows.',
    'open-all': 'Present: all groups are open.',
    'opened': 'Keys of the open groups.',
    'mode': 'Order of the change between the old and the new content.',
    'content-class': 'Class names added to the content box.',
    'model-value': 'The current value.',
    'scrollable': 'Present: scrollable style, for long content.',
    'label': 'Text of the label.',
    'nav': 'Present: navigation style.',
    'items': 'The rows: an array, or the same as a JSON string.',
    'lines': 'Text lines per item: one, two or three.',
    'disable-initial-focus': 'Present: focus does not move into the content when it opens.',
    'raw-id': 'Text used to build the ids of the group.',
    'title': 'Title text.',
    'to': 'Address the element links to. href wins over it.',
    'value': 'Value of the item.',
  };

  static notRead = new Set([
    'w-date-input append-icon',
    'w-color-input append-icon',
    'w-file-upload-item append-icon',
    'w-date-input prepend-icon',
    'w-color-input prepend-icon',
    'w-file-upload-item prepend-icon',
    'w-stepper-vertical ripple',
    'w-expansion-panels ripple',
    'w-date-input append-inner-icon',
    'w-color-input append-inner-icon',
    'w-field append-inner-icon',
    'w-date-input prepend-inner-icon',
    'w-color-input prepend-inner-icon',
    'w-field prepend-inner-icon',
    'w-file-upload-item append-avatar',
    'w-file-upload-item prepend-avatar',
    'w-snackbar-queue close-on-back',
    'w-command-palette close-on-back',
    'w-file-upload-list opened',
    'w-snackbar-queue content-class',
    'w-command-palette content-class',
    'w-command-palette scrollable',
    'w-file-upload-list selected',
  ]);

  static text(tag, name, description) {
    if (!ReferenceTexts.otherLibrary.test(description)) return description;
    const key = `${tag} ${name}`;
    if (ReferenceTexts.notRead.has(key)) return ReferenceTexts.unconfirmed;
    return ReferenceTexts.byName[key] ?? ReferenceTexts.byAttribute[name] ?? ReferenceTexts.unconfirmed;
  }

  static otherLibrary = /<\/?v-[a-z]|\bv-[a-z]+|\bV[A-Z][a-z]+[A-Za-z]*\b|[Vv]uetify|\bVue\b|vue-router|\$router|\$vuetify|router-link/;

  static type(type) {
    if (!type.includes('FunctionalComponent')) return type;
    const own = type.replace(/\(new \(\) => any\)|FunctionalComponent|\(string \| \[string, number\]\)\[\]/g, '');
    return own.split('|').map((part) => part.trim()).filter(Boolean).join(' | ');
  }

  static row(tag, kind, row) {
    const fixed = [...row];
    if (kind === 'attributes') fixed[1] = ReferenceTexts.type(fixed[1]);
    fixed[fixed.length - 1] = ReferenceTexts.text(tag, fixed[0], fixed[fixed.length - 1]);
    return fixed;
  }

  static apply(apiData) {
    for (const block of Object.values(apiData).flat()) {
      for (const kind of ['attributes', 'events', 'slots', 'methods']) {
        if (block[kind]) block[kind] = block[kind].map((row) => ReferenceTexts.row(block.tag, kind, row));
      }
    }
  }
}
