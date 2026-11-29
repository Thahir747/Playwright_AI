import { Locator, Page } from '@playwright/test';

export class SearchResultsPage {
    private readonly page: Page;

    // Locators
    private readonly resultsHeading: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.resultsHeading = page.getByRole('heading', { name: 'Products meeting the search criteria', exact: true });
    }

    /**
     * Checks that a product appears in the search results.
     * @param productName - Product name to find
     * @returns Promise<boolean> - true if the matching result is visible
     */
    async isProductVisible(productName: string): Promise<boolean> {
        const productHeading = this.page.getByRole('heading', { name: productName, exact: true });
        return await this.resultsHeading.isVisible() && await productHeading.isVisible();
    }

    /**
     * Opens a product from the search results.
     * @param productName - Product name to open
     */
    async openProduct(productName: string): Promise<void> {
        await this.page.getByRole('heading', { name: productName, exact: true })
            .getByRole('link', { name: productName, exact: true })
            .click();
        await this.page.waitForURL(/route=product\/product/);
    }
}
