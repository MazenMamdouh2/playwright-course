import { expect as baseExpect, type Locator, type Page } from '@playwright/test';

// بنصدّر test زي ما هو، عشان الـ spec يستورد الاتنين من ملف واحد
export { test } from '@playwright/test';

export const expect = baseExpect.extend({
  // ---------- 1) matcher على الـ Page: عدد المنتجات في السلة ----------
  async toHaveCartCount(page: Page, expected: number, options?: { timeout?: number }) {
    const assertionName = 'toHaveCartCount';
    const cartLink = page.getByRole('link', { name: /^Cart/ });

    let pass: boolean;
    let matcherResult: any;
    try {
      // بنبني على assertion جاهزة عشان ناخد الـ auto-retry مجاناً
      const expectation = this.isNot ? baseExpect(cartLink).not : baseExpect(cartLink);
      await expectation.toHaveText(`Cart (${expected})`, options);
      pass = true;
    } catch (e: any) {
      matcherResult = e.matcherResult;
      pass = false;
    }

    // لما بنستخدم .not لازم نقلب النتيجة
    if (this.isNot) {
      pass = !pass;
    }

    const message = () =>
      this.utils.matcherHint(assertionName, undefined, undefined, { isNot: this.isNot }) +
      '\n\n' +
      `Expected cart count: ${this.isNot ? 'not ' : ''}${this.utils.printExpected(expected)}\n` +
      (matcherResult ? `Received link text: ${this.utils.printReceived(matcherResult.actual)}` : '');

    return { message, pass, name: assertionName, expected, actual: matcherResult?.actual };
  },

  // ---------- 2) matcher على الـ Locator: المنتج متاح في المخزن ----------
  async toBeInStock(locator: Locator, options?: { timeout?: number }) {
    const assertionName = 'toBeInStock';

    let pass: boolean;
    let matcherResult: any;
    try {
      const expectation = this.isNot ? baseExpect(locator).not : baseExpect(locator);
      await expectation.toHaveAttribute('data-instock', 'true', options);
      pass = true;
    } catch (e: any) {
      matcherResult = e.matcherResult;
      pass = false;
    }

    if (this.isNot) {
      pass = !pass;
    }

    const message = () =>
      this.utils.matcherHint(assertionName, undefined, undefined, { isNot: this.isNot }) +
      '\n\n' +
      `Locator: ${locator}\n` +
      `Expected: ${this.isNot ? 'not ' : ''}in stock\n` +
      (matcherResult ? `Received data-instock: ${this.utils.printReceived(matcherResult.actual)}` : '');

    return { message, pass, name: assertionName, expected: 'true', actual: matcherResult?.actual };
  },
});
