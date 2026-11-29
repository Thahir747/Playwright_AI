/**
 * Test Case: Invalid Login Flow
 *
 * Tags: @master @sanity @regression @web
 */
import { test, expect } from '../../fixtures/pageFixtures';

test.setTimeout(60_000);

test('Invalid Login Flow @master @sanity @regression @web', async ({
    accountPage,
    homePage,
    loginPage,
}) => {
    await test.step('1) Open the login page', async () => {
        expect(await homePage.isHomePageExists()).toBeTruthy();
        await homePage.openMyAccountMenu();
        await homePage.clickLogin();
        expect(await loginPage.isLoginPageExists()).toBeTruthy();
    });

    await test.step('2) Submit invalid credentials', async () => {
        await loginPage.submitLogin(`invalid.${Date.now()}@example.com`, 'invalid-password');
    });

    await test.step('3) Verify authentication failure', async () => {
        expect(await loginPage.isInvalidLoginWarningVisible()).toBeTruthy();
        expect(await accountPage.isMyAccountPageExists()).toBeFalsy();
    });
});
