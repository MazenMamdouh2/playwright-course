import { test, expect } from '@playwright/test';
import path from 'path';
import { pathToFileURL } from 'url';

const SHOPFLOW_URL = pathToFileURL(path.join(__dirname, 'shopflow.html')).href;

test.beforeEach(async ({ page }) => {
  await page.goto(SHOPFLOW_URL);
});

// زرار Flash sale بيتحرك أول ثانية، و Apply coupon مقفول 1.5 ثانية،
// و Load recommendations بيحمّل بعد 1.5 ثانية. كل ده من غير ولا waitForTimeout.

// ---------- تمرين 1: click بيستنى الزرار يثبت (stable) ----------
test('1. click waits until the button stops moving', async ({ page }) => {
  await page.getByRole('button', { name: 'Flash sale' }).click();
  await expect(page.getByRole('alert')).toHaveText('Flash sale joined');
});

// ---------- تمرين 2: click بيستنى الزرار يتفعّل (enabled) ----------
test('2. click waits until the button is enabled', async ({ page }) => {
  await page.getByRole('button', { name: 'Apply coupon' }).click();
  await expect(page.getByText('Coupon SAVE10 applied')).toBeVisible();
});

// ---------- تمرين 3: isEnabled() مبيستناش، toBeEnabled() بيستنى ----------
test('3. isEnabled() reads once, toBeEnabled() retries', async ({ page }) => {
  const coupon = page.getByRole('button', { name: 'Apply coupon' });

  expect(await coupon.isEnabled()).toBe(false); // لقطة لحظية: لسه مقفول
  await expect(coupon).toBeEnabled();           // بيستنى لحد ما يتفعّل
});

// ---------- تمرين 4: الـ locator كسول (lazy) ----------
test('4. a locator is re-evaluated every time it is used', async ({ page }) => {
  const items = page.getByRole('list', { name: 'Recommendations' }).getByRole('listitem');

  await expect(items).toHaveCount(0); // لسه مفيش حاجة
  await page.getByRole('button', { name: 'Load recommendations' }).click();
  await expect(items).toHaveCount(3); // نفس الـ locator، بس بيتقيّم من جديد
});

// ---------- تمرين 5: count() مرة واحدة، toHaveCount() بيعمل retry ----------
test('5. count() takes a snapshot, toHaveCount() retries', async ({ page }) => {
  const items = page.getByRole('list', { name: 'Recommendations' }).getByRole('listitem');
  await page.getByRole('button', { name: 'Load recommendations' }).click();

  expect(await items.count()).toBe(0); // بعد الضغط بلحظة: لسه بيحمّل
  await expect(items).toHaveCount(3);
});

// ---------- تمرين 6: waitFor() لحالة معينة ----------
test('6. waitFor() on visible then hidden', async ({ page }) => {
  await page.getByRole('button', { name: 'Load recommendations' }).click();

  const loading = page.getByText('Loading recommendations...');
  await loading.waitFor({ state: 'visible' });
  await loading.waitFor({ state: 'hidden' });

  await expect(page.getByRole('heading', { name: 'Webcam', level: 4 })).toBeVisible();
});

// ---------- تمرين 7: الـ timeout على مستوى الـ assertion ----------
test('7. per-assertion timeout', async ({ page }) => {
  const items = page.getByRole('list', { name: 'Recommendations' }).getByRole('listitem');
  await page.getByRole('button', { name: 'Load recommendations' }).click();

  // 300ms مش كفاية (التحميل 1.5 ثانية) فلازم يفشل
  let failed = false;
  try {
    await expect(items).toHaveCount(3, { timeout: 300 });
  } catch {
    failed = true;
  }
  expect(failed).toBe(true);

  // وبعدين نديله وقت كفاية
  await expect(items).toHaveCount(3, { timeout: 10_000 });
});

// ---------- تمرين 8: expect.poll: retry لقيمة من أي حاجة ----------
test('8. expect.poll retries any async value', async ({ page }) => {
  const items = page.getByRole('list', { name: 'Recommendations' }).getByRole('listitem');
  await page.getByRole('button', { name: 'Load recommendations' }).click();

  await expect
    .poll(async () => items.count(), {
      message: 'recommendations should load',
      timeout: 5_000,
      intervals: [100, 250, 500],
    })
    .toBe(3);
});

// ---------- تمرين 9: toPass: retry لبلوك كامل ----------
test('9. toPass retries a whole block', async ({ page }) => {
  const items = page.getByRole('list', { name: 'Recommendations' }).getByRole('listitem');
  await page.getByRole('button', { name: 'Load recommendations' }).click();

  await expect(async () => {
    const texts = await items.allTextContents();
    expect(texts).toHaveLength(3);
    expect(texts[0]).toContain('Laptop Stand');
  }).toPass({ timeout: 5_000 });
});

// ---------- تمرين 10: soft assertions + رسالة مخصصة ----------
test('10. soft assertions and custom messages', async ({ page }) => {
  await expect.soft(page.getByRole('heading', { name: 'ShopFlow' }), 'Logo heading should show').toBeVisible();
  await expect.soft(page.getByRole('link', { name: /^Cart/ }), 'Cart link should show 0').toHaveText('Cart (0)');

  await page.getByRole('button', { name: 'Flash sale' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByRole('alert')).toBeHidden(); // بيختفي لوحده بعد ثانيتين
});

// ---------- تمرين 11: expect.configure ----------
test('11. a slower expect for slow pages', async ({ page }) => {
  const slowExpect = expect.configure({ timeout: 10_000 });
  await page.getByRole('button', { name: 'Load recommendations' }).click();

  await slowExpect(page.getByRole('list', { name: 'Recommendations' }).getByRole('listitem')).toHaveCount(3);
});
