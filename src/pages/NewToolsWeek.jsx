import { Link, useParams } from 'react-router-dom'
import { BrandLogo, LOGO } from '../components/ui/Mascot'
import { useHead, SITE } from '../utils/head'
import { PRICE_LABELS, LEVEL_LABELS } from '../utils/toolsCatalog'
import { getToolsForWeek, weekStartIso } from '../utils/newTools'
import { isCatalogNoise } from '../utils/prominence'
import { timeAgo } from '../utils/communityData'
import { newestDiscovery, formatUpdated } from '../utils/freshness'
import { getFaviconUrl } from '../utils/faviconUrl'

const DAY_MS = 24 * 60 * 60 * 1000

// A dated, permanent sibling of NewTools.jsx. That page is a rolling 30-day
// window — the same URL shows different tools every day, so last week's
// specific list has nowhere to live once it ages out. This freezes one ISO
// week's discoveries behind a stable URL instead: same markup, a fixed tool
// list instead of a rolling cutoff. A stale or guessed :week renders an
// empty-but-valid page rather than crashing, same discipline as SharedStack.
export default function NewToolsWeek() {
  const { week } = useParams()
  const tools = getToolsForWeek(week).filter((t) => !isCatalogNoise(t))
  const startIso = weekStartIso(week)
  const rangeLabel = startIso
    ? `${formatUpdated(startIso)} – ${formatUpdated(new Date(Date.parse(startIso) + 6 * DAY_MS).toISOString())}`
    : null
  const updated = newestDiscovery(tools)

  useHead({
    title: rangeLabel
      ? `New AI tools, week of ${formatUpdated(startIso)} (${tools.length} added) — Toolnaut`
      : 'New AI tools this week — Toolnaut',
    description: rangeLabel
      ? `AI tools added to Toolnaut during the week of ${formatUpdated(startIso)}, found by the nightly radar.`
      : 'An archived week of new AI tools found by the Toolnaut radar.',
    path: `/new/${week}`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: rangeLabel ? `New AI tools, week of ${formatUpdated(startIso)}` : 'New AI tools this week',
      url: `${SITE}/new/${week}`,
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
      <header className="mb-8 flex items-center justify-between gap-4">
        <Link to="/" aria-label="Toolnaut home">
          <BrandLogo {...LOGO.page} />
        </Link>
        <Link to="/new" className="nb-btn px-4 py-2 text-xs">
          ← Latest new tools
        </Link>
      </header>

      <p className="text-xs font-medium uppercase tracking-[0.22em] cosmic-text">
        Fresh from the radar — archived week
      </p>
      <h1 className="arcade-heading mt-2 text-3xl sm:text-4xl">
        {rangeLabel ? `New AI tools, ${rangeLabel}` : 'New AI tools this week'}
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-300">
        {tools.length > 0
          ? `${tools.length} tool${tools.length === 1 ? '' : 's'} added during this week, discovered automatically by Toolnaut's radar pipeline — nothing here is sponsored.`
          : "No new tools were found by Toolnaut's radar during this week."}
      </p>

      <Link to="/goal" className="nb-btn mt-6 inline-block px-6 py-3 text-sm">
        Take the 60-second quiz for your own stack
      </Link>

      {tools.length === 0 ? (
        <p className="mt-10 text-sm text-zinc-400">
          Nothing archived for this week — see{' '}
          <Link to="/new" className="underline underline-offset-4">
            what's new now
          </Link>
          .
        </p>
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
