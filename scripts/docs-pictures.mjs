#!/usr/bin/env bun
/* Opens every built docs page at two widths, saves a picture of each, and
 * fails when a page scrolls sideways, text overflows its box, or a component's
 * example shows nothing or only its own name.
 *   bun run docs:pictures -- <folder outside the repo> [route filter]
 * It uses the Chromium that Playwright already has on this machine. */
import { readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '../website/node_modules/@playwright/test/index.mjs';
import { PageFit } from '../tests/setup/page-fit.js';
import { DemoContent } from '../tests/setup/demo-content.js';
import { PageSettled } from '../tests/setup/page-settled.js';
import unwritten from './data/unwritten-examples.json';

class DocsPictures {
  static root = dirname(dirname(fileURLToPath(import.meta.url)));
  static web = join(DocsPictures.root, 'website/dist/web');
  static widths = [390, 1280];
  static workers = 4;
  static height = 844;
  static maximumHeight = 6000;
  static componentRoute = /^\/docs\/components\/([^/]+)\/$/;
  /* Listed faults do not fail the run: pages whose example is still to be
   * written. Remove the name when written. */
  static known = [
    new RegExp(`^/docs/components/(${unwritten.join('|')})/ @\\d+: example shows `),
  ];

  constructor(folder, filter) {
    this.folder = folder;
    this.filter = filter;
    this.report = [];
  }

  static folderFrom(argument) {
    const folder = argument && resolve(argument);
    if (!folder || !relative(DocsPictures.root, folder).startsWith('..')) {
      throw new Error('Give a picture folder outside the repo.');
    }
    return folder;
  }

  routes() {
    return readdirSync(DocsPictures.web, { recursive: true })
      .filter((file) => file.endsWith('index.html'))
      .map((file) => `/${file.slice(0, -'index.html'.length)}`)
      .filter((route) => route.includes(this.filter))
      .sort();
  }

  static serve() {
    return Bun.serve({
      port: 0,
      hostname: '127.0.0.1',
      async fetch(request) {
        let path = decodeURIComponent(new URL(request.url).pathname);
        if (!path.split('/').pop().includes('.')) path = `${path.replace(/\/$/, '')}/index.html`;
        const file = Bun.file(join(DocsPictures.web, path));
        return await file.exists() ? new Response(file) : new Response('Not found', { status: 404 });
      },
    });
  }

  async visit(page, base, route, width) {
    await page.setViewportSize({ width, height: DocsPictures.height });
    await page.goto(base + route, { waitUntil: 'networkidle' });
    await PageSettled.wait(page);
    const faults = await page.evaluate(`(${PageFit.faults.toString().replace(/^faults/, 'function')})()`);
    faults.push(...await DocsPictures.demoFaults(page, route));
    const full = await page.evaluate(() => document.scrollingElement.scrollHeight);
    const name = route.replace(/^\/|\/$/g, '').replaceAll('/', '-') || 'home';
    await page.screenshot({
      path: join(this.folder, `${name}-${width}.jpg`),
      type: 'jpeg',
      quality: 60,
      fullPage: true,
      /* The capture resizes the page, which can start a transition again. */
      animations: 'disabled',
      clip: { x: 0, y: 0, width, height: Math.min(full, DocsPictures.maximumHeight) },
    });
    faults.forEach((fault) => this.report.push(`${route} @${width}: ${fault}`));
  }

  static demoFaults(page, route) {
    const component = route.match(DocsPictures.componentRoute)?.[1];
    return component ? DemoContent.faults(page, component) : [];
  }

  async work(browser, base, queue) {
    const page = await browser.newPage();
    for (let job = queue.shift(); job; job = queue.shift()) {
      await this.visit(page, base, ...job).catch((error) => {
        this.report.push(`${job[0]} @${job[1]}: not checked: ${error.message.split('\n')[0]}`);
      });
    }
    await page.close();
  }

  async run() {
    mkdirSync(this.folder, { recursive: true });
    const queue = this.routes().flatMap((route) => DocsPictures.widths.map((width) => [route, width]));
    const total = queue.length;
    const server = DocsPictures.serve();
    const browser = await chromium.launch();
    const base = `http://127.0.0.1:${server.port}`;
    await Promise.all(Array.from({ length: DocsPictures.workers }, () => this.work(browser, base, queue)));
    await browser.close();
    server.stop(true);
    writeFileSync(join(this.folder, 'faults.txt'), `${this.report.sort().join('\n')}\n`);
    const failing = this.report.filter((line) => !DocsPictures.known.some((pattern) => pattern.test(line)));
    console.log(`${total} pictures in ${this.folder}; ${failing.length} fault(s), `
      + `${this.report.length - failing.length} known component fault(s), see faults.txt`);
    return total > 0 && failing.length === 0;
  }
}

const [folder, filter = ''] = process.argv.slice(2);
process.exitCode = await new DocsPictures(DocsPictures.folderFrom(folder), filter).run() ? 0 : 1;
