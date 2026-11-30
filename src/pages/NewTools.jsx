import { Link } from 'react-router-dom'
import { BrandLogo, LOGO } from '../components/ui/Mascot'
import { useHead, SITE } from '../utils/head'
import { PRICE_LABELS, LEVEL_LABELS } from '../utils/toolsCatalog'
import { getNewTools, getClosedWeeks, weekStartIso } from '../utils/newTools'
import { isCatalogNoise } from '../utils/prominence'
import { timeAgo } from '../utils/communityData'
import { newestDiscovery, formatUpdated } from '../utils/freshness'
import { getFaviconUrl } from '../utils/faviconUrl'

// Public, crawlable, no session required — same tier as CategoryLanding.jsx
// and SharedStack.jsx. Reuses the already-tested getNewTools() util (the same
// one Discover.jsx's gated "New this week" strip already calls), just at a
// 30-day window instead of 7 so a public SEO page isn't empty most weeks.
export default function NewTools() {
  const tools = getNewTools(30).filter((t) => !isCatalogNoise(t))
  // The newest tool on this page, not the build time — see utils/freshness.js.
  const updated = newestDiscovery(tools)
  // Each one gets a permanent /new/:week page (NewToolsWeek.jsx) so a link to
  // "new tools this week" never dies once the rolling window moves past it.
  const closedWeeks = getClosedWeeks(8)

  useHead({
    title: `New AI tools this month (${tools.length} added) — Toolnaut`,
    description:
      'AI tools added to Toolnaut in the last 30 days, found by the nightly radar. What each one does, what it costs, and how hard it is to pick up.',
    path: '/new',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `New AI tools this month (${tools.length} added)`,
      url: `${SITE}/new`,
      ...(updated ? { dateModified: updated } : {}),
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: tools.length,
        itemListElement: tools.slice(0, 25).map((t, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: t.name,
          description: t.blurb,
          url: `${SITE}/ai-tools/${t.slug}`,
        })),
      },
    },
  })

  return (
    <div id="main-content" tabIndex={-1} className="mx-auto max-w-5xl px-5 py-10 lg:py-16">
      {/* /new is a radar landing page — people arrive here from search and
          shared links, so it can be someone's first screen. It had no mark at
          all. Same header and same LOGO.page scale as the other standalone
          pages. */}
      <header className="mb-8 flex items-center justify-between gap-4">
        <Link to="/" aria-label="Toolnaut home">
          <BrandLogo {...LOGO.page} />
        </Link>
        <Link to="/goal" className="nb-btn px-4 py-2 text-xs">
          Find your stack
        </Link>
      </header>

      <p className="text-xs font-medium uppercase tracking-[0.22em] cosmic-text">
        Fresh from the radar
      </p>
      <h1 className="arcade-heading mt-2 text-3xl sm:text-4xl">
        Newest AI tools added to Toolnaut
      </h1>
      {updated && (
        <p className="mt-2 text-xs text-zinc-400">
          Updated <time dateTime={updated}>{formatUpdated(updated)}</time>
        </p>
      )}
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-300">
        {tools.length > 0
          ? `${tools.length} tool${tools.length === 1 ? '' : 's'} added in the last 30 days, discovered automatically by Toolnaut's radar pipeline — nothing here is sponsored.`
          : "Toolnaut's radar pipeline discovers new AI tools daily from GitHub, Hacker News, Product Hunt and RSS — nothing sponsored, nothing hand-picked."}
      </p>

      <Link to="/goal" className="nb-btn mt-6 inline-block px-6 py-3 text-sm">
        Take the 60-second quiz for your own stack
      </Link>

      {tools.length === 0 ? (
        <p className="mt-10 text-sm text-zinc-400">No new tools in the last 30 days — check back soon.</p>
      ) : (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <div key={tool.slug} className="glass rounded-2xl p-5">
              <span className="flex items-center justify-between gap-1.5 text-[10px] font-bold text-zinc-400">
                <span className="truncate">{tool.sourceCategory}</span>
                <span className="shrink-0 text-exus-lime">Added {timeAgo(new Date(tool.discoveredAt).getTime())}</span>
              </span>
              <Link to={`/ai-tools/${tool.slug}`} className="arcade-heading mt-2 flex items-center gap-2 text-base hover:underline underline-offset-4">
                {getFaviconUrl(tool) && (
                  <img
                    src={getFaviconUrl(tool)}
                    alt=""
                    loading="lazy"
                    width={28}
                    height={28}
                    className="h-7 w-7 shrink-0 rounded-full"
                    onError={(e) => { e.currentTarget.style.display = 'none' }}
                  />
                )}
                {tool.name}
              </Link>
              <p className="mt-2 text-xs leading-relaxed text-zinc-300">{tool.blurb}</p>
              <div className="mt-3 flex items-center gap-2 text-[10px] font-bold text-zinc-500">
                <span className="rounded-full border border-white/20 px-2 py-0.5">{PRICE_LABELS[tool.price]}</span>
                <span className="rounded-full border border-white/20 px-2 py-0.5">{LEVEL_LABELS[tool.level]}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {closedWeeks.length > 0 && (
        <div className="mt-12">
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">Past weeks</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {closedWeeks.map((week) => (
              <li key={week}>
                <Link
                  to={`/new/${week}`}
                  className="rounded-full border border-white/20 px-3 py-1 text-xs text-zinc-300 hover:border-white/40 hover:text-white"
                >
                  {formatUpdated(weekStartIso(week)) || week}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-12 text-center">
        <Link
          to="/goal"
          className="glow-btn inline-block rounded-full bg-gradient-to-r from-exus-purple to-exus-cyan px-7 py-3 font-display text-sm font-semibold text-white"
        >
          Build my own stack
        </Link>
      </div>
    </div>
  )
}
