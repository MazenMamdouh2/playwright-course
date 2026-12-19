import path from 'path';
import { pathToFileURL } from 'url';
import { test, expect } from './my-expect'; // مش من @playwright/test

const SHOPFLOW_URL = pathToFileURL(path.join(__dirname, 'shopflow.html')).href;

test.beforeEach(async ({ page }) => {
  await page.goto(SHOPFLOW_URL);
});

const product = (page: import('@playwright/test').Page, name: string) =>
  page.getByRole('listitem').filter({ has: page.getByRole('heading', { name }) });

// ---------- تمرين 1: matcher على الـ page ----------
test('1. toHaveCartCount (positive and .not)', async ({ page }) => {
  await expect(page).toHaveCartCount(0);

  await product(page, 'Wireless Headphones').getByRole('button', { name: 'Add to cart' }).click();
  await product(page, 'Mechanical Keyboard').getByRole('button', { name: 'Add to cart' }).click();

  await expect(page).toHaveCartCount(2);
  await expect(page).not.toHaveCartCount(0);
});

// ---------- تمرين 2: matcher على الـ locator ----------
test('2. toBeInStock', async ({ page }) => {
  await expect(product(page, 'Wireless Headphones')).toBeInStock();
  await expect(product(page, 'USB-C Cable')).not.toBeInStock();
});

// ---------- تمرين 3: الـ matcher بيعمل retry زي الـ built-in ----------
test('3. custom matcher retries until the cart updates', async ({ page }) => {
  await product(page, 'Wireless Headphones').getByRole('button', { name: 'Add to cart' }).click();
  await expect(page).toHaveCartCount(1, { timeout: 2_000 });
});
