import dotenv from 'dotenv';

dotenv.config({ quiet: true });

export function getCredentials(role) {

    const userRole = role.toUpperCase();

    const email = process.env[`${userRole}_EMAIL`];
    const password = process.env[`${userRole}_PASSWORD`];

    if (!email || !password) {
        throw new Error(`Credentials not configured for role: ${userRole}`);
    }

    return {
        email,
        password
    };
}

