import { Locator, Page } from '@playwright/test';

export class ProductPage {
    private readonly page: Page;

    // Locators
    private readonly productHeading: Locator;
    private readonly productPrice: Locator;
    private readonly quantityInput: Locator;
    private readonly addToCartButton: Locator;
    private readonly addedToCartMessage: Locator;
    private readonly shoppingCartConfirmationLink: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.productHeading = page.getByRole('heading', { name: 'MacBook', exact: true, level: 1 });
        this.productPrice = page.getByRole('heading', { name: '$602.00', exact: true, level: 2 });
        this.quantityInput = page.getByRole('textbox', { name: 'Qty' });
        this.addToCartButton = page.getByRole('button', { name: 'Add to Cart', exact: true });
        this.addedToCartMessage = page.getByText('Success: You have added', { exact: false });
        this.shoppingCartConfirmationLink = page.getByRole('link', { name: 'shopping cart', exact: true });
    }

    /**
     * Checks that the product details are displayed.
     * @returns Promise<boolean> - true if the product heading is visible
     */
    async isProductPageExists(): Promise<boolean> {
        return await this.productHeading.isVisible();
    }

    /**
     * Reads the displayed product price.
     * @returns Promise<string> - Product price text
     */
    async getProductPrice(): Promise<string> {
        return await this.productPrice.innerText();
    }

    /**
     * Adds the requested quantity to the cart.
     * @param quantity - Number of products to add
     */
    async addToCart(quantity: string): Promise<void> {
        try {
            await this.quantityInput.fill(quantity);
            await this.addToCartButton.click();
            await this.addedToCartMessage.waitFor({ state: 'visible' });
        } catch (error) {
            console.log('Adding the product to the shopping cart failed.');
            throw error;
        }
    }

    /**
     * Opens the shopping cart from the add-to-cart confirmation.
     */
    async openShoppingCartFromConfirmation(): Promise<void> {
        await this.shoppingCartConfirmationLink.click();
        await this.page.waitForURL(/route=checkout\/cart/);
    }
}
