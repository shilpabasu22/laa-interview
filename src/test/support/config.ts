import 'dotenv/config';

export const config = {
    apiBaseUrl: process.env.API_BASE_URL ?? 'https://petstore.swagger.io/v2/',
    uiBaseUrl: process.env.UI_BASE_URL ?? 'https://www.saucedemo.com/',
    saucePassword: process.env.SAUCE_PASSWORD ?? 'secret_sauce',
    headless: (process.env.HEADLESS ?? 'true') !== 'false',
    loginMode: (process.env.LOGIN_MODE ?? 'cookie') as 'cookie' | 'ui',
    stepTimeoutMs: 30_000,
};