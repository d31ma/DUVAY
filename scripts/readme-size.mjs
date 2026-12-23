#!/usr/bin/env bun
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export class ReadmeSize {
  static root = join(import.meta.dir, '..');
  static tolerance = 0.02;
  static kibibyte = 1024;
  static figures = [
    { file: 'duvay.css', pattern: /~([\d.]+) KiB readable \//g, unit: 'KiB' },
    { file: 'duvay.min.css', pattern: /~([\d.]+) KiB minified\)/g, unit: 'KiB' },
    { file: 'duvay.min.js', pattern: /~([\d.]+) KiB minified behavior/g, unit: 'KiB' },
    { file: 'duvay-motion.min.js', pattern: /~([\d.]+) KiB minified motion/g, unit: 'KiB' },
    { file: 'duvay-wc.js', pattern: /~([\d.]+) MiB readable/g, unit: 'MiB' },
    { file: 'duvay-wc.min.js', pattern: /~([\d.]+) KiB minified\./g, unit: 'KiB' },
  ];
  static bytes = { KiB: ReadmeSize.kibibyte, MiB: ReadmeSize.kibibyte ** 2 };

  /** @returns {string[]} */
  static problems() {
    const readme = readFileSync(join(ReadmeSize.root, 'README.md'), 'utf8');
    const sizes = JSON.parse(readFileSync(join(ReadmeSize.root, 'dist', 'sizes.json'), 'utf8'));
    return ReadmeSize.figures
      .flatMap((figure) => ReadmeSize.#stated(figure, readme).map((stated) => ReadmeSize.#problem(figure, stated, sizes[figure.file])))
      .filter((problem) => problem !== '');
  }

  /**
   * @param {{ pattern: RegExp }} figure
   * @param {string} readme
   * @returns {number[]}
   */
  static #stated(figure, readme) {
    const found = [...readme.matchAll(figure.pattern)].map((match) => Number(match[1]));
    return found.length ? found : [Number.NaN];
  }

  /**
   * @param {{ file: string, unit: 'KiB' | 'MiB' }} figure
   * @param {number} stated
   * @param {number} bytes
   * @returns {string}
   */
  static #problem(figure, stated, bytes) {
    const built = bytes / ReadmeSize.bytes[figure.unit];
    const close = Math.abs(stated - built) <= built * ReadmeSize.tolerance;
    return close ? '' : `${figure.file}: README says ${stated} ${figure.unit}, the build is ${built.toFixed(2)} ${figure.unit}`;
  }
}

if (import.meta.main) {
  const problems = ReadmeSize.problems();
  console.log(problems.join('\n') || 'README sizes match the build.');
  process.exitCode = problems.length ? 1 : 0;
}
