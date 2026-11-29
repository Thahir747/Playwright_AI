/**
 * Test Case: Product Search Flow
 *
 * Tags: @master @sanity @regression @web
 */
import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

test.setTimeout(60_000);

test('Product Search Flow @master @sanity @regression @web', async ({
    homePage,
    searchResultsPage,
}) => {
    const product = Helper.getProductDetails();

    await test.step('1) Open the application', async () => {
        expect(await homePage.isHomePageExists()).toBeTruthy();
    });

    await test.step('2) Search for a known product', async () => {
        await homePage.searchForProduct(product.productName);
    });

    await test.step('3) Verify the product search result', async () => {
        expect(await searchResultsPage.isProductVisible(product.productName)).toBeTruthy();
    });
});
