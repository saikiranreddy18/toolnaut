// When a catalogue page last changed, taken from the data itself.
//
// Answer engines and search crawlers weigh freshness, and the catalogue pages
// genuinely change every day as the radar adds tools. But a date is a claim:
// stamping pages with the build time would announce "updated today" on a page
// whose content did not move, which is exactly the fake data this project
// refuses. So every date here is the newest real discoveredAt among the tools
// a page actually shows, and a page with no dated tools gets no date at all.
//
// No imports on purpose: scripts/stamp-sitemap.mjs loads this straight into
// Node at build time, where Vite's extensionless import resolution does not
// exist.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAY_MS = 24 * 60 * 60 * 1000
const WEEK_MS = 7 * DAY_MS

// The audience's calendar. A tool found at 23:24 UTC on the 10th was found on
// the 11th for anyone reading in India.
const IST_OFFSET_MS = 330 * 60_000

// ISO string of the newest valid discoveredAt, or null when nothing is dated.
// Bundled catalogue tools carry no discoveredAt, so only radar finds count.
export function newestDiscovery(tools) {
  let best = null
  for (const t of tools || []) {
    const ms = Date.parse(t?.discoveredAt)
    if (Number.isFinite(ms) && (best === null || ms > best)) best = ms
  }
  return best === null ? null : new Date(best).toISOString()
}

// "11 Sep 2026", in India time. Formatted by hand rather than with
// toLocaleDateString, whose output varies by browser, ICU version and the
// locale of the headless browser that prerenders the page.
export function formatUpdated(iso) {
  const ms = Date.parse(iso)
  if (!Number.isFinite(ms)) return null
  const d = new Date(ms + IST_OFFSET_MS)
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

// Adds <lastmod> to the sitemap entries whose date is actually known: /new
// (newest tool overall) and each /tools/<category> (newest tool in it). Every
// other URL is left without one — a missing lastmod is neutral, a wrong one
// teaches crawlers to ignore the field on the whole sitemap.
//
// Returns { xml, stamped } where stamped lists the URLs that received a date.
export function stampSitemap(xml, tools, site = 'https://toolnaut.xyz') {
  const dates = new Map()

  const overall = newestDiscovery(tools)
  if (overall) dates.set(`${site}/new`, overall)

  const byCategory = new Map()
  for (const t of tools || []) {
    if (!t?.category) continue
    if (!byCategory.has(t.category)) byCategory.set(t.category, [])
    byCategory.get(t.category).push(t)
  }
  for (const [category, list] of byCategory) {
    const newest = newestDiscovery(list)
    if (newest) dates.set(`${site}/tools/${category}`, newest)
  }

  const stamped = []
  const out = String(xml).replace(/<url>([\s\S]*?)<\/url>/g, (block, inner) => {
    const loc = inner.match(/<loc>([^<]+)<\/loc>/)?.[1]?.trim()
    const date = loc && dates.get(loc)
    if (!date || /<lastmod>/.test(inner)) return block
    stamped.push(loc)
    return block.replace(/<\/loc>/, `</loc><lastmod>${date}</lastmod>`)
  })

  return { xml: out, stamped }
}

// Same ISO-8601 week bucketing as src/utils/newTools.js's isoWeekKey,
// duplicated rather than imported: this file loads directly under plain
// Node (see the no-imports note above), and newTools.js pulls in
// toolsCatalog.js through an extensionless import that only Vite's resolver
// understands.
function isoWeekKey(dateIso) {
  const ms = Date.parse(dateIso)
  if (!Number.isFinite(ms)) return null
  const d = new Date(ms)
  const thursday = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
  thursday.setUTCDate(thursday.getUTCDate() - ((thursday.getUTCDay() + 6) % 7) + 3)
  const year = thursday.getUTCFullYear()
  const jan4 = new Date(Date.UTC(year, 0, 4))
  jan4.setUTCDate(jan4.getUTCDate() - ((jan4.getUTCDay() + 6) % 7) + 3)
  const week = 1 + Math.round((thursday.getTime() - jan4.getTime()) / WEEK_MS)
  return `${year}-W${String(week).padStart(2, '0')}`
}

// Adds one <url> entry per ISO week that has discovered tools and has fully
// elapsed (its Sunday is already in the past) — the permanent archive pages
// at /new/:week (NewToolsWeek.jsx). changefreq is "never": once a week
// closes its page is frozen. lastmod is that week's newest discoveredAt,
// the same truthful-date discipline stampSitemap already applies to /new
// itself — never the build time, never an invented date for a week that
// hasn't closed yet.
export function addWeeklyArchiveUrls(xml, tools, site = 'https://toolnaut.xyz') {
  const weeks = new Map() // weekKey -> newest discoveredAt ms in that week
  for (const t of tools || []) {
    const ms = Date.parse(t?.discoveredAt)
    if (!Number.isFinite(ms)) continue
    const key = isoWeekKey(t.discoveredAt)
    if (!key) continue
    const prev = weeks.get(key)
    if (prev === undefined || ms > prev) weeks.set(key, ms)
  }

  const now = Date.now()
  const added = []
  let out = String(xml)
  for (const [key, newest] of weeks) {
    const [, yearStr, weekStr] = /^(\d{4})-W(\d{2})$/.exec(key)
    const jan4 = new Date(Date.UTC(Number(yearStr), 0, 4))
    const jan4Monday = jan4.getTime() - ((jan4.getUTCDay() + 6) % 7) * DAY_MS
    const mondayMs = jan4Monday + (Number(weekStr) - 1) * WEEK_MS
    if (mondayMs + WEEK_MS - 1 >= now) continue // still the current/future week

    const loc = `${site}/new/${key}`
    if (out.includes(`<loc>${loc}</loc>`)) continue
    added.push(loc)
    out = out.replace(
      '</urlset>',
      `  <url><loc>${loc}</loc><lastmod>${new Date(newest).toISOString()}</lastmod><changefreq>never</changefreq><priority>0.5</priority></url>\n</urlset>`,
    )
  }
  return { xml: out, added }
}
