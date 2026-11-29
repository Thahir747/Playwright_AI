import { Locator, Page } from '@playwright/test';

export class LogoutPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly continueButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'Account Logout', exact: true });
        this.continueButton = page.getByRole('link', { name: 'Continue', exact: true });
    }

    /**
     * Checks that the logout confirmation page is displayed.
     * @returns Promise<boolean> - true if the logout heading is visible
     */
    async isLogoutPageExists(): Promise<boolean> {
        return await this.heading.isVisible();
    }

    /**
     * Returns to the home page after logout.
     */
    async continueToHomePage(): Promise<void> {
        await this.continueButton.click();
        await this.page.waitForURL(/route=common\/home/);
    }
}
