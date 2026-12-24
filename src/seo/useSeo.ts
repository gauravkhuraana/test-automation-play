import { useEffect } from 'react'
import routes from './routes.json'

export const site = routes
export type CategoryMeta = (typeof routes.categories)[number]

export function categoryById(id: string): CategoryMeta | undefined {
  return routes.categories.find(c => c.id === id)
}

export function categoryBySlug(slug: string): CategoryMeta | undefined {
  return routes.categories.find(c => c.slug === slug)
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.rel = 'canonical'
    document.head.appendChild(el)
  }
  el.href = href
}

/**
 * Keeps <title>, description, canonical and Open Graph tags in step with the
 * current route during client-side navigation. The same values are written
 * into static HTML at build time by scripts/static-pages.ts.
 */
export function useSeo(path: string, title: string, description: string) {
  useEffect(() => {
    const url = routes.siteUrl + (path ? `${path}/` : '')
    const fullTitle = path ? `${title} | ${routes.siteName}` : title
    document.title = fullTitle
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', fullTitle)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', url)
    setMeta('name', 'twitter:title', fullTitle)
    setMeta('name', 'twitter:description', description)
    setCanonical(url)
  }, [path, title, description])
}
