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
    await expect(benefit.locator('p:not(.kicker)')).not.toBeEmpty();
    await expect(benefit.locator('.kicker')).not.toBeEmpty();
  }
});

test('R3 pricing card shows Starter at $19/month', async ({ page }) => {
  const card = page.locator('#pricing');
  await expect(card).toContainText('Starter');
  await expect(card).toContainText('$19/month');
  // One plan, one card, one form: the longer page must not grow a second of either.
  await expect(page.locator('#pricing')).toHaveCount(1);
  await expect(page.locator('.price')).toHaveCount(1);
  await expect(page.locator('form')).toHaveCount(1);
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

const badEmails = [
  '', 'ana', 'ana@', 'ana@store', '@store.com', 'ana @store.com', 'ana@store.c',
  'ana@@store.com', 'ana@store..com', 'ana@.store.com', 'ana@store.com.', '.ana@store.com',
  'ana.@store.com', 'ana..lopez@store.com', 'ana@store,com', 'ana@store.com, bo@store.com',
  'mailto:ana@store', 'ana@' + 'a'.repeat(250) + '.com',
];
for (const bad of badEmails) {
  test(`R6 invalid email "${bad.slice(0, 40)}" shows an error next to the email field`, async ({ page }) => {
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

for (const good of ['a@b.co', 'first.last+tag@sub.example.co.uk', '  ana@store.com  ', 'ANA@STORE.COM', "o'neil_99@my-shop.io"]) {
  test(`R6 valid email "${good}" is accepted`, async ({ page }) => {
    await page.getByLabel('Name').fill('Ana');
    await page.getByLabel('Email').fill(good);
    await page.getByRole('button', { name: 'Start free trial' }).click();
    await expect(page.locator('#signup-success')).toBeVisible();
    expect(await leadEvents(page)).toHaveLength(1);
  });
}

test('R8 a duplicate submit counts once', async ({ page }) => {
  await page.getByLabel('Name').fill('Ana');
  await page.getByLabel('Email').fill('ana@store.com');
  // Two submits in the same tick (double click, Enter held down) plus one more after the success state.
  await page.evaluate(() => {
    const form = document.getElementById('signup-form') as HTMLFormElement;
    form.requestSubmit();
    form.requestSubmit();
  });
  await expect(page.locator('#signup-success')).toBeVisible();
  await page.evaluate(() => (document.getElementById('signup-form') as HTMLFormElement).requestSubmit());
  expect(await leadEvents(page)).toEqual([{ event: 'generate_lead', plan: 'starter' }]);
});

test('R8 a failed attempt followed by a fixed one still counts once', async ({ page }) => {
  await page.getByRole('button', { name: 'Start free trial' }).click();
  expect(await leadEvents(page)).toHaveLength(0);
  await page.getByLabel('Name').fill('Ana');
  await page.getByLabel('Email').fill('ana@store.com');
  await page.getByRole('button', { name: 'Start free trial' }).click();
  expect(await leadEvents(page)).toHaveLength(1);
});

test('R10 price is next to the primary call to action', async ({ page }) => {
  const cta = page.locator('.cta-row .btn');
  await expect(cta).toHaveAttribute('href', '#signup');
  await expect(page.locator('.cta-row')).toContainText('Starter, $19/month');
});

test('R11 demo language buttons change the product title, description and button label', async ({ page }) => {
  const title = page.locator('#demo-product-title');
  const desc = page.locator('#demo-product-desc');
  const cta = page.locator('#demo-product-cta');
  const lang = (name: string) => page.getByRole('button', { name: `Show the demo in ${name}` });

  await expect(page.locator('#demo')).toContainText('Demo');
  await expect(title).toHaveText('Hand-thrown stoneware mug');
  await expect(lang('English')).toHaveAttribute('aria-pressed', 'true');

  await lang('Español').click();
  await expect(title).toHaveText('Taza de gres hecha a mano');
  await expect(desc).toContainText('lavavajillas');
  await expect(cta).toHaveText('Añadir al carrito');
  await expect(page.locator('#demo-text')).toHaveAttribute('lang', 'es');
  await expect(lang('Español')).toHaveAttribute('aria-pressed', 'true');
  await expect(lang('English')).toHaveAttribute('aria-pressed', 'false');

  await lang('Français').click();
  await expect(title).toHaveText('Mug en grès tourné à la main');
  await expect(desc).toContainText('lave-vaisselle');
  await expect(cta).toHaveText('Ajouter au panier');

  await lang('English').click();
  await expect(cta).toHaveText('Add to cart');
});

test('R12 demo interactions never fire generate_lead or touch dataLayer', async ({ page }) => {
  for (const name of ['Español', 'Français', 'English', 'Español']) {
    await page.getByRole('button', { name: `Show the demo in ${name}` }).click();
  }
  await page.locator('#demo-product-cta').click();
  await page.locator('#demo img').click();
  expect(await leadEvents(page)).toHaveLength(0);
  expect(await page.evaluate(() => ((window as any).dataLayer ?? []).length)).toBe(0);
  await expect(page.locator('#signup-success')).toBeHidden();
  // The demo holds no form controls, so nothing in it can submit.
  await expect(page.locator('#demo input, #demo form, #demo a')).toHaveCount(0);
});

test('N3 keyboard only: tab order, language switch and signup', async ({ page, browserName }) => {
  const focused = () =>
    page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      return el.id || el.getAttribute('aria-label') || el.textContent!.trim();
    });
  const order: string[] = [];
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press('Tab');
    order.push(await focused());
  }
  expect(order).toEqual([
    'Skip to signup',
    'Start free trial',
    'Start free trial',
    'Show the demo in English',
    'Show the demo in Español',
    'Show the demo in Français',
    'Do I need a developer?',
    'How good are the translations?',
    'What happens to my SEO?',
    'What happens when I add a product?',
    'What does it cost after the trial?',
    'name',
    'email',
    'Start free trial',
  ]);

  // Language switch with the keyboard.
  await page.getByRole('button', { name: 'Show the demo in Français' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#demo-product-cta')).toHaveText('Ajouter au panier');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Space');
  await expect(page.locator('#demo-product-cta')).toHaveText('Añadir al carrito');

  // Focus is visible on a control.
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle);
  expect(outline).toBe('solid');

  // Signup with the keyboard only; an invalid attempt moves focus to the first bad field.
  await page.getByLabel('Name').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Name')).toBeFocused();
  await page.keyboard.type('Ana');
  await page.keyboard.press('Tab');
  await page.keyboard.type('ana@store.com');
  await page.keyboard.press('Enter');
  await expect(page.locator('#signup-success')).toBeFocused();
  expect(await leadEvents(page)).toHaveLength(1);
});

test('N1 on a phone the heading, price and call to action come before the demo', async ({ page }) => {
  const top = async (selector: string) => (await page.locator(selector).boundingBox())!.y;
  const demo = await top('#demo');
  expect(await top('h1')).toBeLessThan(demo);
  expect(await top('.price-note')).toBeLessThan(demo);
  expect(await top('.cta-row .btn')).toBeLessThan(demo);
});

test('N1 switching the demo language does not move the page or overflow', async ({ page }) => {
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    // Position in the document, not in the viewport: clicking scrolls the page.
    const docTop = () => page.evaluate(() => document.getElementById('benefits-title')!.getBoundingClientRect().top + window.scrollY);
    const before = await docTop();
    for (const name of ['Español', 'Français']) {
      await page.getByRole('button', { name: `Show the demo in ${name}` }).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      expect(await docTop()).toBe(before);
    }
    await page.getByRole('button', { name: 'Show the demo in English' }).click();
  }
});

test('N6 reduced motion: no smooth scrolling and no transitions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('.btn')!).transitionDuration)).toBe('0s');
});

test('N7 the demo image is a small local file with reserved space', async ({ page, request }) => {
  const img = page.locator('#demo img');
  await expect(img).toHaveAttribute('width', '360');
  await expect(img).toHaveAttribute('height', '270');
  expect(await img.getAttribute('alt')).toBeTruthy();
  const response = await request.get('./product.webp');
  expect(response.status()).toBe(200);
  expect((await response.body()).length).toBeLessThan(20_000);
});

test('R13 every call to action leads to the one signup form', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const hrefs = await page.locator('a.btn, a.toplink, a.skip').evaluateAll((els) => els.map((el) => el.getAttribute('href')));
  expect(hrefs).toEqual(['#signup', '#signup', '#signup']);
  // Every link on the page stays on the page.
  const all = await page.locator('a').evaluateAll((els) => els.map((el) => el.getAttribute('href')!));
  for (const href of all) {
    expect(href).toMatch(/^#/);
    await expect(page.locator(href)).toHaveCount(1);
  }
});

test('R14 how it works: three steps that end on Friday', async ({ page }) => {
  const steps = page.locator('#how .step');
  await expect(steps).toHaveCount(3);
  await expect(steps.last().locator('.day')).toHaveText('Friday');
  for (const step of await steps.all()) await expect(step.locator('h3')).not.toBeEmpty();
});

test('R15 all 30 languages are listed, each marked with its language', async ({ page }) => {
  const chips = page.locator('.tongues li');
  await expect(chips).toHaveCount(30);
  const codes = await chips.evaluateAll((els) => els.map((el) => el.getAttribute('lang')));
  expect(new Set(codes).size).toBe(30);
  await expect(page.locator('.tongues li[lang="ar"]')).toHaveAttribute('dir', 'rtl');
});

test('R16 the only numbers cited come with a named source', async ({ page }) => {
  await expect(page.locator('.stat-n')).toHaveText(['76%', '40%']);
  await expect(page.locator('#proof-source')).toContainText('CSA Research');
  // No testimonials or ratings anywhere: the product is fictional.
  await expect(page.locator('blockquote, [class*="testimonial"], [class*="rating"]')).toHaveCount(0);
});

test('R17 questions open and close with the keyboard', async ({ page }) => {
  const items = page.locator('#faq details');
  await expect(items).toHaveCount(5);
  const first = items.first();
  await expect(first.locator('p')).toBeHidden();
  await first.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(first.locator('p')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(first.locator('p')).toBeHidden();
});

test('N3 headings form one outline without skipped levels', async ({ page }) => {
  const levels = await page.locator('h1, h2, h3, h4, h5, h6').evaluateAll((els) => els.map((el) => Number(el.tagName[1])));
  expect(levels[0]).toBe(1);
  for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
});

test('N1 no element is wider than the screen at 320px with every question open', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
  const tooWide = await page.evaluate(() =>
    [...document.querySelectorAll('body *')]
      .filter((el) => el.getBoundingClientRect().right > document.documentElement.clientWidth + 0.5)
      .map((el) => el.tagName + '.' + el.className),
  );
  expect(tooWide).toEqual([]);
});

test('N8 the sticky header never covers a focused field or an anchor target', async ({ page }) => {
  await page.locator('.cta-row .btn').click();
  const header = (await page.locator('.top').boundingBox())!;
  await expect.poll(async () => (await page.locator('#signup').boundingBox())!.y).toBeGreaterThanOrEqual(header.y + header.height - 1);
  await page.getByRole('button', { name: 'Start free trial' }).click();
  const name = (await page.getByLabel('Name').boundingBox())!;
  expect(name.y).toBeGreaterThanOrEqual(header.height);
});
