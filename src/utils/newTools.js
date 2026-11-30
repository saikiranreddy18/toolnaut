import { TOOLS } from './toolsCatalog'

const DAY_MS = 24 * 60 * 60 * 1000
const WEEK_MS = 7 * DAY_MS

// discoveredAt only exists on tools hydrated from the live radar feed
// (see liveCatalog.js's FIELDS list) — the bundled catalog baseline never
// has it, so those tools correctly never qualify as "new".
export function isNewTool(tool, days = 7) {
  if (!tool?.discoveredAt) return false
  const discovered = new Date(tool.discoveredAt).getTime()
  if (Number.isNaN(discovered)) return false
  return Date.now() - discovered <= days * DAY_MS
}

export function getNewTools(days = 7) {
  return TOOLS
    .filter((tool) => isNewTool(tool, days))
    .sort((a, b) => new Date(b.discoveredAt) - new Date(a.discoveredAt))
}

// ISO-8601 week key ("2026-W47") for a date, computed in UTC so the same
// instant buckets the same way regardless of the caller's local timezone.
// Returns null for an unparseable date rather than throwing.
export function isoWeekKey(dateIso) {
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

// Monday 00:00:00.000 UTC that starts the given "YYYY-Www" key, as an ISO
// string — or null if the key is malformed. Used to label an archived
// week's date range and to tell whether it has fully elapsed.
export function weekStartIso(weekKey) {
  const match = /^(\d{4})-W(\d{2})$/.exec(weekKey || '')
  if (!match) return null
  const [, yearStr, weekStr] = match
  const year = Number(yearStr)
  const week = Number(weekStr)
  const jan4 = new Date(Date.UTC(year, 0, 4))
  const jan4Monday = jan4.getTime() - ((jan4.getUTCDay() + 6) % 7) * DAY_MS
  return new Date(jan4Monday + (week - 1) * WEEK_MS).toISOString()
}

// Tools discovered during one ISO week, newest first — same ordering as
// getNewTools(). A malformed or unmatched weekKey returns an empty list
// rather than throwing: a stale or guessed /new/:week URL degrades, it
// doesn't crash. `tools` is injectable for tests; defaults to the real
// catalog.
export function getToolsForWeek(weekKey, tools = TOOLS) {
  return tools
    .filter((tool) => tool?.discoveredAt && isoWeekKey(tool.discoveredAt) === weekKey)
    .sort((a, b) => new Date(b.discoveredAt) - new Date(a.discoveredAt))
}

// Every ISO week that has at least one discovered tool and has fully
// elapsed (its Sunday is already in the past), newest first — for the
// "past weeks" link list on /new. The current, still-filling week is
// deliberately excluded: its page would keep changing under a reader before
// the week is even over. `tools` is injectable for tests.
export function getClosedWeeks(limit = 8, tools = TOOLS) {
  const weeks = new Map() // weekKey -> that week's last millisecond (Sunday, UTC)
  for (const tool of tools) {
    if (!tool?.discoveredAt) continue
    const key = isoWeekKey(tool.discoveredAt)
    if (!key || weeks.has(key)) continue
    const startMs = Date.parse(weekStartIso(key))
    weeks.set(key, startMs + WEEK_MS - 1)
  }
  const now = Date.now()
  return [...weeks.entries()]
    .filter(([, sundayEnd]) => sundayEnd < now)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([key]) => key)
}
