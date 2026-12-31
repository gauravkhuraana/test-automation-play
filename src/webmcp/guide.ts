// Text for the WebMCP page. Pure data with no imports, so scripts/static-pages.ts
// can also put it into the page's static HTML.
// Every example is run as a real test in tests/webmcp.spec.ts.

export interface GuideExample {
  id: string
  title: string
  /** Section the example runs on, as its URL slug. */
  slug: string
  calls: { tool: string; input: Record<string, unknown> }[]
  check: string
  /** Whether the last call should return ok: true. */
  succeeds: boolean
}

export const enableSteps = [
  'Use desktop Chrome 149 or newer. A separate Chrome profile is a good idea, because the flag applies to every site you open.',
  'Open chrome://flags/#enable-webmcp-testing (paste it into the address bar) and set it to Enabled.',
  'Relaunch Chrome and come back to this page. The status above should say that WebMCP is on.',
]

export const runSteps = [
  'Open a page listed below, then open DevTools (F12).',
  'Go to the Application tab and choose WebMCP in the sidebar. If it is missing, also enable chrome://flags/#devtools-webmcp-support.',
  'Pick a tool, fill in its inputs and click Run tool. You do not need an AI agent.',
]

export const guideExamples: GuideExample[] = [
  {
    id: 'read',
    title: 'Read data',
    slug: 'basic-elements',
    calls: [{ tool: 'list_challenges', input: { category: 'basic' } }],
    check: 'Do the challenges returned match the "Practice this" panel on the page?',
    succeeds: true,
  },
  {
    id: 'change-ui',
    title: 'Change the page, then prove it',
    slug: 'business-flows',
    calls: [
      { tool: 'login_demo_user', input: {} },
      { tool: 'add_to_cart', input: { productId: '2' } },
    ],
    check: 'Is the product in the Shopping Cart card? A tool can report success while the page is wrong, so check both.',
    succeeds: true,
  },
  {
    id: 'compare-ui',
    title: 'Compare a tool with the UI',
    slug: 'business-flows',
    calls: [{ tool: 'search_products', input: { category: 'training', sortBy: 'price' } }],
    check: 'Set the same category and sort order by hand. Do you get the same products in the same order?',
    succeeds: true,
  },
  {
    id: 'no-login',
    title: 'Skip a step',
    slug: 'business-flows',
    calls: [{ tool: 'add_to_cart', input: { productId: '2' } }],
    check: 'Without logging in first, does the tool refuse, and does the cart stay empty?',
    succeeds: false,
  },
  {
    id: 'out-of-stock',
    title: 'Break a business rule',
    slug: 'business-flows',
    calls: [
      { tool: 'login_demo_user', input: {} },
      { tool: 'add_to_cart', input: { productId: '3' } },
    ],
    check: 'Product 3 is out of stock and its button is disabled. Does the tool follow the same rule?',
    succeeds: false,
  },
  {
    id: 'bad-input',
    title: 'Send bad input',
    slug: 'business-flows',
    calls: [
      { tool: 'login_demo_user', input: {} },
      { tool: 'add_to_cart', input: { productId: '99' } },
    ],
    check: 'Is the error clear enough for an agent to correct itself? Try a missing ID and an extra input too.',
    succeeds: false,
  },
]

export const guidePlaywright = `import { test, expect } from '@playwright/test'

// Needs Playwright 1.64 or newer
test.use({ launchOptions: { args: ['--enable-features=WebMCP'] } })

test('the add_to_cart tool updates the cart', async ({ page }) => {
  await page.goto('https://gauravkhurana.com/test-automation-play/business-flows/')

  // Tools are registered just after the page loads, so wait for them
  await expect.poll(async () => (await page.webmcp.tools()).map(t => t.name)).toContain('add_to_cart')

  await page.webmcp.callTool('login_demo_user')
  await page.webmcp.callTool('add_to_cart', { productId: '2' })

  // The tool said yes. Now check what the user sees.
  await expect(page.getByTestId('cart-item-2')).toBeVisible()
})`
