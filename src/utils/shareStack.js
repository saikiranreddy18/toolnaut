// A shared stack is just its tool slugs — no persona, quiz answers, or
// progress — so an old link keeps working even after generatePersona() or
// the quiz questions change later.
export function encodeStackSlugs(slugs) {
  const clean = [...new Set((slugs || []).filter(Boolean))]
  return clean.map(encodeURIComponent).join(',')
}

export function decodeStackSlugs(param) {
  if (!param) return []
  return param
    .split(',')
    .map((s) => { try { return decodeURIComponent(s.trim()) } catch { return '' } })
    .filter(Boolean)
}

// Static text for pasting into a resume, Notion page or Slack message — a
// different moment from the live /s/:slugs link, which needs a reader to
// open a browser. persona.career (e.g. "Mid-level Developer") heads it when
// known; falls back to the domain name, then a generic label.
export function stackToMarkdown(allStackTools, persona, shareUrl) {
  const label = persona?.career || persona?.category?.name
  const heading = label ? `${label}'s AI stack` : 'My AI stack'
  const lines = [`## ${heading}`, '']
  for (const t of allStackTools || []) {
    if (!t?.name) continue
    lines.push(`- **${t.name}**${t.blurb ? ` — ${t.blurb}` : ''}`)
  }
  if (shareUrl) {
    lines.push('')
    lines.push(`See it live: ${shareUrl}`)
  }
  return lines.join('\n')
}
