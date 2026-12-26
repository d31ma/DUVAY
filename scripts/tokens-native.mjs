#!/usr/bin/env bun
// DuVay — token pipeline: DTCG JSON → native language constants
//
// Layer 1's multi-target step. One source (tokens/) produces the resolved
// token set for every platform, so a colour or spacing change lands on all
// five simultaneously and CI can prove it did.
//
//   Target    Output
//   Apple     apple/Sources/DuVayTokens/DuVayTokens.swift
//   Android   android/duvay-core/src/main/kotlin/ma/del/duvay/DuVayTokens.kt
//   Windows   windows/DuVay.Core/DuVayTokens.cs
//   Linux     linux/src/tokens.rs  +  linux/resources/tokens.css (GTK CSS)
//
// Still no Style Dictionary: these emitters are ~40 lines each and the repo's
// zero-dependency promise is worth more than the abstraction. The JSON is DTCG,
// so swapping in Style Dictionary later costs nothing.
//
//   bun scripts/tokens-native.mjs           write all native token files
//   bun scripts/tokens-native.mjs --check   fail if any is stale

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDocs, tokenEntries } from './tokens-build.mjs';
import { resolveValue } from './tokens-lib.mjs';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const meta = (d) => d.$extensions?.duvay ?? {};

/* ── Value conversion ────────────────────────────────────────────────── */

const REM = 16; // CSS root font size; the basis for pt / dp / px conversion.

/** `0.75rem` / `12px` → 12. Returns null when the value is not a length. */
function toNumber(value) {
  const v = String(value).trim();
  let m = /^(-?[\d.]+)rem$/.exec(v);
  if (m) return +(parseFloat(m[1]) * REM).toFixed(4);
  m = /^(-?[\d.]+)px$/.exec(v);
  if (m) return parseFloat(m[1]);
  m = /^(-?[\d.]+)$/.exec(v);
  if (m) return parseFloat(m[1]);
  return null;
}

/** `120ms` / `0.2s` → milliseconds. */
function toMillis(value) {
  const m = /^(-?[\d.]+)(m?s)$/.exec(String(value).trim());
  if (!m) return null;
  return m[2] === 'ms' ? parseFloat(m[1]) : parseFloat(m[1]) * 1000;
}

/** Any CSS colour → { r, g, b, a } with 0–255 channels, or null. */
function toRgba(value) {
  const v = String(value).trim();
  let m = /^#([0-9a-f]{3,8})$/i.exec(v);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
    const n = (i) => parseInt(h.slice(i, i + 2), 16);
    return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? +(n(6) / 255).toFixed(4) : 1 };
  }
  m = /^rgba?\(([^)]+)\)$/i.exec(v);
  if (m) {
    const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
    if (p.length < 3 || p.some(Number.isNaN)) return null;
    return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 };
  }
  return null;
}

/* ── Naming ──────────────────────────────────────────────────────────── */

// Split on `-` only. `_` is DuVay's decimal marker (`--w-space-1_5` is 1.5
// steps, not 15), so folding it away would collide space-1_5 with space-15.
const parts = (name) => name.split('-').filter(Boolean);
const camel = (name) => {
  const [head, ...rest] = parts(name);
  return head.replace(/^\d/, '_$&') + rest.map((p) => p[0].toUpperCase() + p.slice(1)).join('');
};
const pascal = (name) => parts(name).map((p) => p[0].toUpperCase() + p.slice(1)).join('');
const screaming = (name) => parts(name).join('_').toUpperCase().replace(/^\d/, '_$&');

/* ── Token model ─────────────────────────────────────────────────────── */

/**
 * Resolve tokens/ into the shape the emitters want:
 *   scalars  platform-independent lengths, durations and numbers
 *   themes   { theme → { name → rgba } } for every colour token
 *
 * Tokens whose value has no native analogue (font stacks, shadow recipes,
 * gradients, cubic-beziers) are deliberately skipped: each platform expresses
 * those in its own idiom and forcing a shared representation produces a
 * lowest-common-denominator that nobody uses.
 */
async function model() {
  const docs = await loadDocs(join(ROOT, 'tokens'));

  const base = new Map();
  for (const doc of docs.filter((d) => meta(d).target === 'src/tokens.css').sort((a, b) => meta(a).order - meta(b).order)) {
    for (const [name, token] of tokenEntries(doc)) base.set(name, token.$value);
  }

  const scalars = { dimensions: [], durations: [], numbers: [] };
  for (const [name, raw] of base) {
    const value = resolveValue(raw, base) ?? raw;
    if (/^(font-family|shadow-|type-|bp-)/.test(name)) continue;
    if (String(value).includes('cubic-bezier') || String(value).includes('var(')) continue;

    const ms = toMillis(value);
    if (ms !== null) { scalars.durations.push([name, ms]); continue; }
    if (/rem$|px$/.test(String(value).trim())) {
      const n = toNumber(value);
      if (n !== null) scalars.dimensions.push([name, n]);
      continue;
    }
    const n = toNumber(value);
    if (n !== null && /^(z-|.*-opacity$|.*-scale$)/.test(name)) scalars.numbers.push([name, n]);
  }

  const themes = {};
  for (const doc of docs.filter((d) => meta(d).target === 'src/themes.css').sort((a, b) => meta(a).order - meta(b).order)) {
    const map = new Map(base);
    for (const [name, token] of tokenEntries(doc)) map.set(name, token.$value);
    const colors = {};
    for (const [name, token] of tokenEntries(doc)) {
      const rgba = toRgba(resolveValue(token.$value, map) ?? token.$value);
      if (rgba) colors[name] = rgba;
    }
    themes[meta(doc).theme] = colors;
  }

  return { scalars, themes, skins: skinModel(docs, base) };
}

/** Skin file name → the native package that follows it. */
const SKIN_TARGETS = { ios: 'apple', macos: 'apple', material: 'android', fluent: 'windows', adwaita: 'linux', web: 'all' };

/** Native name of a skin whose file name is not the name developers use: the web baseline is the brand skin. */
const SKIN_NAMES = { web: 'brand' };

/** First family of a CSS font stack: `'Segoe UI', sans-serif` → `Segoe UI`. */
function firstFamily(stack) {
  const first = String(stack).split(',')[0].trim();
  return first.replace(/^['"]|['"]$/g, '');
}

/** `0 8px 24px var(--w-shadow-color), …` → one [x, y, blur, spread] per layer. The colour is the theme's. */
function shadowLayers(value) {
  return String(value).split(',').map((layer) => {
    const match = /^(.*)\s+var\(--w-shadow-color\)$/.exec(layer.trim());
    const lengths = match ? match[1].split(/\s+/).map(toNumber) : [];
    if (lengths.length < 3 || lengths.length > 4 || lengths.includes(null)) {
      throw new Error(`unsupported shadow layer: ${layer.trim()}`);
    }
    const [x, y, blur, spread = 0] = lengths;
    return [x, y, blur, spread];
  });
}

/** `cubic-bezier(0.2, 0, 0, 1)` → [0.2, 0, 0, 1]. */
function easingPoints(value) {
  const match = /^cubic-bezier\(([^)]+)\)$/.exec(String(value).trim());
  const points = match ? match[1].split(',').map(Number) : [];
  if (points.length !== 4 || points.some(Number.isNaN)) throw new Error(`unsupported easing: ${value}`);
  return points;
}

/**
 * The tokens one skin emits. The web baseline takes its shape, elevation and
 * motion from the shared tokens, so the brand skin adds those to its own.
 */
function skinEntries(doc, base, skinName) {
  const own = new Map([...tokenEntries(doc)].map(([name, token]) => [name, token.$value]));
  if (skinName !== 'brand') return own;
  const shared = [...base].filter(([name]) => /^(radius|shadow-|motion-ease-|motion-duration)/.test(name) && !own.has(name));
  return new Map([...own, ...shared]);
}

/** One skin's values, split by kind so each emitter picks its own idiom. */
function skinValues(doc, base, skinName) {
  const entries = skinEntries(doc, base, skinName);
  const map = new Map([...base, ...entries]);
  const skin = { dimensions: [], durations: [], numbers: [], fonts: [], shadows: [], easings: [] };
  for (const [name, raw] of entries) {
    if (/^shadow-/.test(name)) { skin.shadows.push([name, shadowLayers(raw)]); continue; }
    const value = String(resolveValue(raw, map) ?? raw);
    if (/^font-family/.test(name)) { skin.fonts.push([name, firstFamily(value)]); continue; }
    if (/^motion-ease-/.test(name)) { skin.easings.push([name, easingPoints(value)]); continue; }
    if (/^(transition-|focus-ring-(color|shadow))/.test(name) || value.includes('var(')) continue;
    const ms = toMillis(value);
    if (ms !== null) { skin.durations.push([name, ms]); continue; }
    const n = toNumber(value);
    if (n === null) continue;
    (/(rem|px)$/.test(value) ? skin.dimensions : skin.numbers).push([name, n]);
  }
  return skin;
}

/** { skinName → { target, ...values } } for every platform skin that has a native package. */
function skinModel(docs, base) {
  const skins = {};
  for (const doc of docs.filter((d) => /^src\/platforms\//.test(meta(d).target ?? ''))) {
    const file = meta(doc).target.replace(/^src\/platforms\/|\.css$/g, '');
    const name = SKIN_NAMES[file] ?? file;
    if (SKIN_TARGETS[file]) skins[name] = { target: SKIN_TARGETS[file], ...skinValues(doc, base, name) };
  }
  return skins;
}

/** The skins one native package carries, in file order. */
const skinsFor = (skins, target) => Object.entries(skins).filter(([, s]) => s.target === target || s.target === 'all');

const BANNER = (lang) => `${lang} DuVay design tokens — GENERATED, do not edit.
${lang} Source of truth: tokens/**/*.json. Regenerate with \`bun run tokens:native\`.`;

/* ── Apple / Swift ───────────────────────────────────────────────────── */

const swiftShadow = ([x, y, blur, spread]) => `DuVayShadowLayer(offsetX: ${x}, offsetY: ${y}, blur: ${blur}, spread: ${spread})`;

function emitSwift({ scalars, themes, skins }) {
  const L = [];
  L.push(BANNER('//'), '', 'import SwiftUI', '');
  L.push('public struct DuVayShadowLayer: Equatable, Sendable {');
  for (const field of ['offsetX', 'offsetY', 'blur', 'spread']) L.push(`    public let ${field}: CGFloat`);
  L.push('}', '', 'public struct DuVayEasing: Equatable, Sendable {');
  for (const field of ['x1', 'y1', 'x2', 'y2']) L.push(`    public let ${field}: Double`);
  L.push('}', '', 'public enum DuVayTokens {', '');

  L.push('    // MARK: - Dimensions (points)');
  for (const [n, v] of scalars.dimensions) L.push(`    public static let ${camel(n)}: CGFloat = ${v}`);
  L.push('', '    // MARK: - Durations (seconds)');
  for (const [n, v] of scalars.durations) L.push(`    public static let ${camel(n)}: TimeInterval = ${+(v / 1000).toFixed(4)}`);
  L.push('', '    // MARK: - Scalars');
  for (const [n, v] of scalars.numbers) L.push(`    public static let ${camel(n)}: Double = ${v}`);

  L.push('', '    // MARK: - Themes', '');
  L.push('    public enum Theme: String, CaseIterable, Sendable {');
  for (const t of Object.keys(themes)) L.push(`        case ${camel(t)} = "${t}"`);
  L.push('    }', '');

  L.push('    public struct Palette: Sendable {');
  const names = [...new Set(Object.values(themes).flatMap((t) => Object.keys(t)))].sort();
  for (const n of names) L.push(`        public let ${camel(n)}: Color`);
  L.push('    }', '');

  for (const [theme, colors] of Object.entries(themes)) {
    L.push(`    public static let ${camel(theme)}Palette = Palette(`);
    L.push(names.map((n) => {
      const c = colors[n] ?? { r: 0, g: 0, b: 0, a: 0 };
      return `        ${camel(n)}: Color(.sRGB, red: ${+(c.r / 255).toFixed(4)}, green: ${+(c.g / 255).toFixed(4)}, blue: ${+(c.b / 255).toFixed(4)}, opacity: ${c.a})`;
    }).join(',\n'));
    L.push('    )', '');
  }

  L.push('    public static func palette(for theme: Theme) -> Palette {');
  L.push('        switch theme {');
  for (const t of Object.keys(themes)) L.push(`        case .${camel(t)}: return ${camel(t)}Palette`);
  L.push('        }', '    }', '}', '');

  L.push('/// Per-skin values: the part of a platform that is not shared.', 'public enum DuVaySkin {');
  for (const [name, skin] of skinsFor(skins, 'apple')) {
    L.push(`    public enum ${pascal(name)} {`);
    for (const [n, v] of skin.fonts) L.push(`        public static let ${camel(n)}: String = "${v}"`);
    for (const [n, v] of skin.dimensions) L.push(`        public static let ${camel(n)}: CGFloat = ${v}`);
    for (const [n, v] of skin.durations) L.push(`        public static let ${camel(n)}: TimeInterval = ${+(v / 1000).toFixed(4)}`);
    for (const [n, v] of skin.numbers) L.push(`        public static let ${camel(n)}: Double = ${v}`);
    for (const [n, v] of skin.shadows) L.push(`        public static let ${camel(n)}: [DuVayShadowLayer] = [${v.map(swiftShadow).join(', ')}]`);
    for (const [n, [x1, y1, x2, y2]] of skin.easings) L.push(`        public static let ${camel(n)} = DuVayEasing(x1: ${x1}, y1: ${y1}, x2: ${x2}, y2: ${y2})`);
    L.push('    }');
  }
  L.push('}', '');
  return L.join('\n');
}

// Kotlin Double literals need an explicit decimal: `4` is an Int.
const dbl = (v) => (Number.isInteger(v) ? `${v}.0` : `${v}`);

/* ── Android / Kotlin ────────────────────────────────────────────────── */

/** Android asks for a 48dp touch target; the other systems keep the shared value. */
const ANDROID_DIMENSIONS = { 'touch-min': 48 };

/**
 * Plain Kotlin — deliberately no Compose types.
 *
 * Colours are ARGB Longs and dimensions are Doubles in dp, so the module that
 * owns them stays a pure JVM library. That is what lets `./gradlew test` run
 * the conformance suite without the Android SDK or an emulator; the Compose
 * layer adds `Color(...)` / `.dp` wrappers on top.
 */
function emitKotlin({ scalars, themes, skins }) {
  const L = [];
  L.push(BANNER('//'), '', 'package ma.del.duvay', '');
  L.push('data class DuVayShadowLayer(val offsetX: Double, val offsetY: Double, val blur: Double, val spread: Double)', '');
  L.push('data class DuVayEasing(val x1: Double, val y1: Double, val x2: Double, val y2: Double)', '');
  L.push('object DuVayTokens {', '');

  L.push('    // Dimensions (dp)');
  for (const [n, v] of scalars.dimensions) L.push(`    const val ${camel(n)}: Double = ${dbl(ANDROID_DIMENSIONS[n] ?? v)}`);
  L.push('', '    // Durations (milliseconds)');
  for (const [n, v] of scalars.durations) L.push(`    const val ${camel(n)}Ms: Int = ${Math.round(v)}`);
  L.push('', '    // Scalars');
  for (const [n, v] of scalars.numbers) L.push(`    const val ${camel(n)}: Double = ${dbl(v)}`);

  L.push('', '    enum class Theme(val id: String) {');
  L.push(Object.keys(themes).map((t) => `        ${screaming(t)}("${t}")`).join(',\n') + ';');
  L.push('    }', '');

  const names = [...new Set(Object.values(themes).flatMap((t) => Object.keys(t)))].sort();
  L.push('    /** sRGB colour packed as 0xAARRGGBB. */');
  L.push('    data class Palette(');
  L.push(names.map((n) => `        val ${camel(n)}: Long`).join(',\n'));
  L.push('    )', '');

  for (const [theme, colors] of Object.entries(themes)) {
    L.push(`    val ${screaming(theme)}_PALETTE = Palette(`);
    L.push(names.map((n) => {
      const c = colors[n] ?? { r: 0, g: 0, b: 0, a: 0 };
      const hex = [Math.round(c.a * 255), c.r, c.g, c.b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
      return `        ${camel(n)} = 0x${hex.toUpperCase()}L`;
    }).join(',\n'));
    L.push('    )', '');
  }

  L.push('    fun palette(theme: Theme): Palette = when (theme) {');
  for (const t of Object.keys(themes)) L.push(`        Theme.${screaming(t)} -> ${screaming(t)}_PALETTE`);
  L.push('    }', '}', '');

  L.push('/** Per-skin values: the part of a platform that is not shared. */', 'object DuVaySkin {');
  for (const [name, skin] of skinsFor(skins, 'android')) {
    L.push(`    object ${pascal(name)} {`);
    for (const [n, v] of skin.fonts) L.push(`        const val ${camel(n)}: String = "${v}"`);
    for (const [n, v] of skin.dimensions) L.push(`        const val ${camel(n)}: Double = ${dbl(v)}`);
    for (const [n, v] of skin.durations) L.push(`        const val ${camel(n)}Ms: Int = ${Math.round(v)}`);
    for (const [n, v] of skin.numbers) L.push(`        const val ${camel(n)}: Double = ${dbl(v)}`);
    for (const [n, v] of skin.shadows) {
      const layers = v.map((layer) => `DuVayShadowLayer(${layer.map(dbl).join(', ')})`);
      L.push(`        val ${camel(n)} = listOf(${layers.join(', ')})`);
    }
    for (const [n, v] of skin.easings) L.push(`        val ${camel(n)} = DuVayEasing(${v.map(dbl).join(', ')})`);
    L.push('    }');
  }
  L.push('}', '');
  return L.join('\n');
}

/**
 * The text colour that goes with each state fill. Only Windows needs these roles: in a
 * contrast theme a state fill is the highlight colour, so its text must change with it.
 * The marker fill is light in the Dark theme, so its text there is the surface colour.
 * @param {string} theme
 * @param {Record<string, object>} colors
 * @returns {Record<string, object>}
 */
function withStateText(theme, colors) {
  const marker = theme === 'light' ? colors.text : colors.surface;
  return { ...colors, 'on-hover': colors.text, 'on-highlight-color': marker };
}

/** @param {Record<string, object>} themes @returns {[string, Record<string, object>][]} */
function windowsThemes(themes) {
  return Object.entries(themes).map(([theme, colors]) => [theme, withStateText(theme, colors)]);
}

/** @param {string} name @param {string[]} names @returns {string[]} */
function csharpContrastPalette(names) {
  return [
    '    /// <summary>The colours of the Windows contrast theme, read on each call.</summary>',
    '    public static DuVayPalette FromSystem(Func<DuVaySystemColor, DuVayColor> read) => new()',
    '    {',
    names.map((n) => `        ${pascal(n)} = read(DuVaySystemColor.${contrastEntry(n)[0]})`).join(',\n'),
    '    };',
    '',
    '    /// <summary>Windows: the system colours. Elsewhere: the fixed colours, which have no system source.</summary>',
    '    public static DuVayPalette HighContrast => ForRunningSystem();',
    '',
    '    private static DuVayPalette ForRunningSystem() =>',
    '        OperatingSystem.IsWindows() ? FromSystem(DuVayWindowsColors.Read) : FixedHighContrast;',
    '',
  ];
}

/* ── Windows / C# ────────────────────────────────────────────────────── */

function emitCSharp({ scalars, themes, skins }) {
  const L = [];
  L.push(BANNER('//'), '', 'namespace DuVay.Core;', '',
    'public readonly record struct DuVayShadowLayer(double OffsetX, double OffsetY, double Blur, double Spread);', '',
    'public readonly record struct DuVayEasing(double X1, double Y1, double X2, double Y2);', '',
    '/// <summary>DuVay design tokens, resolved per theme.</summary>',
    'public static class DuVayTokens', '{');

  L.push('    // Dimensions (device-independent pixels)');
  for (const [n, v] of scalars.dimensions) L.push(`    public const double ${pascal(n)} = ${v};`);
  L.push('', '    // Durations (milliseconds)');
  for (const [n, v] of scalars.durations) L.push(`    public const int ${pascal(n)}Duration = ${Math.round(v)};`);
  L.push('', '    // Scalars');
  for (const [n, v] of scalars.numbers) L.push(`    public const double ${pascal(n)} = ${v};`);
  L.push('}', '');

  L.push('public enum DuVayTheme', '{');
  L.push(Object.keys(themes).map((t) => `    ${pascal(t)}`).join(',\n'));
  L.push('}', '');

  L.push('/// <summary>An sRGB colour with straight alpha.</summary>');
  L.push('public readonly record struct DuVayColor(byte R, byte G, byte B, double A)', '{');
  L.push('    public string ToHex() => $"#{R:X2}{G:X2}{B:X2}";', '}', '');

  const palettes = windowsThemes(themes);
  const names = [...new Set(palettes.flatMap(([, t]) => Object.keys(t)))].sort();
  names.forEach(contrastColor);
  L.push('public sealed record DuVayPalette', '{');
  for (const n of names) L.push(`    public required DuVayColor ${pascal(n)} { get; init; }`);
  L.push('');
  for (const [theme, colors] of palettes) {
    const field = theme === 'high-contrast' ? 'FixedHighContrast' : pascal(theme);
    L.push(`    public static readonly DuVayPalette ${field} = new()`, '    {');
    L.push(names.map((n) => {
      const c = colors[n] ?? { r: 0, g: 0, b: 0, a: 0 };
      return `        ${pascal(n)} = new(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)}, ${c.a})`;
    }).join(',\n'));
    L.push('    };', '');
  }
  L.push(...csharpContrastPalette(names));
  L.push('    public static DuVayPalette For(DuVayTheme theme) => theme switch', '    {');
  for (const t of Object.keys(themes)) L.push(`        DuVayTheme.${pascal(t)} => ${pascal(t)},`);
  L.push('        _ => throw new ArgumentOutOfRangeException(nameof(theme)),', '    };', '}', '');

  L.push('/// <summary>Per-skin values: the part of a platform that is not shared.</summary>', 'public static class DuVaySkin', '{');
  for (const [name, skin] of skinsFor(skins, 'windows')) {
    L.push(`    public static class ${pascal(name)}`, '    {');
    for (const [n, v] of skin.fonts) L.push(`        public const string ${pascal(n)} = "${v}";`);
    for (const [n, v] of skin.dimensions) L.push(`        public const double ${pascal(n)} = ${v};`);
    for (const [n, v] of skin.durations) L.push(`        public const int ${pascal(n)}Duration = ${Math.round(v)};`);
    for (const [n, v] of skin.numbers) L.push(`        public const double ${pascal(n)} = ${v};`);
    for (const [n, v] of skin.shadows) {
      const layers = v.map((layer) => `new(${layer.join(', ')})`);
      L.push(`        public static IReadOnlyList<DuVayShadowLayer> ${pascal(n)} { get; } = [${layers.join(', ')}];`);
    }
    for (const [n, v] of skin.easings) L.push(`        public static readonly DuVayEasing ${pascal(n)} = new(${v.join(', ')});`);
    L.push('    }');
  }
  L.push('}', '');
  return L.join('\n');
}

/* ── Linux / Rust ────────────────────────────────────────────────────── */

/**
 * @param {string} name
 * @param {{ r: number, g: number, b: number, a: number }} color
 * @returns {string}
 */
function rustColorField(name, color) {
  return [
    `    ${screaming(name).toLowerCase()}: Rgba {`,
    `        r: ${Math.round(color.r)},`,
    `        g: ${Math.round(color.g)},`,
    `        b: ${Math.round(color.b)},`,
    `        a: ${color.a.toFixed(4)},`,
    '    },',
  ].join('\n');
}

const rustRecord = (indent, head, fields, values, tail) => [
  `${indent}${head} {`,
  ...fields.map((field, i) => `${indent}    ${field}: ${dbl(values[i])},`),
  `${indent}}${tail}`,
];

function rustShadow(name, layers) {
  const fields = ['offset_x', 'offset_y', 'blur', 'spread'];
  const head = `        pub const ${screaming(name)}: &[ShadowLayer] = &[`;
  if (layers.length === 1) {
    const [first, ...rest] = rustRecord('        ', 'ShadowLayer', fields, layers[0], '];');
    return [head + first.trim(), ...rest];
  }
  return [head, ...layers.flatMap((layer) => rustRecord('            ', 'ShadowLayer', fields, layer, ',')), '        ];'];
}

function rustEasing(name, points) {
  return rustRecord('        ', `pub const ${screaming(name)}: Easing = Easing`, ['x1', 'y1', 'x2', 'y2'], points, ';');
}

const rustStructLines = (name, fields) => [
  '#[derive(Debug, Clone, Copy, PartialEq)]',
  `pub struct ${name} {`,
  ...fields.map((field) => `    pub ${field}: f64,`),
  '}',
  '',
];

function emitRust({ scalars, themes, skins }) {
  const L = [];
  L.push(BANNER('//'), '', '#![allow(dead_code)]', '');
  L.push(...rustStructLines('ShadowLayer', ['offset_x', 'offset_y', 'blur', 'spread']));
  L.push(...rustStructLines('Easing', ['x1', 'y1', 'x2', 'y2']));

  L.push('/// Dimensions in logical pixels.');
  L.push('pub mod dimension {');
  for (const [n, v] of scalars.dimensions) L.push(`    pub const ${screaming(n)}: f64 = ${v.toFixed(1)};`);
  L.push('}', '');
  L.push('/// Durations in milliseconds.');
  L.push('pub mod duration {');
  for (const [n, v] of scalars.durations) L.push(`    pub const ${screaming(n)}: u32 = ${Math.round(v)};`);
  L.push('}', '');

  L.push('#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]');
  L.push('pub enum Theme {');
  for (const t of Object.keys(themes)) L.push(`    ${pascal(t)},`);
  L.push('}', '');
  L.push('impl Theme {');
  L.push('    pub fn id(self) -> &\'static str {');
  L.push('        match self {');
  for (const t of Object.keys(themes)) L.push(`            Theme::${pascal(t)} => "${t}",`);
  L.push('        }', '    }', '}', '');

  L.push('#[derive(Debug, Clone, Copy, PartialEq)]');
  L.push('pub struct Rgba {', '    pub r: u8,', '    pub g: u8,', '    pub b: u8,', '    pub a: f32,', '}', '');

  const names = [...new Set(Object.values(themes).flatMap((t) => Object.keys(t)))].sort();
  L.push('#[derive(Debug, Clone, Copy, PartialEq)]');
  L.push('pub struct Palette {');
  for (const n of names) L.push(`    pub ${screaming(n).toLowerCase()}: Rgba,`);
  L.push('}', '');

  for (const [theme, colors] of Object.entries(themes)) {
    L.push(`pub const ${screaming(theme)}: Palette = Palette {`);
    L.push(names.map((n) => {
      const c = colors[n] ?? { r: 0, g: 0, b: 0, a: 0 };
      return rustColorField(n, c);
    }).join('\n'));
    L.push('};', '');
  }

  L.push('pub fn palette(theme: Theme) -> Palette {');
  L.push('    match theme {');
  for (const t of Object.keys(themes)) L.push(`        Theme::${pascal(t)} => ${screaming(t)},`);
  L.push('    }', '}', '');

  L.push('/// Per-skin values: the part of a platform that is not shared.', 'pub mod skin {');
  for (const [name, skin] of skinsFor(skins, 'linux')) {
    L.push(`    pub mod ${name} {`);
    L.push('        use super::super::{Easing, ShadowLayer};', '');
    for (const [n, v] of skin.fonts) L.push(`        pub const ${screaming(n)}: &str = "${v}";`);
    for (const [n, v] of skin.dimensions) L.push(`        pub const ${screaming(n)}: f64 = ${v.toFixed(1)};`);
    for (const [n, v] of skin.durations) L.push(`        pub const ${screaming(n)}: u32 = ${Math.round(v)};`);
    for (const [n, v] of skin.numbers) L.push(`        pub const ${screaming(n)}: f64 = ${v.toFixed(1)};`);
    for (const [n, v] of skin.shadows) L.push(...rustShadow(n, v));
    for (const [n, v] of skin.easings) L.push(...rustEasing(n, v));
    L.push('    }');
  }
  L.push('}', '');
  return L.join('\n');
}

/** GTK reads real CSS, so the Linux target also gets a stylesheet of @define-color. */
function emitGtkCss({ themes }) {
  const banner = BANNER(' *').replace(' *', '/*').replace('tokens/**/*.json', 'the JSON files in tokens/');
  const L = [`${banner} */`, ''];
  for (const [theme, colors] of Object.entries(themes)) {
    L.push(`/* ── ${theme} ─────────────────────────────────────────────── */`);
    for (const [n, c] of Object.entries(colors)) {
      const value = c.a >= 1
        ? `#${[c.r, c.g, c.b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('')}`
        : `rgba(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)}, ${c.a})`;
      L.push(`@define-color duvay_${theme.replace(/-/g, '_')}_${n.replace(/-/g, '_')} ${value};`);
    }
    L.push('');
  }
  return L.join('\n');
}

/* ── Windows / XAML ──────────────────────────────────────────────────── */

/**
 * The contrast theme mapping: system colour name → the DuVay colour roles that take it.
 * A background and its text role take the two colours of one system pair.
 * @returns {Record<string, string[]>}
 */
function contrastRoles() {
  return {
    Window: [
      'surface', 'surface-container-low', 'surface-container', 'surface-container-high', 'surface-raised',
      'sidebar', 'toolbar', 'app-bar-frosted', 'video-poster', 'shadow-color',
      'primary-container', 'primary-muted', 'secondary-container', 'tertiary-container', 'error-container',
      'success-container', 'info-container', 'warning-container', 'scrim',
      'on-error', 'on-success', 'on-info', 'on-warning', 'inverse-on-surface', 'inverse-primary',
    ],
    WindowText: [
      'text', 'text-subtle', 'text-very-subtle', 'text-muted', 'divider', 'border', 'outline', 'secondary',
      'on-primary-container', 'on-secondary-container', 'on-tertiary-container', 'on-error-container',
      'on-success-container', 'on-info-container', 'on-warning-container', 'on-scrim',
      'error', 'success', 'info', 'warning', 'inverse-surface',
    ],
    Highlight: ['primary', 'accent', 'accent-bg', 'selected', 'hover', 'highlight-color'],
    HighlightText: ['on-primary', 'on-accent', 'selected-text', 'on-hover', 'on-highlight-color'],
  };
}

/** @param {string} role @returns {[string, string[]] | undefined} */
function contrastEntry(role) {
  return Object.entries(contrastRoles()).find(([, roles]) => roles.includes(role));
}

/** @param {string} role @returns {string} */
function contrastColor(role) {
  const found = contrastEntry(role);
  if (!found) throw new Error(`no contrast theme colour for --w-${role}`);
  return `SystemColor${found[0]}Color`;
}

/** @returns {string[]} */
function xamlFixedColor(colorKey, brushKey, value) {
  return [
    `            <Color x:Key="${colorKey}">${value}</Color>`,
    `            <SolidColorBrush x:Key="${brushKey}" Color="{StaticResource ${colorKey}}" />`,
  ];
}

/** @returns {string[]} */
function xamlContrastColor(colorKey, brushKey, role) {
  const system = contrastColor(role);
  return [
    `            <StaticResource x:Key="${colorKey}" ResourceKey="${system}" />`,
    `            <SolidColorBrush x:Key="${brushKey}" Color="{ThemeResource ${system}}" />`,
  ];
}

/**
 * A WinUI ResourceDictionary of brushes and scalars.
 *
 * `DuVayTokens.cs` covers C#, but XAML markup cannot reach a static field:
 * a template that wants the accent has to write `{StaticResource
 * DuVayAccentBrush}`. This is the file that makes that possible, and it is why
 * the plan's output table lists a ResourceDictionary alongside the class.
 *
 * Light and dark go in a ThemeDictionaries group so the framework swaps them
 * when the system theme changes — the alternative, resolving the palette in
 * code, would not repaint a running app. High-contrast is a WinUI-recognised
 * key too: its colours are the system colours of the user's contrast theme, never
 * DuVay values. `auto` is deliberately
 * absent: on Windows that decision belongs to the framework, not to us.
 */
function emitXaml({ scalars, themes, skins }) {
  const hex = (c) => '#'
    + [c.a >= 1 ? 255 : Math.round(c.a * 255), c.r, c.g, c.b]
      .map((x) => Math.round(x).toString(16).padStart(2, '0').toUpperCase())
      .join('');

  // WinUI's own names for the theme dictionaries; DuVay's `auto` has no slot
  // because the framework performs that resolution itself.
  const THEME_KEYS = { light: 'Light', dark: 'Dark', 'high-contrast': 'HighContrast' };

  const L = [
    '<!--',
    '    DuVay design tokens — GENERATED, do not edit.',
    '    Source of truth: tokens/**/*.json. Regenerate with `bun run tokens:native`.',
    '-->',
  ];
  L.push('<ResourceDictionary');
  L.push('    xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"');
  L.push('    xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml">');
  L.push('');
  L.push('    <ResourceDictionary.ThemeDictionaries>');

  for (const [theme, key] of Object.entries(THEME_KEYS)) {
    if (!themes[theme]) continue;
    const colors = withStateText(theme, themes[theme]);
    L.push(`        <ResourceDictionary x:Key="${key}">`);
    for (const [n, c] of Object.entries(colors)) {
      // A token already ending in "Color" would otherwise become
      // DuVayHighlightColorColor.
      const base = `DuVay${pascal(n)}`;
      const colorKey = base.endsWith('Color') ? base : `${base}Color`;
      L.push(...(theme === 'high-contrast'
        ? xamlContrastColor(colorKey, `${base}Brush`, n)
        : xamlFixedColor(colorKey, `${base}Brush`, hex(c))));
    }
    L.push('        </ResourceDictionary>');
  }

  L.push('    </ResourceDictionary.ThemeDictionaries>');
  L.push('');
  L.push('    <!-- Theme-independent scalars. x:Double so they bind straight to');
  L.push('         Thickness, CornerRadius and FontSize without a converter. -->');
  for (const [n, v] of scalars.dimensions) L.push(`    <x:Double x:Key="DuVay${pascal(n)}">${v}</x:Double>`);
  for (const [n, v] of scalars.numbers) L.push(`    <x:Double x:Key="DuVay${pascal(n)}">${v}</x:Double>`);
  L.push('');
  L.push('    <!-- Durations, as the TimeSpan storyboards actually take. -->');
  for (const [n, v] of scalars.durations) {
    const ms = Math.round(v);
    const seconds = (ms / 1000).toFixed(3);
    L.push(`    <Duration x:Key="DuVay${pascal(n)}Duration">0:0:${seconds}</Duration>`);
  }
  for (const [, skin] of Object.entries(skins).filter(([, s]) => s.target === 'windows')) {
    L.push('');
    L.push('    <!-- Fluent skin values. -->');
    for (const [n, v] of skin.fonts) L.push(`    <x:String x:Key="DuVaySkin${pascal(n)}">${v}</x:String>`);
    for (const [n, v] of [...skin.dimensions, ...skin.numbers]) L.push(`    <x:Double x:Key="DuVaySkin${pascal(n)}">${v}</x:Double>`);
    for (const [n, v] of skin.durations) L.push(`    <Duration x:Key="DuVaySkin${pascal(n)}Duration">0:0:${(Math.round(v) / 1000).toFixed(3)}</Duration>`);
  }
  L.push('</ResourceDictionary>');
  return L.join('\n') + '\n';
}

/* ── Linux / Avalonia ────────────────────────────────────────────────── */

/**
 * An Avalonia ResourceDictionary of colours, brushes and scalars.
 * Light and Dark are Avalonia's own theme variants; high contrast is the
 * custom variant "HighContrast", which falls back to Light. Its colours are fixed:
 * Avalonia on Linux reports no contrast preference and no system colours.
 */
function emitAxaml({ scalars, themes }) {
  const hex = (c) => '#'
    + [c.a >= 1 ? 255 : Math.round(c.a * 255), c.r, c.g, c.b]
      .map((x) => Math.round(x).toString(16).padStart(2, '0').toUpperCase())
      .join('');
  const VARIANTS = { light: 'Light', dark: 'Dark', 'high-contrast': 'HighContrast' };
  const L = [
    '<!--',
    '    DuVay design tokens — GENERATED, do not edit.',
    '    Source of truth: tokens/**/*.json. Regenerate with `bun run tokens:native`.',
    '-->',
    '<ResourceDictionary',
    '    xmlns="https://github.com/avaloniaui"',
    '    xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"',
    '    xmlns:duvay="using:DuVay.Avalonia">',
    '',
    '    <ResourceDictionary.ThemeDictionaries>',
  ];
  for (const [theme, key] of Object.entries(VARIANTS)) {
    const colors = themes[theme];
    if (!colors) continue;
    const xKey = theme === "high-contrast" ? "{x:Static duvay:DuVayTheme.HighContrast}" : key;
    L.push(`        <ResourceDictionary x:Key="${xKey}">`);
    for (const [n, c] of Object.entries(colors)) {
      const base = `DuVay${pascal(n)}`;
      const colorKey = base.endsWith('Color') ? base : `${base}Color`;
      L.push(`            <Color x:Key="${colorKey}">${hex(c)}</Color>`);
      L.push(`            <SolidColorBrush x:Key="${base}Brush" Color="{StaticResource ${colorKey}}" />`);
    }
    L.push('        </ResourceDictionary>');
  }
  L.push('    </ResourceDictionary.ThemeDictionaries>', '');
  for (const [n, v] of [...scalars.dimensions, ...scalars.numbers]) L.push(`    <x:Double x:Key="DuVay${pascal(n)}">${v}</x:Double>`);
  L.push('</ResourceDictionary>');
  return L.join('\n') + '\n';
}

/* ── Run ─────────────────────────────────────────────────────────────── */

const data = await model();

/* Two token names that differ in CSS must still differ after conversion to
 * each language's casing. `--w-space-1_5` vs `--w-space-15` collided here
 * once; a silent collision emits two constants with one name, which is a
 * compile error at best and a wrong value at worst. */
for (const [label, convert] of [['camelCase', camel], ['PascalCase', pascal], ['SCREAMING_CASE', screaming]]) {
  const seen = new Map();
  const all = [...data.scalars.dimensions, ...data.scalars.durations, ...data.scalars.numbers].map(([n]) => n);
  for (const name of all) {
    const key = convert(name);
    if (seen.has(key)) {
      console.error(`✗ ${label} collision: --w-${seen.get(key)} and --w-${name} both become "${key}"`);
      process.exit(1);
    }
    seen.set(key, name);
  }
}

const OUTPUTS = [
  ['apple/Sources/DuVayTokens/DuVayTokens.swift', emitSwift(data)],
  ['android/duvay-core/src/main/kotlin/ma/del/duvay/DuVayTokens.kt', emitKotlin(data)],
  ['windows/DuVay.Core/DuVayTokens.cs', emitCSharp(data)],
  ['linux/src/tokens.rs', emitRust(data)],
  ['linux/resources/tokens.css', emitGtkCss(data)],
  ['windows/DuVay/Tokens.xaml', emitXaml(data)],
  ['linux-avalonia/DuVay.Avalonia/Tokens.axaml', emitAxaml(data)],
];

const check = process.argv.includes('--check');
let stale = 0;
for (const [rel, content] of OUTPUTS) {
  const path = join(ROOT, rel);
  const existing = await readFile(path, 'utf8').catch(() => null);
  if (existing === content) {
    if (!check) console.log(`✓ ${rel} up to date`);
    continue;
  }
  if (check) {
    console.error(`✗ ${rel} is stale — run \`bun run tokens:native\``);
    stale++;
    continue;
  }
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content);
  console.log(`✓ generated ${rel}`);
}

if (stale) process.exit(1);
if (check) console.log(`✓ tokens:native — ${OUTPUTS.length} native token files up to date`);
else {
  const { scalars, themes } = data;
  console.log(
    `\n  ${scalars.dimensions.length} dimensions · ${scalars.durations.length} durations · `
    + `${scalars.numbers.length} scalars · ${Object.keys(themes).length} themes`,
  );
}
