import { describe, expect, test } from 'bun:test';
import { androidJavaNote } from '../../scripts/android-java.mjs';

describe('the note after a failed Android build', () => {
  test('says which Java to use when the build ran on another one', () => {
    expect(androidJavaNote('openjdk version "25.0.5" 2026-10-22')).toBe(
      'Android builds need Java 17 and this run used Java 25: set JAVA_HOME to a JDK 17',
    );
  });

  test('says nothing on Java 17', () => {
    expect(androidJavaNote('openjdk version "17.0.9" 2023-10-17')).toBe('');
  });

  test('says nothing when the version cannot be read', () => {
    expect(androidJavaNote('')).toBe('');
  });
});
