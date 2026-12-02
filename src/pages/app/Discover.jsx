import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { TOOLS, CATEGORY_META, PRICE_LABELS, LEVEL_LABELS, getTool } from '../../utils/toolsCatalog'
import { matchScore, matchReasonShort } from '../../utils/matchScore'
import { byProminence, isCatalogNoise } from '../../utils/prominence'
import { getNewTools } from '../../utils/newTools'
import { loadRecentlyViewed } from '../../state/recentlyViewedStore'
import { loadStreak, daysSinceLastVisit } from '../../state/streakStore'
import { matchesQuery } from '../../utils/search'
import { getFacetCounts } from '../../utils/facetCounts'
import { isPrivacyConscious } from '../../utils/privacySignal'
import { compareByNewest, compareByName, compareByMemberCount } from '../../utils/sortResults'
import { toolStackCounts } from '../../utils/stackCounts'
import { loadQuiz } from '../../state/quizStore'
import { loadStack, addToStack, removeFromStack } from '../../state/stackStore'
import { loadFavorites, addFavorite, removeFavorite } from '../../state/favoritesStore'
import { allowSave } from '../../utils/saveLimit'
import { markActed } from '../../utils/funnel'
import { useAnalytics } from '../../hooks/useAnalytics'
import { EVENTS } from '../../utils/analyticsEvents'
import { haptic } from '../../utils/haptics'
import { buildSuggestToolUrl } from '../../utils/suggestTool'
import ToolCard from '../../components/app/ToolCard'

const PRICES = ['free', 'freemium', 'paid']
const LEVELS = ['beginner', 'intermediate', 'advanced']
const MAX_COMPARE = 4
// 'match' is the default and never appears in the URL, so an existing
// shared/bookmarked Discover link with no `sort` param keeps today's order.
const SORTS = [
  { key: 'match', label: 'Top match' },
  { key: 'newest', label: 'Newest' },
  { key: 'name', label: 'A-Z' },
  { key: 'members', label: 'Most added' },
]

// The catalog is ~750 tools and every one of them used to render at once:
// ~14,500 DOM nodes and a 58,000px-tall page on desktop, 167,000px on mobile,
// re-created on every keystroke in the search box. Nobody scrolls 750 cards;
// they search or filter. So render a screenful and let the rest be asked for.
const PAGE_SIZE = 24

function Pill({ active, onClick, children, count }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`arcade-chip press min-h-9 shrink-0 cursor-pointer ${active ? 'on' : ''} ${count === 0 ? 'opacity-50' : ''}`}
    >
      {children}
      {count != null && <span className="ml-1 opacity-60">{count}</span>}
    </button>
  )
}

// Tool discovery engine. All filter state lives in the URL so results are
// shareable and the back button restores them (APP-FLOW.md §5).
export default function Discover() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [stack, setStack] = useState(loadStack)
  const [favorites, setFavorites] = useState(loadFavorites)
  const [compare, setCompare] = useState([])
  const [suggestName, setSuggestName] = useState('')
  const [suggestUrl, setSuggestUrl] = useState('')
  const [memberCounts, setMemberCounts] = useState(null)
  const track = useAnalytics()

  // Fetched once per visit, same cached-RPC pattern as explorerCount/
  // subscriberCount — not a live subscription. Stays null (nothing rendered,
  // sort falls back to the match order) until it resolves.
  useEffect(() => {
    toolStackCounts().then(setMemberCounts)
  }, [])

  const quiz = loadQuiz()
  const answers = quiz.completed ? quiz.answers : null

  const q = searchParams.get('q') || ''
  const cat = searchParams.get('cat') || ''
  const price = searchParams.get('price') || ''
  const level = searchParams.get('level') || ''
  const privacy = searchParams.get('privacy') || ''
  const sort = searchParams.get('sort') || 'match'
  // Search is counted once per visit, not once per keystroke.
  const searchedRef = useRef(false)

  function setParam(key, value) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    setSearchParams(next, { replace: key === 'q' })
    // Discoverability: whether the filters and search get used at all.
    if (key === 'q') {
      if (value && !searchedRef.current) {
        searchedRef.current = true
        track(EVENTS.SEARCH_USED, {})
      }
    } else if (value) {
      track(EVENTS.FILTER_USED, { filter: key, value })
    }
  }

  function toggleCompare(slug) {
    setCompare((c) =>
      c.includes(slug) ? c.filter((s) => s !== slug) : c.length < MAX_COMPARE ? [...c, slug] : c,
    )
  }

  function toggleStack(tool) {
    if (stack.includes(tool.slug)) {
      setStack(removeFromStack(tool.slug))
    } else {
      haptic.select()
      setStack(addToStack(tool.slug))
      track(EVENTS.CTA_CLICK, { cta: 'add_to_stack', tool: tool.slug })
    }
  }

  function toggleFavorite(tool) {
    if (favorites.includes(tool.slug)) {
      setFavorites(removeFavorite(tool.slug))
    } else {
      // The plan saved-tools limit (Student: 10). Shows the upgrade notice.
      if (!allowSave(favorites.length)) return
      haptic.select()
      setFavorites(addFavorite(tool.slug))
      markActed(track, 'save', { slug: tool.slug, surface: 'discover' })
      track(EVENTS.CTA_CLICK, { cta: 'add_favorite', tool: tool.slug })
    }
  }

  // quiz.answers is a fresh object from every loadQuiz() call, so key on its
  // contents rather than identity — otherwise the memo below never hits and
  // actions unrelated to filtering (e.g. toggleStack) re-run this over all
  // TOOLS anyway.
  const answersKey = answers ? JSON.stringify(answers) : ''
  const tieBreak = useMemo(() => byProminence(answers?.domain), [answers?.domain])
  const results = useMemo(() => {
    const scored = TOOLS
      .filter((tool) =>
        (!cat || tool.category === cat) &&
        (!price || tool.price === price) &&
        (!level || tool.level === level) &&
        (!privacy || isPrivacyConscious(tool)) &&
        matchesQuery(tool, q),
      )
      .map((tool) => ({ ...tool, score: matchScore(tool, answers) }))

    if (sort === 'newest') return scored.sort(compareByNewest)
    if (sort === 'name') return scored.sort(compareByName)
    if (sort === 'members') return scored.sort(compareByMemberCount(memberCounts))
    // Score first, then prominence. The tiebreak used to carry most of the
    // weight here: matchScore's baseline overflowed its own ceiling, so
    // dozens of tools pinned at 99 and the real ordering was alphabetical.
    // The baseline is fixed and scores now spread, but prominence still
    // breaks the genuine ties.
    return scored.sort((a, b) => (b.score ?? 0) - (a.score ?? 0) || tieBreak(a, b))
  }, [q, cat, price, level, privacy, sort, answersKey, tieBreak, memberCounts])

  // Lets every filter pill show how many results it leads to before it's
  // clicked, instead of a blind guess-and-check loop against the grid below.
  const facetCounts = useMemo(() => getFacetCounts(TOOLS, { q, cat, price, level }), [q, cat, price, level])
  // "All" shows the query-only count (facets cleared), matching what clicking it does.
  const allCount = useMemo(() => TOOLS.filter((t) => matchesQuery(t, q)).length, [q])

  const hasFilters = !!(q || cat || price || level || privacy)

  // Paging is derived, not an effect: storing the filter signature alongside
  // the count resets the page during the same render that changes the filters,
  // so a new result set never flashes the previous page length first.
  const filterKey = `${q}|${cat}|${price}|${level}|${privacy}|${sort}`
  const [page, setPage] = useState({ key: filterKey, count: PAGE_SIZE })
  const visibleCount = page.key === filterKey ? page.count : PAGE_SIZE
  const visible = results.slice(0, visibleCount)
  const remaining = results.length - visible.length

  // Computed once: TOOLS is fully hydrated with live (radar-discovered) tools
  // before first render (see main.jsx), and discoveredAt never changes after.
  // Same filter as the ranking: "New this week" reads as an editorial pick, so
  // a scraped repo wearing a NEW badge there is the most prominent place the
  // catalog's few non-products could possibly land.
  // Recency order comes first from getNewTools(); when a domain is on file,
  // Array.prototype.sort's stability keeps that order within each group and
  // only moves same-domain tools ahead of the rest (a reorder, not a rescore).
  // A visitor's own visit log (already recorded for the streak dots) beats a
  // fixed window: a daily visitor sees only what's new since they last looked,
  // and someone back after a gap sees everything they missed, capped at the
  // streak log's own 28-day retention so a dormant account doesn't get an
  // unbounded dump. No prior visit on record (first-ever visit, cleared site
  // data) falls back to the original fixed 7-day window.
  const sinceLast = useMemo(() => daysSinceLastVisit(loadStreak().days), [])
  const freshWindowDays = sinceLast == null ? 7 : Math.min(Math.max(sinceLast, 1), 30)

  const freshTools = useMemo(() => {
    const candidates = getNewTools(freshWindowDays).filter((t) => !isCatalogNoise(t))
    const sorted = answers?.domain
      ? [...candidates].sort((a, b) => (a.category === answers.domain ? 0 : 1) - (b.category === answers.domain ? 0 : 1))
      : candidates
    return sorted.slice(0, 8)
  }, [answers?.domain, freshWindowDays])

  const hasFreshDomainMatch = !!(answers?.domain && freshTools.some((t) => t.category === answers.domain))

  // A personalised rail, not a catalog-wide one: computed once from whatever
  // was already recorded, no live subscription needed since nothing on this
  // page itself adds to the history (only ToolDetail does).
  const recentlyViewed = useMemo(
    () => loadRecentlyViewed().map((slug) => getTool(slug)).filter((t) => t && !isCatalogNoise(t)).slice(0, 6),
    [],
  )

  // For the no-results state: the categories that actually still have tools,
  // so every suggested escape route is guaranteed to lead somewhere.
  const suggestedCats = useMemo(
    () => Object.entries(CATEGORY_META).filter(([id]) => TOOLS.some((t) => t.category === id)).slice(0, 6),
    [],
  )

  const gridHeading = hasFilters
    ? `${results.length} RESULT${results.length === 1 ? '' : 'S'}`
    : answers
      ? 'Recommended for you'
      : 'All tools'

  // No local persistence or submission history — the GitHub issue itself is
  // the store, same division of labor as every other "opens GitHub" link.
  function submitSuggestion(e) {
    e.preventDefault()
    if (!suggestName.trim()) return
    track(EVENTS.CTA_CLICK, { cta: 'suggest_tool', from: 'empty_state' })
    window.open(buildSuggestToolUrl({ name: suggestName.trim(), url: suggestUrl.trim() }), '_blank', 'noopener')
    setSuggestName('')
    setSuggestUrl('')
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 lg:py-10 xl:max-w-6xl">
      <p className="text-xs font-medium uppercase tracking-[0.22em] cosmic-text">FIND</p>
      <h1 className="arcade-heading mt-2 text-3xl sm:text-4xl">
        {TOOLS.length.toLocaleString()} tools,<br/>ranked for you
      </h1>
      {!answers && (
        <p className="mt-3 text-sm text-zinc-400">
          <Link to="/goal" className="font-bold underline underline-offset-2" style={{ color: 'var(--lime)' }}>
            Take the quiz
          </Link>{' '}
          to unlock personal match scores.
        </p>
      )}

      <div className="mt-6">
        <label htmlFor="tool-search" className="sr-only">Search tools</label>
        <input
          id="tool-search"
          type="search"
          value={q}
          onChange={(e) => setParam('q', e.target.value)}
          placeholder='Try "video", "Anthropic" or "healthcare"...'
          className="w-full rounded-full px-5 py-3.5 text-base text-white placeholder:text-zinc-500 focus:outline-none"
          style={{
            background: 'rgba(20,18,31,0.9)',
            border: '2px solid #000',
            boxShadow: '0 10px 28px -14px rgba(0,0,0,0.7)',
          }}
        />
      </div>

      {freshTools.length > 0 && (
        <div className="mt-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
              {hasFreshDomainMatch
                ? `🆕 New in ${CATEGORY_META[answers.domain].name}`
                : sinceLast != null
                  ? '🆕 New since you were last here'
                  : '🆕 New this week'}
            </h2>
            <Link to="/new" className="flex min-h-11 items-center text-[10px] font-bold uppercase tracking-widest text-exus-lime hover:opacity-80">
              See the full feed →
            </Link>
          </div>
          <div className="no-scrollbar -mx-5 mt-2 flex gap-3 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            {freshTools.map((tool) => (
              <Link
                key={tool.slug}
                to={`/app/tools/${tool.slug}`}
                className="sticker group flex w-40 shrink-0 flex-col p-3"
              >
                <span className="arcade-heading compact text-sm group-hover:opacity-80">{tool.name}</span>
                <span className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-zinc-300">{tool.blurb}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {recentlyViewed.length > 0 && (
        <div className="mt-6">
          <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-500">Continue browsing</h2>
          <div className="no-scrollbar -mx-5 mt-2 flex gap-3 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            {recentlyViewed.map((tool) => (
              <Link
                key={tool.slug}
                to={`/app/tools/${tool.slug}`}
                className="sticker group flex w-40 shrink-0 flex-col p-3"
              >
                <span className="arcade-heading compact text-sm group-hover:opacity-80">{tool.name}</span>
                <span className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-zinc-300">{tool.blurb}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* filter rows swipe horizontally on mobile, wrap on wide screens */}
      <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        <Pill active={!cat} onClick={() => setParam('cat', '')} count={allCount}>All</Pill>
        {Object.entries(CATEGORY_META).map(([id, meta]) => (
          <Pill key={id} active={cat === id} onClick={() => setParam('cat', cat === id ? '' : id)} count={facetCounts.categories[id] || 0}>
            {meta.name}
          </Pill>
        ))}
      </div>

      <div className="no-scrollbar -mx-5 mt-3 flex items-center gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        <span className="shrink-0 text-xs uppercase tracking-widest text-zinc-600">Price</span>
        {PRICES.map((p) => (
          <Pill key={p} active={price === p} onClick={() => setParam('price', price === p ? '' : p)} count={facetCounts.prices[p] || 0}>
            {PRICE_LABELS[p]}
          </Pill>
        ))}
        <span className="ml-3 shrink-0 text-xs uppercase tracking-widest text-zinc-600">Level</span>
        {LEVELS.map((l) => (
          <Pill key={l} active={level === l} onClick={() => setParam('level', level === l ? '' : l)} count={facetCounts.levels[l] || 0}>
            {LEVEL_LABELS[l]}
          </Pill>
        ))}
        <span className="ml-3 shrink-0 text-xs uppercase tracking-widest text-zinc-600">Sort</span>
        {SORTS.map(({ key, label }) => (
          <Pill key={key} active={sort === key} onClick={() => setParam('sort', key === 'match' ? '' : key)}>
            {label}
          </Pill>
        ))}
        <Pill active={!!privacy} onClick={() => setParam('privacy', privacy ? '' : '1')}>
          🔒 Privacy-conscious
        </Pill>
      </div>

      {results.length === 0 ? (
        /* A dead end is where people leave. Name what was searched, then hand
           back routes that are known to have tools behind them. */
        <div className="mt-12">
          <h2 className="arcade-heading section text-xl sm:text-2xl">No tools match</h2>
          <p className="mt-3 max-w-md text-sm text-zinc-400">
            {q ? <>Nothing in the catalog matches “<span className="font-bold text-white">{q}</span>”</> : 'Nothing matches these filters'}
            {(cat || price || level || privacy) && ' with the filters you have on'}. Try a
            broader search, or jump into a category that has tools waiting:
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {suggestedCats.map(([id, meta]) => (
              <button
                key={id}
                onClick={() => { setSearchParams({ cat: id }); track(EVENTS.FILTER_USED, { filter: 'cat', value: id, from: 'empty_state' }); haptic.tap() }}
                className="arcade-chip press min-h-11 cursor-pointer"
              >
                {meta.name}
              </button>
            ))}
          </div>
          <button
            onClick={() => setSearchParams({})}
            className="nb-btn dark mt-6 min-h-11 px-4 py-2 text-xs"
          >
            Clear all filters
          </button>

          {/* Last-resort block for someone who tried both escape routes above
              and still found nothing — captures the signal a dead-end search
              would otherwise just throw away. */}
          <form onSubmit={submitSuggestion} className="glass mt-8 max-w-md rounded-2xl p-4">
            <p className="font-display text-sm font-semibold text-white">🔭 Don't see it? Suggest a tool</p>
            <label htmlFor="suggest-name" className="sr-only">Tool name</label>
            <input
              id="suggest-name"
              value={suggestName}
              onChange={(e) => setSuggestName(e.target.value)}
              placeholder="Tool name"
              className="mt-3 w-full rounded-lg bg-black/30 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
            />
            <label htmlFor="suggest-url" className="sr-only">Tool URL (optional)</label>
            <input
              id="suggest-url"
              value={suggestUrl}
              onChange={(e) => setSuggestUrl(e.target.value)}
              placeholder="URL (optional)"
              className="mt-2 w-full rounded-lg bg-black/30 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
            />
            <button type="submit" disabled={!suggestName.trim()} className="nb-btn mt-3 min-h-11 px-4 py-2 text-xs disabled:opacity-50">
              Suggest it
            </button>
          </form>
        </div>
      ) : (
        <>
          <div className="mt-8 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="arcade-heading section text-xl sm:text-2xl">{gridHeading}</h2>
            {hasFilters && (
              <button
                onClick={() => setSearchParams({})}
                className="press font-display text-[10px] font-semibold text-zinc-400 underline underline-offset-4 hover:text-white"
              >
                Clear filters
              </button>
            )}
          </div>

          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((tool, i) => (
              <ToolCard showFit={false}
                key={tool.slug}
                tool={tool}
                index={i}
                reason={matchReasonShort(tool, answers)}
                memberCount={memberCounts?.get(tool.slug)}
                inStack={stack.includes(tool.slug)}
                onToggleStack={toggleStack}
                isFavorite={favorites.includes(tool.slug)}
                onToggleFavorite={toggleFavorite}
                compare={{
                  checked: compare.includes(tool.slug),
                  disabled: !compare.includes(tool.slug) && compare.length >= MAX_COMPARE,
                  onToggle: toggleCompare,
                }}
              />
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center gap-3 pb-4">
            {/* aria-live so a screen reader hears the list grow after LOAD MORE
                — the button stays put and nothing else announces the change. */}
            <p aria-live="polite" className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Showing {visible.length} of {results.length} tools
            </p>
            {remaining > 0 && (
              <button
                onClick={() => { haptic.tap(); setPage({ key: filterKey, count: visibleCount + PAGE_SIZE }) }}
                className="nb-btn min-h-11 px-6 py-3 text-sm"
              >
                LOAD {Math.min(remaining, PAGE_SIZE)} MORE
              </button>
            )}
          </div>
        </>
      )}

      {compare.length >= 2 && (
        <div
          role="region"
          aria-label="Compare selection"
          /* clears the mobile bottom nav, which it used to sit directly on top
             of — the nav is 64px plus its 2px lime border plus the safe area */
          className="fixed inset-x-0 bottom-[calc(4.125rem+env(safe-area-inset-bottom))] z-40 flex flex-wrap items-center justify-center gap-3 px-5 py-4 lg:bottom-0"
          style={{ background: 'rgba(10,9,16,0.96)', borderTop: '2px solid #000', boxShadow: '0 -3px 0 #000' }}
        >
          <p className="text-xs font-bold uppercase tracking-wider text-zinc-300">
            {compare.length} of {MAX_COMPARE} selected
          </p>
          <Link
            to={`/app/compare?tools=${compare.map(encodeURIComponent).join(',')}`}
            className="nb-btn min-h-11 px-5 py-2.5 text-xs"
          >
            COMPARE ({compare.length}) →
          </Link>
          <button onClick={() => setCompare([])} className="nb-btn dark min-h-11 px-4 py-2.5 text-xs">
            CLEAR
          </button>
        </div>
      )}
    </div>
  )
}
