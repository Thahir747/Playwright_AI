import { Locator, Page } from '@playwright/test';

export class HomePage {
    private readonly page: Page;

    // Locators
    private readonly myAccountLink: Locator;
    private readonly searchInput: Locator;
    private readonly featuredHeading: Locator;
    private readonly shoppingCartLink: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.myAccountLink = page.getByRole('link', { name: /My Account/ }).first();
        this.searchInput = page.getByRole('textbox', { name: 'Search' });
        this.featuredHeading = page.getByRole('heading', { name: 'Featured', exact: true });
        this.shoppingCartLink = page.getByRole('link', { name: /Shopping Cart/ }).first();
    }

    /**
     * Checks that the home page is displayed.
     * @returns Promise<boolean> - true if the featured products are displayed
     */
    async isHomePageExists(): Promise<boolean> {
        return await this.featuredHeading.isVisible();
    }

    /**
     * Opens the My Account menu.
     */
    async openMyAccountMenu(): Promise<void> {
        await this.myAccountLink.click();
    }

    /**
     * Checks whether Login is available after logout.
     * @returns Promise<boolean> - true if Login is visible in the My Account menu
     */
    async isLoginLinkVisible(): Promise<boolean> {
        return await this.page.getByRole('link', { name: 'Login', exact: true }).isVisible();
    }

    /**
     * Opens the registration page from the My Account menu.
     */
    async clickRegister(): Promise<void> {
        await this.page.getByRole('link', { name: 'Register', exact: true }).click();
        await this.page.waitForURL(/route=account\/register/);
    }

    /**
     * Opens the login page from the My Account menu.
     */
    async clickLogin(): Promise<void> {
        await this.page.getByRole('link', { name: 'Login', exact: true }).click();
        await this.page.waitForURL(/route=account\/login/);
    }

    /**
     * Searches for a product by name.
     * @param productName - Product name to search for
     */
    async searchForProduct(productName: string): Promise<void> {
        await this.searchInput.fill(productName);
        await this.page.locator('#search button').click();
        await this.page.waitForURL(/route=product\/search/);
    }

    /**
     * Opens the shopping cart.
     */
    async openShoppingCart(): Promise<void> {
        await this.shoppingCartLink.click();
        await this.page.waitForURL(/route=checkout\/cart/);
    }
}
