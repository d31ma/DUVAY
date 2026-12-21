import { describe, expect, test } from 'bun:test';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const xaml = await readFile(fileURLToPath(new URL('../../windows/DuVay/Tokens.xaml', import.meta.url)), 'utf8');

/** @param {string} key @returns {string} */
const dictionary = (key) => xaml.split(`<ResourceDictionary x:Key="${key}">`)[1].split('</ResourceDictionary>')[0];

const contrast = dictionary('HighContrast');
const lines = contrast.split('\n').map((line) => line.trim()).filter(Boolean);
const brushes = Object.fromEntries(
  [...contrast.matchAll(/<SolidColorBrush x:Key="DuVay(\w+?)Brush" Color="\{ThemeResource SystemColor(\w+)Color\}" \/>/g)]
    .map((match) => [match[1], match[2]]),
);
const keys = (text) => [...text.matchAll(/x:Key="(\w+)"/g)].map((match) => match[1]);

const systemPairs = ['Window+WindowText', 'Highlight+HighlightText', 'ButtonFace+ButtonText'];
const rolePairs = [
  ['Surface', 'Text'], ['SurfaceContainerLow', 'TextSubtle'], ['SurfaceContainer', 'TextVerySubtle'],
  ['SurfaceContainerHigh', 'Text'], ['SurfaceRaised', 'TextMuted'], ['Sidebar', 'Text'], ['Toolbar', 'Text'],
  ['AppBarFrosted', 'Text'], ['Hover', 'Text'], ['HighlightColor', 'Text'],
  ['Primary', 'OnPrimary'], ['PrimaryContainer', 'OnPrimaryContainer'], ['PrimaryMuted', 'OnPrimaryContainer'],
  ['Accent', 'OnAccent'], ['AccentBg', 'OnAccent'], ['Selected', 'SelectedText'],
  ['SecondaryContainer', 'OnSecondaryContainer'], ['TertiaryContainer', 'OnTertiaryContainer'],
  ['Error', 'OnError'], ['ErrorContainer', 'OnErrorContainer'],
  ['Success', 'OnSuccess'], ['SuccessContainer', 'OnSuccessContainer'],
  ['Info', 'OnInfo'], ['InfoContainer', 'OnInfoContainer'],
  ['Warning', 'OnWarning'], ['WarningContainer', 'OnWarningContainer'],
  ['InverseSurface', 'InverseOnSurface'], ['InverseSurface', 'InversePrimary'], ['Scrim', 'OnScrim'],
];

describe('WinUI contrast theme', () => {
  test('defines every colour key that Light defines', () => {
    expect(keys(contrast)).toEqual(keys(dictionary('Light')));
  });

  test('writes no fixed colour', () => {
    expect(contrast).not.toContain('#');
  });

  test.each(lines)('takes a system colour: %s', (line) => {
    const name = 'SystemColor(Window|WindowText|Highlight|HighlightText|ButtonFace|ButtonText|GrayText|Hotlight)Color';
    const brush = `<SolidColorBrush x:Key="\\w+" Color="\\{ThemeResource ${name}\\}" />`;
    const alias = `<StaticResource x:Key="\\w+" ResourceKey="${name}" />`;

    expect(line).toMatch(new RegExp(`^(${brush}|${alias})$`));
  });

  test.each(rolePairs)('gives %s and %s one system pair', (background, text) => {
    expect(systemPairs).toContain([brushes[background], brushes[text]].sort((a, b) => a.length - b.length).join('+'));
  });
});
