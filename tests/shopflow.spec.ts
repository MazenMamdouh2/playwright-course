import { test, expect } from '@playwright/test';
import path from 'path';
import { pathToFileURL } from 'url';

// الموقع ملف HTML محلي في نفس الفولدر
const SHOPFLOW_URL = pathToFileURL(path.join(__dirname, 'shopflow.html')).href;

test.beforeEach(async ({ page }) => {
  await page.goto(SHOPFLOW_URL);
});

// ---------- تمرين 1: heading مع level ----------
test('1. Featured products heading is an h2', async ({ page }) => {
  await expect(
    page.getByRole('heading', { name: 'Featured products', level: 2 })
  ).toBeVisible();
});

// ---------- تمرين 2: scoping بمنتج معين ----------
test('2. add Wireless Headphones to the cart', async ({ page }) => {
  const product = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { name: 'Wireless Headphones' }) });

  await product.getByRole('button', { name: 'Add to cart' }).click();

  await expect(page.getByRole('link', { name: 'Cart (1)' })).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Shopping Cart' }).getByRole('listitem')
  ).toHaveText(['Wireless Headphones']);
});

// ---------- تمرين 3: الـ name بيطابق جزء من النص ----------
test('3. name matches substrings unless exact is used', async ({ page }) => {
  // "Add" موجودة في 3 × "Add to cart" + 3 × "Add to wishlist"
  await expect(page.getByRole('button', { name: 'Add' })).toHaveCount(6);

  // exact: true يضيّق النتيجة لـ "Add to cart" بس
  await expect(
    page.getByRole('button', { name: 'Add to cart', exact: true })
  ).toHaveCount(3);
});

// ---------- تمرين 4: حالة العنصر (disabled) ----------
test('4. disabled states', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Checkout' })).toBeDisabled();

  const usbCable = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { name: 'USB-C Cable' }) });
  await expect(usbCable.getByRole('button', { name: 'Add to cart' })).toBeDisabled();
});

// ---------- تمرين 5: scoping بالـ navigation ----------
test('5. same link twice: scope it with navigation', async ({ page }) => {
  await expect(page.getByRole('link', { name: 'Orders' })).toHaveCount(2); // header + footer

  await expect(
    page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Orders' })
  ).toHaveCount(1);
});

// ---------- تمرين 6: checkbox + searchbox ----------
test('6. filters: checkbox and searchbox', async ({ page }) => {
  await page.getByRole('checkbox', { name: 'In stock only' }).check();
  await expect(page.getByRole('heading', { name: 'USB-C Cable' })).toHaveCount(0);

  await page.getByRole('searchbox', { name: 'Search products' }).fill('keyboard');
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Mechanical Keyboard']);
});

// ---------- تمرين 7: pressed state ----------
test('7. wishlist toggle uses the pressed state', async ({ page }) => {
  const product = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { name: 'Mechanical Keyboard' }) });

  await product.getByRole('button', { name: 'Add to wishlist' }).click();

  await expect(
    product.getByRole('button', { name: 'Add to wishlist', pressed: true })
  ).toBeVisible();
});

// ---------- تمرين 8: dialog ----------
test('8. checkout flow with a dialog', async ({ page }) => {
  await page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { name: 'Wireless Headphones' }) })
    .getByRole('button', { name: 'Add to cart' })
    .click();

  await page.getByRole('button', { name: 'Checkout' }).click();

  const dialog = page.getByRole('dialog', { name: 'Confirm order' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Confirm' }).click();

  await expect(page.getByRole('status')).toHaveText('Order placed successfully');
  await expect(page.getByRole('link', { name: 'Cart (0)' })).toBeVisible();
});

// ---------- تمرين 9: الفخ (div مش button) ----------
test('9. a div is not a button', async ({ page }) => {
  // مفيش role=button للـ div، فـ getByRole مش هيلاقيه
  await expect(page.getByRole('button', { name: 'Buy now' })).toHaveCount(0);

  // البديل: getByText
  await expect(page.getByText('Buy now')).toBeVisible();
});
