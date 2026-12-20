import { test, expect } from './my-expect';;
import path from 'path';
import { pathToFileURL } from 'url';


const SHOPFLOW_URL = pathToFileURL(path.join(__dirname, 'shopflow.html')).href;

test.beforeEach(async ({ page }) => {
  await page.goto(SHOPFLOW_URL);
});
test('add wireless headphones to the cart', async ({ page }) => {
  const product = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { name: 'Wireless Headphones' }) });
    const cart = page.getByRole('region', { name: 'Shopping Cart' });
    await product.getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.getByRole('link', { name: 'cart (1)' })).toBeVisible();
    await expect(cart.getByRole('listitem')).toHaveText(['Wireless Headphones']);
});
test('polling for the cart count to update', async ({ page }) => {
    const product = (name: any) => 
        page.getByRole('listitem').filter({ has: page.getByRole('heading', { name }) });
    await product('wireless headphones').getByRole('button', { name : ' add to cart' }).click();
    await expect(page).toHaveCartCount(1, { timeout: 2000 });
    await product('mechanical keyboard').getByRole('button', { name: 'add to cart' }).click();
    await expect(page).toHaveCartCount(2, { timeout: 2000 });
})