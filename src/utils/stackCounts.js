import { supabase, isSupabaseConfigured } from './supabase'

// Real per-tool "members have this in their stack" counts — the live
// roadmap's own top-ranked promise (see src/utils/roadmapData.js). Reads
// through public.tool_stack_counts() (supabase/migrations/0012_tool_stack_
// counts.sql), a security-definer aggregate over the private tool_refs
// table: callers learn how many accounts have a tool in their stack, never
// who.
//
// Same null contract as explorerCount/subscriberCount: a slug with no rows
// resolves to undefined (not in the Map), which callers must treat the same
// as "not known" — never render a zero. The map itself resolves to null when
// the migration has not run yet or the request failed, so a caller cannot
// tell "nobody has this" apart from "nobody has anything" by checking the map
// is empty; it must check for null first.

let cached
let inFlight

export async function toolStackCounts() {
  if (!isSupabaseConfigured) return null
  if (cached !== undefined) return cached
  if (inFlight) return inFlight

  inFlight = (async () => {
    try {
      const { data, error } = await supabase.rpc('tool_stack_counts')
      if (error || !Array.isArray(data)) return null
      const counts = new Map()
      for (const row of data) {
        const n = Number(row.member_count)
        if (row.tool_slug && Number.isFinite(n) && n > 0) counts.set(row.tool_slug, n)
      }
      return counts
    } catch {
      return null
    } finally {
      inFlight = undefined
    }
  })()

  const value = await inFlight
  // Only cache a real answer, so one flaky request cannot pin every card to
  // hidden for the rest of the tab.
  if (value !== null) cached = value
  return value
}
