import { describe, expect, test } from 'bun:test';
import { CssRules } from '../../sdk/tool/css-rules.js';
import { SourceText } from '../../sdk/tool/source-text.js';
import { SpecFile } from '../../sdk/tool/spec-file.js';

describe('SourceText', () => {
  test.each([
    ["const a = 'x'; eval(a);"],
    ["const r = /[\"'`]/g; eval(r);"],
    ["const half = total / 2; eval(half); const r = x / y;"],
    ["const s = `value ${eval('1')} done`;"],
    ["const s = `a ${ `b ${eval(1)}` }`;"],
    ["const s = `{`; eval(s); // `"],
    ["/* ' */ eval(1); // '"],
    ["if (ok) return /ab\\/c/.test(text) || eval(text);"],
  ])('keeps the call in %j', (code) => {
    expect(new SourceText(code).codeOnly()).toMatch(/eval\s*\(/);
  });

  test.each([
    ["const s = 'eval(1)';"],
    ['const s = "\\" eval(1)";'],
    ['// eval(1)'],
    ['/* eval(1)\n eval(2) */'],
    ['const s = `eval(1) ${x} eval(2)`;'],
    ['const r = /eval(1)/;'],
  ])('hides the words in %j', (code) => {
    expect(new SourceText(code).codeOnly()).not.toContain('eval');
  });

  test('keeps length, lines and strings when only comments are removed', () => {
    const code = "a('b'); // c\n/* d\n e */\nf();\n";
    const text = new SourceText(code);

    expect(text.withoutComments()).toBe("a('b');     \n    \n     \nf();\n");
    expect(text.codeOnly().length).toBe(code.length);
    expect(text.lineAt(code.indexOf('f()'))).toBe(4);
  });
});

describe('CssRules', () => {
  test('finds selectors, nesting, keyframes and declarations', () => {
    const rules = new CssRules(`/* .w-x { } */
.a-b, .a-b:hover > p { color: var(--w-text); content: "}{;"; }
@media (min-width: 40rem) {
  .a-b {
    margin: 0;
    & span { padding: 0 }
  }
}
@keyframes a-b-in { from { opacity: 0 } to { opacity: 1 } }
@import url("x.css");`);

    expect(rules.rules.filter((rule) => !rule.frames).map((rule) => [rule.selectors, rule.nested])).toEqual([
      [['.a-b', '.a-b:hover > p'], false],
      [['.a-b'], false],
      [['& span'], true],
    ]);
    expect(rules.keyframes).toEqual([{ name: 'a-b-in', line: 9 }]);
    expect(rules.declarations.map((item) => `${item.property}=${item.value}`)).toEqual([
      'color=var(--w-text)', 'content="}{;"', 'margin=0', 'padding=0', 'opacity=0', 'opacity=1',
    ]);
    expect(rules.declarations[2].line).toBe(5);
  });

  test('does not split a selector list inside parentheses', () => {
    expect(new CssRules(':is(.a, .b) { margin: 0 }').rules[0].selectors).toEqual([':is(.a, .b)']);
  });
});

describe('SpecFile', () => {
  test.each([
    ['Attributes: text (string, empty); action-text (string; empty = no button)\nEvents: none', ['text', 'action-text']],
    ['Attributes: `headline` (large text);\n  title (bold); icon\nSlots: none', ['headline', 'title', 'icon']],
    ['Attributes: none\nEvents: none', []],
    ['Attributes:\n  type (string); variant\n\nEvents: close', ['type', 'variant']],
  ])('reads the attribute names from %j', (text, names) => {
    expect(SpecFile.attributes(text)).toEqual(names);
  });

  test('says when there is no Attributes line', () => {
    expect(SpecFile.attributes('# x\nPurpose: y')).toBeNull();
  });
});
