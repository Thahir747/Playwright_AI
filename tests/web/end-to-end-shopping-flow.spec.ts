/**
 * Test Case: End-to-End Shopping Flow
 *
 * Tags: @master @sanity @regression @web
 *
 * Steps:
 * 1) Register a unique customer and verify account creation.
 * 2) Log out and authenticate with the new credentials.
 * 3) Find MacBook and verify its cart details and total.
 */
import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { Helper } from '../../utils/helper';

test.setTimeout(90_000);

test('End-to-End Shopping Flow @e2e @master @sanity @regression @web', async ({
    accountPage,
    cartPage,
    homePage,
    loginPage,
    productPage,
    registerPage,
    searchResultsPage,
}) => {
    const customer = RandomDataUtil.generateCustomerRegistrationPayload();
    customer.email = customer.email.replace('@', `.${Date.now()}@`);
    const product = Helper.getProductDetails();

    await test.step('1) Open the application', async () => {
        expect(await homePage.isHomePageExists()).toBeTruthy();
    });

    await test.step('2) Register a new customer', async () => {
        await homePage.openMyAccountMenu();
        await homePage.clickRegister();
        expect(await registerPage.isRegisterPageExists()).toBeTruthy();

        await registerPage.completeRegistration(customer);
        expect(await registerPage.isRegistrationSuccessful()).toBeTruthy();
    });

    await test.step('3) Log out', async () => {
        const logoutConfirmation = await accountPage.clickLogout();
        expect(await logoutConfirmation.isLogoutPageExists()).toBeTruthy();
        await logoutConfirmation.continueToHomePage();
    });

    await test.step('4) Log in with the new credentials', async () => {
        await homePage.openMyAccountMenu();
        await homePage.clickLogin();
        expect(await loginPage.isLoginPageExists()).toBeTruthy();

        await loginPage.login(customer.email, customer.password);
        expect(await accountPage.isMyAccountPageExists()).toBeTruthy();
    });

    await test.step('5) Search for the known product', async () => {
        await homePage.searchForProduct(product.productName);
        expect(await searchResultsPage.isProductVisible(product.productName)).toBeTruthy();
    });

    await test.step('6) Open product details and add it to the cart', async () => {
        await searchResultsPage.openProduct(product.productName);
        expect(await productPage.isProductPageExists()).toBeTruthy();
        expect(await productPage.getProductPrice()).toBe(product.totalPrice);

        await productPage.addToCart(product.productQuantity);
        await productPage.openShoppingCartFromConfirmation();
    });

    await test.step('7) Verify the cart product, quantity, price, and total', async () => {
        expect(await cartPage.isCartPageExists()).toBeTruthy();
        expect(await cartPage.isProductInCart(product.productName)).toBeTruthy();
        expect(await cartPage.getProductQuantity(product.productName)).toBe(product.productQuantity);
        expect(await cartPage.getProductUnitPrice(product.productName)).toBe(product.totalPrice);
        expect(await cartPage.getProductLineTotal(product.productName)).toBe(product.totalPrice);
        expect(await cartPage.getCartTotal()).toBe(product.totalPrice);
    });

    console.log('End-to-end shopping flow completed successfully.');
});
