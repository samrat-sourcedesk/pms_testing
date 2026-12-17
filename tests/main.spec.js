import { test } from '@playwright/test';

import { signIn } from './authentication/signIn.js';
import { verifySuccessfulLogin } from './authentication/loginAssertions.js';
import { verifyPasswordToggle } from './authentication/passwordToggle.js';
import { verifyForgotPassword } from './authentication/forgotPassword.js';

import {
    verifyInvalidPassword,
    verifyUnregisteredEmail,
    verifyLoginFieldValidation
} from './authentication/invalidLogin.js';


// Positive login test scenarios
const loginScenarios = [
    { id: 'AUTH-001', role: 'HR' },
    { id: 'AUTH-002', role: 'MANAGER' },
    { id: 'AUTH-003', role: 'COORDINATOR' },
    { id: 'AUTH-004', role: 'EMPLOYEE' }
];


// Login field validation scenarios
const validationScenarios = [
    {
        id: 'AUTH-007',
        description: 'Verify Login with Empty Email',
        email: '',
        password: 'TestPassword123!',
        invalidFields: ['email']
    },
    {
        id: 'AUTH-008',
        description: 'Verify Login with Empty Password',
        email: 'qa@example.com',
        password: '',
        invalidFields: ['password']
    },
    {
        id: 'AUTH-009',
        description: 'Verify Login with Both Fields Empty',
        email: '',
        password: '',
        invalidFields: ['email', 'password']
    },
    {
        id: 'AUTH-010',
        description: 'Verify Login with Invalid Email Format',
        email: 'invalidemail',
        password: 'TestPassword123!',
        invalidFields: ['email']
    }
];


test.describe('Authentication Module', () => {

    // Positive login scenarios
    test.describe('Positive Login', () => {

        for (const scenario of loginScenarios) {

            test(`${scenario.id} - Verify ${scenario.role} Login`,
                async ({ page }) => {

                    await test.step('Sign in to PMS', async () => {
                        await signIn(page, scenario.role);
                    });

                    await test.step('Verify successful authentication', async () => {
                        await verifySuccessfulLogin(page, scenario.role);
                    });

                }
            );

        }

    });


    // Negative login scenarios
    test.describe('Negative Login', () => {

        test('AUTH-005 - Verify Login with Incorrect Password',
            async ({ page }) => {

                await test.step('Attempt login with incorrect password', async () => {
                    await verifyInvalidPassword(page, 'HR');
                });

            }
        );


        test('AUTH-006 - Verify Login with Unregistered Email',
            async ({ page }) => {

                await test.step('Attempt login with unregistered email', async () => {
                    await verifyUnregisteredEmail(page);
                });

            }
        );

    });


    // Mandatory field and email format validation
    test.describe('Login Field Validation', () => {

        for (const scenario of validationScenarios) {

            test(`${scenario.id} - ${scenario.description}`,
                async ({ page }) => {

                    await test.step(scenario.description, async () => {
                        await verifyLoginFieldValidation(page, scenario);
                    });

                }
            );

        }

    });


    // Password visibility functionality
    test.describe('Password Visibility', () => {

        test('AUTH-011 - Verify Show/Hide Password',
            async ({ page }) => {

                await test.step('Verify password visibility toggle', async () => {
                    await verifyPasswordToggle(page);
                });

            }
        );

    });


    // Forgot Password functionality
    test.describe('Forgot Password', () => {

        test('AUTH-018 - Verify Forgot Password',
            async ({ page }) => {

                await test.step('Verify password reset request', async () => {
                    await verifyForgotPassword(page, 'HR');
                });

            }
        );

    });

});
