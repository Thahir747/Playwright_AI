import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { faker } from '@faker-js/faker';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

test.describe.serial('End-to-End API CRUD Workflows', () => {
    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = (process.env.API_BASE_URL || Routes.BASE_URL).replace(/\/+$/, '');
    const USER_ID = Number(process.env.USER_ID || 1);
    const PRODUCT_ID = Number(process.env.PRODUCT_ID || 1);

    // ---------------------------------------------------------
    // Product CRUD Workflow
    // ---------------------------------------------------------

    test('POST - PUT - DELETE Product workflow @master @regression @api', async ({ request }) => {
        faker.seed(4001);
        const payload = RandomDataUtil.generateProductPayload();
        payload.category = 'electronics';
        let createdId: number | undefined;
        let deleted = false;

        try {
            const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: payload });

            expect(createResponse.status(), 'Product workflow creation should return status 201.').toBe(201);

            const created = await createResponse.json();
            createdId = created.id;
            expect(Number.isInteger(createdId), 'The created product should have an integer ID.').toBeTruthy();

            faker.seed(4002);
            const updatePayload = RandomDataUtil.generateUpdatedProductPayload();
            updatePayload.category = 'electronics';
            const updateRoute = Routes.UPDATE_PRODUCT.replace('{id}', String(createdId));
            const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });

            expect(updateResponse.status(), 'Product workflow update should return status 200.').toBe(200);

            const updated = await updateResponse.json();

            expect(updated.id, 'The workflow should update the ID returned by product creation.').toBe(createdId);
            expect(updated.title, 'The workflow response should contain the updated product title.')
                .toBe(updatePayload.title);
            expect(updated.price, 'The workflow response should contain the updated product price.')
                .toBe(updatePayload.price);

            const deleteRoute = Routes.DELETE_PRODUCT.replace('{id}', String(createdId));
            const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);

            expect(deleteResponse.status(), 'Product workflow deletion should return status 200.').toBe(200);
            deleted = true;
        } finally {
            if (createdId !== undefined && !deleted) {
                const cleanupRoute = Routes.DELETE_PRODUCT.replace('{id}', String(createdId));
                const cleanupResponse = await request.delete(`${BASE_URL}${cleanupRoute}`);
                expect(cleanupResponse.status(), 'The workflow product should be cleaned up.').toBe(200);
            }
        }
    });

    // ---------------------------------------------------------
    // User CRUD Workflow
    // ---------------------------------------------------------

    test('POST - PUT - DELETE User workflow @master @regression @api', async ({ request }) => {
        faker.seed(5001);
        const payload = RandomDataUtil.generateUserPayload();
        let createdId: number | undefined;
        let deleted = false;

        try {
            const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: payload });

            expect(createResponse.status(), 'User workflow creation should return status 201.').toBe(201);

            const created = await createResponse.json();
            createdId = created.id;

            expect(Number.isInteger(createdId), 'The created user should have an integer ID.').toBeTruthy();
            expect(createdId, 'The created user ID should be positive.').toBeGreaterThan(0);

            faker.seed(5002);
            const updatePayload = RandomDataUtil.generateUserUpdatePayload();
            const updateRoute = Routes.UPDATE_USER.replace('{id}', String(createdId));
            const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });

            expect(updateResponse.status(), 'User workflow update should return status 200.').toBe(200);

            const updated = await updateResponse.json();

            expect(updated.username, 'The workflow response should contain the updated username.')
                .toBe(updatePayload.username);
            expect(updated.email, 'The workflow response should contain the updated email address.')
                .toBe(updatePayload.email);
            expect(updated.name.firstname, 'The workflow response should contain the updated first name.')
                .toBe(updatePayload.name.firstname);

            const deleteRoute = Routes.DELETE_USER.replace('{id}', String(createdId));
            const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);

            expect(deleteResponse.status(), 'User workflow deletion should return status 200.').toBe(200);
            deleted = true;
        } finally {
            if (createdId !== undefined && !deleted) {
                const cleanupRoute = Routes.DELETE_USER.replace('{id}', String(createdId));
                const cleanupResponse = await request.delete(`${BASE_URL}${cleanupRoute}`);
                expect(cleanupResponse.status(), 'The workflow user should be cleaned up.').toBe(200);
            }
        }
    });

    // ---------------------------------------------------------
    // Cart CRUD Workflow
    // ---------------------------------------------------------

    test('POST - PUT - DELETE Cart workflow @master @regression @api', async ({ request }) => {
        faker.seed(6001);
        const payload = RandomDataUtil.generateCartPayload(USER_ID);
        payload.products = [{ productId: PRODUCT_ID, quantity: 1 }];
        let createdId: number | undefined;
        let deleted = false;

        try {
            const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: payload });

            expect(createResponse.status(), 'Cart workflow creation should return status 201.').toBe(201);

            const created = await createResponse.json();
            createdId = created.id;

            expect(Number.isInteger(createdId), 'The created cart should have an integer ID.').toBeTruthy();
            expect(created.userId, 'The created cart should preserve the submitted user ID.').toBe(USER_ID);
            expect(created.products, 'The created cart should preserve the submitted product list.')
                .toEqual(payload.products);

            const updatedQuantity = created.products[0].quantity + 1;
            faker.seed(6002);
            const updatePayload = RandomDataUtil.generateUpdatedCartPayload(created.userId);
            updatePayload.userId = created.userId;
            updatePayload.date = created.date;
            updatePayload.products = [{
                productId: created.products[0].productId,
                quantity: updatedQuantity,
            }];
            const updateRoute = Routes.UPDATE_CART.replace('{id}', String(createdId));
            const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });

            expect(updateResponse.status(), 'Cart workflow update should return status 200.').toBe(200);

            const updated = await updateResponse.json();

            expect(updated.products[0].quantity, 'The workflow response should contain the updated quantity.')
                .toBe(updatedQuantity);

            const deleteRoute = Routes.DELETE_CART.replace('{id}', String(createdId));
            const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);

            expect(deleteResponse.status(), 'Cart workflow deletion should return status 200.').toBe(200);
            deleted = true;
        } finally {
            if (createdId !== undefined && !deleted) {
                const cleanupRoute = Routes.DELETE_CART.replace('{id}', String(createdId));
                const cleanupResponse = await request.delete(`${BASE_URL}${cleanupRoute}`);
                expect(cleanupResponse.status(), 'The workflow cart should be cleaned up.').toBe(200);
            }
        }
    });
});
