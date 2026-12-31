// Vite build plugin: after the bundle is written, create one static HTML file
// per route so that
//   - every URL returns 200 on GitHub Pages (no more 404 on deep links),
//   - each page has its own <title>, description, canonical and Open Graph tags,
//   - search engines that do not run JavaScript still see real text and links,
//   - 404.html loads the app for any unknown URL,
//   - sitemap.xml lists the pages worth indexing.
// React replaces the static content inside #root as soon as it starts.

import fs from 'node:fs'
import path from 'node:path'
import type { Plugin, ResolvedConfig } from 'vite'
import routes from '../src/seo/routes.json'
import { challenges } from '../src/practice/challenges'
import { enableSteps, guideExamples, runSteps } from '../src/webmcp/guide'

const PLACEHOLDER = '<!--static-content-->'

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

interface PageSpec {
  path: string // '' for home, no leading or trailing slash
  title: string
  description: string
  body: string
  jsonLd?: object[]
  noindex?: boolean
}

function setHead(html: string, page: PageSpec): string {
  const url = routes.siteUrl + (page.path ? `${page.path}/` : '')
  const fullTitle = page.path ? `${page.title} | ${routes.siteName}` : page.title
  const replaceAttr = (re: RegExp, value: string) => {
    if (!re.test(html)) throw new Error(`static-pages: index.html is missing ${re}`)
    html = html.replace(re, `$1${esc(value)}$2`)
  }
  replaceAttr(/(<title>)[^<]*(<\/title>)/, fullTitle)
  replaceAttr(/(<meta name="description" content=")[^"]*(")/, page.description)
  replaceAttr(/(<link rel="canonical" href=")[^"]*(")/, url)
  replaceAttr(/(<meta property="og:title" content=")[^"]*(")/, fullTitle)
  replaceAttr(/(<meta property="og:description" content=")[^"]*(")/, page.description)
  replaceAttr(/(<meta property="og:url" content=")[^"]*(")/, url)
  replaceAttr(/(<meta name="twitter:title" content=")[^"]*(")/, fullTitle)
  replaceAttr(/(<meta name="twitter:description" content=")[^"]*(")/, page.description)

  let extra = ''
  if (page.noindex) extra += '\n    <meta name="robots" content="noindex" />'
  for (const block of page.jsonLd ?? []) {
    extra += `\n    <script type="application/ld+json">${JSON.stringify(block).replace(/</g, '\\u003c')}</script>`
  }
  html = html.replace('</head>', `${extra}\n</head>`)

  if (!html.includes(PLACEHOLDER)) throw new Error('static-pages: index.html is missing ' + PLACEHOLDER)
  return html.replace(PLACEHOLDER, page.body)
}

function nav(base: string): string {
  const links = [...routes.categories, routes.webmcp]
    .map(c => `<li><a href="${base}${c.slug}/">${esc(c.heading)}</a></li>`)
    .join('')
  return `<nav aria-label="Practice sections"><ul>${links}</ul></nav>`
}

const wrap = (inner: string) =>
  `<div style="max-width:960px;margin:0 auto;padding:24px;font-family:system-ui,sans-serif;line-height:1.5">${inner}</div>`

function buildPages(base: string): PageSpec[] {
  const author = { '@type': 'Person', name: routes.author, url: routes.homeUrl }
  const pages: PageSpec[] = []

  const homeList = [...routes.categories, routes.webmcp]
    .map(c => `<li><a href="${base}${c.slug}/"><strong>${esc(c.heading)}</strong></a>: ${esc(c.intro)}</li>`)
    .join('')
  pages.push({
    path: '',
    title: routes.home.title,
    description: routes.home.description,
    body: wrap(
      `<h1>${esc(routes.home.heading)}</h1><p>${esc(routes.home.intro)}</p>` +
        `<h2>Practice sections</h2><ul>${homeList}</ul>` +
        `<p><a href="${routes.repoUrl}">Source code and example Playwright tests on GitHub</a></p>`,
    ),
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: routes.siteName,
        url: routes.siteUrl,
        description: routes.home.description,
        author,
      },
    ],
  })

  for (const c of routes.categories) {
    const list = challenges.filter(ch => ch.category === c.id)
    const items = list
      .map(ch => `<li><h3>${esc(ch.title)} (${ch.level})</h3><p>${esc(ch.task)}</p><p>${esc(ch.whyTricky)}</p></li>`)
      .join('')
    const url = `${routes.siteUrl}${c.slug}/`
    pages.push({
      path: c.slug,
      title: c.title,
      description: c.description,
      body: wrap(
        `<p><a href="${base}">${esc(routes.siteName)}</a></p>${nav(base)}` +
          `<h1>${esc(c.heading)}</h1><p>${esc(c.intro)}</p>` +
          (items ? `<h2>Practice challenges</h2><ol>${items}</ol>` : ''),
      ),
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'LearningResource',
          name: c.title,
          description: c.description,
          url,
          learningResourceType: 'Practice exercise',
          educationalLevel: list[0]?.level ?? 'Beginner',
          teaches: list.map(ch => ch.title),
          isAccessibleForFree: true,
          inLanguage: 'en',
          author,
          isPartOf: { '@type': 'WebSite', name: routes.siteName, url: routes.siteUrl },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: routes.siteName, item: routes.siteUrl },
            { '@type': 'ListItem', position: 2, name: c.heading, item: url },
          ],
        },
      ],
    })
  }

  const ordered = (steps: string[]) => `<ol>${steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>`
  const examples = guideExamples
    .map(e => {
      const calls = e.calls.map(c => `<code>${esc(`${c.tool} ${JSON.stringify(c.input)}`)}</code>`).join(', then ')
      return `<li><h3>${esc(e.title)}</h3><p>${calls}</p><p>${esc(e.check)}</p></li>`
    })
    .join('')
  pages.push({
    path: routes.webmcp.slug,
    title: routes.webmcp.title,
    description: routes.webmcp.description,
    body: wrap(
      `<p><a href="${base}">${esc(routes.siteName)}</a></p>${nav(base)}` +
        `<h1>${esc(routes.webmcp.heading)}</h1><p>${esc(routes.webmcp.intro)}</p>` +
        `<h2>Turn it on</h2>${ordered(enableSteps)}<h2>Run a tool by hand</h2>${ordered(runSteps)}` +
        `<h2>Things to try</h2><ul>${examples}</ul>`,
    ),
  })

  for (const p of routes.extraPages) {
    pages.push({
      path: p.path,
      title: p.title,
      description: p.description,
      body: wrap(`<h1>${esc(p.title)}</h1><p>${esc(p.description)}</p>`),
      noindex: true,
    })
  }
  return pages
}

export default function staticPages(): Plugin {
  let config: ResolvedConfig
  return {
    name: 'static-pages',
    apply: 'build',
    configResolved(c) {
      config = c
    },
    closeBundle() {
      const outDir = path.resolve(config.root, config.build.outDir)
      const template = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8')
      const base = config.base
      const pages = buildPages(base)

      for (const page of pages) {
        const file = path.join(outDir, page.path, 'index.html')
        fs.mkdirSync(path.dirname(file), { recursive: true })
        fs.writeFileSync(file, setHead(template, page))
      }

      // Any other URL: load the app (React Router shows its not-found page).
      const notFound = setHead(template, {
        path: '',
        title: 'Page not found | ' + routes.siteName,
        description: routes.home.description,
        body: wrap(`<h1>Page not found</h1><p><a href="${base}">Go to the ${esc(routes.siteName)}</a></p>`),
        noindex: true,
      })
      fs.writeFileSync(path.join(outDir, '404.html'), notFound)

      const today = new Date().toISOString().slice(0, 10)
      const urls = pages
        .filter(p => !p.noindex)
        .map(p => `  <url><loc>${routes.siteUrl}${p.path ? p.path + '/' : ''}</loc><lastmod>${today}</lastmod></url>`)
        .join('\n')
      fs.writeFileSync(
        path.join(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      )

      config.logger.info(`static-pages: wrote ${pages.length} pages, 404.html and sitemap.xml`)
    },
  }
}
