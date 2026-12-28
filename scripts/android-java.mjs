const ANDROID_JAVA_MAJOR = 17;
const VERSION_PATTERN = /version "(\d+)/;

function javaMajor(versionText) {
  return Number(VERSION_PATTERN.exec(versionText)?.[1] ?? ANDROID_JAVA_MAJOR);
}

export function androidJavaNote(versionText) {
  const used = javaMajor(versionText);
  if (used === ANDROID_JAVA_MAJOR) return '';
  return `Android builds need Java ${ANDROID_JAVA_MAJOR} and this run used Java ${used}: set JAVA_HOME to a JDK ${ANDROID_JAVA_MAJOR}`;
}
