import { describe, expect, test } from 'bun:test';
import { WindowsGateCommands } from '../../scripts/windows-gate-commands.mjs';

const prefix = 'powershell -NoProfile -NonInteractive -EncodedCommand ';
const decode = (command) => Buffer.from(command.slice(prefix.length), 'base64').toString('utf16le');

describe('the Windows gate commands', () => {
  test.each(['prepare', 'test', 'build', 'locate'])('%s runs the same from a cmd or a PowerShell shell', (name) => {
    const command = WindowsGateCommands[name]();
    expect(command.startsWith(prefix)).toBe(true);
    expect(command.slice(prefix.length)).toMatch(/^[A-Za-z0-9+/=]+$/);
  });

  test('prepare makes the folder under the remote home', () => {
    expect(decode(WindowsGateCommands.prepare())).toContain("Join-Path $env:USERPROFILE 'duvay'");
  });

  test('test uses the per-user SDK only when it is there, and keeps the exit code', () => {
    const script = decode(WindowsGateCommands.test());
    expect(script).toContain('if (Test-Path $own) { $env:DOTNET_ROOT = $own;');
    expect(script).toContain('dotnet test DuVay.Core.Tests\\DuVay.Core.Tests.csproj --nologo\nexit $LASTEXITCODE');
  });

  test.each(['test', 'build'])('%s finds the system SDK when the SSH PATH has no dotnet', (name) => {
    expect(decode(WindowsGateCommands[name]())).toContain('$env:PATH = "$env:ProgramFiles\\dotnet;$env:PATH"');
  });

  test.each(['test', 'build'])('%s fails when dotnet never ran', (name) => {
    const script = decode(WindowsGateCommands[name]());
    expect(script).toMatch(/\$global:LASTEXITCODE = 1\ndotnet /);
  });

  test('build compiles the WinUI library from clean', () => {
    expect(decode(WindowsGateCommands.build())).toContain('dotnet build DuVay\\DuVay.csproj --nologo -v m --no-incremental');
  });

  test('locate prints the built library', () => {
    expect(decode(WindowsGateCommands.locate())).toContain("-Filter 'DuVay.dll'");
  });
});
