/**
 * Test Case: User Registration Flow
 *
 * Tags: @master @sanity @regression @web
 *
 * Steps:
 * 1) Navigate to the OpenCart registration page.
 * 2) Submit dynamic valid customer data.
 * 3) Verify registration confirmation and account navigation.
 */
import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test.setTimeout(60_000);

test('User Registration Flow @master @sanity @regression @web', async ({
    accountPage,
    homePage,
    registerPage,
}) => {
    const customer = RandomDataUtil.generateCustomerRegistrationPayload();
    customer.email = `registration.${Date.now()}@example.com`;

    await test.step('1) Open the registration page', async () => {
        expect(await homePage.isHomePageExists()).toBeTruthy();
        await homePage.openMyAccountMenu();
        await homePage.clickRegister();
        expect(await registerPage.isRegisterPageExists()).toBeTruthy();
    });

    await test.step('2) Submit dynamic registration data', async () => {
        await registerPage.completeRegistration(customer);
    });

    await test.step('3) Verify registration success', async () => {
        expect(await registerPage.isRegistrationSuccessful()).toBeTruthy();
        expect(await accountPage.isAuthenticatedAccountNavigationAvailable()).toBeTruthy();
    });
});
