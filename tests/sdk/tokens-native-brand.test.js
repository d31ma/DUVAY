import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

describe('native token outputs carry a brand skin', () => {
  test('Swift has DuVaySkin.Brand', () => {
    expect(read('apple/Sources/DuVayTokens/DuVayTokens.swift')).toMatch(/enum Brand\b/);
  });

  test('Kotlin has DuVaySkin.Brand', () => {
    expect(read('android/duvay-core/src/main/kotlin/ma/del/duvay/DuVayTokens.kt')).toMatch(/object Brand\b/);
  });

  test('C# has DuVaySkin.Brand', () => {
    expect(read('windows/DuVay.Core/DuVayTokens.cs')).toMatch(/class Brand\b/);
  });

  test('Rust has skin::brand', () => {
    expect(read('linux/src/tokens.rs')).toMatch(/pub mod brand\b/);
  });

  test('the brand skin uses the DuVay fonts', () => {
    expect(read('apple/Sources/DuVayTokens/DuVayTokens.swift')).toContain('IBM Plex Sans');
  });

  test('the Windows resource file keeps only the Fluent skin keys', () => {
    expect(read('windows/DuVay/Tokens.xaml')).not.toMatch(/DuVaySkinFontFamily">IBM Plex/);
  });
});
