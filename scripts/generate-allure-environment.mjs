import { existsSync, mkdirSync, writeFileSync } from "node:fs";

// Load .env the same way the tests do (optional file)
if (existsSync(".env")) process.loadEnvFile(".env");

// Keep these defaults identical to src/test/support/config.ts
const uiBaseUrl  = process.env.UI_BASE_URL  ?? "https://www.saucedemo.com/";
const apiBaseUrl = process.env.API_BASE_URL ?? "https://petstore.swagger.io/v2/";

const resultsDir = "test-results/allure-results";
mkdirSync(resultsDir, { recursive: true });

const lines = [
    `UI.Base.URL=${uiBaseUrl}`,
    `API.Base.URL=${apiBaseUrl}`,
    `Browsers.Tested=Chromium`,
    `Headless=${process.env.HEADLESS ?? "true"}`,
    `Login.Mode=${process.env.LOGIN_MODE ?? "cookie"}`,
    `Node.Version=${process.version}`,
    `OS=${process.platform} ${process.arch}`,
];

writeFileSync(`${resultsDir}/environment.properties`, lines.join("\n") + "\n");
console.log("Allure environment written:\n" + lines.join("\n"));