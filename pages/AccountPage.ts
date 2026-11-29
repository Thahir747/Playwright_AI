import { Locator, Page } from '@playwright/test';
import { LogoutPage } from './LogoutPage';

export class AccountPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly myAccountLink: Locator;
    private readonly logoutLink: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.locator('#content').getByRole('heading', { name: 'My Account', exact: true });
        this.myAccountLink = page.getByRole('link', { name: /My Account/ }).first();
        this.logoutLink = page.locator('#top-links').getByRole('link', { name: 'Logout', exact: true });
    }

    /**
     * Checks that the authenticated account page is displayed.
     * @returns Promise<boolean> - true if the account heading is visible
     */
    async isMyAccountPageExists(): Promise<boolean> {
        return await this.heading.isVisible();
    }

    /**
     * Checks whether authenticated account navigation is available.
     * @returns Promise<boolean> - true if account navigation is available
     */
    async isAuthenticatedAccountNavigationAvailable(): Promise<boolean> {
        await this.myAccountLink.click();
        return await this.page.getByRole('link', { name: 'Logout', exact: true }).first().isVisible();
    }

    /**
     * Logs out the current customer.
     * @returns Promise<LogoutPage> - Logout confirmation page object
     */
    async clickLogout(): Promise<LogoutPage> {
        await this.myAccountLink.click();
        await this.logoutLink.click();
        await this.page.waitForURL(/route=account\/logout/);
        return new LogoutPage(this.page);
    }
}
