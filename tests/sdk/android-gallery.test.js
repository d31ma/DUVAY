import { describe, expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dir, '../..');
const specFolder = join(root, 'spec/components');
const galleryFolder = join(root, 'android/gallery/src/main/kotlin/ma/del/duvay/gallery');
const knownGaps = [];

function filesIn(folder, ending) {
  return readdirSync(folder).filter((name) => name.endsWith(ending)).sort();
}

function components() {
  return filesIn(specFolder, '.json').map((file) => ({
    tag: file.replace('.json', ''),
    composable: JSON.parse(readFileSync(join(specFolder, file), 'utf8')).names.android,
  }));
}

function gallerySource() {
  return filesIn(galleryFolder, '.kt').map((file) => readFileSync(join(galleryFolder, file), 'utf8')).join('\n');
}

function isShown(component, source) {
  const specimen = new RegExp(`Specimen\\("${component.tag}"[,)]`).test(source);
  const call = new RegExp(`\\b${component.composable}\\s*[({<]`).test(source);
  return specimen && call;
}

describe('the Android gallery', () => {
  const listed = components();
  const source = gallerySource();
  const missing = listed.filter((component) => !isShown(component, source)).map((component) => component.tag);

  test('reads the component list', () => {
    expect(listed.length).toBeGreaterThan(0);
  });

  test('shows every component in spec/components, apart from the known gaps', () => {
    expect(missing.filter((tag) => !knownGaps.includes(tag))).toEqual([]);
  });

  test('has no known gap that the gallery already shows', () => {
    expect(knownGaps.filter((tag) => !missing.includes(tag))).toEqual([]);
  });
});
