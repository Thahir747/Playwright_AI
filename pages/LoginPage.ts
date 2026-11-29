import { Locator, Page } from '@playwright/test';

export class LoginPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly emailInput: Locator;
    private readonly passwordInput: Locator;
    private readonly loginButton: Locator;
    private readonly warningMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'Returning Customer', exact: true });
        this.emailInput = page.getByPlaceholder('E-Mail Address');
        this.passwordInput = page.getByPlaceholder('Password', { exact: true });
        this.loginButton = page.getByRole('button', { name: 'Login', exact: true });
        this.warningMessage = page.getByText('Warning: No match for E-Mail Address and/or Password.', { exact: true });
    }

    /**
     * Checks that the login page is displayed.
     * @returns Promise<boolean> - true if the login heading is visible
     */
    async isLoginPageExists(): Promise<boolean> {
        return await this.heading.isVisible();
    }

    /**
     * Logs in with customer credentials.
     * @param email - Customer email address
     * @param password - Customer password
     */
    async login(email: string, password: string): Promise<void> {
        try {
            await this.emailInput.fill(email);
            await this.passwordInput.fill(password);
            await this.loginButton.click();
            await this.page.waitForURL(/route=account\/account/);
        } catch (error) {
            console.log('Customer login failed.');
            throw error;
        }
    }

    /**
     * Attempts login and does not wait for account navigation.
     * @param email - Email or blank email value
     * @param password - Password or blank password value
     */
    async submitLogin(email: string, password: string): Promise<void> {
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    }

    /**
     * Checks the invalid-login warning.
     * @returns Promise<boolean> - true if the login warning is visible
     */
    async isInvalidLoginWarningVisible(): Promise<boolean> {
        return await this.warningMessage.isVisible();
    }
}
