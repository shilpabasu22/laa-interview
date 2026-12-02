# Senior QE Technical Test: API + UI automation

Playwright + Cucumber (BDD) + TypeScript, with Cucumber HTML and Allure reporting.

- **API:** [Swagger Petstore](https://petstore.swagger.io/), the `/pet` endpoint
- **UI:** [Sauce Demo](https://www.saucedemo.com/), login and checkout

## Prerequisites

| Tool | Version | Why |
|---|---|---|
| Node.js | **24 LTS** (20 or 22 also work) | Runs the tests. Node 25+ is not supported yet by Cucumber/tsx. |
| Java | 17 or newer (21 recommended) | Only needed to generate the Allure report |
| Internet access | | To reach petstore.swagger.io and saucedemo.com |

Check with `node -v` and `java -version`.

## Setup

```bash
npm install
npx playwright install chromium   # downloads Chromium for Playwright (one time)
```

No `.env` file is needed: every setting has a default. To change URLs or settings, copy `.env.example` to `.env` and edit it:

```bash
cp .env.example .env              # macOS / Linux / Git Bash
```

```powershell
Copy-Item .env.example .env       # Windows PowerShell
```

`.env` is git-ignored, so your local settings are never committed. The same values are shown in the Environment panel of the Allure report (the password is left out).

| Variable | Default | Purpose |
|---|---|---|
| `API_BASE_URL` | `https://petstore.swagger.io/v2/` | Petstore base URL (keep the trailing `/`) |
| `UI_BASE_URL` | `https://www.saucedemo.com/` | Sauce Demo base URL |
| `SAUCE_PASSWORD` | `secret_sauce` | Password for the demo users |
| `HEADLESS` | `true` | `false` to watch the browser |
| `LOGIN_MODE` | `cookie` | `cookie` skips the login form for non-login tests; `ui` uses the form |

## Running the tests

```bash
npm test              # everything (clears old Allure results first)
npm run test:api      # API only   (@api)
npm run test:ui       # UI only    (@ui)
```

Run any tag expression, or re-run only the scenarios that failed last time:

```bash
npx cucumber-js --tags "@smoke"
npx cucumber-js --tags "@ui and @negative"
npx cucumber-js --parallel 2                 # 2 workers
npx cucumber-js @rerun.txt                   # failed scenarios from the last run
```

> Only `npm test` clears old Allure results first. `test:api`, `test:ui` and `npx cucumber-js` add to the existing results, so the next Allure report will include the earlier run as well.

Watch the browser while UI tests run:

```bash
# macOS / Linux / Git Bash
HEADLESS=false npm run test:ui
```

```powershell
# Windows PowerShell
$env:HEADLESS="false"; npm run test:ui
```

## Reports

### Allure (main report)

```bash
npm test
npm run allure:report   # builds test-report/allure-report
npm run allure:open     # opens it in the browser
```

The Allure report includes:

- **Overview:** pass rate, suites, features and environment details (URLs, browser, Node version, OS)
- **Trend:** pass/fail history across runs. The history is carried over automatically, so the graph appears from the second run onwards.
- **Categories:** failures grouped into assertion failures, timeouts, API errors and framework/hook errors
- **Executors:** where the run happened (local or CI)
- **Evidence on every test:**
  - API steps: request body and response (status, URL, formatted body) attached to each call
  - UI failures: full-page screenshot

Severity, epic and owner come from scenario tags, for example:

```gherkin
@allure.label.epic:Pet_API @allure.label.severity:critical @allure.label.owner:QE
Scenario: Requesting a pet with a non-numeric id is rejected
```

### Other outputs

- **Console:** progress output while the tests run
- **Cucumber HTML:** `reports/cucumber-report.html`
- **Cucumber JSON:** `reports/cucumber-report.json` (for CI dashboards)
- **Playwright traces** for UI failures: `reports/traces/`. Open one with `npx playwright show-trace reports/traces/<name>.zip`.
- **Rerun file:** `@rerun.txt` lists the failed scenarios from the last run

## Project structure

```
src/test/
  features/
    api/pet.feature             API scenarios (Gherkin)
    ui/checkout.feature         UI scenarios (Gherkin)
  steps/
    api/pet.steps.ts            API step definitions
    ui/checkout.steps.ts        UI step definitions
  api/
    PetClient.ts                one method per /pet operation, plus a polling helper
    PetBuilder.ts               builds valid pets with unique ids
    types.ts                    Pet and ApiError types
  ui/pages/                     Page Object Model: Base, Login, Inventory, Cart, Checkout
  support/
    config.ts                   environment settings with defaults
    world.ts                    per-scenario state (Cucumber World) and attachment helpers
    hooks.ts                    browser/API setup, test-data cleanup, screenshots, traces
scripts/
  generate-allure-environment.mjs   writes environment.properties for the Allure report
  copy-allure-static-files.mjs      copies executor, categories and trend history
allure/
  executor.json                 report name and executor details
  categories.json               rules for grouping failures
cucumber.json                   Cucumber configuration (paths, formatters, tsx loader)
TEST_DESIGN.md                  Test design explanation (approach, rationale, backlog)
```

## How it works

- **TypeScript loading:** Cucumber loads the `.ts` files through `tsx` (`"requireModule": ["tsx/cjs"]` in `cucumber.json`), so there is no build step.
- **Test data cleanup:** every pet created during a scenario is recorded in `createdPetIds` on the World and deleted in the `After` hook.
- **Stable API checks:** the Petstore sits behind a load balancer, so the tests poll for the expected status (`waitForStatus`) instead of reading once and risking a false failure.
- **Fast UI setup:** with `LOGIN_MODE=cookie`, scenarios that are not testing login set the session cookie directly instead of using the login form.

## Troubleshooting

| Problem | Fix |
|---|---|
| `Cannot use import statement outside a module` or `ERR_MODULE_NOT_FOUND` | You are on an unsupported Node version. Switch to Node 24 LTS (`nvm use 24`), then delete `node_modules` and run `npm install`. |
| `node -v` shows the wrong version after `nvm use` | A separate Node install is ahead of nvm in your PATH. Uninstall it from *Settings → Apps* and reopen the terminal. |
| No output in the console | Only one formatter can write to the console. Every formatter except `progress` must have a `:file` path in `cucumber.json`. |
| `JAVA_HOME is not set` when building the Allure report | Install Java 21, set `JAVA_HOME`, then close and reopen the terminal and your editor. |
| Allure report is empty | Results are cleared before each test run (`pretest`). Run `npm test` before `npm run allure:report`. |
