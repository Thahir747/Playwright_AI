import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { faker } from '@faker-js/faker';
import * as path from 'path';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

type Cart = {
    id: number;
    userId: number;
    date: string;
    products: Array<{ productId: number; quantity: number }>;
};

test.describe('Carts API Tests', () => {
    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = (process.env.API_BASE_URL || Routes.BASE_URL).replace(/\/+$/, '');
    const CART_ID = Number(process.env.CART_ID || 1);
    const USER_ID = Number(process.env.USER_ID || 1);
    const PRODUCT_ID = Number(process.env.PRODUCT_ID || 1);
    const LIMIT = Number(process.env.LIMIT || 3);
    const START_DATE = process.env.START_DATE;
    const END_DATE = process.env.END_DATE;

    // ---------------------------------------------------------
    // GET - Carts
    // ---------------------------------------------------------

    test('GET - All Carts @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CARTS}`);

        expect(response.status(), 'All carts should return status 200.').toBe(200);

        const carts = await response.json();

        expect(Array.isArray(carts), 'The carts response should be an array.').toBeTruthy();
        expect(carts.length, 'At least one cart should be returned.').toBeGreaterThan(0);
    });

    test('GET - Cart by ID @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'A valid cart ID should return status 200.').toBe(200);

        const cart = await response.json();

        expect(cart.id, 'The returned cart ID should match the requested ID.').toBe(CART_ID);
    });

    test('GET - Carts by date range @master @sanity @api', async ({ request }) => {
        if (!START_DATE || !END_DATE) {
            throw new Error('START_DATE and END_DATE must be configured for cart date filtering.');
        }

        const route = Routes.GET_CARTS_BY_DATE_RANGE
            .replace('{startdate}', encodeURIComponent(START_DATE))
            .replace('{enddate}', encodeURIComponent(END_DATE));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Cart date filtering should return status 200.').toBe(200);

        const carts = await response.json() as Cart[];
        const startDate = new Date(START_DATE);
        const endDate = new Date(END_DATE);

        expect(Array.isArray(carts), 'The date-filtered carts response should be an array.').toBeTruthy();
        for (const cart of carts) {
            const cartDate = new Date(cart.date);
            expect(cartDate.getTime(), 'Each cart should be on or after the configured start date.')
                .toBeGreaterThanOrEqual(startDate.getTime());
            expect(cartDate.getTime(), 'Each cart should be on or before the configured end date.')
                .toBeLessThanOrEqual(endDate.getTime());
        }
    });

    test('GET - Carts by user @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_USER_CART.replace('{userId}', String(USER_ID));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'The user carts request should return status 200.').toBe(200);

        const carts = await response.json() as Cart[];

        expect(Array.isArray(carts), 'The user carts response should be an array.').toBeTruthy();
        expect(carts.length, 'The configured user should have at least one cart.').toBeGreaterThan(0);
        for (const cart of carts) {
            expect(cart.userId, 'Every returned cart should belong to the requested user.').toBe(USER_ID);
        }
    });

    test('GET - Carts with limit @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_CARTS_WITH_LIMIT.replace('{limit}', String(LIMIT));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'The limited carts request should return status 200.').toBe(200);

        const carts = await response.json();

        expect(Array.isArray(carts), 'The limited carts response should be an array.').toBeTruthy();
        expect(carts.length, 'The API should return the requested cart limit.').toBe(LIMIT);
    });

    test('GET - Carts sorted ascending @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_CARTS_SORTED.replace('{order}', 'asc');
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Ascending cart sorting should return status 200.').toBe(200);

        const carts = await response.json() as Cart[];
        const ids = carts.map(cart => cart.id);

        expect(ids.length, 'The ascending carts response should not be empty.').toBeGreaterThan(0);
        expect(ids, 'Cart IDs should be in ascending order.')
            .toEqual([...ids].sort((first, second) => first - second));
    });

    test('GET - Carts sorted descending @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_CARTS_SORTED.replace('{order}', 'desc');
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Descending cart sorting should return status 200.').toBe(200);

        const carts = await response.json() as Cart[];
        const ids = carts.map(cart => cart.id);

        expect(ids.length, 'The descending carts response should not be empty.').toBeGreaterThan(0);
        expect(ids, 'Cart IDs should be in descending order.')
            .toEqual([...ids].sort((first, second) => second - first));
    });

    // ---------------------------------------------------------
    // POST - Create Cart
    // ---------------------------------------------------------

    test('POST - Create Cart @master @regression @api', async ({ request }) => {
        faker.seed(3001);
        const payload = RandomDataUtil.generateCartPayload(USER_ID);
        payload.products = [{ productId: PRODUCT_ID, quantity: 1 }];
        let createdId: number | undefined;

        try {
            const response = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: payload });

            expect(response.status(), 'Cart creation should return status 201.').toBe(201);

            const created = await response.json();
            createdId = created.id;

            expect(Number.isInteger(created.id), 'The create response should contain an integer cart ID.')
                .toBeTruthy();
            expect(created.userId, 'The created cart should preserve the submitted user ID.').toBe(payload.userId);
            expect(created.products, 'The created cart should preserve its submitted product list.')
                .toEqual(payload.products);
        } finally {
            if (createdId !== undefined) {
                const deleteRoute = Routes.DELETE_CART.replace('{id}', String(createdId));
                const cleanupResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
                expect(cleanupResponse.status(), 'The created cart should be cleaned up.').toBe(200);
            }
        }
    });

    // ---------------------------------------------------------
    // PUT - Update Cart
    // ---------------------------------------------------------

    test('PUT - Update Cart @master @regression @api', async ({ request }) => {
        const getRoute = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
        const existingResponse = await request.get(`${BASE_URL}${getRoute}`);

        expect(existingResponse.status(), 'The cart used for update should return status 200.').toBe(200);

        const existing = await existingResponse.json() as Cart;
        expect(existing.products.length, 'The existing cart should contain a product to update.').toBeGreaterThan(0);

        faker.seed(3002);
        const generated = RandomDataUtil.generateUpdatedCartPayload(USER_ID);
        const updatedQuantity = existing.products[0].quantity + 1;
        generated.userId = existing.userId;
        generated.date = existing.date;
        generated.products = [{ productId: existing.products[0].productId, quantity: updatedQuantity }];

        const route = Routes.UPDATE_CART.replace('{id}', String(CART_ID));
        const response = await request.put(`${BASE_URL}${route}`, { data: generated });

        expect(response.status(), 'Cart update should return status 200.').toBe(200);

        const updated = await response.json();

        expect(updated.id, 'The updated cart ID should match the requested ID.').toBe(CART_ID);
        expect(updated.products[0].quantity, 'The response should contain the updated product quantity.')
            .toBe(updatedQuantity);
    });

    // ---------------------------------------------------------
    // DELETE - Cart
    // ---------------------------------------------------------

    test('DELETE - Cart @master @regression @api', async ({ request }) => {
        const route = Routes.DELETE_CART.replace('{id}', String(CART_ID));
        const response = await request.delete(`${BASE_URL}${route}`);

        expect(response.status(), 'Cart deletion should return status 200.').toBe(200);
    });

    // ---------------------------------------------------------
    // Schema Validation
    // ---------------------------------------------------------

    test('GET - Cart response schema @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'The cart schema request should return status 200.').toBe(200);

        const cart = await response.json();
        const schemaPath = path.resolve(process.cwd(), 'api', 'schemas', 'cart_api_schema.json');
        const schema = DataProvider.readJson(schemaPath);
        const ajv = new Ajv();
        const validateCart = ajv.compile(schema);

        expect(validateCart(cart), ajv.errorsText(validateCart.errors))
            .toBeTruthy();
    });
});
