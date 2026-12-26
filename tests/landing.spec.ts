import { test, expect, type Page } from '@playwright/test';

// One test per requirement in specs/spec.md. The ID is in the test name.

const leadEvents = (page: Page) =>
  page.evaluate(() => ((window as any).dataLayer ?? []).filter((e: any) => e && e.event === 'generate_lead'));

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test('R1 headline is exact and is the only h1', async ({ page }) => {
  await expect(page.locator('h1')).toHaveCount(1);
  expect(await page.locator('h1').innerText()).toBe('Sell in 30 languages by Friday');
});

test('R2 three benefit blocks with their own copy', async ({ page }) => {
  const benefits = page.locator('.benefit');
  await expect(benefits).toHaveCount(3);
  for (const benefit of await benefits.all()) {
    await expect(benefit.locator('h3')).not.toBeEmpty();
    await expect(benefit.locator('p')).not.toBeEmpty();
  }
});

test('R3 pricing card shows Starter at $19/month', async ({ page }) => {
  const card = page.locator('#pricing');
  await expect(card).toContainText('Starter');
  await expect(card).toContainText('$19/month');
});

test('R4 form has labelled name and email fields', async ({ page }) => {
  await expect(page.getByLabel('Name')).toHaveAttribute('name', 'name');
  await expect(page.getByLabel('Email')).toHaveAttribute('name', 'email');
});

test('R5 empty name shows an error next to the name field', async ({ page }) => {
  await page.getByLabel('Name').fill('   ');
  await page.getByLabel('Email').fill('ana@store.com');
  await page.getByRole('button', { name: 'Start free trial' }).click();

  await expect(page.locator('#name-error')).toHaveText('Please enter your name.');
  await expect(page.locator('#email-error')).toBeEmpty();
  await expect(page.getByLabel('Name')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByLabel('Name')).toBeFocused();
  await expect(page.locator('#signup-success')).toBeHidden();
  expect(await leadEvents(page)).toHaveLength(0);

  // The error sits inside the same field block, directly under the input.
  const input = await page.getByLabel('Name').boundingBox();
  const error = await page.locator('#name-error').boundingBox();
  expect(error!.y - (input!.y + input!.height)).toBeLessThan(16);
});

for (const bad of ['', 'ana', 'ana@', 'ana@store', '@store.com', 'ana @store.com', 'ana@store.c']) {
  test(`R6 invalid email "${bad}" shows an error next to the email field`, async ({ page }) => {
    await page.getByLabel('Name').fill('Ana');
    await page.getByLabel('Email').fill(bad);
    await page.getByRole('button', { name: 'Start free trial' }).click();

    await expect(page.locator('#email-error')).not.toBeEmpty();
    await expect(page.locator('#name-error')).toBeEmpty();
    await expect(page.locator('#signup-success')).toBeHidden();
    expect(await leadEvents(page)).toHaveLength(0);
  });
}

test('R5+R6 both errors show together and clear when fixed', async ({ page }) => {
  await page.getByRole('button', { name: 'Start free trial' }).click();
  await expect(page.locator('#name-error')).not.toBeEmpty();
  await expect(page.locator('#email-error')).not.toBeEmpty();

  await page.getByLabel('Name').fill('Ana');
  await expect(page.locator('#name-error')).toBeEmpty();
});

test('R7+R8 valid signup shows success without reload and pushes the event once', async ({ page }) => {
  // A marker on window disappears if the page reloads or navigates.
  await page.evaluate(() => ((window as any).__sameDocument = true));
  const url = page.url();

  await page.getByLabel('Name').fill('Ana Lopez');
  await page.getByLabel('Email').fill('ana@store.com');
  await page.getByLabel('Email').press('Enter');

  await expect(page.locator('#signup-success')).toBeVisible();
  await expect(page.locator('#signup-form')).toBeHidden();
  expect(await page.evaluate(() => (window as any).__sameDocument)).toBe(true);
  expect(page.url()).toBe(url);

  // Exactly the object from the brief: no extra keys, pushed once.
  expect(await leadEvents(page)).toEqual([{ event: 'generate_lead', plan: 'starter' }]);
});

test('R8 push works when a tag manager already created dataLayer', async ({ page }) => {
  await page.evaluate(() => ((window as any).dataLayer = [{ event: 'gtm.js' }]));
  await page.getByLabel('Name').fill('Ana');
  await page.getByLabel('Email').fill('ana@store.com');
  await page.getByRole('button', { name: 'Start free trial' }).click();

  expect(await page.evaluate(() => (window as any).dataLayer)).toEqual([
    { event: 'gtm.js' },
    { event: 'generate_lead', plan: 'starter' },
  ]);
});

test('R8 the page source contains the push call as written in the brief', async ({ request }) => {
  const html = await (await request.get('./')).text();
  expect(html).toContain('window.dataLayer.push({event: "generate_lead", plan: "starter"})');
});

test('R9 metadata: title, description, Open Graph, canonical', async ({ page, request }) => {
  await expect(page).toHaveTitle(/Versalo/);
  const attr = (selector: string, name: string) => page.locator(selector).getAttribute(name);

  expect((await attr('meta[name="description"]', 'content'))!.length).toBeGreaterThan(50);
  expect(await attr('meta[property="og:title"]', 'content')).toBeTruthy();
  expect(await attr('meta[property="og:description"]', 'content')).toBeTruthy();

  const canonical = await attr('link[rel="canonical"]', 'href');
  expect(canonical).toMatch(/^https:\/\/.+\/$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  if (process.env.BASE_URL) expect(canonical).toBe(process.env.BASE_URL);

  const ogImage = await attr('meta[property="og:image"]', 'content');
  expect(ogImage).toMatch(/^https:\/\/.+\/og\.png$/);

  // The absolute URL only exists after deploy; locally fetch the same file from the preview server.
  const response = await request.get(process.env.BASE_URL ? ogImage! : './og.png');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('image/png');
});

test('N1 no sideways scroll at 390px, before and after errors', async ({ page }) => {
  const overflow = () =>
    page.evaluate(() => {
      const width = document.documentElement.clientWidth;
      const tooWide = [...document.querySelectorAll('body *')]
        .filter((el) => el.getBoundingClientRect().right > width + 0.5)
        .map((el) => el.tagName + '.' + el.className);
      return { width, scrollWidth: document.documentElement.scrollWidth, tooWide };
    });

  let result = await overflow();
  expect(result.width).toBe(390);
  expect(result.scrollWidth).toBeLessThanOrEqual(390);
  expect(result.tooWide).toEqual([]);

  await page.getByRole('button', { name: 'Start free trial' }).click();
  result = await overflow();
  expect(result.scrollWidth).toBeLessThanOrEqual(390);
  expect(result.tooWide).toEqual([]);
});

test('N1 no sideways scroll at 320px either', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('the only third party the page may call is Google Analytics', async ({ page }) => {
  const hosts = new Set<string>();
  page.on('request', (r) => hosts.add(new URL(r.url()).hostname));
  await page.reload({ waitUntil: 'networkidle' });
  hosts.delete(new URL(page.url()).hostname);
  const unexpected = [...hosts].filter((h) => !/(^|\.)(googletagmanager\.com|google-analytics\.com)$/.test(h));
  expect(unexpected).toEqual([]);
});
