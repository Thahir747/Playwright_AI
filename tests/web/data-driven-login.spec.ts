/**
 * Test Case: Data-Driven Login Flow
 *
 * Tags: @datadriven @master @sanity @regression @web
 */
import { test, expect } from '../../fixtures/pageFixtures';
import { DataProvider } from '../../utils/DataReader';
import * as path from 'path';

type LoginRow = {
    testName?: string;
    TestName?: string;
    emaill?: string;
    email?: string;
    passwordd?: string;
    password?: string;
    validityy?: string;
    expected?: string;
};

const dataPath = path.resolve(process.cwd(), 'testdata', 'opencart_logindata.json');
const loginRows = DataProvider.readJson(dataPath) as LoginRow[];

for (const row of loginRows) {
    const email = (row.email ?? row.emaill ?? '').trim();
    const password = (row.password ?? row.passwordd ?? '').trim();
    const expected = (row.expected ?? row.validityy ?? '').trim().toLowerCase();
    const testName = row.testName ?? row.TestName
        ?? (email ? `Login as ${email}` : 'Login with blank credentials');

    test(`${testName} @datadriven @master @sanity @regression @web`, async ({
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

        await test.step('2) Submit the external-file credentials', async () => {
            if (expected === 'valid' || expected === 'success') {
                await loginPage.login(email, password);
            } else {
                await loginPage.submitLogin(email, password);
            }
        });

        await test.step('3) Verify result by expected status', async () => {
            if (expected === 'valid' || expected === 'success') {
                expect(await accountPage.isMyAccountPageExists()).toBeTruthy();
            } else if (expected === 'invalid' || expected === 'failure') {
                expect(await loginPage.isInvalidLoginWarningVisible()).toBeTruthy();
                expect(await accountPage.isMyAccountPageExists()).toBeFalsy();
            } else {
                throw new Error(`Unsupported expected value: ${expected}`);
            }
        });
    });
}
