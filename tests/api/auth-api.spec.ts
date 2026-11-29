import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';

const dotenvConfig = dotenv.config();
const fileEnvironment = dotenvConfig.parsed ?? {};

test.describe('Authentication API Tests', () => {
    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = (process.env.API_BASE_URL || Routes.BASE_URL).replace(/\/+$/, '');
    const USERNAME = fileEnvironment.USERNAME ?? process.env.USERNAME;
    const PASSWORD = fileEnvironment.PASSWORD ?? process.env.PASSWORD;

    // ---------------------------------------------------------
    // POST - Authentication
    // ---------------------------------------------------------

    test('POST - Valid login @master @sanity @api', async ({ request }) => {
        if (!USERNAME || !PASSWORD) {
            throw new Error('USERNAME and PASSWORD must be configured for the valid login test.');
        }

        const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
            data: { username: USERNAME, password: PASSWORD },
        });

        expect(response.status(), 'Valid credentials should return status 201.').toBe(201);

        const responseBody = await response.json();

        expect(typeof responseBody.token, 'The login response should contain a string token.').toBe('string');
        expect(responseBody.token.length, 'The authentication token should not be empty.').toBeGreaterThan(0);
    });

    test('POST - Invalid login @master @regression @api', async ({ request }) => {
        const credentials = RandomDataUtil.generateInvalidLoginPayload();
        const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, { data: credentials });

        expect(response.status(), 'Invalid credentials should return status 401.').toBe(401);

        const responseBody = await response.text();

        expect(responseBody, 'The API should return its documented invalid-login message.')
            .toBe('username or password is incorrect');
    });
});
