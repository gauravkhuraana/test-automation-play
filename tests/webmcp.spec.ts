// WebMCP tools: what they return, and that the UI really changed.
// All other spec files run without the flag, so they cover the site with WebMCP off.

import { test, expect, type Page } from '@playwright/test'
import { challenges } from '../src/practice/challenges'
import { guideExamples } from '../src/webmcp/guide'

test.use({ launchOptions: { args: ['--enable-features=WebMCP'] } })

const shopTools = ['add_to_cart', 'get_cart', 'list_challenges', 'login_demo_user', 'search_products']
const toolNames = async (page: Page) => (await page.webmcp.tools()).map(t => t.name).sort()

test('tools are offered only on the pages where they work', async ({ page }) => {
  await page.goto('./')
  await expect.poll(() => toolNames(page)).toEqual(['list_challenges'])

  await page.getByRole('tab', { name: 'Business' }).click()
  await expect.poll(() => toolNames(page)).toEqual(shopTools)

  await page.getByRole('tab', { name: 'Basic' }).click()
  await expect.poll(() => toolNames(page)).toEqual(['list_challenges'])

  await page.getByRole('tab', { name: 'Business' }).click()
  await expect.poll(() => toolNames(page)).toEqual(shopTools)
})

test('list_challenges filters by category and leaves out solutions', async ({ page }) => {
  await page.goto('./')
  await expect.poll(() => toolNames(page)).toContain('list_challenges')

  const all = await page.webmcp.callTool('list_challenges')
  expect(all.challenges).toHaveLength(challenges.length)

  const buggy = await page.webmcp.callTool('list_challenges', { category: 'buggy' })
  expect(buggy.challenges.map((c: { id: string }) => c.id)).toEqual(
    challenges.filter(c => c.category === 'buggy').map(c => c.id),
  )
  expect(buggy.challenges[0].url).toMatch(/\/buggy-page\/$/)
  expect(buggy.challenges[0]).not.toHaveProperty('solutions')
})

test.describe('shop tools', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('business-flows/')
    await expect.poll(() => toolNames(page)).toEqual(shopTools)
  })

  test('read-only tools are marked as read-only', async ({ page }) => {
    const readOnly = (await page.webmcp.tools()).filter(t => t.annotations?.readOnly).map(t => t.name)
    expect(readOnly.sort()).toEqual(['get_cart', 'list_challenges', 'search_products'])
  })

  test('search_products matches the product list and leaves the UI alone', async ({ page }) => {
    const result = await page.webmcp.callTool('search_products', { category: 'training', sortBy: 'price' })
    expect(result.products.map((p: { name: string }) => p.name)).toEqual(['API Testing Guide', 'Playwright Course'])
    await expect(page.getByTestId('product-1')).toBeVisible()
  })

  test('login and add to cart update the UI', async ({ page }) => {
    expect(await page.webmcp.callTool('login_demo_user')).toEqual({ ok: true, username: 'admin' })
    await expect(page.getByTestId('user-welcome')).toContainText('Welcome, Admin User!')

    await page.webmcp.callTool('add_to_cart', { productId: '2' })
    const cart = await page.webmcp.callTool('add_to_cart', { productId: '2' })
    expect(cart).toEqual({
      ok: true,
      items: [{ productId: '2', name: 'Playwright Course', price: 199, quantity: 2 }],
      total: 398,
    })
    await expect(page.getByTestId('cart-item-2')).toContainText('$199 × 2')
    await expect(page.getByTestId('total-price')).toHaveText('Total: $398')

    // And the other way round: a change made with the buttons shows up in the tool.
    await page.getByTestId('remove-item-2').click()
    await expect(page.getByTestId('empty-cart')).toBeVisible()
    expect(await page.webmcp.callTool('get_cart')).toEqual({ ok: true, items: [], total: 0 })
  })

  test('add_to_cart needs a login', async ({ page }) => {
    const result = await page.webmcp.callTool('add_to_cart', { productId: '2' })
    expect(result).toEqual({ ok: false, error: 'Please login to add items to cart' })
    await expect(page.getByTestId('empty-cart')).toBeVisible()
  })

  test('a second login is refused', async ({ page }) => {
    await page.webmcp.callTool('login_demo_user')
    expect(await page.webmcp.callTool('login_demo_user')).toEqual({ ok: false, error: 'Already logged in as admin' })
  })

  for (const { name, input, error } of [
    { name: 'out of stock', input: { productId: '3' }, error: 'Cypress Testing Kit is out of stock' },
    { name: 'unknown product', input: { productId: '99' }, error: 'No product with ID "99"' },
    { name: 'missing ID', input: {}, error: 'Missing required input "productId".' },
    { name: 'wrong type', input: { productId: 2 }, error: 'Input "productId" must be a string.' },
    { name: 'extra input', input: { productId: '2', price: 1 }, error: 'Unknown input "price".' },
  ]) {
    test(`add_to_cart rejects bad input: ${name}`, async ({ page }) => {
      await page.webmcp.callTool('login_demo_user')
      expect(await page.webmcp.callTool('add_to_cart', input)).toEqual({ ok: false, error })
      await expect(page.getByTestId('empty-cart')).toBeVisible()
    })
  }

  test('search_products rejects an unknown category', async ({ page }) => {
    const result = await page.webmcp.callTool('search_products', { category: 'shoes' })
    expect(result).toEqual({ ok: false, error: 'Input "category" must be one of: all, automation, training, tools.' })
  })
})

for (const example of guideExamples) {
  test(`WebMCP page example: ${example.id}`, async ({ page }) => {
    await page.goto(`${example.slug}/`)
    await expect.poll(() => toolNames(page)).toContain(example.calls[0].tool)
    let result
    for (const { tool, input } of example.calls) result = await page.webmcp.callTool(tool, input)
    expect(result.ok).toBe(example.succeeds)
  })
}

test('the WebMCP page says that WebMCP is on', async ({ page }) => {
  await page.goto('webmcp/')
  await expect(page.getByTestId('webmcp-status')).toContainText('WebMCP is on')
})

test('uses window.toolManager when the browser has it', async ({ page }) => {
  // No browser ships the newest spec yet, so this stand-in only checks what we pass to it.
  await page.addInitScript(() => {
    const registered: unknown[] = []
    const pending: unknown[] = []
    Object.assign(window, {
      registered,
      pending,
      toolManager: {
        waitForToolsUntil: (promise: unknown) => pending.push(promise instanceof Promise),
        registerTool: async (tool: Record<string, unknown>) => {
          const { naturalLanguageProperties: nlp } = tool as { naturalLanguageProperties: Record<string, unknown> }
          registered.push({
            name: tool.name,
            hasDescription: !!nlp.description,
            hasSchemas: !!nlp.inputSchema && !!nlp.outputSchema,
            annotations: nlp.annotations,
            hasSignal: tool.signal instanceof AbortSignal,
          })
        },
      },
    })
  })
  await page.goto('./')
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { registered: unknown[] }).registered))
    .toEqual([
      { name: 'list_challenges', hasDescription: true, hasSchemas: true, annotations: { effectHint: 'none' }, hasSignal: true },
    ])
  expect(await page.evaluate(() => (window as unknown as { pending: unknown[] }).pending)).toEqual([true])
})
