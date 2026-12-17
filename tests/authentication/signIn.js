import { getCredentials } from '../config/credentials.js';

export async function signIn(page, role) {

    // Retrieve credentials for the selected user role
    const { email, password } = getCredentials(role);

    // Retrieve the application URL
    const baseURL = process.env.PMS_BASE_URL;

    // Validate that the URL is configured
    if (!baseURL) {
        throw new Error('PMS_BASE_URL is not configured');
    }

    // Navigate to the PMS login page
    await page.goto(`${baseURL}/login`);

    // Enter email address

    await page.locator('#email').fill(email);
    await page.locator('#password').fill(password);
    // Enter password


    // Click the Sign In button
    await page.getByRole('button', {
        name: 'Sign In',
        exact: true
    }).click();

}
