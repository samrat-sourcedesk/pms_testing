import { expect, test } from '@playwright/test';
import '../config/credentials.js';

export async function verifyPasswordToggle(page) {

    const baseURL = process.env.PMS_BASE_URL;
    const dummyPassword = 'TestPassword123';

    // Open the login page
    await page.goto(`${baseURL}/login`);

    // Define locators
    const passwordInput = page.locator('#password');

    const toggleButton = page.getByRole('button', {
        name: /show password|hide password/i
    });

    await test.step('Verify default password visibility', async () => {

        await expect(passwordInput).toBeVisible();
        await expect(passwordInput).toHaveAttribute('type', 'password');

        await passwordInput.fill(dummyPassword);

    });

    await test.step('Verify Show Password', async () => {

        await toggleButton.click();

        await expect(passwordInput).toHaveAttribute('type', 'text');
        await expect(passwordInput).toHaveValue(dummyPassword);

    });

    await test.step('Verify Hide Password', async () => {

        await toggleButton.click();

        await expect(passwordInput).toHaveAttribute('type', 'password');
        await expect(passwordInput).toHaveValue(dummyPassword);

    });

}
