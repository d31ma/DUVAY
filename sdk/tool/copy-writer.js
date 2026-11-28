import { existsSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { Checksum } from './checksum.js';
import { ComponentFiles } from './component-files.js';
import { ComponentLoader } from './component-loader.js';
import { CopiedDemo } from './copied-demo.js';
import { CopiedTest } from './copied-test.js';
import { ModulePath } from './module-path.js';
import { SpecWriter } from './spec-writer.js';
import { TemplateWriter } from './template-writer.js';
import { UsageError } from './usage-error.js';

export class CopyWriter {
  /** @type {string} */
  static baseFolder = '.duvay/base';

  /** @type {import('./project-file.js').ProjectFile} */
  project;
  /** @type {import('./copy-tools.js').CopyTools} */
  tools;
  /** @type {string} */
  folder;
  /** @type {string[]} */
  notes = [];

  /**
   * @param {import('./project-file.js').ProjectFile} project
   * @param {import('./copy-tools.js').CopyTools} tools
   * @param {string} folder
   */
  constructor(project, tools, folder) {
    this.project = project;
    this.tools = tools;
    this.folder = folder;
  }

  /**
   * @param {Array<{ file: string, tag: string, defines: string[], needs: string[], core: string[] }>} parts
   * @returns {Array<Record<string, any>>}
   */
  write(parts) {
    const fresh = parts.filter((part) => !this.#copiedWith(part.tag));
    const entries = fresh.map((part) => this.#entry(part));
    this.#refuse(entries);
    const all = [...this.project.copied, ...entries];
    this.project.data.copied = all;
    fresh.forEach((part, index) => this.#writeFiles(part, entries[index], all));
    this.#writeSpecs(fresh, entries);
    entries.forEach((entry) => this.#seal(entry));
    return entries;
  }

  /**
   * @param {string} tag
   * @returns {Record<string, any> | undefined}
   */
  #copiedWith(tag) {
    return this.project.copied.find((entry) => entry.defines.includes(tag));
  }

  /**
   * @param {{ file: string, tag: string, defines: string[], needs: string[] }} part
   * @returns {Record<string, any>}
   */
  #entry(part) {
    const folder = relative(this.project.folder, resolve(this.project.folder, this.folder, part.tag)).split(sep).join('/');
    return {
      tag: part.tag,
      folder,
      defines: part.defines,
      needs: part.needs,
      source: { release: this.tools.duvay.release(), commit: this.project.duvay.commit, file: `src/components/${part.file}` },
      checksum: '',
      notes: [],
    };
  }

  /**
   * @param {Array<{ tag: string, folder: string }>} entries
   * @returns {void}
   */
  #refuse(entries) {
    const used = entries.filter((entry) => this.project.components.some((own) => own.tag === entry.tag)).map((entry) => `${entry.tag} is already a component of the project.`);
    const present = entries.flatMap((entry) => ComponentFiles.all(this.project, entry)).filter((path) => existsSync(path)).map((path) => `${relative(this.project.folder, path)} already exists.`);
    CopyWriter.#demand([...used, ...present, ...entries.flatMap((entry) => this.#outside(entry))]);
  }

  /**
   * @param {{ folder: string }} entry
   * @returns {string[]}
   */
  #outside(entry) {
    const target = `${resolve(this.project.folder, entry.folder)}${sep}`;
    const bad = entry.folder.startsWith('..') || target.startsWith(`${this.tools.duvay.root}${sep}`);
    return bad ? [`The folder ${entry.folder} must be inside your project and outside the DuVay source.`] : [];
  }

  /**
   * @param {string[]} problems
   * @returns {void}
   */
  static #demand(problems) {
    if (problems.length > 0) throw new UsageError(problems.join(' '));
  }

  /**
   * @param {{ file: string, tag: string, needs: string[] }} part
   * @param {Record<string, any>} entry
   * @param {Array<Record<string, any>>} all
   * @returns {void}
   */
  #writeFiles(part, entry, all) {
    const folder = dirname(this.project.fileOf(entry, 'js'));
    const code = this.tools.transformer.transform(part.file, this.#paths(folder, all));
    const test = this.#test(part, folder, all);
    TemplateWriter.save(this.project.fileOf(entry, 'js'), code);
    TemplateWriter.save(this.project.fileOf(entry, 'css'), TemplateWriter.render('copy.css.tmpl', { TAG: entry.tag }));
    TemplateWriter.save(this.project.fileOf(entry, 'test.js'), test.text);
    TemplateWriter.save(this.project.fileOf(entry, 'demo.html'), CopiedDemo.write(entry, all, ModulePath.between(folder, this.tools.duvay.root), this.project));
    this.#saveBase(entry, 'js', code);
    this.#saveBase(entry, 'test.js', test.text);
    this.notes.push(...[test.note].filter(Boolean));
  }

  /**
   * @param {string} folder
   * @param {Array<Record<string, any>>} all
   * @returns {{ runtime: string, part: (file: string) => string }}
   */
  #paths(folder, all) {
    return {
      runtime: ModulePath.between(folder, this.tools.duvay.runtimePath),
      part: (file) => ModulePath.between(folder, this.#partPath(file, all)),
    };
  }

  /**
   * @param {string} file
   * @param {Array<Record<string, any>>} all
   * @returns {string}
   */
  #partPath(file, all) {
    const tag = `w-${this.tools.catalog.primaryTag(file)}`;
    return this.project.fileOf(all.find((entry) => entry.defines.includes(tag)), 'js');
  }

  /**
   * @param {{ file: string, tag: string }} part
   * @param {string} folder
   * @param {Array<Record<string, any>>} all
   * @returns {{ text: string, note: string }}
   */
  #test(part, folder, all) {
    const available = new Set(all.flatMap((entry) => entry.defines));
    const urls = new Map(all.map((entry) => [entry.source.file.split('/').at(-1), `/${entry.folder}/${entry.tag}.js`]));
    return new CopiedTest(this.tools.catalog, available, urls).for(part, ModulePath.between(folder, this.tools.duvay.testingPath));
  }

  /**
   * @param {{ tag: string }} entry
   * @param {string} extension
   * @param {string} text
   * @returns {void}
   */
  #saveBase(entry, extension, text) {
    TemplateWriter.save(join(this.project.folder, CopyWriter.baseFolder, entry.tag, `${entry.tag}.${extension}`), text);
  }

  /**
   * @param {Array<{ file: string }>} parts
   * @param {Array<Record<string, any>>} entries
   * @returns {void}
   */
  #writeSpecs(parts, entries) {
    const loaded = ComponentLoader.load(entries.map((entry) => this.project.fileOf(entry, 'js')));
    parts.forEach((part, index) => this.#writeSpec(part, entries[index], loaded.tags[entries[index].tag] || []));
  }

  /**
   * @param {{ file: string }} part
   * @param {Record<string, any>} entry
   * @param {string[]} attributes
   * @returns {void}
   */
  #writeSpec(part, entry, attributes) {
    const files = [part.file, ...entry.needs.map((tag) => this.tools.catalog.files.get(tag.slice(2)))];
    TemplateWriter.save(this.project.fileOf(entry, 'spec.md'), SpecWriter.write({
      tag: entry.tag,
      attributes,
      sources: files.map((file) => this.tools.catalog.source(file)),
      code: this.tools.catalog.source(part.file),
      from: `DuVay ${entry.source.release} (${entry.source.commit}), ${entry.source.file}`,
    }));
  }

  /**
   * @param {Record<string, any>} entry
   * @returns {void}
   */
  #seal(entry) {
    entry.checksum = Checksum.ofFiles(ComponentFiles.tracked(this.project, entry));
  }
}
