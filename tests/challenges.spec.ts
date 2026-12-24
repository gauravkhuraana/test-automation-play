// One test per guided challenge in src/practice/challenges.ts.
// These mirror the Playwright solutions shown on the site, so a passing run
// proves every published Playwright solution still works.
// Paths are relative to baseURL (see playwright.config.ts).

import { test, expect } from '@playwright/test'

test.describe('Basic elements', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('basic-elements/')
  })

  test('basic-valid-form: make the form valid', async ({ page }) => {
    await page.getByTestId('first-name-input').fill('Ada')
    await page.getByTestId('email-input').fill('ada@example.com')
    await expect(page.getByTestId('submit-form')).toBeDisabled()

    await page.getByTestId('terms-checkbox').check()
    await expect(page.getByTestId('terms-checkbox')).toBeChecked()
    await expect(page.getByTestId('submit-form')).toBeEnabled()
    await expect(page.getByTestId('form-valid-message')).toBeVisible()
  })

  test('basic-custom-dropdown: pick from a custom dropdown', async ({ page }) => {
    await page.getByTestId('country-select').click()
    await page.getByRole('option', { name: 'India' }).click()
    await expect(page.getByTestId('selected-country')).toHaveText('Selected: IN')
  })

  test('basic-dynamic-button: wait for a button that disables itself', async ({ page }) => {
    const button = page.getByTestId('dynamic-button')
    await button.click()
    await expect(button).toHaveText('Loading...')
    await expect(button).toBeDisabled()
    await expect(button).toBeEnabled({ timeout: 5000 })
    await expect(button).toHaveText('Dynamic Enable/Disable')
  })
})

test.describe('Intermediate UI', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('intermediate-ui/')
  })

  test('intermediate-autocomplete: choose a suggestion', async ({ page }) => {
    await page.getByTestId('autocomplete-input').fill('play')
    await page.getByTestId('suggestions-dropdown').getByText('Playwright', { exact: true }).click()
    await expect(page.getByTestId('autocomplete-result')).toHaveText('Selected: Playwright')
  })

  test('intermediate-file-upload: upload through a hidden input', async ({ page }) => {
    await page.getByTestId('file-input').setInputFiles({
      name: 'notes.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('hello from automation'),
    })
    await expect(page.getByTestId('upload-status')).toHaveText('100% uploaded', { timeout: 5000 })
  })

  test('intermediate-drag-drop: HTML5 drag and drop', async ({ page }) => {
    await page.getByTestId('drag-item-item-1').dragTo(page.getByTestId('drop-zone'))
    await expect(page.getByTestId('dropped-item-item-1')).toBeVisible()
  })
})

test.describe('Advanced features', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('advanced-features/')
  })

  test('advanced-nested-iframe: read text inside nested iframes', async ({ page }) => {
    const single = page.frameLocator('[data-testid="single-iframe"]')
    await single.locator('#iframe-button').click()

    const inner = page.frameLocator('[data-testid="nested-iframe"]').frameLocator('iframe')
    await expect(inner.getByText('Nested Content')).toBeVisible()
  })

  test('advanced-shadow-dom: click inside Shadow DOM', async ({ page }) => {
    await page.getByTestId('create-shadow-dom').click()
    const host = page.getByTestId('shadow-host')
    await expect(host.getByText('This is inside Shadow DOM')).toBeVisible()
    await host.locator('#shadow-button').click()
  })

  test('advanced-dialogs: handle prompt and confirm', async ({ page }) => {
    page.once('dialog', dialog => dialog.accept('Ada'))
    await page.getByTestId('show-prompt').click()
    await expect(page.getByText('Prompt result: Ada')).toBeVisible()

    page.once('dialog', dialog => dialog.dismiss())
    await page.getByTestId('show-confirm').click()
    await expect(page.getByText('Confirm result: false')).toBeVisible()
  })

  test('advanced-new-tab: work in a new tab', async ({ page }) => {
    const [tab] = await Promise.all([
      page.context().waitForEvent('page'),
      page.getByTestId('open-tab-with-input').click(),
    ])
    await tab.locator('#tab-input').fill('hello from automation')
    await expect(tab.locator('h1')).toHaveText('Tab Content')
    await tab.close()
    await expect(page.getByTestId('open-tab-with-input')).toBeVisible()
  })

  test('advanced-dynamic-id: locate an element whose ID changes', async ({ page }) => {
    const element = page.getByTestId('dynamic-id-element')
    const before = await element.getAttribute('id')
    await page.getByTestId('regenerate-id').click()
    await expect(element).not.toHaveAttribute('id', before!)
    await expect(element).toHaveAttribute('id', /^element-\d+$/)
  })
})

test.describe('Business flows', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('business-flows/')
  })

  test('business-login-cart: log in and add to cart', async ({ page }) => {
    await page.getByTestId('login-username').fill('admin')
    await page.getByTestId('login-password').fill('password')
    await page.getByTestId('login-button').click()
    await expect(page.getByTestId('user-welcome')).toHaveText('Welcome, Admin User!')

    await page.getByTestId('add-to-cart-1').click()
    await expect(page.getByTestId('cart-count')).toHaveText('1')
  })

  test('business-wrong-password: error for a wrong password', async ({ page }) => {
    await page.getByTestId('login-username').fill('admin')
    await page.getByTestId('login-password').fill('wrong')
    await page.getByTestId('login-button').click()
    await expect(page.getByText('Invalid credentials. Try admin/password')).toBeVisible()
    await expect(page.getByTestId('user-welcome')).toHaveCount(0)
  })
})

test.describe('System features', () => {
  test('system-geolocation: fake the browser location', async ({ page }) => {
    await page.context().grantPermissions(['geolocation'])
    await page.context().setGeolocation({ latitude: 51.5074, longitude: -0.1278 })
    await page.goto('system-features/')
    await page.getByTestId('request-location').click()
    await expect(page.getByTestId('location-display')).toContainText('51.507400')
    await expect(page.getByTestId('location-display')).toContainText('-0.127800')
  })

  test('system-local-storage: localStorage survives a reload', async ({ page }) => {
    await page.goto('system-features/')
    await page.getByTestId('set-local-storage').click()
    const stored = await page.evaluate(() => localStorage.getItem('test-data'))
    expect(stored).toContain('Local data set at')
    await expect(page.getByTestId('local-storage-data')).toHaveText(stored!)

    await page.reload()
    await expect(page.getByTestId('local-storage-data')).toHaveText(stored!)
  })
})

test.describe('Complex scenarios', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('complex-scenarios/')
  })

  test('complex-api-list: wait for API-loaded items', async ({ page }) => {
    await page.getByTestId('load-api-data').click()
    const items = page.locator('[data-testid^="api-item-"]')
    await expect(items).toHaveCount(5)
    await expect(items.first()).toContainText('API Item 1')
  })

  test('complex-retry: retry a flaky operation until it succeeds', async ({ page }) => {
    const status = page.getByTestId('retry-status')
    for (let attempt = 1; attempt <= 10; attempt++) {
      await page.getByTestId('retry-button').click()
      await expect(page.getByTestId('retry-count')).toHaveText(`Attempts: ${attempt}`)
      await expect(status).not.toHaveText('retrying', { timeout: 5000 })
      if ((await status.textContent()) === 'success') break
    }
    await expect(status).toHaveText('success')
  })
})

test.describe('Buggy page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('buggy-page/')
  })

  test('buggy-stale-element: recover from a stale element', async ({ page }) => {
    const input = page.getByTestId('detached-input')
    await input.fill('first try')
    await page.getByTestId('detach-submit').click()
    await expect(page.getByText('Element was detached and re-attached!')).toBeVisible()
    await expect(input).toHaveValue('')
    await input.fill('second try')
    await expect(input).toHaveValue('second try')
  })

  test('buggy-delayed-overlay: wait out a delayed element and an overlay', async ({ page }) => {
    await expect(page.getByTestId('delayed-element')).toBeVisible({ timeout: 10000 })

    const button = page.getByTestId('overlay-button')
    await button.click()
    await expect(page.getByText('Overlay blocking element...')).toBeVisible()
    await expect(page.getByText('You clicked through the overlay!')).toBeVisible({ timeout: 5000 })
    await expect(button).toBeEnabled()
  })

  test('buggy-label-locator: find an input without its ID', async ({ page }) => {
    const username = page.getByLabel('Username (ID changes each load)')
    await username.fill('ada')
    await expect(username).toHaveValue('ada')
  })
})
