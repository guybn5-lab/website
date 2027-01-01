/**
 * Opens every built page on a desktop and a phone screen and checks that it works.
 * New pages are picked up automatically. Other sites (Spotify, YouTube and so on) are blocked,
 * so a problem on their side never fails these tests.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const DIST = new URL('../dist/', import.meta.url);

const pages = readdirSync(DIST, { recursive: true })
  .map((file) => `/${file}`.replaceAll('\\', '/'))
  .filter((file) => /^\/(he|en)\/.*\.html$/.test(file))
  .map((file) => file.replace(/index\.html$/, ''))
  .sort();

const redirects = readFileSync(new URL('_redirects', DIST), 'utf8')
  .split('\n')
  .filter((line) => line.startsWith('/'))
  .map((line) => line.split(/\s+/)[0]);

/** Is there a built file (or a redirect) for this address? */
const exists = (path) =>
  redirects.includes(path) || existsSync(new URL(`.${path}${path.endsWith('/') ? 'index.html' : ''}`, DIST));

test.beforeEach(({ context, baseURL }) =>
  context.route(
    (url) => url.origin !== baseURL,
    (route) => route.abort(),
  ),
);

test('there are pages in both languages', () => {
  const names = (lang) => pages.filter((p) => p.startsWith(`/${lang}/`)).map((p) => p.slice(3));
  expect(names('he').length).toBeGreaterThan(5);
  expect(names('he')).toEqual(names('en'));
});

test('the front door leads to the visitor’s language', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/en\/$/);
});

for (const path of pages) {
  test(path, async ({ page, baseURL }) => {
    const problems = [];
    page.on('pageerror', (error) => problems.push(`script error: ${error.message}`));
    page.on('response', (r) => {
      if (r.url().startsWith(baseURL) && r.status() >= 400) problems.push(`${r.status()}: ${r.url()}`);
    });

    await page.goto(path);
    await expect(page.locator('h1').first()).toBeAttached();

    await test.step('links lead somewhere', async () => {
      const links = await page.locator('a[href]').evaluateAll((all) => all.map((a) => a.href));
      const broken = links
        .filter((link) => link.startsWith(`${baseURL}/`))
        .map((link) => decodeURIComponent(new URL(link).pathname))
        .filter((link) => !exists(link));
      expect([...new Set(broken)], 'broken links').toEqual([]);
    });

    await test.step('nothing runs off the side of the screen', async () => {
      // The page never scrolls sideways (html has overflow-x: clip): anything too wide is cut off.
      // The cable and its drawings may cross the edge, and so may the inside of scrolling strips.
      const tooWide = await page.evaluate(() => {
        const width = document.documentElement.clientWidth;
        const clipped = (el) => {
          for (let p = el.parentElement; p && p !== document.body; p = p.parentElement)
            if (getComputedStyle(p).overflowX !== 'visible') return true;
          return false;
        };
        return [...document.querySelectorAll('body *')]
          .filter((el) => !el.closest('svg, .ov'))
          .filter((el) => {
            const box = el.getBoundingClientRect();
            return box.width > 0 && (box.right > width + 1 || box.left < -1) && !clipped(el);
          })
          .map((el) => `<${el.tagName.toLowerCase()} class="${el.className}"> ${el.textContent.trim().slice(0, 40)}`);
      });
      expect(tooWide, 'cut off at the edge').toEqual([]);
    });

    await test.step('images load', async () => {
      const broken = await page.evaluate(async (origin) => {
        const own = [...document.images].filter((img) => img.src.startsWith(`${origin}/`));
        const ok = (src) =>
          new Promise((done) => {
            const img = new Image();
            img.onload = () => done(true);
            img.onerror = () => done(false);
            img.src = src;
          });
        const checked = await Promise.all(own.map(async (img) => [img.src, await ok(img.src)]));
        return checked.filter(([, loaded]) => !loaded).map(([src]) => src);
      }, baseURL);
      expect(broken, 'missing images').toEqual([]);
    });

    await test.step('the cable is drawn and reaches the end', async () => {
      await expect(page.locator('main .plugin')).not.toHaveCount(0);
      const length = () =>
        page.locator('main > svg.w').evaluate((svg) =>
          [...svg.querySelectorAll('g:not(.plug) path')].reduce((sum, p) => sum + p.getTotalLength(), 0),
        );
      await expect.poll(length, { message: 'cable length' }).toBeGreaterThan(300);
      // Scroll to the end, where the plug should touch the button (or the link to the next project).
      const gap = () =>
        page.evaluate(() => {
          scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
          const plug = document.querySelector('main .plug').getBoundingClientRect();
          const end = document.querySelector('main .plugin').getBoundingClientRect();
          return Math.round(
            Math.max(plug.x - end.right, end.x - plug.right, plug.y - end.bottom, end.y - plug.bottom),
          );
        });
      await expect.poll(gap, { message: 'pixels between the plug and its target' }).toBeLessThanOrEqual(3);
    });

    expect(problems).toEqual([]);
  });
}
