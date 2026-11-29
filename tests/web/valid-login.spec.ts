/**
 * Test Case: Valid Login Flow
 *
 * Tags: @master @sanity @regression @web
 */
import { test, expect } from '../../fixtures/pageFixtures';
import dotenv from 'dotenv';

dotenv.config();

test.setTimeout(60_000);

test('Valid Login Flow @master @sanity @regression @web', async ({
    accountPage,
    homePage,
    loginPage,
}) => {
    const email = process.env.APP_EMAIL?.trim();
    const password = process.env.APP_PASSWORD?.trim();

    if (!email || !password) {
        throw new Error('APP_EMAIL and APP_PASSWORD must be configured in .env for the valid login test.');
    }

    await test.step('1) Open the login page', async () => {
        expect(await homePage.isHomePageExists()).toBeTruthy();
        await homePage.openMyAccountMenu();
        await homePage.clickLogin();
        expect(await loginPage.isLoginPageExists()).toBeTruthy();
    });

    await test.step('2) Submit valid credentials', async () => {
        await loginPage.login(email, password);
    });

    await test.step('3) Verify the authenticated account page', async () => {
        expect(await accountPage.isMyAccountPageExists()).toBeTruthy();
        expect(await accountPage.isAuthenticatedAccountNavigationAvailable()).toBeTruthy();
    });
});
