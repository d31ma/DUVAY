/* DuVay shared field helpers: field modifier classes, safe token colours and
 * icon markup. This file registers no element, so the SDK runtime can export
 * these functions on their own.
 */

import WIcons from '../icons.js';

const FIELD_FLAGS = [
  'flat', 'reverse', 'center-affix', 'glow', 'single-line', 'active',
  'indent-details', 'hide-spin-buttons', 'persistent-clear',
];

const FIELD_VARIANTS = [
  'outlined', 'filled', 'underlined', 'plain', 'solo', 'solo-filled', 'solo-inverted',
];

// Modifier classes for the surface flags plus `variant`.
export function wFieldClasses(host) {
  const names = FIELD_FLAGS
    .filter((flag) => host.hasAttribute(flag))
    .map((flag) => 'w-field--' + flag);
  const variant = host.getAttribute('variant');
  if (variant && FIELD_VARIANTS.includes(variant)) names.push('w-field--variant-' + variant);
  return names;
}

// A token name resolves to its custom property (falling back to the literal),
// so `icon-color="primary"` and `icon-color="#c00"` both work. Characters that
// could break out of a style attribute are dropped.
export function wSafeColor(value) {
  const text = String(value == null ? '' : value).trim().replace(/[^\w#(),.%\s-]/g, '');
  if (!text) return '';
  return /^[a-z][\w-]*$/i.test(text) ? `var(--w-${text}, ${text})` : text;
}

// Resolve an icon attribute through the registry, honouring `icon-set`.
// A literal glyph works too — the default `text` set renders it as-is.
export function wIconHtml(host, attr, cls) {
  const name = host.getAttribute(attr);
  if (!name || name === 'false') return '';
  const set = host.getAttribute('icon-set');
  return WIcons.resolve(set ? `${set}:${name}` : name, { iconClass: 'w-icon ' + cls });
}
