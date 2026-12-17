import { expect } from '@playwright/test';
import { getCredentials } from '../config/credentials.js';

// Reusable function to open the login page
async function openLoginPage(page) {

    const baseURL = process.env.PMS_BASE_URL;

    if (!baseURL) {
        throw new Error('PMS_BASE_URL is not configured');
    }

    await page.goto(`${baseURL}/login`);

    return {
        emailInput: page.locator('#email'),
        passwordInput: page.locator('#password'),
        signInButton: page.getByRole('button', {
            name: 'Sign In',
            exact: true
        })
    };
}


// Reusable function to verify backend authentication rejection
async function verifyRejectedLogin(page, email, password) {

    const { emailInput, passwordInput, signInButton } =
        await openLoginPage(page);

    await emailInput.fill(email);
    await passwordInput.fill(password);

    // Capture the login API response
    const [response] = await Promise.all([

        page.waitForResponse(response =>
            new URL(response.url()).pathname === '/api/v1/login' &&
            response.request().method() === 'POST'
        ),

        signInButton.click()

    ]);

    // Verify backend authentication rejection
    expect(response.status()).toBe(401);

    // Verify login interface remains visible
    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
    await expect(signInButton).toBeVisible();

}


// AUTH-005: Incorrect password
export async function verifyInvalidPassword(page, role) {

    const { email, password } = getCredentials(role);

    const invalidPassword =
        password === 'InvalidTestPassword123!'
            ? 'AnotherInvalidPassword456!'
            : 'InvalidTestPassword123!';

    await verifyRejectedLogin(page, email, invalidPassword);

}


// AUTH-006: Unregistered email
export async function verifyUnregisteredEmail(page) {

    await verifyRejectedLogin(
        page,
        'unregistered.qa@example.invalid',
        'TestPassword123!'
    );

}


// AUTH-007 to AUTH-010: Login field validation
export async function verifyLoginFieldValidation(page, scenario) {

    const { emailInput, passwordInput, signInButton } =
        await openLoginPage(page);

    // Enter scenario-specific test data
    await emailInput.fill(scenario.email);
    await passwordInput.fill(scenario.password);

    // Track login API requests
    const loginRequests = [];

    page.on('request', request => {

        if (
            new URL(request.url()).pathname === '/api/v1/login' &&
            request.method() === 'POST'
        ) {
            loginRequests.push(request);
        }

    });

    // Attempt submission if the button is enabled
    if (await signInButton.isEnabled()) {
        await signInButton.click();
    }

    // Verify expected invalid fields
    for (const field of scenario.invalidFields) {

        const input = page.locator(`#${field}`);

        await expect.poll(async () => {

            return await input.evaluate(element =>
                !element.validity.valid ||
                element.getAttribute('aria-invalid') === 'true'
            );

        }, {
            message: `Expected ${field} field to be invalid`
        }).toBe(true);

    }

    // Verify login interface remains visible
    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();

    // Verify no login API request was submitted
    expect(loginRequests.length).toBe(0);

}
