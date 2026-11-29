import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { faker } from '@faker-js/faker';
import * as path from 'path';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

type UserSummary = {
    id: number;
};

test.describe('Users API Tests', () => {
    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = (process.env.API_BASE_URL || Routes.BASE_URL).replace(/\/+$/, '');
    const USER_ID = Number(process.env.USER_ID || 1);
    const LIMIT = Number(process.env.LIMIT || 3);

    // ---------------------------------------------------------
    // GET - Users
    // ---------------------------------------------------------

    test('GET - All Users @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_USERS}`);

        expect(response.status(), 'All users should return status 200.').toBe(200);

        const users = await response.json();

        expect(Array.isArray(users), 'The users response should be an array.').toBeTruthy();
        expect(users.length, 'At least one user should be returned.').toBeGreaterThan(0);
    });

    test('GET - User by ID @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'A valid user ID should return status 200.').toBe(200);

        const user = await response.json();

        expect(user.id, 'The returned user ID should match the requested ID.').toBe(USER_ID);
    });

    test('GET - Users with limit @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_USERS_WITH_LIMIT.replace('{limit}', String(LIMIT));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'The limited users request should return status 200.').toBe(200);

        const users = await response.json();

        expect(Array.isArray(users), 'The limited users response should be an array.').toBeTruthy();
        expect(users.length, 'The API should return the requested user limit.').toBe(LIMIT);
    });

    test('GET - Users sorted ascending @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_USERS_SORTED.replace('{order}', 'asc');
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Ascending user sorting should return status 200.').toBe(200);

        const users = await response.json() as UserSummary[];
        const ids = users.map(user => user.id);

        expect(ids.length, 'The ascending users response should not be empty.').toBeGreaterThan(0);
        expect(ids, 'User IDs should be in ascending order.')
            .toEqual([...ids].sort((first, second) => first - second));
    });

    test('GET - Users sorted descending @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_USERS_SORTED.replace('{order}', 'desc');
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Descending user sorting should return status 200.').toBe(200);

        const users = await response.json() as UserSummary[];
        const ids = users.map(user => user.id);

        expect(ids.length, 'The descending users response should not be empty.').toBeGreaterThan(0);
        expect(ids, 'User IDs should be in descending order.')
            .toEqual([...ids].sort((first, second) => second - first));
    });

    // ---------------------------------------------------------
    // POST - Create User
    // ---------------------------------------------------------

    test('POST - Create User @master @regression @api', async ({ request }) => {
        faker.seed(2001);
        const payload = RandomDataUtil.generateUserPayload();
        let createdId: number | undefined;

        try {
            const response = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: payload });

            expect(response.status(), 'User creation should return status 201.').toBe(201);

            const created = await response.json();
            createdId = created.id;

            expect(Number.isInteger(created.id), 'The create response should contain an integer user ID.')
                .toBeTruthy();
            expect(created.id, 'The generated user ID should be positive.').toBeGreaterThan(0);
        } finally {
            if (createdId !== undefined) {
                const deleteRoute = Routes.DELETE_USER.replace('{id}', String(createdId));
                const cleanupResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
                expect(cleanupResponse.status(), 'The created user should be cleaned up.').toBe(200);
            }
        }
    });

    // ---------------------------------------------------------
    // PUT - Update User
    // ---------------------------------------------------------

    test('PUT - Update User @master @regression @api', async ({ request }) => {
        faker.seed(2002);
        const payload = RandomDataUtil.generateUserUpdatePayload();
        const route = Routes.UPDATE_USER.replace('{id}', String(USER_ID));
        const response = await request.put(`${BASE_URL}${route}`, { data: payload });

        expect(response.status(), 'User update should return status 200.').toBe(200);

        const updated = await response.json();

        expect(updated.username, 'The response should contain the updated username.').toBe(payload.username);
        expect(updated.email, 'The response should contain the updated email address.').toBe(payload.email);
        expect(updated.name.firstname, 'The response should contain the updated first name.')
            .toBe(payload.name.firstname);
        expect(updated.name.lastname, 'The response should contain the updated last name.')
            .toBe(payload.name.lastname);
        expect(updated.phone, 'The response should contain the updated phone number.').toBe(payload.phone);
    });

    // ---------------------------------------------------------
    // DELETE - User
    // ---------------------------------------------------------

    test('DELETE - User @master @regression @api', async ({ request }) => {
        const route = Routes.DELETE_USER.replace('{id}', String(USER_ID));
        const response = await request.delete(`${BASE_URL}${route}`);

        expect(response.status(), 'User deletion should return status 200.').toBe(200);
    });

    // ---------------------------------------------------------
    // Schema Validation
    // ---------------------------------------------------------

    test('GET - User response schema @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'The user schema request should return status 200.').toBe(200);

        const user = await response.json();
        const schemaPath = path.resolve(process.cwd(), 'api', 'schemas', 'user_api_schema.json');
        const schema = DataProvider.readJson(schemaPath);
        const ajv = new Ajv();
        const validateUser = ajv.compile(schema);

        expect(validateUser(user), ajv.errorsText(validateUser.errors))
            .toBeTruthy();
    });
});
