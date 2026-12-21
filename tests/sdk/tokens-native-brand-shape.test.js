import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

const swift = () => read('apple/Sources/DuVayTokens/DuVayTokens.swift');
const kotlin = () => read('android/duvay-core/src/main/kotlin/ma/del/duvay/DuVayTokens.kt');

const swiftSkin = (name) => swift().split(`public enum ${name} {`)[1].split('\n    }')[0];
const kotlinSkin = (name) => kotlin().split(`object ${name} {`)[1].split('\n    }')[0];

describe('the Apple output carries shape, elevation and motion per skin', () => {
  test('brand has the DuVay corner radius', () => {
    expect(swiftSkin('Brand')).toContain('public static let radius: CGFloat = 4');
    expect(swiftSkin('Brand')).toContain('public static let radiusLg: CGFloat = 8');
  });

  test('brand has the DuVay shadows', () => {
    expect(swiftSkin('Brand')).toContain(
      'public static let shadowMd: [DuVayShadowLayer] = [DuVayShadowLayer(offsetX: 0, offsetY: 8, blur: 24, spread: 0)]',
    );
  });

  test('brand has the DuVay motion curve', () => {
    expect(swiftSkin('Brand')).toContain(
      'public static let motionEaseStandard = DuVayEasing(x1: 0.2, y1: 0, x2: 0, y2: 1)',
    );
  });

  test('the platform skins carry their own shadows and curves beside brand', () => {
    expect(swiftSkin('Ios')).toContain('offsetY: 4, blur: 16, spread: 0');
    expect(swiftSkin('Ios')).toContain('DuVayEasing(x1: 0.32, y1: 0.72, x2: 0, y2: 1)');
    expect(swiftSkin('Macos')).toContain('DuVayEasing(x1: 0.25, y1: 0.1, x2: 0.25, y2: 1)');
  });

  test('the platform skins keep the platform control shape', () => {
    expect(swiftSkin('Ios')).not.toContain('radius');
  });
});

describe('the Android output carries shape, elevation and motion per skin', () => {
  test('brand has the DuVay corner radius, shadows and curve', () => {
    expect(kotlinSkin('Brand')).toContain('const val radius: Double = 4.0');
    expect(kotlinSkin('Brand')).toContain('DuVayShadowLayer(0.0, 8.0, 24.0, 0.0)');
    expect(kotlinSkin('Brand')).toContain('val motionEaseStandard = DuVayEasing(0.2, 0.0, 0.0, 1.0)');
  });

  test('Material keeps both layers of its shadow, with the spread', () => {
    expect(kotlinSkin('Material')).toContain(
      'val shadowSm = listOf(DuVayShadowLayer(0.0, 1.0, 2.0, 0.0), DuVayShadowLayer(0.0, 1.0, 3.0, 1.0))',
    );
  });
});

describe('the GTK output carries shape, elevation and motion for brand', () => {
  const rust = () => read('linux/src/tokens.rs');

  test('the brand skin has the radius, the shadow and the curve', () => {
    const brand = rust().split('pub mod brand {')[1].split('\n    }')[0];
    expect(brand).toContain('pub const RADIUS: f64 = 4.0;');
    expect(brand).toContain('pub const SHADOW_MD: &[ShadowLayer] = &[ShadowLayer {');
    expect(brand).toContain('pub const MOTION_EASE_STANDARD: Easing = Easing {');
  });
});

describe('the C# output carries shape, elevation and motion per skin', () => {
  const csharp = () => read('windows/DuVay.Core/DuVayTokens.cs');
  const csharpSkin = (name) => csharp().split(`public static class ${name}\n`)[1].split('\n    }')[0];

  test('brand has the DuVay corner radius', () => {
    expect(csharpSkin('Brand')).toContain('public const double Radius = 4;');
    expect(csharpSkin('Brand')).toContain('public const double RadiusLg = 8;');
  });

  test('brand has the DuVay shadow and motion curve', () => {
    expect(csharpSkin('Brand')).toContain('ShadowMd { get; } = [new(0, 8, 24, 0)];');
    expect(csharpSkin('Brand')).toContain('public static readonly DuVayEasing MotionEaseStandard = new(0.2, 0, 0, 1);');
  });

  test('the Fluent skin keeps the platform control shape', () => {
    expect(csharpSkin('Fluent')).not.toContain('Radius');
  });
});
