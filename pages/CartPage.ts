import { Locator, Page } from '@playwright/test';

export class CartPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: /Shopping Cart/ });
    }

    /**
     * Checks that the shopping cart page is displayed.
     * @returns Promise<boolean> - true if the cart heading is visible
     */
    async isCartPageExists(): Promise<boolean> {
        return await this.heading.isVisible();
    }

    /**
     * Checks that a product is present in the cart.
     * @param productName - Product name to find
     * @returns Promise<boolean> - true if the product row is present
     */
    async isProductInCart(productName: string): Promise<boolean> {
        return await this.productRow(productName).isVisible();
    }

    /**
     * Reads the product quantity in the cart.
     * @param productName - Product name to find
     * @returns Promise<string> - Quantity displayed for the product
     */
    async getProductQuantity(productName: string): Promise<string> {
        return await this.productRow(productName).getByRole('textbox').inputValue();
    }

    /**
     * Reads the unit price in the cart.
     * @param productName - Product name to find
     * @returns Promise<string> - Unit price displayed for the product
     */
    async getProductUnitPrice(productName: string): Promise<string> {
        return await this.productRow(productName).getByRole('cell').nth(4).innerText();
    }

    /**
     * Reads the line total in the cart.
     * @param productName - Product name to find
     * @returns Promise<string> - Product line total displayed in the cart
     */
    async getProductLineTotal(productName: string): Promise<string> {
        return await this.productRow(productName).getByRole('cell').nth(5).innerText();
    }

    /**
     * Reads the cart grand total.
     * @returns Promise<string> - Grand total displayed in the cart summary
     */
    async getCartTotal(): Promise<string> {
        return await this.page.getByRole('row')
            .filter({ has: this.page.getByText('Total:', { exact: true }) })
            .getByRole('cell')
            .nth(1)
            .innerText();
    }

    private productRow(productName: string): Locator {
        return this.page.getByRole('row')
            .filter({ has: this.page.getByRole('link', { name: productName, exact: true }) });
    }
}
