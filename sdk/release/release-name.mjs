import { pathToFileURL } from 'node:url';
import { ReleaseVersion } from './release-version.mjs';

export class ReleaseName {
  static OLD_FORM = /^[0-9]{2}\.[0-9]{2}\.[0-9]{2}(-[1-9][0-9]*)?$/;
  static PACKAGE_FORM = /^[0-9]{2}\.[1-9][0-9]?\.[1-9][0-9]{2}(-[1-9][0-9]*)?$/;
  static HELP = 'usage: release-name.mjs of|new <package version> | advances <latest release> <incoming release>';

  /**
   * @param {string} version
   * @returns {string}
   */
  static of(version) {
    return ReleaseName.OLD_FORM.test(version) ? version : ReleaseVersion.parse(version).fourPart();
  }

  /**
   * @param {string} version
   * @returns {string}
   */
  static ofNew(version) {
    ReleaseName.#requirePackageForm(version);
    return ReleaseVersion.parse(version).fourPart();
  }

  /**
   * @param {string} latest
   * @param {string} incoming
   * @returns {boolean}
   */
  static advances(latest, incoming) {
    return ReleaseVersion.isValid(incoming) && ReleaseName.#isNotOlder(latest, incoming);
  }

  /**
   * @param {string[]} argv
   * @returns {number}
   */
  static main(argv) {
    try {
      process.stdout.write(`${ReleaseName.#command(argv)}\n`);
      return 0;
    } catch (error) {
      process.stderr.write(`${String(error)}\n`);
      return 1;
    }
  }

  /**
   * @param {string[]} argv
   * @returns {string}
   */
  static #command([name, first, second]) {
    const commands = new Map([
      ['of', () => ReleaseName.of(first)],
      ['new', () => ReleaseName.ofNew(first)],
      ['advances', () => String(ReleaseName.advances(first, second))],
    ]);
    return (commands.get(name) ?? ReleaseName.#refuseCommand)();
  }

  /** @returns {never} */
  static #refuseCommand() {
    throw new Error(ReleaseName.HELP);
  }

  /** @param {string} version */
  static #requirePackageForm(version) {
    if (!ReleaseName.PACKAGE_FORM.test(version)) {
      throw new Error(`release version \`${version}\` is not valid for a new release: package.json takes YY.MM.WWDD, with an optional -N`);
    }
  }

  /**
   * @param {string} latest
   * @param {string} incoming
   * @returns {boolean}
   */
  static #isNotOlder(latest, incoming) {
    return !ReleaseVersion.isValid(latest) || ReleaseVersion.compare(ReleaseVersion.parse(incoming), ReleaseVersion.parse(latest)) >= 0;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exitCode = ReleaseName.main(process.argv.slice(2));
}
