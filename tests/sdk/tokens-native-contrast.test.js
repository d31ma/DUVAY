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
  ['AppBarFrosted', 'Text'], ['Hover', 'OnHover'], ['HighlightColor', 'OnHighlightColor'],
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

  test.each(['Hover', 'HighlightColor', 'Selected'])('fills the %s state with the highlight colour', (role) => {
    expect(brushes[role]).toBe('Highlight');
  });

  const stateCases = ['Light', 'Dark'].flatMap((theme) => [[theme, 'Hover', 'OnHover'], [theme, 'HighlightColor', 'OnHighlightColor']]);

  test.each(stateCases)('%s theme: text on %s is readable', (theme, fill, text) => {
    const channels = (name) => dictionary(theme).match(new RegExp(`<Color x:Key="DuVay${name}(?:Color)?">#(\\w{8})</Color>`))[1]
      .match(/\w\w/g).map((pair) => parseInt(pair, 16) / 255);
    const over = (name, [, ...below]) => {
      const [alpha, ...colour] = channels(name);
      return colour.map((value, at) => value * alpha + below[at] * (1 - alpha));
    };
    const luminance = (rgb) => {
      const [r, g, b] = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const background = over(fill, channels('Surface'));
    const [dark, light] = [luminance(background), luminance(over(text, [1, ...background]))].sort((a, b) => a - b);

    expect((light + 0.05) / (dark + 0.05)).toBeGreaterThanOrEqual(4.5);
  });
});
