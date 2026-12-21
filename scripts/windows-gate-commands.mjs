export class WindowsGateCommands {
  /** @type {string} */
  static FOLDER = 'duvay';

  /** @returns {string} */
  static prepare() {
    return WindowsGateCommands.#powershell([
      `New-Item -ItemType Directory -Force -Path (Join-Path $env:USERPROFILE '${WindowsGateCommands.FOLDER}') | Out-Null`,
    ]);
  }

  /** @returns {string} */
  static test() {
    return WindowsGateCommands.#dotnet('test DuVay.Core.Tests\\DuVay.Core.Tests.csproj --nologo');
  }

  /** @returns {string} */
  static build() {
    return WindowsGateCommands.#dotnet('build DuVay\\DuVay.csproj --nologo -v m --no-incremental');
  }

  /** @returns {string} */
  static locate() {
    return WindowsGateCommands.#powershell([
      ...WindowsGateCommands.#enterProject(),
      "Get-ChildItem -Path 'DuVay\\bin' -Recurse -Filter 'DuVay.dll' | Select-Object -First 1 -ExpandProperty FullName",
    ]);
  }

  /**
   * @param {string} dotnetArguments
   * @returns {string}
   */
  static #dotnet(dotnetArguments) {
    return WindowsGateCommands.#powershell([
      '$env:PATH = "$env:ProgramFiles\\dotnet;$env:PATH"',
      "$own = Join-Path $env:USERPROFILE '.dotnet9'",
      'if (Test-Path $own) { $env:DOTNET_ROOT = $own; $env:PATH = "$own;$env:PATH" }',
      ...WindowsGateCommands.#enterProject(),
      '$global:LASTEXITCODE = 1',
      `dotnet ${dotnetArguments}`,
      'exit $LASTEXITCODE',
    ]);
  }

  /** @returns {string[]} */
  static #enterProject() {
    return [
      `Set-Location -ErrorAction Stop -Path (Join-Path $env:USERPROFILE '${WindowsGateCommands.FOLDER}\\windows')`,
    ];
  }

  /**
   * @param {string[]} lines
   * @returns {string}
   */
  static #powershell(lines) {
    const script = ["$ProgressPreference = 'SilentlyContinue'", ...lines].join('\n');
    const encoded = Buffer.from(script, 'utf16le').toString('base64');
    return `powershell -NoProfile -NonInteractive -EncodedCommand ${encoded}`;
  }
}
