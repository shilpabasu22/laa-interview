import { cpSync, existsSync, mkdirSync } from 'node:fs';

const results = 'test-results/allure-results';
const lastReportHistory = 'test-report/allure-report/history';
mkdirSync(results, { recursive: true });

// Static files: executor + categories
for (const file of ['executor.json', 'categories.json']) {
    if (existsSync(`allure/${file}`)) cpSync(`allure/${file}`, `${results}/${file}`);
}

// Trend history from the previous report
if (existsSync(lastReportHistory)) {
    cpSync(lastReportHistory, `${results}/history`, { recursive: true });
    console.log('Copied history for trend graphs');
}