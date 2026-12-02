import {defineConfig, devices} from "@playwright/test";

const ROOT_DIR = process.cwd();
const testDir = ROOT_DIR+'src/test/features';

export default defineConfig({
    reporter:[
        ["github"],
        ["line"],
        ["html",{open:"never", outputFolder: `${ROOT_DIR}/test-report/html-report`}],
        ["json",{outputFile: `${ROOT_DIR}/test-results/results.json`}],
    ],
    testDir,
    fullyParallel: true,
    retries: process.env.CI?2:0,
    expect:{
        timeout: 10000
    },
    use:{
        browserName:"chromium",
        screenshot:"only-on-failure",
        video: "retain-on-failure",
        ...devices["Desktop Chrome"],
        headless:false,
    },
    projects:[
        {
            name:"chromium",
            use:{
                launchOptions:{
                    args:["--start-maximized"]
                }
            }
        }
    ]
});