import { defineConfig } from 'cypress';

export default defineConfig({
    e2e: {
        baseUrl: 'http://localhost:8080',
        specPattern: 'cypress/e2e/**/*.{spec,cy}.{js,ts,jsx,tsx}',
        supportFile: 'cypress/support/e2e.js',
        viewportWidth: 1280,
        viewportHeight: 720,
        defaultCommandTimeout: 10000,
        requestTimeout: 10000,
        responseTimeout: 10000,
        video: false,
        screenshotOnRunFailure: true,
        chromeWebSecurity: false,
        // Recommended: enable retries in CI to reduce flakiness. Adjust as needed.
        retries: {
            runMode: 2,
            openMode: 0,
        },
    },
});
