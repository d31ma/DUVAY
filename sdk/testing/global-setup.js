import { chromium } from '@playwright/test';
import { ProjectFile } from '../tool/project-file.js';
import { ComponentServer } from './component-server.js';
import { PlaywrightSettings } from './playwright-settings.js';
import { TestPage } from './test-page.js';

/**
 * @returns {Promise<() => Promise<void>>}
 */
export default async function startSharedServer() {
  const server = await ComponentServer.share(ProjectFile.locate());
  await loadTestPage(server.url(TestPage.path)).catch(reportNotLoaded);
  return () => server.close();
}

/**
 * @param {string} url
 * @returns {Promise<void>}
 */
async function loadTestPage(url) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(url, { timeout: PlaywrightSettings.loadTimeout });
  } finally {
    await browser.close();
  }
}

/**
 * @param {Error} error
 * @returns {void}
 */
function reportNotLoaded(error) {
  console.warn(`DuVay SDK: the test page was not loaded before the tests: ${error.message}`);
}
