import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { faker } from '@faker-js/faker';
import * as path from 'path';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

type Product = {
    id: number;
    title: string;
    price: number;
    description: string;
    category: string;
    image: string;
};

function expectProductFields(product: Product, expectedId?: number): void {
    expect(Number.isInteger(product.id), 'Product ID should be an integer.').toBeTruthy();
    if (expectedId !== undefined) {
        expect(product.id, 'The returned product ID should match the requested ID.').toBe(expectedId);
    }
    expect(typeof product.title, 'Product title should be a string.').toBe('string');
    expect(product.title.length, 'Product title should not be empty.').toBeGreaterThan(0);
    expect(typeof product.price, 'Product price should be a number.').toBe('number');
    expect(product.price, 'Product price should be positive.').toBeGreaterThan(0);
    expect(typeof product.category, 'Product category should be a string.').toBe('string');
    expect(product.category.length, 'Product category should not be empty.').toBeGreaterThan(0);
    expect(typeof product.image, 'Product image URL should be a string.').toBe('string');
    expect(product.image.length, 'Product image URL should not be empty.').toBeGreaterThan(0);
}

test.describe('Products API Tests', () => {
    // ---------------------------------------------------------
    // Configuration
    // ---------------------------------------------------------

    const BASE_URL = (process.env.API_BASE_URL || Routes.BASE_URL).replace(/\/+$/, '');
    const PRODUCT_ID = Number(process.env.PRODUCT_ID || 1);
    const LIMIT = Number(process.env.LIMIT || 3);
    const CATEGORY = 'electronics';

    // ---------------------------------------------------------
    // GET - Products
    // ---------------------------------------------------------

    test('GET - All Products @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`);

        expect(response.status(), 'All products should return status 200.').toBe(200);

        const responseBody = await response.json();

        expect(Array.isArray(responseBody), 'The products response should be an array.').toBeTruthy();
        expect(responseBody.length, 'At least one product should be returned.').toBeGreaterThan(0);
        for (const product of responseBody as Product[]) {
            expectProductFields(product);
        }
    });

    test('GET - Product by ID @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'A valid product ID should return status 200.').toBe(200);

        const product = await response.json() as Product;
        expectProductFields(product, PRODUCT_ID);
    });

    test('GET - Products with limit @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_WITH_LIMIT.replace('{limit}', String(LIMIT));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'The limited products request should return status 200.').toBe(200);

        const responseBody = await response.json();

        expect(Array.isArray(responseBody), 'The limited products response should be an array.').toBeTruthy();
        expect(responseBody.length, 'The API should return the requested product limit.').toBe(LIMIT);
    });

    test('GET - Products sorted ascending @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'asc');
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Ascending product sorting should return status 200.').toBe(200);

        const products = await response.json() as Product[];
        const ids = products.map(product => product.id);

        expect(ids.length, 'The ascending products response should not be empty.').toBeGreaterThan(0);
        expect(ids, 'Product IDs should be in ascending order.')
            .toEqual([...ids].sort((first, second) => first - second));
    });

    test('GET - Products sorted descending @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'desc');
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Descending product sorting should return status 200.').toBe(200);

        const products = await response.json() as Product[];
        const ids = products.map(product => product.id);

        expect(ids.length, 'The descending products response should not be empty.').toBeGreaterThan(0);
        expect(ids, 'Product IDs should be in descending order.')
            .toEqual([...ids].sort((first, second) => second - first));
    });

    test('GET - All product categories @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CATEGORIES}`);

        expect(response.status(), 'Product categories should return status 200.').toBe(200);

        const categories = await response.json();

        expect(Array.isArray(categories), 'The product categories response should be an array.').toBeTruthy();
        expect(categories.length, 'At least one product category should be returned.').toBeGreaterThan(0);
        for (const category of categories as string[]) {
            expect(typeof category, 'Each product category should be a string.').toBe('string');
        }
    });

    test('GET - Products by category @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_BY_CATEGORY.replace('{category}', encodeURIComponent(CATEGORY));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'A valid product category should return status 200.').toBe(200);

        const products = await response.json() as Product[];

        expect(Array.isArray(products), 'The category products response should be an array.').toBeTruthy();
        expect(products.length, 'The category should contain products.').toBeGreaterThan(0);
        for (const product of products) {
            expect(product.category, 'Every returned product should belong to the requested category.')
                .toBe(CATEGORY);
        }
    });

    // ---------------------------------------------------------
    // POST - Create Product
    // ---------------------------------------------------------

    test('POST - Create Product @master @regression @api', async ({ request }) => {
        faker.seed(1001);
        const payload = RandomDataUtil.generateProductPayload();
        payload.category = CATEGORY;
        let createdId: number | undefined;

        try {
            const response = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: payload });

            expect(response.status(), 'Product creation should return status 201.').toBe(201);

            const created = await response.json();
            createdId = created.id;

            expect(Number.isInteger(created.id), 'The create response should contain an integer product ID.')
                .toBeTruthy();
            expect(created.title, 'The created product should preserve its submitted title.').toBe(payload.title);
            expect(created.price, 'The created product should preserve its submitted price.').toBe(payload.price);
            expect(created.description, 'The created product should preserve its submitted description.')
                .toBe(payload.description);
            expect(created.category, 'The created product should preserve its submitted category.')
                .toBe(payload.category);
            expect(created.image, 'The created product should preserve its submitted image URL.').toBe(payload.image);
        } finally {
            if (createdId !== undefined) {
                const deleteRoute = Routes.DELETE_PRODUCT.replace('{id}', String(createdId));
                const cleanupResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
                expect(cleanupResponse.status(), 'The created product should be cleaned up.').toBe(200);
            }
        }
    });

    // ---------------------------------------------------------
    // PUT - Update Product
    // ---------------------------------------------------------

    test('PUT - Update Product @master @regression @api', async ({ request }) => {
        faker.seed(1002);
        const payload = RandomDataUtil.generateUpdatedProductPayload();
        payload.category = CATEGORY;
        const route = Routes.UPDATE_PRODUCT.replace('{id}', String(PRODUCT_ID));
        const response = await request.put(`${BASE_URL}${route}`, { data: payload });

        expect(response.status(), 'Product update should return status 200.').toBe(200);

        const updated = await response.json();

        expect(updated.id, 'The updated product ID should match the requested ID.').toBe(PRODUCT_ID);
        expect(updated.title, 'The response should contain the updated product title.').toBe(payload.title);
        expect(updated.price, 'The response should contain the updated product price.').toBe(payload.price);
        expect(updated.description, 'The response should contain the updated description.')
            .toBe(payload.description);
        expect(updated.category, 'The response should contain the updated category.').toBe(payload.category);
        expect(updated.image, 'The response should contain the updated image URL.').toBe(payload.image);
    });

    // ---------------------------------------------------------
    // DELETE - Product
    // ---------------------------------------------------------

    test('DELETE - Product @master @regression @api', async ({ request }) => {
        const route = Routes.DELETE_PRODUCT.replace('{id}', String(PRODUCT_ID));
        const response = await request.delete(`${BASE_URL}${route}`);

        expect(response.status(), 'Product deletion should return status 200.').toBe(200);
    });

    // ---------------------------------------------------------
    // Schema Validation
    // ---------------------------------------------------------

    test('GET - Product response schema @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID));
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'The product schema request should return status 200.').toBe(200);

        const product = await response.json();
        const schemaPath = path.resolve(process.cwd(), 'api', 'schemas', 'product_api_schema.json');
        const schema = DataProvider.readJson(schemaPath);
        const ajv = new Ajv();
        const validateProduct = ajv.compile(schema);

        expect(validateProduct(product), ajv.errorsText(validateProduct.errors))
            .toBeTruthy();
    });
});
