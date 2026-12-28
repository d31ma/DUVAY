import { describe, expect, test } from 'bun:test';
import { androidJavaNote } from '../../scripts/android-java.mjs';

describe('the note after a failed Android build', () => {
  test('names the Java that Gradle ran on and the one to use', () => {
    const report = 'Launcher JVM:  25.0.5 (Homebrew 25.0.5)\nDaemon JVM:    /opt/jdk-25 (no JDK specified)';
    expect(androidJavaNote(report)).toBe(
      'Gradle ran on Java 25. Android builds need Java 17: set JAVA_HOME to a JDK 17',
    );
  });

  test('says nothing on Java 17', () => {
    expect(androidJavaNote('JVM:          17.0.9 (Eclipse Adoptium 17.0.9)')).toBe('');
  });

  test('says nothing when the version cannot be read', () => {
    expect(androidJavaNote('')).toBe('');
  });
});
