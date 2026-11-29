/**
 * Test Case: Add Product to Cart
 *
 * Tags: @master @sanity @regression @web
 */
import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

test.setTimeout(60_000);

test('Add Product to Cart @master @sanity @regression @web', async ({
    cartPage,
    homePage,
    productPage,
    searchResultsPage,
}) => {
    const product = Helper.getProductDetails();

    await test.step('1) Search for the known product', async () => {
        expect(await homePage.isHomePageExists()).toBeTruthy();
        await homePage.searchForProduct(product.productName);
        expect(await searchResultsPage.isProductVisible(product.productName)).toBeTruthy();
    });

    await test.step('2) Open product details and add to cart', async () => {
        await searchResultsPage.openProduct(product.productName);
        expect(await productPage.isProductPageExists()).toBeTruthy();
        await productPage.addToCart(product.productQuantity);
        await productPage.openShoppingCartFromConfirmation();
    });

    await test.step('3) Verify the cart product and quantity', async () => {
        expect(await cartPage.isCartPageExists()).toBeTruthy();
        expect(await cartPage.isProductInCart(product.productName)).toBeTruthy();
        expect(await cartPage.getProductQuantity(product.productName)).toBe(product.productQuantity);
    });
});
