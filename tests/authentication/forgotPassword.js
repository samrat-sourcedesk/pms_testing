import { expect } from '@playwright/test';
import '../config/credentials.js';

export async function verifyForgotPassword(page, role) {

    // Retrieve registered email
    const email = process.env[`${role.trim().toUpperCase()}_EMAIL`];

    const baseURL = process.env.PMS_BASE_URL;

    // Validate environment variables
    if (!email) {
        throw new Error(`Email not configured for role: ${role}`);
    }

    if (!baseURL) {
        throw new Error('PMS_BASE_URL is not configured');
    }

    // Open login page
    await page.goto(`${baseURL}/login`);

    // Click Forgot Password
    await page.getByText(/forgot password/i).click();

    // Locate email field
    const emailInput = page.locator('input[type="email"]');

    await expect(emailInput).toBeVisible();

    // Enter registered email
    await emailInput.fill(email);

    // Locate reset button
    const resetButton = page.getByRole('button', {
        name: /send reset link|reset password/i
    });

    await expect(resetButton).toBeEnabled();

    // Submit reset request
    await resetButton.click();

    // Verify confirmation message using exact text
    await expect(
        page.getByText('Check Your Email', { exact: true })
    ).toBeVisible();

    // Verify the confirmation title
    await expect(
        page.getByText('Check Your Email', { exact: true })
    ).toBeVisible();

    // Verify the confirmation description
    await expect(
        page.getByText(
            'If an account exists with that email, a password reset link has been sent.',
            { exact: true }
        )
    ).toBeVisible();

    // Verify Back to Login option
    await expect(
        page.getByText('Back to Login', { exact: true })
    ).toBeVisible();

    // Temporary pause for manual verification
    await page.pause();

}
