import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { createSdkApp, pinnedCommit } from '../setup/sdk-app.js';

const newCommit = 'b'.repeat(40);
const copied = 'ui/w-empty/w-empty.js';
const original = 'vendor/duvay/src/components/empty.js';
const headline = '`<div class="w-empty-headline">${this._esc(this.headline)}</div>`';
const fixedHeadline = '`<div class="w-empty-headline" dir="auto">${this._esc(this.headline)}</div>`';

let app;

beforeEach(() => {
  app = createSdkApp();
  app.sdk('copy', 'w-empty', '--prefix', 'acme', '--commit', pinnedCommit);
});

afterEach(() => {
  app.remove();
});

function entry() {
  return app.data().copied.find((item) => item.tag === 'w-empty');
}

function releaseFix(from, to) {
  expect(app.read(original)).toContain(from);
  app.replace(original, from, to);
  expect(app.sdk('pin', '--commit', newCommit).code).toBe(0);
}

describe('duvay-sdk note', () => {
  test('records why a copy changed, and check then passes', () => {
    app.append(copied, '\n');
    expect(app.sdk('check', '--no-tests').output).toContain('w-empty changed since it was copied or noted');

    const noted = app.sdk('note', 'w-empty', 'added', 'a blank line');

    expect(noted.code).toBe(0);
    expect(app.sdk('check', '--no-tests').output).toContain('duvay-sdk check: PASS');
    expect(entry().notes.map((note) => note.text)).toEqual(['added a blank line']);

    app.append(copied, '\n');
    expect(app.sdk('check', '--no-tests').output).toContain('FAIL (f)');
  });

  test.each([
    [['w-empty'], 'Missing the reason'],
    [['w-alert', 'why'], 'is not a copied component'],
    [[], 'Missing <w-name>'],
  ])('refuses %j', (args, message) => {
    const result = app.sdk('note', ...args);

    expect(result.code).toBe(2);
    expect(result.output).toContain(message);
  });
});

describe('duvay-sdk pin', () => {
  test('records the new DuVay source after it moved', () => {
    app.append(original, '\n');
    expect(app.sdk('check', '--no-tests').output).toContain('FAIL (g)');

    const pinned = app.sdk('pin', '--commit', newCommit);

    expect(pinned.code).toBe(0);
    expect(app.data().duvay.commit).toBe(newCommit);
    expect(app.sdk('check', '--no-tests').output).toContain('duvay-sdk check: PASS');
  });

  test('refuses a git checkout with changed files', () => {
    const git = (...args) => execFileSync('git', ['-C', app.vendor, ...args]);
    git('init', '-q');
    git('add', '-A');
    git('-c', 'user.email=a@example.com', '-c', 'user.name=a', 'commit', '-qm', 'one');
    app.append(original, '\n');

    const result = app.sdk('pin');

    expect(result.code).toBe(2);
    expect(result.output).toContain('The DuVay checkout has changed files');
  });
});

describe('duvay-sdk update', () => {
  test('pulls a DuVay fix into the copy and records the new source commit', () => {
    releaseFix(headline, fixedHeadline);

    const result = app.sdk('update', 'w-empty');

    expect(result.code).toBe(0);
    expect(result.output).toContain('<w-empty>: updated');
    expect(app.read(copied)).toContain(fixedHeadline);
    expect(entry().source.commit).toBe(newCommit);
    expect(app.sdk('check', '--no-tests').output).toContain('duvay-sdk check: PASS');
  });

  test('keeps your own noted change beside the DuVay fix', () => {
    app.replace(copied, "static justify = ['start', 'center', 'end'];", "static justify = ['start', 'center', 'end', 'stretch'];");
    app.sdk('note', 'w-empty', 'allow stretch');
    releaseFix(headline, fixedHeadline);

    const result = app.sdk('update');

    expect(result.code).toBe(0);
    expect(app.read(copied)).toContain("'stretch'");
    expect(app.read(copied)).toContain(fixedHeadline);
    expect(app.sdk('check', '--no-tests').output).toContain('duvay-sdk check: PASS');
  });

  test('marks a conflict, and check passes after you resolve and note it', () => {
    app.replace(copied, headline, "`<h2 class=\"w-empty-headline\">${this._esc(this.headline)}</h2>`");
    app.sdk('note', 'w-empty', 'use a heading');
    releaseFix(headline, fixedHeadline);

    const result = app.sdk('update', 'w-empty');

    expect(result.code).toBe(1);
    expect(result.output).toContain('<w-empty>: has conflicts');
    expect(app.read(copied)).toContain('<<<<<<< yours');
    expect(app.sdk('check', '--no-tests').code).toBe(1);

    app.write(copied, app.read(copied).replace(/<<<<<<< yours\n([\s\S]*?)=======\n[\s\S]*?>>>>>>> duvay-new\n/, '$1'));
    app.sdk('note', 'w-empty', 'merged DuVay changes');
    expect(app.sdk('check', '--no-tests').output).toContain('duvay-sdk check: PASS');
  });

  test('refuses a change of yours that has no note', () => {
    app.append(copied, '\n');
    releaseFix(headline, fixedHeadline);

    const result = app.sdk('update', 'w-empty');

    expect(result.code).toBe(2);
    expect(result.output).toContain('Note your own changes first');
    expect(app.read(copied)).not.toContain(fixedHeadline);
  });

  test('refuses before the new DuVay source is pinned', () => {
    app.replace(original, headline, fixedHeadline);

    const result = app.sdk('update', 'w-empty');

    expect(result.code).toBe(2);
    expect(result.output).toContain('Pin the DuVay source first');
  });

  test('leaves a copy alone when DuVay no longer has it', () => {
    rmSync(app.path(original));
    app.sdk('pin', '--commit', newCommit);
    const before = app.read(copied);

    const result = app.sdk('update', 'w-empty');

    expect(result.code).toBe(0);
    expect(result.output).toContain('DuVay no longer has it');
    expect(app.read(copied)).toBe(before);
  });
});
