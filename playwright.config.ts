import { defineConfig, devices } from '@playwright/test'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

const localChrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const devPort = process.env.PORTFOLIO_DEV_PORT || '5183'
const baseURL = process.env.PORTFOLIO_TEST_URL || 'http://127.0.0.1:' + devPort
if (!process.env.PLAYWRIGHT_BROWSERS_PATH && existsSync('work/browser-engines')) {
  process.env.PLAYWRIGHT_BROWSERS_PATH = resolve('work/browser-engines')
}
const channel = existsSync(localChrome) ? 'chrome' : undefined
const crossBrowserTests = ['**/compat.spec.ts', '**/motion.spec.ts']

export default defineConfig({
  testDir: './tests',
  outputDir: './work/test-results',
  workers: 2,
  use: { baseURL, reducedMotion: 'reduce', colorScheme: 'light', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { browserName: 'chromium', channel, viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testMatch: crossBrowserTests },
    { name: 'webkit', use: { ...devices['iPhone 13'], defaultBrowserType: 'webkit' }, testMatch: crossBrowserTests },
  ],
  webServer: process.env.PORTFOLIO_TEST_URL ? undefined : {
    command: 'npm run dev -- --port ' + devPort + ' --strictPort', url: baseURL, reuseExistingServer: false,
  },
})
