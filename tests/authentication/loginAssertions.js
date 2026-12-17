import { expect } from '@playwright/test';
import { getCredentials } from '../config/credentials.js';

export async function verifyInvalidPassword(page, role) {

    // Retrieve registered account credentials
    const { email, password } = getCredentials(role);

    // Generate an incorrect password
    const invalidPassword = `${password}_INVALID`;

    // Retrieve application URL
    const baseURL = process.env.PMS_BASE_URL;

    // Open login page
    await page.goto(`${baseURL}/login`);

    // Define locators
    const emailInput = page.locator('#email');
    const passwordInput = page.locator('#password');

    const signInButton = page.getByRole('button', {
        name: 'Sign In',
        exact: true
    });

    // Enter valid email and incorrect password
    await emailInput.fill(email);
    await passwordInput.fill(invalidPassword);

    // Listen for the authentication API response
    const responsePromise = page.waitForResponse(response =>
        new URL(response.url()).pathname === '/api/v1/login' &&
        response.request().method() === 'POST'
    );

    // Submit login request
    await signInButton.click();

    // Wait for the backend response
    const response = await responsePromise;

    // Verify that the backend rejects invalid credentials
    expect(response.status()).toBe(401);

    // Verify that the login form remains visible
    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
    await expect(signInButton).toBeVisible();

}
