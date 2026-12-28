const ANDROID_JAVA_MAJOR = 17;
const GRADLE_JVM_PATTERN = /JVM:\s+(\d+)/;

function gradleJavaMajor(versionReport) {
  return Number(GRADLE_JVM_PATTERN.exec(versionReport)?.[1] ?? ANDROID_JAVA_MAJOR);
}

export function androidJavaNote(versionReport) {
  const used = gradleJavaMajor(versionReport);
  if (used === ANDROID_JAVA_MAJOR) return '';
  return `Gradle ran on Java ${used}. Android builds need Java ${ANDROID_JAVA_MAJOR}: set JAVA_HOME to a JDK ${ANDROID_JAVA_MAJOR}`;
}
