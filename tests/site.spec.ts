// Checks for the site itself: routes, SEO tags and the practice panel.

import { test, expect } from '@playwright/test'
import routes from '../src/seo/routes.json' with { type: 'json' }
import { challenges } from '../src/practice/challenges'

for (const c of routes.categories) {
  test(`/${c.slug}/ loads directly with its own title and practice panel`, async ({ page, request }) => {
    // The static file exists, so a direct load returns 200 (not a 404 fallback).
    const response = await request.get(`${c.slug}/`)
    expect(response.status()).toBe(200)
    const html = await response.text()
    expect(html).toContain(`<link rel="canonical" href="${routes.siteUrl}${c.slug}/"`)
    expect(html).toContain('application/ld+json')

    await page.goto(`${c.slug}/`)
    await expect(page).toHaveTitle(`${c.title} | ${routes.siteName}`)
    await expect(page.getByRole('heading', { level: 1, name: c.heading })).toBeVisible()
    await expect(page.getByRole('tab', { name: c.label, exact: true })).toHaveAttribute('aria-selected', 'true')

    const count = challenges.filter(ch => ch.category === c.id).length
    await expect(page.getByTestId('practice-panel')).toContainText(`0 / ${count} done`)
  })
}

test('home links to every section and tabs change the URL', async ({ page }) => {
  await page.goto('./')
  await expect(page).toHaveTitle(routes.home.title)
  await page.getByRole('tab', { name: 'Advanced' }).click()
  await expect(page).toHaveURL(/\/advanced-features\/$/)
  await expect(page).toHaveTitle(/Advanced Automation Practice/)
  await page.getByRole('tab', { name: 'Overview' }).click()
  await expect(page).toHaveURL(/\/test-automation-play\/$/)
})

test('practice panel shows hints, solutions and remembers progress', async ({ page }) => {
  await page.goto('basic-elements/')
  const panel = page.getByTestId('practice-panel')
  await panel.getByRole('button', { name: /Pick from a custom dropdown/ }).click()
  await panel.getByRole('button', { name: /Show hints/ }).click()
  await expect(panel.getByText('The options have role="option"')).toBeVisible()
  await panel.getByRole('button', { name: 'Show solution' }).click()
  await expect(panel.locator('pre')).toContainText("getByRole('option', { name: 'India' })")
  await panel.getByRole('tab', { name: 'Selenium (Python)' }).click()
  await expect(panel.locator('pre')).toContainText('WebDriverWait')

  await panel.getByRole('checkbox', { name: /Pick from a custom dropdown/ }).check()
  await expect(panel).toContainText('1 / 3 done')
  await page.reload()
  await expect(page.getByTestId('practice-panel')).toContainText('1 / 3 done')
})

test('unknown URLs show a not-found page', async ({ page }) => {
  await page.goto('no-such-page/')
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
})

test('sitemap lists every section', async ({ request }) => {
  const xml = await (await request.get('sitemap.xml')).text()
  for (const c of routes.categories) {
    expect(xml).toContain(`<loc>${routes.siteUrl}${c.slug}/</loc>`)
  }
})

test('the WebMCP page is linked from home and says when WebMCP is off', async ({ page, request }) => {
  const html = await (await request.get('webmcp/')).text()
  expect(html).toContain('enable-webmcp-testing')
  expect(await (await request.get('sitemap.xml')).text()).toContain(`<loc>${routes.siteUrl}webmcp/</loc>`)

  await page.goto('./')
  await page.getByTestId('webmcp-note').getByRole('link').click()
  await expect(page).toHaveURL(/\/webmcp\/$/)
  await expect(page).toHaveTitle(`${routes.webmcp.title} | ${routes.siteName}`)
  await expect(page.getByTestId('webmcp-status')).toContainText('WebMCP is off or not supported')
})
