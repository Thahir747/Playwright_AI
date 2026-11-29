/**
 * Test Case: Logout Flow
 *
 * Tags: @master @sanity @regression @web
 */
import { test, expect } from '../../fixtures/pageFixtures';
import { DataProvider } from '../../utils/DataReader';
import * as path from 'path';

test.setTimeout(60_000);

test('Logout Flow @master @sanity @regression @web', async ({
    accountPage,
    homePage,
    loginPage,
}) => {
    const dataPath = path.resolve(process.cwd(), 'testdata', 'opencart_logindata.json');
    const rows = DataProvider.readJson(dataPath) as Array<{
        emaill?: string;
        email?: string;
        passwordd?: string;
        password?: string;
        validityy?: string;
        expected?: string;
    }>;
    const validRow = rows.find(row =>
        (row.validityy ?? row.expected ?? '').toLowerCase() === 'valid'
        || (row.validityy ?? row.expected ?? '').toLowerCase() === 'success');
    const email = (validRow?.email ?? validRow?.emaill ?? '').trim();
    const password = (validRow?.password ?? validRow?.passwordd ?? '').trim();

    if (!email || !password) {
        throw new Error('A valid email and password row must exist in opencart_logindata.json.');
    }

    await test.step('1) Log in', async () => {
        await homePage.openMyAccountMenu();
        await homePage.clickLogin();
        await loginPage.login(email, password);
        expect(await accountPage.isMyAccountPageExists()).toBeTruthy();
    });

    await test.step('2) Log out', async () => {
        const logoutPage = await accountPage.clickLogout();
        expect(await logoutPage.isLogoutPageExists()).toBeTruthy();
        await logoutPage.continueToHomePage();
    });

    await test.step('3) Verify logged-out state', async () => {
        expect(await homePage.isHomePageExists()).toBeTruthy();
        await homePage.openMyAccountMenu();
        expect(await homePage.isLoginLinkVisible()).toBeTruthy();
    });
});
