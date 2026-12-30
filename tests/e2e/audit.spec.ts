import { test, expect, type Page } from '@playwright/test';

async function attachErrorCollectors(page: Page) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const text = msg.text();
      // Ignore third-party Google Maps iframe subresource noise if offline/restricted
      if (!text.includes('maps.google.com') && !text.includes('maps.gstatic.com')) {
        consoleErrors.push(text);
      }
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(String(err));
  });

  return { consoleErrors, pageErrors };
}

async function assertNoHorizontalOverflow(page: Page, contextLabel: string) {
  const dims = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(
    dims.scrollWidth,
    `Horizontal overflow detected (${contextLabel}): scrollWidth=${dims.scrollWidth} > clientWidth=${dims.clientWidth}`
  ).toBeLessThanOrEqual(dims.clientWidth + 1);
}

test.describe('Farmacias Las Flores — Visual, Google Maps & Interactive E2E Audit', () => {
  test('zero console/page errors, zero overflow at desktop & mobile across all 4 tabs in EN & ES, and tropical vine CSS integrity', async ({
    page,
  }) => {
    const { consoleErrors, pageErrors } = await attachErrorCollectors(page);

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });

    // Styled body check (not unstyled transparent)
    const bodyBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bodyBg).not.toBe('rgba(0, 0, 0, 0)');

    // English default + familiar [Brand] brackets + zero internal tech jargon + zero GitHub link
    const bodyTextEn = await page.locator('body').innerText();
    expect(bodyTextEn).toContain('[Claritin]');
    expect(bodyTextEn).toContain('[Tylenol]');
    expect(bodyTextEn).not.toMatch(/\b(Supabase|Postgres|PostgreSQL|Gemini)\b/i);

    const footerHtml = await page.locator('footer').innerHTML();
    expect(footerHtml).not.toMatch(/github\.com|rorshockbtc/i);

    // Tropical vine animation integrity: pathLength="1000" and 1000px dasharray (no LightningCSS 1px bug)
    const vineAudit = await page.evaluate(() => {
      const stems = Array.from(document.querySelectorAll('.vine-stem'));
      const flowers = document.querySelectorAll('.tropical-flower').length;
      const firstStem = stems[0] as SVGPathElement | undefined;
      return {
        stemCount: stems.length,
        flowerCount: flowers,
        pathLengthAttr: firstStem?.getAttribute('pathLength') ?? null,
        strokeDasharray: firstStem ? getComputedStyle(firstStem).strokeDasharray : null,
      };
    });
    expect(vineAudit.stemCount).toBeGreaterThanOrEqual(2);
    expect(vineAudit.flowerCount).toBeGreaterThanOrEqual(3);
    expect(vineAudit.pathLengthAttr).toBe('1000');
    expect(vineAudit.strokeDasharray).toContain('1000');

    // Internal link crawler (zero 404s)
    const internalLinks = await page.evaluate(() => {
      const anchors = Array.from(document.querySelectorAll('a[href^="/"]'));
      return Array.from(new Set(anchors.map((a) => a.getAttribute('href') || '').filter(Boolean)));
    });
    for (const href of internalLinks) {
      const res = await page.request.get(href);
      expect(res.status(), `Internal link ${href} returned ${res.status()}`).toBeLessThan(400);
    }

    // Cycle all 4 tabs at 1440x900 in EN
    const tabs = page.locator('[role="tab"]');
    const tabCount = await tabs.count();
    expect(tabCount).toBe(4);
    for (let i = 0; i < tabCount; i++) {
      await tabs.nth(i).click();
      await page.waitForTimeout(150);
      await assertNoHorizontalOverflow(page, `desktop EN tab ${i}`);
    }

    // Switch to Spanish (ES) and verify full translation & zero overflow across tabs
    await page.getByRole('button', { name: 'ES', exact: true }).click();
    await tabs.nth(0).click();
    await expect(page).toHaveTitle(/Farmacias Las Flores/);
    await expect(page.locator('main h1').first()).toContainText(/Del estante de la botica|puerta/i);
    for (let i = 0; i < tabCount; i++) {
      await tabs.nth(i).click();
      await page.waitForTimeout(150);
      await assertNoHorizontalOverflow(page, `desktop ES tab ${i}`);
    }

    // Switch back to EN and test mobile 390x844 across all 4 tabs
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await page.setViewportSize({ width: 390, height: 844 });
    for (let i = 0; i < tabCount; i++) {
      await tabs.nth(i).click();
      await page.waitForTimeout(150);
      await assertNoHorizontalOverflow(page, `mobile 390x844 tab ${i}`);
    }

    expect(consoleErrors, `Console errors: ${consoleErrors.join('; ')}`).toEqual([]);
    expect(pageErrors, `Page errors: ${pageErrors.join('; ')}`).toEqual([]);
  });

  test('CTA color harmony (color.one-focus #0F766E) and elevated white sticky cart bar', async ({
    page,
  }) => {
    const { consoleErrors, pageErrors } = await attachErrorCollectors(page);

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });

    await expect(page.getByTestId('catalog-eta-badge')).toBeVisible();

    // Add first catalog medicine to cart
    await page.locator('button[aria-label^="Add:"]').first().click();

    const stickyBar = page.getByTestId('sticky-cart-bar');
    const stickyCta = page.getByTestId('sticky-cart-cta');
    await expect(stickyBar).toBeVisible();
    await expect(stickyCta).toBeVisible();

    // Verify sticky bar is elevated white (not dark espresso brown rgb(43, 33, 28))
    // Resolve CSS color (including Tailwind v4 oklab color-mix) to RGB via 1x1 canvas
    const barRgb = await stickyBar.evaluate((el) => {
      const bg = getComputedStyle(el).backgroundColor;
      const canvas = document.createElement('canvas');
      canvas.width = 1;
      canvas.height = 1;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      return { bg, r, g, b };
    });
    expect(barRgb.r, `Expected elevated white sticky bar, got ${barRgb.bg}`).toBeGreaterThan(240);
    expect(barRgb.g, `Expected elevated white sticky bar, got ${barRgb.bg}`).toBeGreaterThan(240);
    expect(barRgb.b, `Expected elevated white sticky bar, got ${barRgb.bg}`).toBeGreaterThan(240);

    // Verify primary sticky CTA uses colonial turquoise #0F766E = rgb(15, 118, 110)
    const ctaBg = await stickyCta.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(ctaBg).toBe('rgb(15, 118, 110)');

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('Google Maps integration: pin picker, live Google Map iframe embed, and official api=1 deep links', async ({
    page,
  }) => {
    const { consoleErrors, pageErrors } = await attachErrorCollectors(page);

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });

    // Open catalog Pin & Roadside Landmark drawer
    await page.getByTestId('catalog-pin-toggle-btn').click();
    const pickerSvg = page.getByTestId('catalog-map-picker-svg');
    await expect(pickerSvg).toBeVisible();

    // Drop a GPS pin by clicking inside the picker SVG
    const box = await pickerSvg.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.click(box!.x + box!.width * 0.42, box!.y + box!.height * 0.48);

    // Fill roadside landmark note
    const landmarkInput = page.getByTestId('catalog-landmark-input');
    await landmarkInput.fill('Km 84 road to Juayúa, green tin gate next to mango tree');

    // Verify official Google Maps URLs v1 external link
    const catalogExtHref = await page.getByTestId('catalog-map-external-link').getAttribute('href');
    expect(catalogExtHref).toMatch(/^https:\/\/www\.google\.com\/maps\/(dir|search)\/\?api=1&/);

    // Switch to Live Google Map embed mode and verify real Google Maps iframe
    await page.getByTestId('catalog-map-mode-google').click();
    const catalogIframe = page.getByTestId('catalog-map-google-iframe');
    await expect(catalogIframe).toBeVisible();
    const iframeSrc = await catalogIframe.getAttribute('src');
    expect(iframeSrc).toMatch(/^https:\/\/(maps\.google\.com\/maps\?|www\.google\.com\/maps\/embed\/v1\/)/);

    // Switch to Diego · Network tab and verify unified GoogleMapSurface there too
    await page.locator('[role="tab"]').nth(2).click();
    await expect(page.getByTestId('network-map-surface')).toBeVisible();
    const netExtHref = await page.getByTestId('network-map-external-link').getAttribute('href');
    expect(netExtHref).toMatch(/^https:\/\/www\.google\.com\/maps\/(dir|search)\/\?api=1&/);

    await page.getByTestId('network-map-mode-google').click();
    await expect(page.getByTestId('network-map-google-iframe')).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('native <dialog> modals pass top-layer geometry and hover stability checks', async ({
    page,
  }) => {
    const { consoleErrors, pageErrors } = await attachErrorCollectors(page);

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });

    const verifyDialogStability = async (label: string) => {
      const dialog = page.locator('dialog[open]');
      await expect(dialog, `${label} dialog should be open`).toBeVisible();
      const boxBefore = await dialog.boundingBox();
      expect(boxBefore, `${label} dialog boundingBox missing`).not.toBeNull();
      expect(boxBefore!.width, `${label} width < 320`).toBeGreaterThanOrEqual(320);
      expect(boxBefore!.height, `${label} height < 300`).toBeGreaterThanOrEqual(300);

      // Sweep mouse across viewport/trigger region to catch hover-flicker or transform-ancestor traps
      await page.mouse.move(120, 140);
      await page.mouse.move(720, 320);
      await page.waitForTimeout(120);

      const boxAfter = await dialog.boundingBox();
      expect(boxAfter).not.toBeNull();
      expect(Math.abs(boxAfter!.y - boxBefore!.y), `${label} shifted vertically on hover`).toBeLessThan(2);
      expect(Math.abs(boxAfter!.width - boxBefore!.width)).toBeLessThan(2);
    };

    // 1. CheckoutDialog (with saved landmark note synced from catalog)
    await page.getByTestId('catalog-pin-toggle-btn').click();
    await page.getByTestId('catalog-landmark-input').fill('Roadside bus stop Km 82');
    await page.locator('button[aria-label^="Add:"]').first().click();
    await page.getByTestId('sticky-cart-cta').click();

    await verifyDialogStability('CheckoutDialog');
    await expect(page.getByTestId('checkout-eta-badge')).toBeVisible();
    await expect(page.getByTestId('checkout-landmark-input')).toHaveValue('Roadside bus stop Km 82');
    await page.locator('dialog[open] button[aria-label="Close dialog"]').click();
    await expect(page.locator('dialog[open]')).toHaveCount(0);

    // 2. SpecialOrderDialog (with embedded GoogleMapSurface)
    await page.getByRole('button', { name: /Request it/i }).click();
    await verifyDialogStability('SpecialOrderDialog');
    await expect(page.getByTestId('special-map-surface')).toBeVisible();
    await page.locator('dialog[open] button[aria-label="Close dialog"]').click();
    await expect(page.locator('dialog[open]')).toHaveCount(0);

    // 3. WhatsAppPdfDialog
    await page.getByRole('button', { name: /PDF Catalog/i }).click();
    await verifyDialogStability('WhatsAppPdfDialog');
    await page.locator('dialog[open] button[aria-label="Close dialog"]').click();
    await expect(page.locator('dialog[open]')).toHaveCount(0);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
