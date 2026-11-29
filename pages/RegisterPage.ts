import { Locator, Page } from '@playwright/test';

export class RegisterPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly firstNameInput: Locator;
    private readonly lastNameInput: Locator;
    private readonly emailInput: Locator;
    private readonly telephoneInput: Locator;
    private readonly passwordInput: Locator;
    private readonly passwordConfirmInput: Locator;
    private readonly privacyPolicyCheckbox: Locator;
    private readonly continueButton: Locator;
    private readonly successHeading: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'Register Account', exact: true });
        this.firstNameInput = page.getByPlaceholder('First Name');
        this.lastNameInput = page.getByPlaceholder('Last Name');
        this.emailInput = page.getByPlaceholder('E-Mail');
        this.telephoneInput = page.getByPlaceholder('Telephone');
        this.passwordInput = page.getByPlaceholder('Password', { exact: true });
        this.passwordConfirmInput = page.getByPlaceholder('Password Confirm');
        this.privacyPolicyCheckbox = page.getByRole('checkbox');
        this.continueButton = page.getByRole('button', { name: 'Continue', exact: true });
        this.successHeading = page.getByRole('heading', { name: 'Your Account Has Been Created!', exact: true });
    }

    /**
     * Checks that the registration page is displayed.
     * @returns Promise<boolean> - true if the registration heading is visible
     */
    async isRegisterPageExists(): Promise<boolean> {
        return await this.heading.isVisible();
    }

    /**
     * Registers a customer and submits the form.
     * @param customer - Customer registration details
     */
    async completeRegistration(customer: {
        firstName: string;
        lastName: string;
        email: string;
        telephone: string;
        password: string;
    }): Promise<void> {
        try {
            await this.firstNameInput.fill(customer.firstName);
            await this.lastNameInput.fill(customer.lastName);
            await this.emailInput.fill(customer.email);
            await this.telephoneInput.fill(customer.telephone);
            await this.passwordInput.fill(customer.password);
            await this.passwordConfirmInput.fill(customer.password);
            await this.privacyPolicyCheckbox.check();
            await this.continueButton.click();
            await this.page.waitForURL(/route=account\/success/);
        } catch (error) {
            console.log('Customer registration form submission failed.');
            throw error;
        }
    }

    /**
     * Checks that registration succeeded.
     * @returns Promise<boolean> - true if the account-created confirmation is visible
     */
    async isRegistrationSuccessful(): Promise<boolean> {
        return await this.successHeading.isVisible();
    }
}
