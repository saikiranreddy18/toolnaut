# Toolnaut dev log

One section per day, written by the autonomous dev routine at its end-of-day
run (16:51 UTC / 22:21 IST). Newest day first.

Each day records what was researched, which competitive gap was chosen, what
shipped, and what is queued next. The ranked gap list itself lives in
[docs/research-backlog.md](docs/research-backlog.md).

---

## 2026-12-02

**Radar health:** `OK` — 2 runs in the last 26h window, 17 tools published
today (12 at 06:58 UTC, 5 at 17:01 UTC), feed now at 744 tools. CI was green
on master and no open `agent-fixable` issues at the start of this run, so the
feature run proceeded with no urgent work ahead of it.

**Researched today:** four passes (00:12, 03:11, 09:13, 15:12 UTC) re-swept
competitors (trust scores, deals, review sentiment, Futurepedia/G2/i18n) and
re-verified the backlog's stalest OPEN entries — no new gap survived any of
them. The one real find came mid-day at 12:13 UTC: a prior pass had
misidentified "a live count of who's actually using each tool" (the live
roadmap's own #1 item, visible on `/changelog` today) as the same gap as the
still-open "browsable gallery of shared stacks" entry. They're unrelated —
this one needs no new table, since `tool_refs` already holds the exact rows,
just no cross-user read path. That correction is also what this run built.

**Shipped today:** **`257f15f`** — real per-tool stack-adoption counts.
`public.tool_stack_counts()` is a new security-definer SQL function
(`supabase/migrations/0012_tool_stack_counts.sql`), same proven shape as
`explorer_count()`/`subscriber_count()`: no new table, no change to
`tool_refs`'s existing RLS policies, just a `group by tool_slug` aggregate
grantable to `anon`/`authenticated`. `src/utils/stackCounts.js` mirrors
`explorerCount.js`'s cache-once/null-means-unknown contract exactly. Surfaced
in the two places the roadmap copy points at: an "In N members' stacks" line
on `ToolCard.jsx` (Discover's cards only, as scoped — Favorites/Stack pass no
`memberCount` so nothing changes there) and a new "Most added" sort pill on
Discover, backed by `compareByMemberCount` in `sortResults.js`. Removed the
matching line from `roadmapData.js`'s roadmap and added a `changelogData.js`
entry. Chosen over the day's other live leads because it was the
highest-priority item on Toolnaut's own public roadmap, needed zero schema
change, and had the clearest reuse of an already-proven pattern. 9 files
changed, +269/-8. New `test/stack-counts.test.mjs` runs the real SQL function
against PGlite built from every migration (idempotent re-adds, `saved` vs.
`stack` kind, removal, anon-execute grant, underlying-table RLS — mirroring
`subscriber-count.test.mjs`'s structure); `test/sort-results.test.mjs` gained
four cases for the new comparator. All 373 app+radar tests pass, build is
clean, and a real headless-browser smoke run confirms `/app/discover` and
every other route still render with 0 console errors.
**Partially visible today, not fully live yet:** the Discover UI — the new
sort pill and the (empty, for now) spot for the member-count line — deploys
immediately, pure client-side React plus one new RPC call that fails closed.
The counts themselves do not appear until
`supabase/migrations/0012_tool_stack_counts.sql` is run against the
production Supabase project, the same manual step every migration in this
repo has needed since `0001_explorers.sql`. Until then `toolStackCounts()`
resolves to `null` and the page looks exactly as it did yesterday — confirmed
by the clean smoke run, which found no console error on `/app/discover`
with no migration applied in this sandbox either.

**Queued next:** the backlog's next-most-developed OPEN entries needing no
backend work are the "no browsable gallery of shared stacks" item (the
roadmap's #2, sized S/M because it needs a brand-new table) and the
embeddable "Featured on Toolnaut" badge, open since 2026-09-13. The
dormant-user win-back email, welcome/onboarding email, and price-change
detection gaps remain the most-aged backend-shaped entries still OPEN.

---

## 2026-12-01

**Radar health:** `OK` — 2 runs in the last 26h window, 1 tool published in
the most recent run (10:11 UTC, 7.9h before this write-up), feed now at 727
published tools. `npm run radar:health` exits 0. CI was green on master and no
open `agent-fixable` issues at the start of this run, so the feature run
proceeded straight into the backlog.

**Researched today:** four passes before this one. 00:09 UTC re-verified the
vendor-claim-listing entry and fixed drifted line references; 03:06 UTC
re-verified the tool-graveyard entry, zero drift; 06:13 UTC re-verified the
stalest OPEN entry and logged a competitor sweep; 09:12 UTC logged today's one
genuinely new gap — every crawlable page on the site (6 category pages, all
1,100+ tool pages) sharing the homepage's one `og:image`, title and
description already personalized per route but the social-preview picture
never was; 12:10 and 15:10 UTC re-verified the stalest OPEN entry twice more,
no drift either time. That 09:12 entry is the one this run drained.

**Shipped today:** **`ab5c2b6`** — per-category `og:image`/`twitter:image` on
every category and tool page. `scripts/make-category-og-images.mjs` renders 6
static 1200×630 PNGs to `public/og/<category>.png` (Playwright screenshot,
copying `make-checkout-logo.mjs`'s exact existing pattern — no new
dependency); `toolSeo.js` gained `toolOgImage(t)`; `useHead()` gained an
optional `image` param, wired from `CategoryLanding.jsx`; `gen-tool-pages.mjs`
and `prerender.mjs` both now swap `og:image`/`twitter:image` the same way they
already swap title/description/canonical. Verified post-build by grepping
`dist/`: the homepage keeps `og.png`, `/tools/design` now serves
`/og/design.png`, and a sampled `/ai-tools/<slug>` page serves its tool's own
category image. One correction to the backlog entry's own research along the
way: it claimed `CategoryLanding.jsx` already had a per-category icon glyph to
copy — it does not, confirmed by searching the whole of `src/` for any such
map, so the rendered image uses the site's own icon mark + category name +
`CATEGORY_META`'s accent color instead. All 365 tests pass, build confirms
the swapped tags in `dist/`, smoke renders every route with 0 console errors.
**Visible on the live site immediately** — pure build-time/static-HTML
change, no backend dependency, deploys straight from this push (a fresh
social-card fetch, e.g. pasting a link into Slack, will show the new picture
right away; a platform that already cached the old card from an earlier share
may keep showing it until that cache expires, which is normal for every og:
image change anywhere).

**Queued next:** the email-capture/welcome-email function-slot conflict still
blocks the dormant-user win-back email and the degraded-stack-tool
notification entries (both OPEN, both scoped down to extending the existing
`alerts-send.js` cron rather than a new function slot). Price-change
detection and the weekly-trending-tools Pro-tier promise remain the next
backend-free-ish candidates worth a closer look.

---

## 2026-11-30

**Radar health:** `OK` — 2 runs in the last 26h window, 2 tools published in
the most recent run (02:57 UTC, 15.3h before this write-up), feed now at 716
published tools. `npm run radar:health` exits 0, no NO-PUBLISH/NO-SOURCE
symptoms. CI was green on master and no open `agent-fixable` issues at the
start of this run, so the feature run proceeded with no urgent work ahead of
it.

**Researched today:** three hourly passes (00:03, 06:03, 12:03 UTC) all
re-verified the backlog's stalest OPEN entry and found zero drift (one fixed
a migration-number citation drifted across three entries) — nothing new
logged today. The gap this run drained was itself logged yesterday at 09:07
UTC: `/new`'s rolling 30-day window has no per-week permalink, unlike
FutureTools.io's dated newsletter archive, and it had already been deepened
to a buildable S-sized spec.

**Shipped today:** **`2f2fefa`** — permanent weekly archive pages at
`/new/:week`. `isoWeekKey()`/`getToolsForWeek()`/`getClosedWeeks()` in
`src/utils/newTools.js` bucket radar-discovered tools by ISO-8601 week;
`NewToolsWeek.jsx` clones `NewTools.jsx`'s card grid for one frozen week
instead of a rolling cutoff; `/new` now lists the 8 most recent closed weeks
as dated pills below its live grid. `scripts/stamp-sitemap.mjs` gained a
second pass (`addWeeklyArchiveUrls()`) that adds one `changefreq=never`
sitemap entry per closed week, dated by that week's newest `discoveredAt` —
never the build time, same discipline the existing lastmod stamping already
follows. Chosen over the other build-ready-ish OPEN gaps (price-change
detection, dormant-user win-back email, public email capture, weekly
trending tools) because it was the only one with zero backend/Vercel-function
dependency this run could verify end-to-end — those all still need the
email-capture/welcome-email function-slot conflict resolved first, or a
Supabase table that doesn't exist yet. 16 new/extended tests across
`test/new-tools.test.mjs` (new) and `test/freshness.test.mjs`. All 365
app+radar tests pass, build confirms 10 weekly-archive sitemap URLs written
without colliding with `gen-tool-pages.mjs`'s later sitemap append, smoke
covers both `/new` and an empty-week URL cleanly, and a real headless-browser
check confirmed the "Past weeks" pills render and link to correctly dated,
populated archive pages. **Visible on the live site immediately** —
pure client-side React plus a build-time sitemap addition, no backend/radar
dependency, deploys straight from this push.

**Queued next:** the email-capture/welcome-email function-slot conflict
still blocks both of those OPEN gaps; price-change detection and the
weekly-trending-tools Pro-tier promise are the next backend-free-ish
candidates worth a closer look; dormant-user win-back email remains the
most-aged backend-dependent entry still OPEN.

---

## 2026-11-29

**Radar health:** `OK` — 3 runs in the last 26h window, 6 tools published in
the most recent run (17:55 UTC, 20 minutes before this write-up), feed now
at 714 published tools. `npm run radar:health` exits 0, no NO-PUBLISH/
NO-SOURCE symptoms. No CI red on master at the start of this run, no open
`agent-fixable` issues — clean feature run with no urgent work ahead of it.

**Researched today:** five hourly passes (00:12, 03:07, 06:10, 09:10, 12:12,
15:11 UTC) kept the backlog honest: 00:12 re-verified category-subpages
(zero drift) and ruled out i18n (no second-language catalog data to back
it); 03:07 flagged that the still-OPEN email-capture and welcome-email gaps
both reach for the same single Vercel function slot and need a shared note
so a later run doesn't scaffold two competing `api/` routes; 06:10
re-verified the catalog-recheck job gap, still zero drift; 09:10 logged a
genuinely new gap (`/new`'s rolling 30-day window has no per-week permalink,
unlike FutureTools.io's dated newsletter archive); 12:12 re-verified the
embeddable-badge gap and studied three TAAFT-inspired angles, none clearing
the bar; 15:11 found nothing new, backlog "fully saturated" for that pass.

**Shipped today:** **`1f2225e`** — "Copy as text" on `/app/stack`, the
portable-stack-copy gap logged 2026-11-26. `stackToMarkdown()` in
`src/utils/shareStack.js` formats `persona.career` (falling back to the
domain name, then "My AI stack") as a heading, one bullet per tool
(`- **{name}** — {blurb}`), and the same `/s/:slugs` link `copyShareLink`
already builds as a "see it live" footer. New button next to the existing
"🔗 Share" one on `Stack.jsx`, same copy-to-clipboard-with-transient-label
pattern, own `copiedText` state so the two don't collide. Chosen over the
other build-ready OPEN gaps (price-change detection, dormant-user win-back
email, public email capture, no-public-email-capture growth loop) because
it's the only one that's pure client-side with no backend dependency —
those all need a Supabase/Vercel-function side this run couldn't verify
end-to-end today. 6 new tests in `test/share-stack.test.mjs`, which also
backfills coverage for `encodeStackSlugs`/`decodeStackSlugs` (previously
untested). All 465 app+radar tests pass, build and smoke clean, and verified
live in a headless browser against a completed-quiz persona — clipboard
reads back the exact Markdown block. **Visible on the live site
immediately** — pure client-side React, no backend/radar dependency,
deploys straight from this push.

**Queued next:** the email-capture/welcome-email function-slot conflict
needs resolving before either gets built (03:07's note); the `/new`
permalink-archive gap and price-change detection are both scoped to M and
build-ready; dormant-user win-back email is the most-aged backend-dependent
gap still OPEN.

---

## 2026-11-28

**Radar health:** `OK` — 3 runs in the last 26h window, 7 tools published in
the most recent run (37 minutes before this write-up), feed now at 706
published tools. `npm run radar:health` exits 0, no NO-PUBLISH/NO-SOURCE
symptoms. No CI red on master, no open `agent-fixable` issues — this was a
clean feature run with no urgent work ahead of it.

**Researched today:** the hourly research runs through the day kept
re-verifying the backlog's oldest OPEN entries (AI copilot/Team tier, the
embeddable badge, the catalog re-check job) and found zero drift, so nothing
new was logged until this run. The most fully-developed OPEN gap by a wide
margin was the referral/invite-a-friend entry from this morning's 00:13 UTC
pass — it already named exact files, functions, a table schema and a build
size (M), so this run built it rather than deepening or logging anything else.

**Shipped today:** **`ffe5964`** — referral / invite-a-friend trial bonus.
Toolnaut already grants every new account a 7-day trial
(`TRIAL_DAYS` in `api/entitlement.js`) with no acquisition loop wired to it —
this reuses that exact mechanic instead of inventing a cash/credit reward
the product can't back. A signed-in account gets a "copy invite link" button
in Settings' Account card (`${origin}/?ref=<their auth id>`); a new
`src/utils/referral.js` stashes `?ref=` into plain `localStorage` on app boot
(before any OAuth redirect, which never carries the param back) and sends it
once on the first entitlement fetch after sign-in. The server only acts on it
inside `api/entitlement.js`'s existing first-grant branch — a returning user,
a retried request, or a self-referral are all no-ops — and extends both
sides' `ends_at` by 7 days without touching `plan_code`/`source`, so
`metrics.js`'s trial-vs-paid split stays correct. Referrers cap at 5 lifetime
credits (35 bonus days max). New `supabase/migrations/0011_referrals.sql`
table, RLS enabled with zero policies, same service-role-only shape as
`payment_transactions`/`webhook_events`. 9 new/changed files, +357/-2 lines.
Two new test files (`test/referral.test.mjs`, `test/referral-credit.test.mjs`)
cover the capture/consume one-shot behaviour and the crediting branches
(valid referral, self-referral, invalid code, duplicate/retried referral,
referrer past the cap) against a fake PostgREST, same style as
`entitlement-activation.test.mjs`. All 460 app+radar tests pass, build and
smoke are clean.

**Partially visible today, not fully live yet:** the "copy invite link"
button itself deploys and renders immediately — pure client-side React, no
backend dependency. The bonus-crediting half does not take effect until
`supabase/migrations/0011_referrals.sql` is run against the production
Supabase project (same manual step every migration in this repo needs,
per each file's own "Run once in Supabase → SQL Editor" comment). Until then
`creditReferral`'s insert fails closed — no crash, no bonus, the trial grant
itself is unaffected — so a visitor copying and using an invite link today
gets a working link with no reward behind it yet. Flagging this explicitly
rather than letting it read as shipped-and-working end to end.

**Queued next:** the backlog's next-most-developed OPEN entries are the
public developer-facing education content gap, the "no public email capture"
growth-loop gap, and the dormant-user win-back email — none are scoped to
the referral entry's level of detail yet, so a research run should deepen
one of those before the next feature run reaches for it.

---

## 2026-11-27

**Radar health:** `OK` — 2 runs in the last 26h window, 8 tools published in
the most recent run (14.3h before this write-up), feed now at 691 published
tools. `npm run radar:health` exits 0, no NO-PUBLISH/NO-SOURCE symptoms.

**Researched today:** the hourly automation kept the backlog moving —
logged two genuinely new gaps (price-change detection: `radar/schema.js`'s
`contentHash()` already hashes `price` but is only ever computed at creation
time, never re-compared, so a Pro-tier "Price changes" promise in
`capabilityMatrix.js` has nothing behind it; a dormant-user win-back email,
scoped to extend the existing `alerts-send.js` cron rather than spend a new
Vercel function slot) and one re-verification pass that found zero drift on
the oldest OPEN benchmark entry, just corrected a stale insertion-point note
in its own plan.

**Shipped today:** **`6f02989`** — favicons on the 8 tool-card surfaces
that still rendered text-only rows: `CategoryLanding.jsx` and `ToolPublic.jsx`
(the two highest-intent, most-crawlable SEO pages), `NewTools.jsx`,
`SharedStack.jsx` and `PublicCompare.jsx` (the growth-loop pages a
non-signed-in recipient sees first), `CollectionDetail.jsx`, `SearchTools.jsx`
and `Compare.jsx` (desktop table + mobile cards). This was a tracked
follow-up to the "No tool has a visual identity" gap shipped two days ago,
which deliberately scoped itself to `ToolCard.jsx`/`ToolDetail.jsx` only and
named the rest as a cheap, separate follow-up — it sat OPEN since
2026-11-26 21:03 UTC until today. Reused the already-shipped
`getFaviconUrl()` util and Google favicon service with no changes to either.
One deliberate deviation from the backlog's plan: those 8 files map over a
tool list inline rather than through a shared card component, so there's no
per-row slot for a `useState` broken-image flag the way `ToolCard.jsx` has
one — used `onError={(e) => e.currentTarget.style.display = 'none'}` directly
on each `<img>` instead, same "never a broken image" guarantee without adding
per-item state to a list render. **Visible on the live site immediately** —
pure client-side React, no backend/radar dependency, deploys straight from
this push.

**Queued next:** price-change detection (M, depends on a sibling
"never re-checked" reachability job that's also still OPEN — don't build two
competing daily-slice schedulers), dormant-user win-back email (needs the
Supabase/Vercel-function side, not pure client-side), and the public-browsable
shared-stacks gallery and OG-preview-for-share-links gaps still sitting OPEN
from earlier passes.

---

## 2026-11-26

**Radar health:** `OK` — 2 runs in the last 26h (19:20 UTC 11-25, 03:46 UTC
11-26), 9 tools published total (6 + 3), feed now at 678 published tools. No
NO-PUBLISH or NO-SOURCE symptoms; `npm run radar:health` exits 0.

**Researched today:** four hourly passes (00:07, 03:03, 09:07, 12:04, 15:03
UTC — five total counting the 00:07 run from the previous slot's tail) kept
the backlog honest rather than padding it. 03:03 studied five fresh angles
(multi-stack folders, product screenshots on cards, a referral loop,
light-mode theming, search typeahead) and logged none — each either had no
competitor precedent in this niche, contradicted an existing on-site trust
claim, or needed backend/infra scope this static SPA can't carry. 09:07
re-verified the stalest OPEN entry (role-based progress benchmark, zero
drift) and logged one genuinely new, build-ready gap: turning the 4-week
roadmap's milestones into a downloadable calendar file. 12:04 and 15:03 found
nothing new (a compliance-badge idea was rejected for too-thin catalog data;
reduced-motion a11y and dead-tool suggestions were both already covered).

**Shipped today:** **`20554b3`** — "Add to calendar" on `/app/learning`, the
roadmap-calendar gap logged at 09:07 UTC today. `src/utils/roadmapCalendar.js`
is a new pure function, `roadmapToIcs(milestones)`, that hand-builds a
RFC 5545 `.ics` file (no new dependency): one all-day `VEVENT` per
week/milestone — not per step, so a 4-week plan doesn't spam 12-16 calendar
entries — anchored at generation time (`today + (week-1)*7` days), with
proper comma/semicolon/newline escaping and 75-octet line folding. Wired into
`Learning.jsx` as a second button next to the existing "🖨️ Export as PDF",
reusing the same `canExportRoadmap` entitlement gate and `Blob` + temporary
`<a download>` pattern `exportUserData.js`'s "Download my data" button
already established. Chosen over the other build-ready OPEN gap from the same
research pass ("copy stack as text/Markdown" — also S-sized and solid, but
the calendar export maps more directly to the product's own "guided roadmap"
promise and resurfaces at the moment it's supposed to matter, not just at
share time).
5 new tests in `test/roadmap-calendar.test.mjs` (VCALENDAR structure, 7-day
anchoring, RFC 5545 escaping, step-joining, stable per-milestone UIDs) — all
341 app tests pass, 109 radar tests pass, `npm run build` clean, `npm run
smoke` 29/29 routes with 0 console errors. Beyond the three required checks,
also drove it end-to-end in a real headless-Chromium preview with a seeded
completed quiz: clicked the real button, captured the real downloaded file,
and confirmed its four `VEVENT`s, dates and escaped text by eye before
shipping.
**This is visible on toolnaut.xyz today** — `/app/learning` is a live app
route; any signed-in or guest user with a completed quiz sees the new button
and gets a real file the moment this deploy finishes.

**Verification:** all three checks green locally before pushing straight to
`master` (session again started in a detached HEAD, one commit behind
`origin/master` — same pattern noted yesterday; fast-forwarded and reattached
`master` to it before pushing). `git log`/`git push` confirm `20554b3` landed
on `origin/master`.

**Queued next:** with the calendar-export gap shipped, the next highest-value
OPEN entries are "copy stack as Markdown/text" (found the same research pass,
S-sized, not built today), "Weekly trending tools" (account data already
exists, unused), and the role-based progress benchmark (re-verified twice
this week, zero drift, still the stalest OPEN entry by last-check date). The
same four feature PRs (#75, #86, #91, #105) remain open and unmerged from
earlier push-guard failures (tracked on issue #67); none were rebuilt or
duplicated this run.

---

## 2026-11-25

**Radar health:** `OK` — 2 runs in the last 24h (20:11 UTC 11-24, 04:35 UTC
11-25), 17 tools published total (8 + 9), feed now at 669 published tools. No
NO-PUBLISH or NO-SOURCE symptoms; `npm run radar:health` exits 0.

**Researched today:** five hourly passes (00:03, 06:03, 09:03, 12:03, 15:04
UTC) kept deepening rather than padding the backlog with new one-liners. The
00:03 and 15:04 checks re-verified "No tool has a visual identity" (favicons)
as the single stalest, most build-ready OPEN entry and re-ran its standing
sandbox-network check each time, per its own instruction to never trust a
prior day's result. The 12:03 check went further: it re-ran that same
throwaway check against both installed Chromium binaries and found the
09-13/09-14 "never verify locally again" conclusion no longer held — both
launches resolved the Google favicon URL in under a second, overriding the
old guidance. 06:03 and 09:03 each tried two fresh competitor angles
(saved-search alerts, a keyboard cheat sheet, claim-listing badges, 2026
directory trend pieces) and found nothing new to log, plus a clean a11y spot
check on yesterday's privacy-facet ship.

**Shipped today:** **`60dfda9`** — the favicon/logo gap flagged
above, the oldest OPEN entry in the backlog (found 2026-08-31, reverted once
on 2026-09-13 for a sandbox-specific false negative). Built exactly as
scoped: new pure util `src/utils/faviconUrl.js` (`getFaviconUrl`, backed by
Google's `s2/favicons` service, `null` on a missing/malformed `website`
field), a 28px `<img>` next to `ToolCard.jsx`'s tool-name heading, and a 56px
`<img>` next to `ToolDetail.jsx`'s `<h1>` — both decorative (`alt=""`),
lazy-loaded, and hiding themselves via `onError` rather than showing a
broken-image icon. `CategoryLanding.jsx`/`NewTools.jsx`/`SharedStack.jsx`/
`Compare.jsx` intentionally do not get a logo yet, per the entry's own v1/v2
scope split — a cheap, separately-shippable follow-up once this is proven on
the two highest-traffic surfaces.
Today's sandbox re-check (per the entry's standing instruction) resolved the
Google favicon URL in ~1.1s with no hang or cert error, so `npm run smoke`
ran for real rather than being skipped on a leap of faith. It caught one
genuine issue first try: three catalog domains (`gentle-ai.gentleman
programming.com`, `agenttuneup.ai`, `audioreality.ai`) have no icon Google's
favicon service can resolve, and the browser's generic 404 console text
carries no URL, so `scripts/smoke.mjs`'s existing text-based favicon filter
never actually matched it. Fixed the verifier itself (allowed — it's the
smoke script, not a workflow) to track those 4xx responses by URL via a
`response` listener instead of guessing from console text. Re-ran clean
after that: `npm test` 336/336 (5 new in `test/favicon-url.test.mjs`),
`npm run build`, `npm run smoke` 29/29 routes with 0 console errors.
Verified visually in a real preview build — ChatGPT's OpenAI mark renders at
both card and detail scale.
**This is visible on toolnaut.xyz today** — Discover and every tool detail
page are live app routes rendered the moment this deploy finishes; no other
pipeline gates it.

**Verification:** all three checks green locally before pushing straight to
`master` (session started in a detached HEAD 18 commits behind
`origin/master`; fast-forwarded first). `git log`/`git push` confirm the
commit landed on `origin/master`.

**Queued next:** with the favicon gap shipped, the next highest-ranked OPEN
entries are "Weekly trending tools" (account data already exists, unused),
the role-based progress benchmark (now the single stalest OPEN entry), and
the embeddable "Featured on Toolnaut" badge — all re-verified against current
`master` within the last week. Four feature PRs (#75, #86, #91, #105) remain
open and unmerged from push-guard failures in earlier runs (tracked on issue
#67); none were rebuilt or duplicated this run.

---

## 2026-11-24

**Radar health:** `OK` — 2 runs in the last 24h (21:28 UTC 11-23, 05:31 UTC
11-24), 10 tools published total, feed now at 652 published tools. No
NO-PUBLISH or NO-SOURCE symptoms; `npm run radar:health` exits 0.

**Researched today:** no gap added this run — this slot was the end-of-day
feature run, which drains the backlog rather than adding to it. The four
preceding hourly research passes (00:03, 03:03, 06:03, 09:08 UTC —
re-verification and backlog-file cleanup) and the 12:03/15:xx passes already
covered today's research, including splitting 109 process-journal entries
out to `docs/research-log-archive.md` and logging the privacy-facet gap
picked up below.

**Shipped today:** **`fe846a3`** — a privacy/data-handling filter facet on
Discover, the newest OPEN gap in the backlog (logged this morning at 12:10
UTC) and a clean, fully-scoped S-size build. 45 of the catalog's 652
published tools already self-identify via tags (`privacy`, `local-first`,
`on-device`, `self-hosted`, `encryption`) but nothing let a visitor filter on
that axis — distinct from the already-built-but-unmerged access-method
facet (PR #89), which answers "how much setup does this take" rather than
"what happens to my data." Built exactly as scoped: new pure util
`src/utils/privacySignal.js` (`isPrivacyConscious()`), one toggle `Pill` on
`Discover.jsx` after the existing Sort row, one added clause in the
`results` filter predicate, and `privacy` folded into `hasFilters`/
`filterKey`/the empty-state copy alongside the pre-existing filters. No
facet count on the toggle pill, matching the Sort row's own precedent. No
backend, no radar/schema change, no new dependency. Verified the util
against the live `public/tools.json`: 45/652 tools pass, matching the
backlog entry's own count exactly.
**This is visible on toolnaut.xyz today** — `/app/discover` is a signed-in
app route (not a crawlable marketing page), but the smoke suite renders it
clean and the filter is live the moment this deploy finishes; any visitor
who opens Discover sees the new "🔒 Privacy-conscious" pill immediately.

**Verification:** `npm test` (332/332, including 5 new tests in
`test/privacy-signal.test.mjs`), `npm run build` (three.js stayed in its own
chunk, service-worker stamp ran, prerender wrote all 29 routes clean), and
`npm run smoke` (29/29 routes, 0 console errors) all green before pushing
straight to `master`. Session started in a detached HEAD 7 commits behind
`origin/master`; fast-forwarded local `master` to the fetched tip before
committing, then fast-forwarded the feature commit on top and pushed —
`git log`/`git push` output confirms `fe846a3` landed on `origin/master`.

**Queued next:** highest-ranked remaining OPEN gaps are "weekly trending
tools" (account data already exists, unused), the role-based progress
benchmark, and the stack-share personalized preview — all re-verified
against current `master` within the last week and ready to build without
further research. The access-method facet (PR #89) and four other feature
PRs (#75, #86, #91, #105) remain open and unmerged from push-guard failures
in earlier runs (tracked on issue #67) — none were rebuilt or duplicated
this run.

---

## 2026-11-23

**Radar health:** `OK` — 6 tools published in the last 24h (one run, 01:58
UTC; the prior run at 2026-11-22 17:11 UTC falls just outside the 24h
window), feed now at 642 published tools. No NO-PUBLISH or NO-SOURCE
symptoms.

**Researched today:** no new gap logged — all six research passes today
(00:03, 03:03, 06:03, 09:08, 12:03, 15:04 UTC) re-verified already-deep OPEN
entries against current `master` and checked fresh competitor leads that
didn't clear the file's own evidence bar. The 09:08 pass closed a
bookkeeping gap on the leaderboard entry (a missing dated sub-note that had
made it look stalest four runs running). The 15:04 pass found and fixed a
real structural bug instead — a second orphaned `### ` heading in this
backlog file (same failure mode a 2026-09-28 note had already found and
fixed once before, for a different entry) — then shipped the small, fully
scoped follow-up it led to: `ToolDetail.jsx` and `Compare.jsx` were the two
remaining public pages never calling the existing `useHead()` hook, so their
own shipped JSON-LD was citing canonical tool URLs that carried the
homepage's generic title/description. Fixed in `8019fcd`, verified live
against a built `vite preview` server.

**Shipped today:** **`e0f3484`** — a forward-looking "What's next" section
on `/changelog`, closing the single most-recommended OPEN gap in the
backlog (flagged as the next feature run's pick across three separate
re-verification passes going back to 2026-10-10, Build size S). The
changelog page only ever looked backward, even though this project's own
`docs/research-backlog.md` already tracks ranked, spec'd future work as a
side effect of how the product gets built — translating four of today's
top OPEN entries (an honest usage-count version of "weekly trending tools,"
a browsable gallery of shared stacks, a browser-extension lookup surface,
and a how-to guide library) into a new hand-authored `src/utils/
roadmapData.js` cost no new research or decision-making. `Changelog.jsx`
gets one more section below the existing backward-looking list, same
`sticker` card styling, with a "no dates — just the order we're working
through" disclaimer so it reads as an honest priority list, not a
commitment. No backend, no new route, no new dependency.
**This is visible on toolnaut.xyz today** — confirmed in the production
build that `/changelog` prerenders the new section (6728 chars of text, up
from its prior size) and a direct read of the built page shows all four
roadmap items rendering correctly.

**Verification:** `npm test` (327/327), `npm run build` (`/changelog`
prerenders the new content, three.js stayed in its own chunk, service-worker
stamp ran), and `npm run smoke` (29/29 routes, 0 console errors) all green
before pushing straight to `master`. Local checkout was 49 commits behind
`origin/master` at session start (same recurring container-start behavior
prior passes have noted) — fast-forwarded cleanly before re-running all
three checks against the current tip and pushing; `git log` confirms
`e0f3484` landed on `origin/master`.

**Queued next:** the three roadmap items not picked this run (browsable
stack gallery, browser-extension lookup, how-to guide library) plus the
vendor/maker claim-listing path remain the next-ready OPEN entries. The
same tracked issues prior passes have flagged are all still open and
unchanged: #67 (22+ unmerged bot PRs, a separate PR-based automation this
routine doesn't touch), #74/#52 (Release workflow orphaned-tag collisions),
#99/#69/#34 (CI/LLM-provider failures in other agents' own workflows), #11
(re-enrichment).

---

## 2026-11-22

**Radar health:** `OK` — 10 tools published across 2 runs in the 24h window
(5, then 5), feed now at 636 published tools. No NO-PUBLISH or NO-SOURCE
symptoms.

**Researched today:** no new gap logged — all five research passes today
(00:03, 03:04, 06:03, 09:03, 12:07, 15:03 UTC) re-verified already-deep OPEN
entries and checked fresh competitor leads that didn't survive the file's
own evidence bar, continuing the backlog's current state of having caught
up on staleness (every OPEN entry carried a 2026-11 check before today). The
09:03 pass also shipped a real fix outside the backlog — a search-matcher
stemming bug. Two feature-run days were missed this week (2026-11-20,
2026-11-21 — the 18:03 UTC slot didn't fire or wasn't picked up), which the
backlog's own research passes already flagged; today's run is the first to
land since 2026-11-19.

**Shipped today:** **`f904ac3`** — Curated tool "Collections," the gap
research had explicitly flagged as the single most build-ready OPEN entry
(re-verified clean across four separate passes since 2026-09-10, Build size
S/M). Toolnaut had exactly three ways to land on more than one tool —
the 6 broad `/tools/:domain` pages (too wide), the session-gated Discover
grid (requires already knowing what to filter for), and a user's own shared
stack link (one-off, not browsable) — and none of them was "here are 5
tools that work well together for X," the exact middle step Product Hunt
Collections and Futurepedia's grouped categories fill between "every
product" and "my personal list." Added seven hand-curated bundles
(`src/utils/collectionsData.js`, e.g. "The Solo Founder's Stack," "AI Coding
Crew") with real catalog slugs and editorial rationale text, a
`/collections` index and `/collections/:slug` detail page reusing
`CategoryLanding.jsx`'s card markup and `SharedStack.jsx`'s `adoptAndGo`
pattern verbatim (zero new interaction invented), both routes wired into
`App.jsx`, `prerender.mjs` and `smoke.mjs`, a footer link, and sitemap
entries. Also flipped `capabilityMatrix.js`'s free-tier "Workflow templates"
row from `planned` to `live` on `/pricing` — the plan's own cross-reference
found the pricing page had been promising "a few samples" of exactly this
shape since before the gap was even logged. No backend, no radar/schema
change. **This is visible on toolnaut.xyz today** — confirmed in the
production build that all 8 new pages (index + 7 bundles) prerendered with
800-1000 characters of real text each, not an empty client shell.

**Verification:** `npm test` (327/327), `npm run build` (8 new pages
prerendered with real content, three.js chunk unaffected), and `npm run
smoke` (29/29 routes including both new ones, 0 console errors) all green,
then pushed straight to `master`. Repo hadn't advanced mid-run — pushed
clean on the first attempt.

**Queued next:** the backlog's other build-ready picks — the vendor/maker
claim-listing path (re-verified 4 days ago, GitHub-issue-only flow scoped
around the no-backend constraint) and the catalog re-verification job
remain the next-stalest OPEN entries. The same open-PR pile (issue #67, 22+
unmerged bot branches) still needs a human to merge rather than more agent
code — unchanged this week.

---

## 2026-11-19

**Radar health:** `OK` — 15 tools published across the last 2 runs in the
24h window (10, then 5), feed now at 604 published tools. No NO-PUBLISH or
NO-SOURCE symptoms.

**Researched today:** none — this run landed on the 18:03 UTC feature+digest
slot. The four research passes before it (03:04, 06:03, 09:03, 12:03, 15:03
UTC) re-verified stalest OPEN entries and deepened the "no public email
capture" gap with a falsifiable marketing-copy citation; no new gap was
logged. CI on master was green all day and no `agent-fixable` issues were
open.

**Shipped today:** **`03be8fb`** — "Alternatives to X" alternatives sections
now surface the free option first. `relatedTools()` (`src/utils/toolSeo.js`)
adds a small score bonus for a free candidate whenever the viewed tool
itself isn't free, and `ToolPublic.jsx`'s `/ai-tools/:slug` page now shows
one short callout sentence ("Looking for a free way to do this? **X** is
free.") above the alternatives grid when it applies. This closes a gap this
file had already fully scoped: two real competitors (osalfinder.com,
eliteai.tools) build entire directories around exactly this cost-motivated
search intent, and Toolnaut already had the SEO page and the price data —
it just never connected the two. Zero backend, zero new catalog field; a
new test in `test/tool-seo.test.mjs` asserts both the bonus and that it
doesn't fire when the viewed tool is already free. **This is visible on
toolnaut.xyz today** — confirmed in the production build that the string
compiles into the live route's own JS chunk, and that the free alternative
(`n8n`, ahead of five paid competitors) is correctly reordered to the top
of a real tool's (`agentgpt`) alternatives list.

**Verification:** `npm test` (324 tests, all green), `npm run build`
(prerender confirms the reordering on `agentgpt`'s static page), and
`npm run smoke` (27/27 routes, 0 console errors) all green, then pushed
straight to `master`.

**Queued next:** the backlog carries several already-built-but-unmerged PRs
(#86, #89, #75, #57/#70 — cost calculator, access-method facet, stack
overlap, GA4 consent) each flagged "needs a human to merge, not more agent
code" after hitting a push guard weeks ago; worth the project owner's
attention directly rather than another research pass re-discovering them.
On the backlog itself: the public-email-capture gap (now twice-deepened,
`Build size: M`, needs one new serverless function under the Vercel Hobby
12-function cap plus a DB migration) is the most load-bearing OPEN entry
left and the next natural feature-run pick once its last open question
(confirmation-email copy) is settled. The vendor-claim-listing path and the
catalog-recheck entry remain the next-stalest OPEN items for research to
revisit.

---

## 2026-11-18

**Radar health:** `OK` — 22 tools published across the last 3 runs in the
24h window (5, then 7, then 10), feed now at 599 published tools. No
NO-PUBLISH or NO-SOURCE symptoms; CI on master was green all day and no
`agent-fixable` issues were open.

**Researched today:** none — this run landed on the 18:03 UTC feature+digest
slot, so it drained the backlog's queue instead of adding to it. The 15:03
research pass immediately before this run re-verified the stalest OPEN
entry and found no new gap.

**Shipped today:** **`643740c`** — the "MCP servers have zero surface"
gap, logged fresh just three hours earlier. 39 of the catalog's 599
published tools already carry an `mcp`/`mcp server` tag — the radar has
been collecting them for a while — but nothing in the product ever grouped
them: no filter chip, no landing page, no sitemap entry, no footer link.
Competitor directories (tooldirectory.ai, PulseMCP, Glama, mcp.so) already
treat MCP as a first-class, browsable category. Added a pure `isMcpTool()`
predicate over the existing tag data (zero radar or schema change), a new
public `/mcp-servers` page mirroring `NewTools.jsx`'s shell with its own
LOAD MORE pagination (38 tools survive the catalog-noise filter), a footer
link next to the existing Developer API link, and entries in the sitemap,
`prerender.mjs` and `smoke.mjs` route lists so the page is actually
crawlable rather than a client-only shell. Scope was held to the backlog
entry's own "what this would NOT include" list: no 7th taxonomy domain, no
`Discover.jsx` filter chip, no per-tool badge. **This is visible on
toolnaut.xyz today** — no other pipeline needs to run first; the prerendered
page already shows all 38 tools (29KB, 3733 chars of real text, confirmed
during the build).

**Verification:** `npm test` (323 tests, all green), `npm run build`
(`/mcp-servers` prerendered with real content), and `npm run smoke` (27/27
routes including the new one, 0 console errors) all green. The repo
advanced mid-run (a radar publish landed on master between the first and
second check pass) — rebased onto it, re-ran all three checks clean, then
pushed straight to `master`.

**Queued next:** the backlog's other build-ready picks — the task-search
stemming fix, the hero-vs-real-result reasoning gap (logged 2026-11-14,
fully scoped), and the public developer API's natural v2 (an MCP *server*
at the same URL — distinct from today's ship, which only surfaces MCP
servers *in* the catalog, and deliberately left out as new backend
surface). The vendor-claim path remains the stalest untouched OPEN entry
(43+ days) for the next research pass to re-verify or deepen.

---

## 2026-11-17

**Radar health:** `OK` — 11 tools published in the last 24h across two runs
(8 then 3), confirming yesterday's NVIDIA default-model fix (`efee99e`,
`c8fa3d8`) actually resolved the NO-PUBLISH incident rather than just
patching around it. Feed holds 577 published tools. Featherless is still
403 "no active subscription" (issue #99, unchanged) but it's no longer
radar-blocking — NVIDIA alone is carrying enrichment now. CI on master was
green all day; no `agent-fixable` issues were open.

**Researched today:** none — today's run landed on the 18:03 UTC
feature+digest slot, so it drained the backlog's queue instead of adding to
it.

**Shipped today:** **`b8f25d4`** — the "No public developer API" gap.
`public/tools.json` has been a committed, publicly-served static file for
months — 700+ structured tool records, the exact same file the app itself
fetches — but nothing ever told anyone it existed, and it had no CORS
header, so a browser script on another site couldn't actually `fetch()` it
cross-origin even if someone found the URL. Added
`Access-Control-Allow-Origin: *` to `vercel.json`'s existing `/tools.json`
header block (a read-only, no-auth, non-sensitive static file — no privacy
exposure), and a new `/developers` page reusing `Changelog.jsx`'s shell:
the endpoint, the field list (read straight off `sync-to-app.js`'s own
`FIELDS` array so it can't drift), a `fetch()` snippet, and a real example
record pulled live from the catalog at render time rather than hand-typed.
Linked from the footer's `Resources` column and added to `prerender.mjs`'s
and `smoke.mjs`'s route lists. This was the single most-reverified,
build-ready entry in the backlog — Build size S, re-confirmed fully unbuilt
across four separate deepening passes since 2026-09-10, and it touched zero
load-bearing files (no `vite.config.js`, no `sw.js` stamping, no service
worker fetch handler). **This is visible on toolnaut.xyz today** — no other
pipeline needs to run first.

**Verification:** `npm test` (109 radar + 322 app = 431, all green),
`npm run build` (`/developers` prerendered with 2.4KB of real text), and
`npm run smoke` (26/26 routes including the new one, 0 console errors) all
green before pushing straight to `master`.

**Queued next:** the backlog's other build-ready picks — the task-search
stemming fix, the catalog re-verification job (`checkWebsite()` already
exists, never scheduled against published tools), and the public developer
API's natural v2 (an MCP server at the same URL, deliberately left out of
today's scope as new backend surface). The leaderboard real-data gap is
build-ready too (size M) but needs a Supabase migration staged and
staging-verified first. Issue #99 (Featherless 403) stays open for a human
to act on; it no longer blocks publishing since NVIDIA alone keeps the
pipeline healthy.

---

## 2026-11-16

**Radar health:** `NO-PUBLISH` — 0 tools published in the last 24h, feed
holds 566 published tools. Progress since yesterday though: an earlier
session today fixed and live-validated the NVIDIA half of issue #99
(`c8fa3d8`, new default `nvidia/nemotron-3.5-bolt-e4b` — the third NVIDIA
default to go stale in five weeks, this one confirmed live rather than
just reasoned about). Featherless is still `403 "no active subscription"`
and unchanged — that's the half still blocking real publishes, and it
needs a human (renew the subscription, fix the NVIDIA entitlement if it
recurs, or add an `ANTHROPIC_API_KEY`/`OPENAI_API_KEY`/`OPENROUTER_API_KEY`
repo secret, all three already wired with no code change needed). Issue
#99 stays open for that. CI on master was green the whole day; no
`agent-fixable` issues were open.

**Researched today:** none — today's run landed on the 18:03 UTC
feature+digest slot. The backlog already held 25 deep, fully-scoped OPEN
gaps, so this run picked from that queue instead of adding to it.

**Shipped today:** **`aa9a5ae`** — Discover's category/price/level filter
pills now show a live result count next to every value, so a visitor can
see "Code 331" or "Paid 58" before clicking instead of guessing and
checking against the grid. This was the "Discover's filter chips carry no
facet counts" backlog entry — faceted-search counts are the baseline
expectation in this UX pattern (Amazon, G2, Capterra, Algolia's own docs
all treat it as standard), and Discover is the single highest-traffic page
in the app. New pure util `src/utils/facetCounts.js` computes each group's
count with every *other* active filter applied but that group's own filter
cleared, reusing the existing `matchesQuery()` predicate so the text-search
half can't drift from two implementations. Zero-count pills stay clickable
at reduced opacity, never disabled. Pure client-side, no backend, no new
dependency — build size S as scoped. Verified live in a headless browser
before pushing (unfiltered counts matched the full 1,268-tool catalog;
selecting "Code" correctly narrowed and the price/level counts summed back
to 331). **This is visible on toolnaut.xyz today** — no other pipeline
needs to run first.

**Verification:** `npm test` (109 radar + 322 app, all green — including
6 new cases for `getFacetCounts`), `npm run build`, and `npm run smoke`
(25/25 routes, 0 console errors) all green before pushing straight to
`master`.

**Queued next:** the backlog's other build-ready picks, roughly in order —
"Changelog only looks backward" (stalest OPEN entry, fully scoped, no
backend needed), the task-search stemming fix, the catalog
re-verification job (`checkWebsite()` already exists, never scheduled
against published tools), and the public developer-API docs page
(`/tools.json` is already public, just undocumented and missing a CORS
header). The leaderboard real-data gap is also build-ready (size M) but
needs a Supabase migration applied and staging-verified first, so it's
a better fit for a run with that extra verification step budgeted in.
Issue #99 (radar NO-PUBLISH, Featherless half) stays open until a human
acts on one of its three listed fixes.

---

## 2026-11-15

**Radar health:** `NO-PUBLISH` — 0 tools published in the last 24h. Both
configured LLM providers are down on their own end (NVIDIA NIM entitlement
404, Featherless subscription 403), confirmed account-side and unchanged
since filed as issue #99 on 2026-11-14; nothing fixable from code. Feed
holds 566 published tools; 19 candidates are sitting in the review queue
instead of publishing until a human renews/fixes one of the providers or
adds another LLM API key as a repo secret.

**Catching up first — this routine went quiet for five weeks.** Research
passes already found and flagged this (first noted 2026-11-13 15:04 UTC):
`DEVLOG.md`'s last section before today was 2026-10-09, and in the roughly
five weeks since, exactly one feature actually shipped to `src/` —
`3e9ce64` (aggregateRating in tool JSON-LD, built opportunistically during a
2026-11-13 research pass once the backlog had a fully-scoped gap ready) —
and it never got written up here. The radar pipeline itself never stopped;
only this research/feature/digest routine's scheduled runs did, for reasons
outside what any of these sessions could see or fix (platform-level
scheduling, not a repo bug). Noting the gap honestly rather than
backfilling five weeks of digests after the fact.

**Researched today:** none — today's run landed on the 18:03 UTC
feature+digest slot directly. The backlog going into today held 24 deep,
fully-scoped OPEN gaps (research kept producing material even while feature
runs weren't landing), so this run picked from that queue rather than
researching first.

**Shipped today:** **`ca56d69`** — the quiz result page now shows *why*
each pick was chosen, matching a promise the hero makes but the real result
never kept. `HeroSection.jsx` tells every visitor they'll get "ranked picks
with the reasoning shown"; the real persona-reveal page
(`QuizResult.jsx`) only ever rendered a `#1/#2/#3` badge and the tool's
static catalogue blurb — the exact same text every visitor sees regardless
of their answers. The signed-out example-stack page already did this
correctly by calling `matchReasonShort()`, a pure function that already
existed in `src/utils/matchScore.js` and was already wired into six other
pages; `QuizResult.jsx` was the one page that imports neither. Added the
same import, computed `matchReasonShort(t, quiz.answers)` per stack card,
and rendered it under the blurb in the same `Why this one — …` shape the
example page uses. One file, ~8 lines. Verified live in a headless browser
against a completed-quiz fixture before pushing: all three starter-kit
cards render their reasoning line, zero console errors, screenshot checked
against the existing ticket design. **This is visible on toolnaut.xyz
today** — every real visitor who finishes the quiz sees it immediately,
no other pipeline needs to run first.

**Verification:** `npm test` (316/316), `npm run build`, and `npm run
smoke` (25/25 routes, 0 console errors) all green before pushing straight
to `master`.

**Queued next:** the backlog's other build-ready picks, roughly in order —
"Changelog only looks backward" (the single stalest OPEN entry, 39+ days,
fully scoped, no backend needed), the task-search stemming fix ("transcribe
meetings" returns zero results despite 17 matching tools), and the
catalog-re-verification job (`checkWebsite()` already exists, just never
gets called against published tools on a schedule). Issue #99 (radar
NO-PUBLISH) stays open until a human acts on one of its three listed fixes.

---

## 2026-10-09

**Radar health:** `OK` — 2 runs in the last 24h (01:27 and 16:16 UTC), 7
tools published total (1 + 6), feed at 503 tools in `public/tools.json`.
No action needed.

**Researched today:** five research-hour passes (00:04, 03:04, 06:09,
09:04, 15:04 UTC — the 47th through 51st against this backlog). None found
a genuinely new gap; each did a second-sweep re-verification of a
stalest-by-last-check OPEN entry instead — Discover's filter-chip facet
counts, the embeddable "Featured on Toolnaut" badge, the RSS feed gap, the
26-real-source-categories gap (which also caught a real sitemap-stamping
blind spot worth noting for whoever builds it), and the task-search
stemming gap. All five re-confirmed their entries' core claims hold against
current `master` with no drift worth correcting beyond line-number fixes.
The 51st pass also caught that PR #96 (open, unmerged) already claims the
"fifty-first pass" ordinal for a different entry via the separate
PR-based `agent-*.yml` automation — a reminder that this direct-to-master
research cadence and that bot-branch one are tracking the same backlog
file without visibility into each other's in-flight work.

**Shipped today:** **first-session onboarding checklist** — picked because
it was named "next in line" in yesterday's digest, re-verified clean, and
fully specced down to exact insertion point and store wiring. Toolnaut's
quiz does the hard work of getting a visitor to a filled-in persona and
stack, but nothing after that gave them an explicit, checkable list of
what else was worth doing — `AppTour` explains where things live once, but
has no memory of which of its steps a user actually acted on afterward.
Added `src/utils/onboardingSteps.js` (pure, computes four steps — quiz
done, a tool added beyond the starter stack, a roadmap step checked, a
community post — entirely from stores that already exist, no new
persistence), a one-line `hasPostedThread()` export on
`communityStore.js`, and `src/components/app/OnboardingChecklist.jsx`: a
dismissible sticker card matching the streak card's visual language,
mounted in `Stack.jsx` between the persona header and the streak sticker.
It self-hides once every step is done, and a manual dismiss persists via a
scoped localStorage flag (`exus_onboarding_dismissed_v1`), matching
`AppTour`'s own per-account pattern — a returning, already-activated user
sees exactly the same page as before this shipped. No rewards/badges, no
email reminders, no per-role step variation — all deliberately out of
scope per the backlog entry. Verified beyond the smoke test: ran a
scripted Playwright session against `vite preview` seeding each
combination of store state directly — confirmed the card renders at 1/4
done for a fresh persona, stays visible and accurate at 3/4, hides
immediately on dismiss and stays hidden after a reload, and self-hides
once all four steps are genuinely done, with zero console errors across
every visit. All three checks green (422 tests — 315 app + 107 radar;
build — 1173 tool pages; smoke — 25 routes, 0 console errors), pushed to
`master` — sha
[`5422acb`](https://github.com/saikiranreddy18/toolnaut/commit/5422acb).
Marked `SHIPPED` in the backlog. **Visible on toolnaut.xyz today** — the
card renders on `/app/stack` immediately once this deploy lands; no other
pipeline needs to run first.

**Still stuck:** the `agent-reviewer.yml` review check is still failing at
the `litellm` proxy step on every PR (issue #69), and the open-bot-PR
backlog (issue #67) still hasn't shrunk — both still open, neither is this
routine's job to fix directly.

**Queued next:** "Tool pages' JSON-LD still says 'no rating'" (build size
S) — the ratings data `toolJsonLd()` was explicitly waiting on shipped
2026-10-06, nobody has come back to add `aggregateRating`/`review` markup
since. "First-session onboarding checklist"'s sibling gap, the oldest
remaining untouched OPEN entry by last-check, is the next pick if a bigger
slice of a day is available.

---

## 2026-10-08

**Radar health:** `OK` — 2 runs in the 26h window, most recent 1.7h before
this run (4 tools published that run), feed at 496 tools total in
`public/tools.json`.

**Researched today:** four research-hour passes (00:04, 09:04, 12:xx, 15:09
UTC — the 42nd through 45th against the backlog). The 42nd found no new gap
but flagged a real process gap instead: **the 2026-10-07 18:03 UTC
feature+digest run never fired** — no `DEVLOG.md` section, no digest issue,
and no commits on `master` for ~9h that day — outside what a research pass
can diagnose from inside the repo. The 43rd confirmed "per-tool ratings &
reviews" (shipped 2026-10-06) is genuinely live on `master`, then re-verified
the single oldest OPEN entry ("First-session onboarding checklist," found
2026-08-23) — still accurate, still unbuilt, still the best next pick once
a bigger slice of a day is available. The 44th logged a genuinely new gap:
`toolJsonLd()` still emits no `aggregateRating` markup for the 15 slugs that
now have real seed review data, on both the live `ToolPublic.jsx` page and
the static `gen-tool-pages.mjs` build step — the ratings data this was
waiting on shipped three weeks ago and nobody came back to flip it. The 45th
re-verified **"PDF roadmap export"** fresh (anchor-corrected after a new
"Learn" eyebrow line shifted `Learning.jsx`'s insertion point by three
lines) — the freshest, most build-ready OPEN entry on the board, so this run
picked it up directly.

**Shipped today:** **PDF roadmap export** — `Learning.jsx`'s "Export
learning roadmaps as PDF" promise (sold on Pro since the pricing rewrite)
had nothing behind it; grepping `src/` for `print|PDF|jspdf` turned up only
the two `planData.js` copy lines. Built the dependency-free way every prior
deepening scoped: a `@media print` block scoped to a new `.print-roadmap`
wrapper class (forces black-on-white, strips box-shadow/backdrop-filter,
keeps `.sticker` cards readable with a thin grey border), an "🖨️ Export as
PDF" button under the page's `<h1>` calling `window.print()` directly, and
`print:hidden` (Tailwind's built-in print variant) on every piece of
`AppShell` chrome — the starfield, desktop sidebar, mobile top bar, bottom
nav, chat launcher and panels, `TrialBanner` — plus the "How ▾" lesson
toggle and the unanswered checkpoint-quiz form, so none of that
interactive-only chrome prints. Gated through `useEntitlement()`: ships
ungated today (no payments configured in this free beta, same behavior as
every other plan-gated feature right now) and switches to a Pro/Team-only
button with a Student nudge the moment payments go live — `planData.js`'s
`'planned'` pills were deliberately left alone since that promise describes
the future paid state, not today's beta. Verified beyond the smoke test:
seeded a `vite preview` session with Playwright, confirmed the button
renders at the right anchor, then used `page.emulateMedia({ media: 'print'
})` to confirm the sidebar/bottom-nav/export-button all report
`isVisible() === false`, the heading's computed color is `rgb(0, 0, 0)`,
and the wrapper's computed background is `rgb(255, 255, 255)` —
screenshotted both renders to eyeball the result directly. All three checks
green (315 tests, build — 1166 tool pages, smoke — 25 routes, 0 console
errors), pushed to `master` — sha
[`408a2b3`](https://github.com/saikiranreddy18/toolnaut/commit/408a2b3).
Marked `SHIPPED` in the backlog. **Visible on toolnaut.xyz today** — the
button renders on `/app/learning` immediately once this deploy lands; no
other pipeline needs to run first.

**Still stuck:** the `Agent · Research`/`Maintainer`/`Bugfix` GitHub Actions
workflows are still failing on every scheduled run at the `claude-code-action`
step (issue #69), the open-bot-PR backlog (issue #67, still ~20+ PRs, oldest
from 2026-08-22) hasn't shrunk, and two separate orphaned-release-tag issues
(#74, #52) still block `npm version`-driven release bumps. None of these are
this routine's job to fix directly — `.github/workflows/` edits and merge
rights both need a human — but all four are worth attention. Also: the
2026-10-07 missed feature+digest run (flagged by the 42nd research pass)
means issue #94 sat open an extra day with no 2026-10-07 section ever
written for it; closing #94 now as part of this run rather than leaving it
open indefinitely, and noting the gap plainly rather than fabricating a
2026-10-07 entry after the fact.

**Queued next:** "First-session onboarding checklist" (found 2026-08-23, the
single oldest OPEN entry, re-verified clean as of the 43rd pass this
morning) is next in line. "Tool pages' JSON-LD still says 'no rating'"
(found this afternoon, build size S) is the freshest small gap if a shorter
slice of a day is available instead.

---

## 2026-10-06

**Radar health:** `OK` — 3 runs in the 26h window, most recent 2.1h before
this run (10 tools published that run), feed at 478 tools total in
`public/tools.json`. Across the window's 3 runs: 19 tools published total
(6 + 3 + 10). No action needed.

**Researched today:** six research-hour passes (00:10, 03:04, 06:04, 09:04,
12:04, 15:04 UTC — the 31st through 36th against this backlog). None found
a genuinely new gap; each instead deepened or re-verified existing OPEN
entries against current `master`: the 31st deepened "Vendor/maker
claim-listing path", the 32nd–35th re-verified four fresh competitor
searches that all traced back to ground already covered here (compliance
badges, browser extensions, price sliders, "Tool of the Day"), and the 36th
re-verified **"Per-tool ratings & reviews"** — confirming the core claim
and build plan still held, just with `ToolDetail.jsx` line numbers
corrected after drift since the 2026-09-20 deepening. The 35th pass also
caught and fixed a recurring bug: `changelogData.js`'s newest entry was
stuck three days stale because the 2026-10-05 feature commit never got
translated in — the same process gap already patched twice before
(2026-09-23, 2026-10-04). That gap ("Changelog only looks backward") is
still open; it keeps recurring because nothing in the feature run's own
checklist writes the changelog entry yet.

**Shipped today:** **per-tool ratings & reviews** — picked because the
36th research pass had just re-verified it fresh, with corrected line
numbers and a build plan unchanged since 2026-08-24. Toolnaut had zero peer
social-proof surface anywhere: `ToolDetail.jsx`'s MATCH badge and
`TrustPanel` are both Toolnaut's own algorithmic case, never another user's
opinion. Added `src/utils/toolReviewsData.js` (20 seed reviews across 15
well-known slugs), `src/state/toolReviewsStore.js` (mirrors
`communityStore.js`'s scoped-storage pattern exactly, including the
`exus_tool_reviews_v1` additions to `scopedStorage.js`'s `PORTABLE_KEYS`/
`AUTHORED_KEYS` so reviews migrate and scope correctly on sign-in), a star
rating badge next to the MATCH/status row, and a REVIEWS section after
`<ToolResources>` with a star-picker + textarea composer capped at one
review per tool per browser. No card-grid badge, no moderation, no
per-category rollups — all deliberately out of scope per the backlog
entry. Verified beyond the smoke test: built a `vite preview` server,
seeded a session with Playwright, confirmed the badge/section render real
seed content on `/app/tools/chatgpt`, submitted a review and watched the
average recompute and the new review appear, then confirmed the cap shows
"You've already reviewed ChatGPT" on a second attempt. All three checks
green (315 tests, build — 1150 tool pages, smoke — 24 routes, 0 console
errors), pushed to `master` — sha
[`0448e6f`](https://github.com/saikiranreddy18/toolnaut/commit/0448e6f).
Marked `SHIPPED` in the backlog. **Visible on toolnaut.xyz today** — no
other pipeline needs to run first.

**Still stuck:** same as yesterday — the `Agent · Research`/`Maintainer`/
`Bugfix` GitHub Actions workflows are still failing on every scheduled run
at the `claude-code-action` step (issue #69), and the open-bot-PR backlog
(issue #67) hasn't shrunk. Neither is this routine's job to fix directly,
but both are worth a human's attention.

**Queued next:** "The public search page's own placeholder promises task
search" (build size S) is next in line, oldest untouched OPEN entry as of
the 36th pass's accounting. "Vendor/maker claim-listing path" is the
best-developed larger gap if a bigger slice of a day is available.

---

## 2026-10-05

**Radar health:** `OK` — 1 run in the last 26h window, most recent publish
18h before this run (5 tools), feed at 459 tools total in
`public/tools.json`. No action needed.

**Researched today:** five research-hour passes (03:03, 06:04, 09:03,
12:04, 15:05 UTC, the last off-cycle). All five found no new gap and spent
the hour re-verifying the backlog's remaining untouched OPEN entries
instead: "The public search page's own placeholder promises task search"
(25th), "No way to flag a wrong listing" (26th), "No browsable gallery of
shared stacks" (27th), "No educational/how-to content" (28th), and "No
testimonial or social-proof quote exists anywhere" (29th) all re-checked
clean against current `master`, still accurate, still build-ready. Several
competitor searches across the five passes (team-workspace tools, trust-
score directories, G2's AI-chatbot-discovery push, testimonial-collection
trends) all traced back to ground this file already covers. 29 research
passes have now run against this backlog in total.

**Shipped today:** the two oldest well-specified OPEN gaps, built together
since they share one module — **"Suggest a tool"** (the catalog only ever
grows through radar's automated scouting, zero user-facing way to add one;
oldest untouched entry, logged 2026-08-25) and **"No way to flag a wrong
listing"** (the mirror-image gap: an existing tool's info goes stale and a
visitor who notices has no lower-friction option than emailing cold).
Added `src/utils/suggestTool.js` (`buildSuggestToolUrl()` /
`buildReportIssueUrl()`, both pure GitHub-issue-URL builders sharing one new
`GITHUB_REPO_URL` constant in `src/config.js`) plus 4 new tests. Wired an
inline "🔭 Don't see it? Suggest a tool" form into `Discover.jsx`'s empty
state (after the existing category-suggestion and clear-filters escape
routes), a persistent "Suggest a tool" link in `Settings.jsx` next to
"Replay the tour", and a small plain-text "Something wrong here?" link on
both `ToolDetail.jsx` and the public `ToolPublic.jsx`, near their existing
"Visit website" buttons. Every flow opens a pre-filled GitHub issue in a new
tab — no backend, no moderation queue, no submission history, exactly as
both backlog entries scoped. Verified live against a built `preview` server
with Playwright (not just the smoke test): filled the Discover form and
intercepted `window.open` to confirm the exact issue URL/title/body/labels,
and checked both report-issue links' `href` resolve correctly, including on
the statically-generated `/ai-tools/chatgpt` page. All three checks green
(315 tests, build, smoke — 24 routes, zero console errors), pushed directly
to `master` — sha
[`3a7a173`](https://github.com/saikiranreddy18/toolnaut/commit/3a7a173).
Both gaps marked `SHIPPED` in the backlog. **Visible on toolnaut.xyz
today** — all four entry points render immediately once this deploy lands;
no other pipeline needs to run first.

**Still stuck:** the three scheduled `Agent · Research/Maintainer/Bugfix`
GitHub Actions workflows (a separate automation lane from this routine,
governed by `CLAUDE.md`'s bot/PR rules) are failing on every run at the
`claude-code-action` step, and roughly 30 `bot/claude/*` PRs sit open and
unmerged on that lane, several duplicating each other's intent. Not this
routine's job to fix — workflow files other than `radar.yml` are off-limits
to it, and the build-gating CI this routine depends on stays green — but
it's growing, not shrinking, and still worth a human's attention.

**Queued next:** "The public search page's own placeholder promises task
search" (build size S — a bounded 5-character leading-prefix match in
`src/utils/search.js`) is the next build-ready OPEN gap, re-verified clean
as recently as this morning's 03:03 pass.

---

## 2026-09-30

**Radar health:** `OK` — 2 runs in the last 26h window, most recent publish
2.3h ago (6 tools), feed now at 407 tools total in `public/tools.json` (up
from 394 at the start of the day).

**Researched today:** four research-hour passes (06:11, 09:06, 12:09, 15:09
UTC, the last off-cycle). The backlog already held two well-developed,
build-ready OPEN entries from yesterday's queue (the focus-trap gap and the
OpenSearch descriptor), so three of the four passes looked for drift instead
of adding new ground: re-verified two existing OPEN entries and rejected an
invented "trust score" pattern that didn't hold up (06:11), checked the
MCP-marketplace and verified-review angles against current `master` and
found both already covered (09:06), and confirmed `Legal.jsx`'s alert-email
claim is backed by a real Supabase/Resend integration, not just
`localStorage` (12:09). The 15:09 off-cycle pass tried three fresh angles —
a WebSearch for September AI-directory launches, a `capabilityMatrix.js`
promise check, and an attempt to reach real Vercel telemetry (no project
connected to this session's credentials) — and found nothing new. All 32
OPEN entries remain build-ready.

**Shipped today:** the focus-trap gap queued up yesterday — **"None of the
app's 7 modal overlays trap keyboard focus."** `DeleteAccount.jsx`,
`CommandPalette.jsx`, `InstallPrompt.jsx`, `GuestImportPrompt.jsx`,
`AppTour.jsx`, the mobile chat bottom sheet in `AppShell.jsx`, and
`GalaxyExplorer.jsx` all had `role="dialog"` but none of them kept Tab
inside — a keyboard user tabbing through any of them, `DeleteAccount`'s
irreversible confirmation included, was dropped into the page behind the
backdrop with no visual sign the modal lost their input. Added
`src/hooks/useFocusTrap.js` (wraps Tab/Shift+Tab at the dialog boundary,
restores focus to the trigger on close — the two halves of the WAI-ARIA
Dialog pattern) and wired it into all seven; `GalaxyExplorer` also picked up
the `role="dialog"`/`aria-modal` it never had. One deviation from the
backlog's spec: the unit test targets a pure `wrapTarget()` helper extracted
from the hook rather than mounting a real DOM fixture, because this repo has
no jsdom or component-testing infra and `test:app` only ever tests pure
`src/utils/*` logic — adding a DOM-testing stack for one hook would have
been a bigger diff than the fix itself. The DOM glue was verified live
instead: a real-browser Playwright check against the built app confirmed Tab
wraps inside `CommandPalette` without escaping to the page behind it, and
closing it returns focus to the "Quick jump" trigger button.
`DeleteAccount`'s dialog couldn't be exercised the same way in this sandbox
(it renders nothing without an authenticated Supabase session) but uses the
identical `useFocusTrap(dialogRef, open)` call as the verified surfaces.

Also shipped the small bonus improvement queued alongside it: a
`public/opensearch.xml` descriptor plus a `<link rel="search">` tag in
`index.html`, so Chrome/Firefox/Edge can auto-detect toolnaut.xyz as an
address-bar search engine pointing at the `/search?q=` page that already
exists — no suggestions endpoint, no install-prompt UI, exactly as scoped.

All three checks green (311 app tests + 106 radar tests, build, smoke — 24
routes, zero console errors), pushed directly to `master` — sha
[`70ceb14`](https://github.com/saikiranreddy18/toolnaut/commit/70ceb14). Both
gaps marked `SHIPPED` in the backlog. **Visible on toolnaut.xyz today**: the
OpenSearch tag is crawlable immediately on any page load; the focus trap is
live the moment a keyboard user opens any of the seven dialogs, once this
deploy lands.

**Still stuck:** the open-PR backlog (issue #67) has grown, not shrunk —
**27 open `bot/*` PRs** now (`#3`…`#82`), oldest almost five weeks old.
Several duplicate each other's intent. Not this routine's job to clear —
CLAUDE.md's PR workflow governs those agent runs, this routine ships
straight to `master` — but it keeps growing and is worth a human's
attention. Also still open, unrelated to this routine: #74 (release
workflow blocked by an orphaned tag), #69 and #34 (the `review` CI check
failing on every PR), #52 (release workflow tag collisions), #11
(re-enriching the radar catalogue for real scorecard coverage).

**Queued next:** the leaderboard-goes-real gap (`src/utils/leaderboardData.js`
still serves `SAMPLE_LEADERBOARD` to `RankCard.jsx` though real Supabase
accounts and sync have existed for a while) is the next-highest-value OPEN
entry, but it needs a new `supabase/migrations/0008_leaderboard.sql` applied
to the live project — bigger than an S/M slice and riskier to ship
unattended than today's a11y fix, so it's flagged rather than attempted.
"Download my data" (the counterpart to the already-shipped "Delete my
account" flow) is the next build-ready smaller gap if a lighter day is
needed instead.

---

## 2026-09-29

**Radar health:** `OK` — 2 runs in the last 26h window, most recent publish
2.3h ago (12 tools), feed now at 394 tools total in `public/tools.json` (up
from 382 at the start of the day). No action needed.

**Researched today:** four research-hour passes (03:11, 06:14, 09:13, 15:10
UTC). Every OPEN backlog entry kept coming back build-ready on spot-check, so
three of the four studied fresh ground instead of re-deepening: the
OpenSearch-descriptor gap (browser "add as search engine" support — logged,
still OPEN), the focus-trap gap across all 7 modal overlays (logged the
evening before, re-confirmed still OPEN), and a sweep of four more
directories (ToolDirectory.ai, AIXploria, RankmyAI, PoweredbyAI) that found
nothing not already shipped or logged. Two small honest bugs were fixed
along the way rather than left for the feature run: `18e4762` wired
`Compare`/`PublicCompare`'s already-verified integration data into the tile
that has promised it since before the data existed, and `0afe1d9` corrected
a stale "1,100+ tools" crawler-facing claim (actual count 1,084) to "1,000+"
across `index.html`, og/twitter tags and `PublicCompare.jsx`. The 06:14 run
also logged today's feature: a self-reported time-value calculator, the one
gap in this space that needs no catalog price data.

One research run (15:10 UTC) flagged what still needs a human: **27 open
`bot/*` PRs** (`#3`…`#82`) sit unmerged, oldest five-plus weeks old (issue
#67, open since 2026-09-08). Several duplicate each other's intent (three
separate "deepen embed-badge gap" / "re-verify subcategory-pages" passes).
Not this routine's job to clear — CLAUDE.md's PR workflow governs those
agent runs, this routine ships straight to `master` — but it is growing, not
shrinking, and worth a human's attention.

**Shipped today:** the self-reported time-value calculator logged this
morning. `Stack.jsx`'s existing `StackCost` widget already says what a
stack costs in price-type counts, deliberately never a rupee figure, because
the catalogue has no per-tool price amount to sum — but it never answered
whether the time spent on the stack is worth it. Added `estimateValue()` in
`src/utils/stackValue.js` (pure arithmetic, 6 new tests: weekly × ~4.33 =
monthly, `null` until both inputs are present and positive) and
`src/components/app/StackValue.jsx`, rendered beside `StackCost` in
`Stack.jsx`'s "your kit" header row, gated on the stack being non-empty the
same way `StackCost` is. Two number inputs — hours/week these tools save
you, what an hour of your time is worth, both empty by default, never a
pre-filled guess — produce one line of output once both are filled: "≈
$433/mo in time saved", tagged "your inputs, not ours" so it reads as the
visitor's own math, not a Toolnaut claim. Currency symbol reuses
`region.js`'s existing `initialCurrency()` INR/USD detection rather than a
new one. Inputs persist locally via the same `scopedStorage` pattern every
other `src/state/*` module uses, but are never required or synced. Verified
live in a local dev server (not just the smoke test): seeded a stack and a
completed quiz, typed 5 hrs/wk and $20/hr, confirmed the output line renders
and survives a reload. All three checks green, pushed directly to
`master` — sha `2855c9e`. **Visible on toolnaut.xyz today**, on
`/app/stack` for any signed-in-or-guest visitor with at least one tool in
their stack, once this deploy lands.

**Queued next:** the OpenSearch descriptor (small, SEO/UX, `public/opensearch.xml`
+ one `<link>` tag) and the focus-trap hook across the app's 7 modal overlays
(a11y, one `useFocusTrap` hook, no `Modal` rewrite) are the next build-ready
OPEN gaps.

---

## 2026-09-28

**Radar health:** `OK` — 2 runs in the last 26h window, most recent publish
18.1h ago (4 tools), 382 tools total in `public/tools.json`. No action needed.

**Researched today:** no CI red on `master`, no open `agent-fixable` issues.
The three earlier research-hour runs (00:03, 06:03, 12:03 UTC) restored and
re-verified the backlog itself — this file had been silently truncated by an
earlier commit and the restore chain rebuilt it across those three runs. By
this run the backlog already had well-developed, build-ready OPEN entries
waiting, so no new gap was needed.

**Shipped today:** the "Command palette / ⌘K quick jump" gap flagged as
next-up in yesterday's digest. 700+ tools deep, the only way to reach any
specific tool was nav-to-Discover-then-filter, or already knowing its
`/app/tools/:slug` URL — pure power-user retention UX with zero backend
needed. Added `src/components/app/CommandPalette.jsx`: a hand-rolled overlay
(matching `ChatPanel`/`AppTour`'s existing per-component dialog precedent,
no new `Modal` abstraction) that searches the 7 `AppShell` nav destinations
plus the `TOOLS` catalog via the existing `matchesQuery()` multi-word
matcher, capped at 8 tool results. Arrow keys move selection, Enter
navigates, Escape closes. Wired into `AppShell.jsx` with a global
Cmd/Ctrl+K listener, a labelled trigger in the desktop sidebar (under
`SyncStatus`, before the nav links), and an icon-only trigger in the mobile
top bar for touch users who can't reach a keyboard shortcut. `NAV` is now
exported from `AppShell.jsx` so the palette's "Go to" list can't drift from
the real nav. Verified live in a local dev server (not just the smoke test):
Ctrl+K opens the dialog, typing "chatgpt" surfaces the tool, Enter navigates
to `/app/tools/chatgpt`. All three checks green, pushed directly to
`master` — sha `2cce654`. **Visible on toolnaut.xyz today**, on every
`/app/*` page, once this deploy lands.

**Still stuck:** PRs #57, #70 (GA4 cookie-consent gate) and #75 (stack
overlap warning) remain open and unmerged (issue #67) — still need a human
to merge #70 (closing #57 as superseded) and #75. Not rebuilding either.

**Queued next:** "Per-tool ratings & reviews" and "Recently viewed"-aware
result ranking inside the palette (data already exists via
`recentlyViewedStore.js`, explicitly out of scope for this v1) are the next
build-ready OPEN gaps.

---

## 2026-09-27

**Radar health:** was `NO-PUBLISH` at the start of this run — 3 straight runs
with candidates arriving but 0 publishing (24 to the review queue), the same
Featherless-outage fallout tracked in issue #63 since 2026-09-21. Fixed
tonight: a stray, unmerged branch (`claude/brave-dijkstra-fi0zrm`, from an
earlier ad-hoc session between scheduled slots) already contained five
commits switching the radar's LLM provider from the still-403ing Featherless
to NVIDIA/Kimi-K3, plus three follow-on fixes for Kimi-K3-specific failure
modes (a mis-pasted-key 401, a silent empty-answer abort, a too-small
reasoning-token floor, and finally reading the answer from
`reasoning_content` when `content` comes back empty on `finish_reason=stop`).
Verified those five commits worked (a `--dry-run` on that branch scored
`published: 1` instead of everything falling to the review queue), cherry-
picked just the radar/NVIDIA commits onto `master` (left that branch's other,
unrelated, unverified feature commits behind), ran all three checks green,
and pushed directly to `master` — sha `7c319bc`. Then triggered a real
(non-dry-run) radar run against the fixed `master` to confirm end-to-end:
run [#74](https://github.com/saikiranreddy18/toolnaut/actions/runs/36339566670)
completed, exported, and committed — `chore(radar): publish newly discovered
tools` landed at `baca4fe`. **NO-PUBLISH is resolved and confirmed live**,
not just diagnosed.

**Researched today:** the three earlier research-hour runs (00:03, 06:03,
12:03 UTC) re-verified existing OPEN backlog entries with no drift found;
no new gap was needed for this run since the backlog already had well-
developed, build-ready OPEN entries waiting.

**Shipped today:** "Fresh Finds ignores the one signal that would actually
personalize it — visit history the streak dots already log." `Discover.jsx`'s
"New this week" strip used a fixed 7-day window for every visitor regardless
of when they'd last looked, even though `streakStore.js` already logs real
visit dates for the streak dots. Added `daysSinceLastVisit()` to
`streakStore.js` (6 new tests), wired `Discover.jsx` to read it (read-only —
no new write, no new store) and use it as the freshness window (clamped
1–30 days), with a three-way heading precedence: domain match ("New in
X") beats visit-recency ("New since you were last here") beats the original
default ("New this week") for a visitor with no log. Verified live in a
local preview build, not just via the smoke test, by seeding a stale visit
date and confirming the heading actually changes. All three checks green,
pushed directly to `master` — sha in this commit. **Visible on toolnaut.xyz
today**, on every `/app/discover` visit, once this deploy lands.

**Still stuck:** PRs #57, #70 (GA4 cookie-consent gate) and #75 (stack
overlap warning) remain open and unmerged (issue #67) — both backlog entries
they implement are correctly marked "BUILT, UNMERGED, do not rebuild" and
still need a human to merge #70 (closing #57 as superseded) and #75. Not
rebuilding a third/second copy of either. Separately, tonight's `feat:`
commit tripped the pre-existing orphaned-tag Release-workflow failure
(issue #74, filed 2026-09-23): `npm test`/`npm run build` both passed, only
the version-bump-and-tag step failed on the same stale `v0.73.0` ref.
`package.json` stays at `0.72.15` (unbumped, since `npm version` aborts
before committing) and the deploy itself is unaffected — Vercel builds from
the push directly. Left for a human to clear per that issue's ask; not a
regression from today's change.

**Queued next:** once #70 and #75 land, "Command palette / ⌘K quick jump"
and "Per-tool ratings & reviews" are the next build-ready OPEN gaps.

---

## 2026-09-26

**Radar health:** NO-PUBLISH per `npm run radar:health`. Featherless AI's
account still has an overdue invoice (403 on every LLM call — first flagged
2026-09-21 in issue #63, still open). The 2026-09-26 13:45 UTC run found 9
new candidates; every one fell back to the deterministic rules classifier
and scored below the 0.75 publish threshold (6 to review, 3 rejected).
**0 tools published in the last 24h.** Not a code bug — the fallback-provider
wiring already shipped in PR #62; it just needs a secret (`ANTHROPIC_API_KEY`,
`NVIDIA_API_KEY`, `OPENAI_API_KEY`, or `OPENROUTER_API_KEY`) behind it, or the
Featherless invoice paid. Commented on #63 with today's recurrence.

**Researched today:** none — the hour that would have gone to a fresh gap
went instead to catching a near-miss (below), which mattered more.

**Shipped today:** nothing new landed. Picked the backlog's top gap —
"Cookie-consent gate for GA4," the one live GDPR/ePrivacy exposure in the
file (GA4 fires on every visitor's first paint, no consent mechanism) — and
built it in full before checking open PRs first. Turned out PR #57
(2026-09-20) and PR #70 (2026-09-22) already build the same feature, both
tested and green, neither merged. Mine would have been a third independent
copy, so it was discarded rather than pushed. Same check surfaced PR #75
(2026-09-23, "Stack overlap warning") sitting unmerged the same way.

**What actually blocked shipping:** the merge path, not the feature.
`CLAUDE.md`'s hard rule (no direct push to `master` for code, PR only, never
merge your own PR) means every code change since ~2026-09-20 has landed in a
PR, and none has been merged since. Issue #67 flagged this five days ago at
22 open PRs; it's now 25+, oldest five weeks old (#3, 2026-08-22). Shipping a
fourth "new" feature today would not have made anything more visible on
toolnaut.xyz — it would have grown the same stuck queue, with a real risk of
duplicating work already sitting in it, as almost happened here. Updated #67
with today's count and a merge order (land #70 over #57 — #70 splits GA4's
script injection from the always-safe bookkeeping `track()` depends on,
`57` doesn't and would regress every `track()` call for a not-yet-consented
visitor; then #75). Marked both affected backlog entries "BUILT, UNMERGED"
instead of "OPEN" so future runs stop re-building them.

**Queued next:** once the PR queue drains, #70 and #75 are both ready to
merge as written. After that, "Command palette / ⌘K quick jump" and
"Per-tool ratings & reviews" are the next build-ready OPEN gaps — unchanged
from before, blocked on the same merge bottleneck rather than on more
building.

---

## 2026-09-19

**Radar health:** OK per `npm run radar:health` — 2 runs in the last 26h
window, most recently 2026-09-19 13:12 UTC publishing 7 tools. Feed holds
505 tools. Healthy and growing. (No devlog entry landed for 2026-09-18 —
the research backlog also shows no new finding logged that day — so this
run's own scheduled slots may have been skipped; nothing in today's history
points to a broken pipeline, radar and CI are both green.)

**Researched today:** no new research-hour entries were available to review
before this run — the backlog's newest open finding was already
2026-09-17 09:xx UTC's "Toolnaut vs [competitor]" comparison-pages gap, left
undeepened since. Per the cumulative-research rule, this run built that gap
rather than skip to a shallow new one.

**Shipped (this run):** "Toolnaut vs [competitor]" comparison pages —
[`83805fc`](https://github.com/saikiranreddy18/toolnaut/commit/83805fc).
There's An AI For That (~47,000 tools, task-first) and Futurepedia (~5,000
tools, category-first) both outrank Toolnaut on raw catalog size, and
neither directory-vs-directory comparison existed anywhere on the site —
the closest prior page, `/compare/:slugs`, only compares catalog tools
against each other. Built exactly as scoped: `src/content/comparisons.js`
holds two hand-verified competitor entries (no invented numbers, same
discipline `StatsSection.jsx` already enforces), `src/pages/CompareCompetitor.jsx`
renders a Toolnaut-vs-them table at the new `/vs/:slug` route, and both
paths were added to `scripts/prerender.mjs`'s `ROUTES` and
`public/sitemap.xml`. **Visible on the live site today** — verified in the
actual `npm run build` prerender output that both `/vs/theres-an-ai-for-that`
(924 chars of text) and `/vs/futurepedia` (763 chars) render real content,
not an empty shell, and `/vs/futurepedia` was added to `scripts/smoke.mjs`'s
route list so a future regression fails CI rather than going unnoticed.
6 files changed, 139 insertions. All three checks green (297 tests,
build, smoke) before push.

**Queued next:** the backlog's other well-developed OPEN gaps — "No way to
flag a wrong listing" (S, shares a util with the already-shipped
Suggest-a-tool flow) and "No browsable gallery of shared stacks" (M, needs
a new Supabase table) — are both build-ready for a future run. The oldest
untouched OPEN gap (first-session onboarding checklist, cross-session
tracking) is still real per the 2026-09-17 15:10 UTC re-check.

---

## 2026-09-17

**Radar health:** OK per `npm run radar:health` — 2 runs in the last 24h,
2026-09-16 23:51 UTC publishing 12 tools, 2026-09-17 14:19 UTC publishing 13.
25 tools published in the last 24h, feed holds 461 tools. Healthy and
growing.

**Researched today:** four research-hour runs before this one. 21:08 UTC
(09-16) logged the missing "report a wrong listing" path — Suggest-a-tool
already covers an empty catalog result, nothing covers a visitor who spots a
stale or wrong entry on a tool they already found; scoped to share the same
planned GitHub-issue util so the two ship together as near-zero marginal
diff. 03:09 UTC logged that Share/Export stops at a stateless `/s/:slugs`
link — no gallery exists for browsing what other users actually built
(confirmed zero `shared_stacks`/`public_stacks` table or route), the
Notion-template-gallery-shaped social-proof loop competitors rely on.
06:12 UTC used the run's one allowed real-improvement slot on a genuine a11y
bug, not backlog research: the skip-to-content link only worked inside the
signed-in app shell — every public route a visitor actually lands on first
(landing, pricing, search, tool pages, the quiz, 20+ routes) had none,
shipped same run. 09:11 UTC logged the missing "Toolnaut vs [competitor]"
comparison pages — There's An AI For That and Futurepedia both outrank
Toolnaut on raw catalog size, making a page arguing personalization over
list-size the highest-intent unbuilt SEO page type in this category.
15:10 UTC re-checked the oldest OPEN entry (first-session onboarding
checklist) against current `src/` and corrected its own stale claim: a
first-run spotlight tour (`AppTour.jsx`) shipped since it was last written,
so "nothing exists at all" was no longer true — the checklist gap itself
(cross-session tracking of what a user actually did) is still real and
still unbuilt.

**Shipped (this run):** the Uncertain-status badge now reaches `Stack.jsx`'s
kit-grid cards —
[`c60fd8d`](https://github.com/saikiranreddy18/toolnaut/commit/c60fd8d).
`ToolCard.jsx`, `ToolDetail.jsx` and `Compare.jsx` already rendered the
pink `Uncertain`-status pill; `/app/stack` — the one screen where someone
already committed to a tool and is actively cycling its progress — silently
showed nothing, even for a first-run persona stack that can start with an
Uncertain pick. Picked over the "report a wrong listing" link and the
"vs [competitor]" pages (both also build-ready, S-sized) because it was the
smallest, most surgical fix of the three: one reused badge block, no new
util, no new route, no backend, and it closes a real trust gap on the app's
home screen rather than adding new surface area. 1 file, 11 lines. Verified
live by adding Pi (a real Uncertain-status catalog tool) to a guest stack in
a running preview and confirming the badge renders with its catalog note as
the hover title.

**Live on toolnaut.xyz** now that it's on master — a pure JSX addition to an
existing card, no new component, route, or dependency. `npm test`
(297/297), `npm run build` (17/17 routes prerendered, three.js stays in its
own chunk, service-worker cache stamped), and `npm run smoke` (23/23
routes, 0 console errors) all green before push.

**Queued next:** "report a wrong listing" and "vs [competitor] comparison
pages" are both S-sized and fully scoped — either is a strong pick for the
next feature run, and the wrong-listing link should build alongside the
still-OPEN "Suggest a tool" gap since they share one planned util. The
public stack gallery is scoped but graded M (needs a new `shared_stacks`
Supabase table + RLS policy, not just local state) — a reasonable next
feature-run candidate once a smaller S gap is drained first. Still OPEN
from prior days: GA4 consent gate, "download my data" export, command
palette, tool graveyard page, "Featured on Toolnaut" badge, RSS feed of new
tools, Discover facet counts, Collections, stack-overlap warning, weekly
trending tools, role-benchmark display on `Stack.jsx`, Discover "hidden
gems" rail, the dollar-amount half of stack cost, the shared-stack
OG-preview Edge Middleware, and the first-session onboarding checklist.

---

## 2026-09-16

**Radar health:** OK per `npm run radar:health` — 2 runs in the last 26h
window, most recent 2026-09-16 14:13 UTC publishing 15 tools, previous run
2026-09-15 23:42 UTC publishing 13. 28 tools published in the last 24h, feed
holds 436 tools. Healthy and growing.

**Researched today:** five research-hour runs before this one. 00:13 UTC
found that the already-SHIPPED Uncertain-status badge (`ef59a93`) never made
it onto `Stack.jsx`'s own kit-grid cards — the one commitment surface where
it matters most, since a stack tool's status can degrade to Uncertain after
it's already been added. 03:10 UTC logged that the shared-stack feature's
own `SharedStack.jsx` comment claiming to fix "the pasted-link preview" is
wrong — `useHead()` only sets tags after React hydrates, so every real
preview scraper (Slackbot, Twitterbot, WhatsApp, iMessage) still sees the
generic homepage card; needs Edge Middleware, scoped M, queued below.
06:10 UTC logged the gap chosen below — the Spend Audit shipped this
morning (`e3b8a3b`) with nothing on any marketing page pointing at it.
09:13 UTC confirmed a second live-catalog check: `/search`'s own placeholder
copy invites "the problem you're trying to solve," but `matchesQuery()`
still requires exact literal substrings, so "transcribe meetings" returns
zero results against 11+ tagged meeting-transcription tools. 12:08 UTC
corrected a stale backlog entry — the Founder-offer preselect bug had
already been fixed same-day by `680b760` but was still marked OPEN.

**Shipped (this run):** Spend Audit surfaced on every page that sells
Pro — [`b7f87af`](https://github.com/saikiranreddy18/toolnaut/commit/b7f87af).
Picked over the search-matcher fix, the Uncertain-badge gap on `Stack.jsx`,
and the shared-stack OG-preview middleware (all also build-ready) because
this is the inverse of every other backlog entry: not a promise with
nothing behind it, but a real, already-working feature (`Audit.jsx` /
`stackAudit.js`, live since this morning) that no visitor deciding whether
Pro is worth ₹799 would ever see mentioned. `capabilityMatrix.js` gained
one new `Spend audit` row (free = health score + total spend, pro/team =
full cancel list, all marked `live` — the first genuinely-live Pro/Team row
in the whole matrix), `planData.js` added it to Student's feature list
(cascading to Pro/Team via their existing "Everything in X, plus" copy)
plus a COMPARISON row, and `FeaturesSection.jsx`'s homepage grid got a 7th
card. Left `Audit.jsx`, `stackAudit.js`, entitlement logic, and the
unrelated Team-only "Quarterly stack audits" row untouched, as scoped.
3 files, 12 lines.

**Live on toolnaut.xyz** now that it's on master — pure data/copy changes
across three already-existing files, no new component, route, or
dependency. `npm test` (297/297), `npm run build` (17/17 routes
prerendered, three.js stays in its own chunk), and `npm run smoke` (23/23
routes, 0 console errors) all green before push.

**Queued next:** the `/search` literal-substring matcher fix (one function
in `src/utils/search.js`, fully specced, build size S) is the next-best
small win — it's the public, no-login page whose own copy makes the exact
promise the current matcher breaks. The Uncertain-status badge missing from
`Stack.jsx`'s kit grid is equally build-ready and just as small. The
shared-stack OG-preview Edge Middleware is scoped but graded M and needs a
manual bot-UA `curl` check against a preview deploy to verify, since
headless Chromium smoke doesn't send one. Still OPEN from prior days: GA4
consent gate, "download my data" export, public-page skip-to-content link,
command palette, tool graveyard page, "Featured on Toolnaut" badge, RSS
feed of new tools, Discover facet counts, Collections, stack-overlap
warning, weekly trending tools, role-benchmark display on `Stack.jsx`,
Discover "hidden gems" rail, and the dollar-amount half of stack cost.

---

## 2026-09-15

**Radar health:** OK per `npm run radar:health` — 2 runs in the last 26h
window, most recent 2026-09-15 14:21 UTC publishing 9 tools, previous run
2026-09-14 23:59 UTC publishing 5. 14 tools published in the last 24h, feed
holds 408 tools. Healthy and growing.

**Researched today:** three research-hour runs before this one. 00:03 UTC
logged a second instance of a bug this codebase already paid down once:
`FounderOffer.jsx`/`FounderRibbon.jsx`'s countdown CTAs link to
`/pay?plan=founder`, but `Pay.jsx` never reads the query string at all —
`chosen` is hardcoded to `'guru'`, so the offer's own time-pressured checkout
link silently drops the plan it promised to preselect. 06:03 UTC found and
fixed a real, small bug outside the backlog process (per the research run's
"one small improvement" allowance) —
[`f7250f1`](https://github.com/saikiranreddy18/toolnaut/commit/f7250f1):
`FounderOffer.jsx` rendered a flat `$360` to every visitor, including Indian
visitors actually charged ₹29,999. 09:03 UTC logged the gap chosen below.
12:03 UTC logged that `HowItWorksSection.jsx`'s fourth step promises
"track progress against your role, not generic benchmarks," but
`progressStore` is one flat per-tool status and nothing on `Stack.jsx` ever
measures it against `persona.stack` specifically — a real display gap, small
build, queued below.

**Shipped (this run):** clickable galaxy stars —
[`86c7066`](https://github.com/saikiranreddy18/toolnaut/commit/86c7066).
Picked over the Founder-checkout-preselect bug and the role-benchmark gap
(both also build-ready and small) because this is the single
highest-visibility surface on the site — the full-screen "Explore the
galaxy" mode's own on-screen copy promises "Zoom in to **meet the tools**,"
and `ToolStars.jsx` already ran a per-frame hover hit test with zero click
handling anywhere, so a curious visitor zooming in got a floating name and
no next action. `ToolStars` now writes the hovered tool onto `galaxyState`
(the same shared mutable-state pattern already used for `explore`/`zoom`/
`rotX`), and `GalaxyExplorer` distinguishes a tap from a drag (6px travel
threshold) on pointer-up, navigating to `/search?q=<name>` — reusing the
already-public, already-built search page rather than a new destination —
plus a pointer cursor as the pre-click affordance. Scoped to explore mode
only; the ambient landing-page galaxy stays click-inert as before.

**Live on toolnaut.xyz** now that it's on master. `npm test` (282/282),
`npm run build` (17/17 routes prerendered, three.js stays in its own chunk),
and `npm run smoke` (23/23 routes, 0 console errors) all green before push.
Also verified by hand in a real browser beyond the route-render smoke test:
hovering a star shows a pointer cursor, a clean tap lands on
`/search?q=...` pre-filled with that tool's name, and a drag still orbits
the camera without navigating.

**Queued next:** the Founder-checkout plan-preselect bug (`Pay.jsx` needs a
`useLocation`-read `plan` param and a visual "your pick" signal — fully
specced, build size S) is the next-best small win, since it sits on the
product's highest-intent CTA. The role-benchmark display gap on `Stack.jsx`
is also build-ready. Still OPEN from prior days: GA4 consent gate, "download
my data" export, public-page skip-to-content link, command palette, tool
graveyard page, "Featured on Toolnaut" badge, RSS feed of new tools,
Discover facet counts, Collections, stack-overlap warning, weekly trending
tools, and the dollar-amount half of stack cost.

---

## 2026-09-14

**Radar health:** OK per `npm run radar:health` — 2 runs in the last 26h
window, most recent 2026-09-14 15:54 UTC publishing 12 tools, previous run
2026-09-13 23:31 UTC publishing 5. 17 tools published in the last 24h, feed
holds 394 tools. Healthy and growing.

**Researched today:** four research-hour runs before this one, all
`FeaturesSection.jsx` promise-vs-reality audits (the same method that has
been finding this file's best gaps all week). 03:17 UTC logged that "Live
Tool Comparison" sells integration comparisons that `Compare.jsx` and
`PublicCompare.jsx` never render, even though `toolResources.js`'s verified
integration data already ships and is already used elsewhere
(`ToolDetail.jsx`). 06:19 UTC logged the twin gap chosen below. 09:06 UTC
re-ran the exact throwaway Chromium-egress check from 2026-09-13's reverted
favicon attempt — same result, external requests still time out in this
sandbox while shell `curl` succeeds instantly, so that gap stays blocked on
a sandbox fix or a CI-based retry, not a code problem. 12:20 UTC verified
two claims a prior deepening pass had waved through without individually
checking; both hold up for real reasons.

**Separately, outside this backlog process:** the human owner shipped two
fixes today — honest pricing-table/plan-card claims (Student actually has
the stack builder, sharing, all categories and the 4-week roadmap; only
saved-tool count differs from Pro) and a security hardening pass (shared
rate limiting, security logging, safer admin guards, response headers,
written up in the new `docs/security.md`). Neither touched
`docs/research-backlog.md`; cross-checked both against the open backlog and
found no overlap with any OPEN entry.

**Shipped (this run):** Fresh Finds domain matching —
[`6552af5`](https://github.com/saikiranreddy18/toolnaut/commit/6552af5).
Picked over the same-audit "Live Tool Comparison" gap (also build-ready and
also small) because Discover is the page every signed-in visitor actually
lands on, making this the more visible fix of the two. `FeaturesSection.jsx`
sells "Weekly Fresh Finds" as tools "matched to your evolving role," but
`Discover.jsx`'s "New this week" strip was pure recency — every visitor saw
the identical eight tools, while `answers.domain` was already loaded four
lines away to rank the main grid. Reordered the same recency-sorted
candidate list so same-domain tools sort first (a stable sort, so the
within-group order never changes), kept `.slice(0, 8)`, and only swapped the
heading to name the domain (`🆕 New in Design`, etc.) when a same-domain
tool actually landed in the result — a domain with nothing new this week
keeps the honest generic heading rather than a false personalized one.

**Live on toolnaut.xyz** now that it's on master — pure client-side reorder
in an existing component, no new dependency, no new route, no schema
change. `npm test` (282/282), `npm run build` (17/17 routes prerendered,
three.js stays in its own chunk), and `npm run smoke` (23/23 routes, 0
console errors) all green before push.

**Queued next:** "Live Tool Comparison" integration row (Compare.jsx /
PublicCompare.jsx, build-ready, needs only `resourcesFor` wired into one new
table row) is the next-best small win from today's audit. The favicon/
visual-identity gap is still blocked on the sandbox's Chromium egress
restriction — try it via CI instead of a local smoke run next time. Still
OPEN from prior days: GA4 consent gate, "download my data" export,
public-page skip-to-content link, command palette, tool graveyard page,
"Featured on Toolnaut" badge, RSS feed of new tools, Discover facet counts,
Collections, stack-overlap warning, weekly trending tools, and the
dollar-amount half of stack cost.

---

## 2026-09-13

**Radar health:** OK per `npm run radar:health` — 2 runs in the last 26h
window, most recent 2026-09-13 13:49 UTC publishing 7 tools, previous run
2026-09-12 23:23 UTC publishing 11. 18 tools published in the last 24h, feed
holds 377 tools. Healthy and growing.

**Researched today:** three research-hour runs before this one. 00:11 UTC
promoted the GA4 consent-gate follow-up (a compliance gap flagged two days
ago but never given its own entry) to a standalone, build-ready gap. 06:21
UTC logged a new one: account deletion already has a careful, code-confirmed
flow, but there's no counterpart to download a copy of your own data first —
`Settings.jsx` already assembles nearly the whole record in memory for
on-screen display and never offers it as a file. 15:18 UTC caught a real
accessibility gap: `AppShell.jsx` has a real WCAG 2.4.1 skip-to-content link,
but it only covers signed-in `/app/*` routes — every page a first-time
visitor actually lands on first (landing, pricing, the quiz funnel, category
pages) has none.

**Separately, outside this backlog process:** five large features and two
smaller fixes landed on master between 13:33-17:56 UTC today — a first-run
product tour, real subscriber-count stats and truthful legal pages; a
step-rail from quiz to signed-in app plus a real plan/upgrade chip; honest
stack-cost counts ("2 free · 1 freemium · 1 paid"); enforcing the advertised
Student 10-saved-tool limit and taking Team off sale; verified tool
integrations, training links, discovery-event tracking and a one-question
survey; plus a community stat-card styling fix and a prerender snapshot/port
bug fix. These read as a direct audit sprint (`TOOLNAUT_AUDIT_REPORT.md`
sits in the repo root) rather than the daily backlog-drain process — none of
the five touched `docs/research-backlog.md`. Cross-checked all five against
the open backlog: only the stack-cost commit (`aeaedd0`) overlaps an
existing entry, now marked PARTIALLY SHIPPED — it ships honest counts only;
the dollar-amount version that entry originally scoped is still blocked on
a `radar/schema.js` change and a backfill.

**Shipped (this run):** Recently viewed tools —
[`113f375`](https://github.com/saikiranreddy18/toolnaut/commit/113f375).
Picked over today's freshly-logged GA4/data-export/skip-link gaps (all real,
but none had gone through a deepening pass yet) because it was the oldest
fully-specced OPEN entry (found 2026-08-26) with no external dependency.
First tried the higher-ranked "no tool has a visual identity" gap (favicons
via Google's `s2/favicons` service) — built exactly as scoped and it passed
`npm test`/`npm run build`, but `npm run smoke` timed out on every route
rendering a tool grid. Root-caused with a throwaway script: in this run's
sandbox, headless Chromium could not complete ANY external network request
at all (even a direct nav to google.com hung to timeout) while the shell's
own `curl` to the identical URL succeeded in under 100ms — a sandbox-specific
Chromium egress restriction, not an app bug. Reverted rather than ship
unverified, and logged the finding directly on that backlog entry for
whoever retries it next (worth a quick sandbox-egress check first, or
verifying via CI instead of locally). Built Recently Viewed instead:
`recentlyViewedStore.js` mirrors `favoritesStore.js`'s shape (12-slug cap,
most-recent-first, no duplicate entries on a re-view), `ToolDetail.jsx`
records a view on mount and on every slug change, and `Discover.jsx` gets a
"Continue browsing" strip below "New this week," reusing its markup
verbatim. Also added the new storage key to `scopedStorage.js`'s
`PORTABLE_KEYS` so it migrates on sign-in without gating the guest-import
prompt (it's passive telemetry, same treatment as the streak).

**Live on toolnaut.xyz** now that it's on master — pure client-side
addition, no new dependency, no new route, no new backend touch. `npm test`
(275/275), `npm run build` (17/17 routes prerendered, three.js stays in its
own chunk), and `npm run smoke` (23/23 routes, 0 console errors) all green
before push.

**Queued next:** the favicon/visual-identity gap is still the single
highest-value OPEN item on this list — retry once the next run's sandbox is
confirmed to allow real external Chromium requests, or verify it through CI
rather than a local smoke run. Also freshly logged and build-ready: the GA4
consent gate, "download my data" export, and the public-page skip-to-content
link. Still OPEN from prior days: command palette, tool graveyard page,
embeddable "Featured on Toolnaut" badge, per-tool Alternatives SEO pages,
RSS feed of new tools, Discover facet counts, Collections (curated bundles),
stack-overlap warning, weekly trending tools, and the dollar-amount half of
stack cost.

---

## 2026-09-12

**Radar health:** OK per `npm run radar:health` — 2 runs in the last 26h
window, most recent 2026-09-12 12:53 UTC publishing 9 tools, feed holds 359
tools. Healthy and growing.

**Researched today:** four runs before this one. 00:19 UTC logged today's
feature pick directly — `Compare.jsx` already renders a full side-by-side
table off nothing but a `?tools=` query string and needs no session, but
lived behind `AppShell`'s auth guard with zero public door to it. 03:18 UTC
tied the still-open Collections gap to a concrete unmet promise on the
pricing page (`capabilityMatrix.js` sells "workflow templates" as live on
Free while marking that row `planned`). 06:29 UTC corrected a stale
exclusion note on the Alternatives-page gap now that `stamp-sitemap.mjs`
exists. 09:18 UTC caught and fixed a real bug outside the backlog process:
`Legal.jsx` told visitors GA4 analytics was off while the live bundle
showed it actively firing — fixed same-run (`5213178`), with the real
follow-up (a cookie-consent gate, a behavior change rather than a copy
fix) correctly left as its own OPEN item rather than bundled in. Note: PR
#44 tried to promote that follow-up into its own top-level backlog entry
but was never merged — the substance already lives as a follow-up note on
the GA4 entry below, so nothing is lost, but that PR is stale and can be
closed.

**Shipped:** public comparison pages —
[`cba2691`](https://github.com/saikiranreddy18/toolnaut/commit/cba2691).
Picked over Collections (needs a new curation format, bigger than one run)
and the Alternatives gap (needs new matching logic) because this one
needed neither: `Compare.jsx`'s entire table already renders off a plain
slug list with no session dependency, so the whole build was a rendering
fork behind a new public route. Added `PublicCompare.jsx` at
`/compare/:slugs`, reusing `shareStack.js`'s slug encode/decode as-is and
`SharedStack.jsx`'s public-page shell (`useHead`, `ItemList` JSON-LD,
silent-drop-unknown-slugs). `Compare.jsx` gained a "Copy public link"
action next to Back to Find, mirroring `Stack.jsx`'s existing share
button. `scripts/smoke.mjs` and `public/sitemap.xml` (six hand-picked
pairs: chatgpt/claude/gemini/perplexity, notion-ai/jasper,
cursor/github-copilot) both updated. No scoring, no "winner" verdict, no
stack-adoption action — matches the entry's own scope.

**Live on toolnaut.xyz** now that it's on master — pure client-side
addition, no new dependency, no new store. `npm test` (252/252), `npm run
build` (17/17 routes prerendered, three.js stays in its own chunk), and
`npm run smoke` (23/23 routes including the new `/compare/chatgpt,claude`,
0 console errors) all green before push.

**Queued next:** Collections (curated multi-tool bundles, now tied to a
real pricing-page promise) and per-tool Alternatives pages are the two
biggest well-specced OPEN gaps. Smaller and build-ready: cookie-consent
gate for GA4, first-session onboarding checklist, ratings & reviews,
suggest-a-tool, PDF roadmap export, recently-viewed tools, command
palette, Discover facet counts, tool graveyard page, "Featured on
Toolnaut" badge, RSS feed of new tools, access-method facet, stack cost
estimate, stack overlap warning, Fresh Finds visit-history
personalization, weekly trending tools, leaderboard-goes-real. Also
worth a look: 13 open PRs sitting unmerged on this repo (several going
back to late August), including the old `/vs/:slugA,:slugB` version of
today's shipped gap (#40) which today's direct-to-master ship makes
redundant.

---

## 2026-09-11

**Radar health:** OK per `npm run radar:health` — 2 runs in the last 26h,
last run 2026-09-11 13:37 UTC (published 9 tools), previous run 2026-09-11
00:07 UTC (published 15). 24 tools published in the last 24h, feed holds
339 tools. Healthy and growing.

**Researched today:** three research-hour runs before this one. 00:20 UTC
logged a new gap — the public changelog only looks backward; nothing
visitor-facing says what Toolnaut is building next, even though this
backlog and DEVLOG already track it in detail (Linear/Notion pattern: a
look-back and a look-forward as separate, linked surfaces). A later run
deepened "stack overlap warning" (Whizi's "compare tool overlap" claim —
every catalog record already carries `sourceCategory`, so flagging two
same-category tools in one stack needs no new data). The 12:03 UTC run
re-audited the already-shipped "Surface tool freshness" gap against how
the codebase has grown since: `streakStore.js` has kept a real, dated
visit log since that ship (for the streak dots) that nobody wired into
Fresh Finds' fixed 7-day window — flipped that blocker and fully scoped
the fix, now build-ready.

**Shipped:** clickable tags —
[`a1c0c9b`](https://github.com/saikiranreddy18/toolnaut/commit/a1c0c9b).
Picked over the freshly-deepened Fresh Finds and stack-overlap gaps
because it was the oldest OPEN entry with the most build-ready spec (found
2026-08-29, deepened 2026-08-30 with corrected line numbers and an
accessibility trap called out in advance), and it closes a real dead end:
every catalog tool carries a `tags` array already load-bearing for
Discover's free-text search, but nothing in the UI ever turned a tag into
a link. `ToolDetail.jsx`'s tag chips and `ToolCard.jsx`'s new tag row
(shared by Discover and Favorites, so this closes the gap on both at
once) now link to `/app/discover?q=<tag>`, reusing the existing search
predicate rather than adding a new filter or route. `ToolCard.jsx`'s tag
row sits in its own `relative z-10` wrapper, matching the pattern the
file's own header comment documents for keeping controls reachable above
the card's stretched whole-card link — the exact trap the backlog entry
flagged in advance.

**Live on toolnaut.xyz** now that it's on master — pure client-side
change, no new dependency, no new store, no new route. `npm test`
(252/252), `npm run build` (17/17 routes prerendered), and `npm run
smoke` (22/22 routes, 0 console errors) all green before push.

**Queued next:** Fresh Finds visit-history personalization and stack
overlap warning are both freshly deepened, small (S), and build-ready —
the top two candidates for tomorrow. Also OPEN: first-session onboarding
checklist, ratings & reviews, suggest-a-tool, PDF roadmap export,
recently-viewed tools, command palette, Discover facet counts, tool
graveyard page, embeddable "Featured on Toolnaut" badge, per-tool
Alternatives SEO pages, RSS feed of new tools, tool visual
identity/favicons, the 26-subcategory landing pages, changelog-looks-
forward (roadmap page), public developer API, stack cost estimate (needs
a radar schema change first), and leaderboard-goes-real (needs a Supabase
RPC, scoped and ready — the migration must be hand-applied in the
Supabase SQL editor before the client half can go live, unlike everything
else in this list). Weekly alerts/Pro chat assistant and Team tier stay
OPEN-but-not-concrete or REJECTED-for-build respectively.

---

## 2026-09-10

**Radar health:** OK per `npm run radar:health` — 2 runs in the last 26h,
last run 2026-09-10 13:38 UTC (published 13 tools), previous run 2026-09-09
23:30 UTC (published 10). 23 tools published in the last 24h, feed holds 315
tools. Healthy and growing.

**Researched today:** three research-hour runs before this one. 06:18 UTC
shipped (directly, small fix) the "no credit card" claim surviving on
`HeroSection.jsx`/`CTASection.jsx`/`ExampleStack.jsx` after payments went
live. 09:22 UTC logged a new gap — curated multi-tool "Collections", the
Product Hunt Collections pattern, as an editorial middle step between the
quiz and Discover's raw grid. 12:18 UTC recovered the "leaderboard goes
real" gap, which had been fully scoped on PR #36 (2026-09-03) but never
landed on master because that PR was never merged — re-verified every
file:line claim still held and re-added it directly rather than leave it
stranded a second time. 15:09 UTC logged a fresh, near-zero-cost gap: the
`public/tools.json` catalogue is already public and correctly cached but
has no CORS header and no page telling anyone it exists — a "developer API"
Toolnaut already has the data for.

**Shipped:** the "status warning has no reason attached" gap —
[`ef59a93`](https://github.com/saikiranreddy18/toolnaut/commit/ef59a93).
Picked it over the newer, flashier gaps (curated bundles, public API,
leaderboard-goes-real — the latter two need either a Supabase RPC or a new
public route, more than an evening slice) because it was the oldest OPEN
entry with a concrete, small, already-fully-specced plan (found 2026-08-26,
deepened 2026-09-01) and it closes a real trust gap: 52 of 704 catalog
tools carry an "Uncertain" status, 47 of those already have a written
reason (`toolsCatalog.js`'s `note` field — "core team moved to Microsoft",
"pivoted toward medical AI"), and nothing rendered it anywhere a user
would see it before clicking into a tool's own detail page.

Scoped down from the original plan during the build: `ToolDetail.jsx`'s
half of this gap had already closed independently since the entry was
written — `TrustPanel.jsx` (added later, for an unrelated "why this tool"
panel) already renders `tool.note` under a "Watch out for" row. Adding a
second render of the same sentence directly under the pill would just be
duplicate text on one page, so that file was left alone. The two places
that genuinely showed nothing were fixed: `ToolCard.jsx` (shared by
Discover and Favorites — the only place a user browses before opening a
tool) now shows the same hot-pink UNCERTAIN badge `ToolDetail` uses,
scaled to the card's badge row; `Compare.jsx`'s Status row appends the
note in parentheses for non-Active tools instead of showing the bare word.
12 lines changed across 2 files.

**Live on toolnaut.xyz** now that it's on master — pure client-side change,
no new dependency, no new store, no new route. `npm test` (214/214),
`npm run build` (17/17 routes prerendered, three.js stays in its own
chunk), and `npm run smoke` (22/22 routes, 0 console errors) all green
before push.

**Note on the open-PR backlog:** GitHub currently shows 12 open bot PRs
dated 2026-08-22 through 2026-09-06 that were never merged (e.g. #35, #36,
#37, #22, #10) — an earlier stretch of runs opened PRs per CLAUDE.md's
"every change goes through a PR" rule, but nothing merged them, so that
work never reached production and, in at least one case (#36), had to be
independently rediscovered and rebuilt directly on master days later (see
12:18 UTC above). The last several days of runs (this one included) have
gone back to pushing straight to master per the scheduled job's own
shipping instructions, which is what has actually been landing on
toolnaut.xyz. Worth a human pass to either close the stale PRs or decide
which of that work (in particular #35's behavioural-signal logging and
#22's stack-confidence scoring, both large and still relevant) should be
manually rebased and merged.

**Queued next:** curated tool bundles ("Collections") and the public
developer API gap are the freshest, smallest OPEN entries. Also OPEN:
first-session onboarding checklist, ratings & reviews, suggest-a-tool, PDF
roadmap export, recently-viewed tools, command palette, Discover facet
counts, tool graveyard page, embeddable "Featured on Toolnaut" badge,
per-tool Alternatives SEO pages, RSS feed of new tools, tool visual
identity/favicons, clickable tags, the 26-subcategory landing pages,
access-method facet, stack cost estimate (needs a radar schema change
first), and leaderboard-goes-real (needs a Supabase RPC, scoped and ready).
Weekly alerts/Pro chat assistant and Team tier stay OPEN-but-not-concrete
or REJECTED-for-build respectively.

---

## 2026-09-09

**Radar health:** OK per `npm run radar:health` — 2 runs in the last 26h,
last run 2026-09-09 13:45 UTC (4.6h before this run), published 13 tools in
that run, feed holds 292 tools. Healthy and growing, no action needed.

**Researched today:** earlier today's runs shipped GEO/AEO work directly
(`llms.txt`, named answer-engine access in `robots.txt`, FAQ schema on
`/about`/`/pricing`, and a fix deriving the catalogue count shown in
`llms.txt`/`/about` from the real 996-tool total instead of three
disagreeing hardcoded numbers) rather than only logging a gap. The 12:09 UTC
research hour found and fully specced a fresh, small gap: the "no credit
card" claim survives unconditionally on three more pages
(`HeroSection.jsx`, `CTASection.jsx`, `ExampleStack.jsx`) that a prior audit
never checked — same `VITE_PAYMENTS_ENABLED` flag four other pages already
read for this. Left OPEN for a future run; this run picked a bigger,
older, equally-ready gap instead (see below), and while building it this
run's own code read turned up a second instance of the exact same bug
class — `About.jsx`'s footer tagline still hardcoded "Free while in beta"
even though the same page's own "How far along are we?" answer already
states the real 7-day-trial-then-one-time-pass terms — small enough to fix
alongside today's feature rather than leave for tomorrow.

**Shipped:** a public `/changelog` page —
[`c8ef631`](https://github.com/saikiranreddy18/toolnaut/commit/c8ef631),
plus the About.jsx stale-claim fix —
[`4481672`](https://github.com/saikiranreddy18/toolnaut/commit/4481672).
Picked the changelog over the other OPEN gaps (ratings/reviews,
suggest-a-tool, PDF export, recently-viewed, tool-status-note-reason,
command palette, facet counts, tool graveyard, embeddable badge,
alternatives pages, RSS feed, visual identity/favicons, 26-subcategory
pages, access-method facet, the fresh no-credit-card gap above) because it
was the oldest fully-specced entry still OPEN (found 2026-09-02) and the
best fit for what this product actually needs proof of: Toolnaut is a
solo-built, pre-revenue beta, and a dated, honest, evergreen record of
real shipped features is the cheapest available answer to "is this still
maintained?" — while none of the other OPEN gaps are both this concretely
specced and this cheap to build correctly today.

New `src/utils/changelogData.js` — ten real shipped commits (2026-08-22
through 2026-09-05) translated into plain customer-facing language, newest
first, no shas or commit messages. New `src/pages/Changelog.jsx` at
`/changelog`, reusing `About.jsx`'s shell (starfield, header, sticker
cards) verbatim. Linked from the footer's Resources column; added to
`scripts/smoke.mjs` and `scripts/prerender.mjs`'s route lists and given a
weekly-changefreq `sitemap.xml` entry, matching this backlog's own
checklist for every prior new public page. The `About.jsx` fix reuses the
exact `paymentsOn` conditional pattern the four already-audited pages use,
rather than a new hardcoded string.

**Live on toolnaut.xyz** now that both commits are on master — pure
client-side additions, no backend, no new dependency, no new store.
`npm test` (214/214), `npm run build` (17/17 routes prerendered,
`/changelog` included), and `npm run smoke` (22/22 routes, 0 console
errors) all green before each push.

**Queued next:** the fresh "no credit card" 3-site gap
(`HeroSection.jsx`/`CTASection.jsx`/`ExampleStack.jsx`) is the freshest and
smallest OPEN item, well worth grabbing on a quiet research hour or the
next feature run. Also OPEN: per-tool ratings & reviews, suggest-a-tool,
PDF roadmap export, recently-viewed tools, tool-status-note-reason,
command palette, Discover facet counts, tool graveyard page, embeddable
"Featured on Toolnaut" badge, per-tool Alternatives SEO pages, RSS feed of
new tools, tool visual identity/favicons, clickable tags, the
26-subcategory landing pages, and the access-method facet. Weekly
alerts/Pro chat assistant and Team tier stay OPEN-but-not-concrete or
REJECTED-for-build respectively (need a standing backend commitment
beyond this client-side SPA).

---

## 2026-09-01

**Radar health:** OK per `npm run radar:health` — 3 runs in the last 26h,
last run 2026-09-01 14:10 UTC (3.9h before this run), published 9 tools in
that run, feed holds 120 tools. Healthy and growing, no action needed.

**Researched today:** three research-hour runs, all deepening/correcting
rather than adding a fresh gap. 00:24 UTC logged Discover's missing sort
control as a new, fully-specced gap (the one this run picked). 06:16 UTC
fixed a stale line-number/status detail in the facet-counts gap's plan.
09:16 UTC and 15:21 UTC re-opened the "weekly alerts" and "Pro chat
assistant" gaps respectively — both were previously REJECTED for needing a
server-held API key and a serverless function that didn't exist yet;
`api/chat.js` now exists (a production-hardened Vercel function backing the
`/goal` quiz flow) and proves that exact pattern is now buildable, dropping
both gaps' build size from L to M. Neither is concrete enough to build yet
(no call site chosen, no UI spec) — they're OPEN for a future research hour
to deepen, not ready for a feature run today.

**Shipped:** a sort control for `/app/discover` —
[`a59e253`](https://github.com/saikiranreddy18/toolnaut/commit/a59e253).
Picked it over the other OPEN gaps (onboarding checklist, ratings/reviews,
suggest-a-tool, PDF export, clickable tags, tool visual identity/favicons,
the two newly-reopened backend-dependent gaps) because it was the freshest
and most concretely specced entry — found and fully deepened against the
current 330-line `Discover.jsx` just hours before this run — and because
Discover is the single highest-traffic page in the app: every visitor
filtering the 700+ tool catalog was stuck with one fixed order (score, then
a prominence tiebreak) with no way to ask for newest-first or alphabetical,
even before completing the quiz.

New `src/utils/sortResults.js` exports `compareByNewest`/`compareByName` as
pure, independently-tested comparators (6 unit tests) — pulled out of
`Discover.jsx` rather than left inline because, unlike the existing "match"
order, they don't need the per-render prominence-tiebreak closure. Added a
`sort` URL param (`match` is the default and never appears in the URL, so
every existing shared/bookmarked Discover link keeps today's order
unchanged) and a "Sort" pill row next to the existing Price/Level filters,
reusing the same `Pill` component — no new UI primitive. The pagination
reset key now includes `sort` so switching orders snaps back to page one
instead of showing a stale page length from the previous order.

**Live on toolnaut.xyz** now that it's on master — pure client-side
addition, no backend, no new dependency, no new route, no new store.
`npm test` (237/237: 102 radar + 135 app, up from 231), `npm run build`
(15/15 routes prerendered), and `npm run smoke` (21/21 routes, 0 console
errors) all green before push.

**Queued next:** first-session onboarding checklist, per-tool ratings &
reviews, community-submitted tools ("Suggest a tool"), PDF roadmap export,
clickable tags (with the corrected `ToolCard.jsx` insertion point from
2026-08-30's deepening), tool visual identity/favicons, recently-viewed
tools, the tool-status-note-reason gap, command palette, Discover
facet-counts, tool graveyard page, embeddable "Featured on Toolnaut" badge,
per-tool Alternatives SEO pages, and the popularity-signal (GitHub
stars/HN points) pipeline gap all remain OPEN. Weekly alerts and Pro chat
assistant are OPEN-but-not-yet-concrete (reopened today, need a research
hour to spec a call site before they're buildable). Team tier, Discord
community, and vendor deal codes stay REJECTED-for-build (no backend, or
need a standing external commitment).

---

## 2026-08-31

**Radar health:** OK per `npm run radar:health` — 2 runs in the last 26h,
but 0 tools published in the most recent one; last actual publish was
2026-08-30 23:53 UTC (~18.5h before this run), feed holds 102 tools. Same
"healthy but flat" shape flagged yesterday — not below the health script's
threshold, but two runs in a row with nothing landing is worth a look
tomorrow if it continues.

**Researched today:** the three research-hour runs both closed out an
in-flight gap and set up the one this run picked. The per-route page
title/meta gap (`usePageMeta`/`useHead`) reached its last call site
(`SharedStack.jsx`, 12:22 UTC) and is now fully shipped across all five
originally-scoped pages — closing it also surfaced and fixed a real bug in
`scripts/prerender.mjs`, where every prerendered route's `<title>`/canonical/
JSON-LD were silently discarded because the script rebuilds each page from a
pristine pre-hydration shell (by design, to keep the three.js modulepreload
bug this repo's CLAUDE.md warns about out of the static output) — `useHead()`
was writing into a DOM the prerenderer then threw away. Fixed by reading the
live head back and patching it onto the shell as string substitutions. The
"no public search" gap was re-deepened against the current `Discover.jsx`
(15:08–15:20 UTC) with corrected line numbers and confirmation that
`useHead()` is now the established pattern every public page should use —
leaving it fully concrete and ready to build.

**Shipped:** a public `/search` page —
[`a163756`](https://github.com/saikiranreddy18/toolnaut/commit/a163756).
Picked it over the other OPEN gaps (onboarding checklist, ratings/reviews,
suggest-a-tool, PDF export, recently-viewed, the status-note-reason gap,
command palette, facet counts, tool graveyard, embeddable badge,
alternatives pages, clickable tags) because it was the freshest and most
concretely specced entry in the backlog, and it closes a real, obvious gap:
every "type a keyword" path in the app — Discover's own search box included
— sat behind the fake login wall, so a visitor who landed with one specific
tool in mind had no way to just ask "does Toolnaut have X" without first
sitting through a sign-in screen.

Extracted `matchesQuery(tool, q)` into new `src/utils/search.js` (7 unit
tests) so Discover's search box and the new public page share one
definition instead of two that could drift. New `src/pages/SearchTools.jsx`
at `/search` — modeled on the already-shipped `CategoryLanding.jsx` — reads
`?q=` from the URL (shareable/bookmarkable, same as Discover), shows a real
empty state and no-results state (both pointing at guaranteed-non-empty
category links), and links each result to the public `/s/:slug` view rather
than the session-gated tool page. Added a `useHead()` call (dynamic title
per query), a "Search" link in the landing page nav, `/search` in
`scripts/smoke.mjs` and `scripts/prerender.mjs`'s route list, and a matching
`/search` entry in `sitemap.xml`. One deviation from the original spec: a
60-result render cap with a "narrow your search" hint, since an unbounded
grid has the same DOM-explosion problem `Discover.jsx`'s own `PAGE_SIZE`
comment already documents.

**Live on toolnaut.xyz** now that it's on master. `npm test` (203/203 — 102
radar + 101 app), `npm run build` (all 15 public routes prerendered, 0
skipped — the bare `/search` page needed slightly more empty-state copy to
clear the prerenderer's 200-character content floor), and `npm run smoke`
(21/21 routes, 0 console errors) all green before push.

**Queued next:** first-session onboarding checklist, per-tool ratings &
reviews, community-submitted tools ("Suggest a tool"), PDF roadmap export,
recently-viewed tools, the tool-status-note-reason gap, command palette,
Discover facet-counts, tool graveyard page, embeddable "Featured on
Toolnaut" badge, per-tool Alternatives SEO pages, the popularity-signal
(GitHub stars/HN points) pipeline gap, and clickable tags all remain OPEN.
Pro chat assistant/Team tier, weekly digest email, Discord community, and
vendor deal codes stay REJECTED-for-build (no backend, or need a standing
external commitment).

---

## 2026-08-30

**Radar health:** OK per `npm run radar:health` — 2 runs in the last 26h,
but 0 tools published in the most recent one; last actual publish was
2026-08-29 23:35 UTC (~19h before this run), feed holds 94 tools. Not a
false-positive miss (below the health script's threshold), but worth
watching tomorrow if a full day passes with nothing new landing.

**No 2026-08-29 digest found:** GitHub issue #9, "Dev digest 2026-08-28,"
is still open — there is no "Dev digest 2026-08-29" issue and no DEVLOG
entry for that date. Issue #12 ("master is red: prerender bakes a runtime
three.js modulepreload into dist/index.html," opened and closed 2026-08-29)
suggests that day's run went into fixing a red build rather than finishing
the digest step. Flagging rather than reconstructing a day this run wasn't
present for — closing #9 now and starting today's digest fresh.

**This run:** CI on master was green, `radar:health` returned OK, and no
`agent-fixable` issues were open, so no urgent work took priority — went
straight to the feature run.

**Shipped:** pricing-page honesty reconciliation —
[`c04149e`](https://github.com/saikiranreddy18/toolnaut/commit/c04149e).
Picked the highest-value OPEN gap in the backlog: `CapabilityMatrix.jsx`
already says plainly, right below `PricingSection` on `/pricing`, that
Toolnaut takes no payment and most Pro/Team rows are `planned`, not live —
but `PricingSection` itself (also mounted on the homepage, with no
corroborating section there) still listed "AI-powered chat assistant,"
the entire Team tier, PDF export, digest email/alerts and tiered human
support as unqualified, live features. The two sections contradicted each
other on the same page. Reused `CapabilityMatrix`'s own `live`/`planned`
vocabulary instead of inventing a second one: `planData.js`'s
`PLANS[].features` are now `{ text, status }` objects and `COMPARISON`
cells can be `'planned'` as well as `true`/`false`, both rendered with the
same dimmed "planned" pill `CapabilityMatrix.jsx` already uses (in
`PricingPillar.jsx` and `PricingSection.jsx`'s `Cell`). Also swapped
"Discord" out of "Community access" (no Discord server exists; the in-app
forum does) and fixed a stale `Pricing.jsx` comment claiming
`PricingSection` was removed from the landing flow, which it wasn't.
**Live on toolnaut.xyz** now that it's on master — pure display-layer
change, no backend, no new dependency, no new route. `npm test` (60/60),
`npm run build`, and `npm run smoke` (20/20 routes, 0 console errors,
`/pricing` included) all green before push.

**Queued next:** per-tool ratings & reviews, community-submitted tools
("Suggest a tool"), PDF roadmap export, per-route page title/meta
description, recently-viewed tools, the tool-status-note-reason gap, the
tool graveyard page, embeddable "Featured on Toolnaut" badge, per-tool
Alternatives SEO pages, structured data (JSON-LD), public search, tags as
clickable filters, first-session onboarding checklist, command palette,
Discover facet-counts, and the popularity-signal (GitHub stars/HN points)
pipeline gap all remain OPEN. Weekly digest email/alerts, Pro chat
assistant/Team tier, Discord community, and vendor deal codes stay
REJECTED-for-build (no backend, or need a standing external commitment) —
their honest-copy fixes are now largely covered by today's ship, since the
pricing page no longer sells any of them as live.

---

## 2026-08-28

**Radar health:** OK — 1 run in the last 26h, published 13 new tools. Feed
sits at 60 tools in `public/tools.json`, last run 09:13 UTC. Catalogue is
growing normally, no action needed.

**Researched today:** three research-hour runs continued the backlog. Found
the embeddable "Featured on Toolnaut" badge gap (03:15 UTC) — the standard
directory backlink loop (G2 badges, Product Hunt embeds) is entirely
missing, and the honest zero-backend version can link straight to the
already-public `/s/:slug` route. Found and specced per-tool "Alternatives"
SEO pages (06:10 UTC) — "chatgpt alternatives"-style queries are some of the
highest-intent searches in this category and Toolnaut has zero pages
targeting them, even though `ToolDetail.jsx`'s own related-tools logic
already computes the exact same list behind a session wall. Found the public
"new tools" feed gap (12:20 UTC) — the freshest-tools data and the util to
query it (`getNewTools()`) both already exist and are already tested, but
the only place either renders is `Discover.jsx`'s gated strip, invisible to
a crawler or a cold shared link.

**Shipped:** public `/new` feed —
[`f075d88`](https://github.com/saikiranreddy18/toolnaut/commit/f075d88).
Picked the freshest-found gap over the two older, larger ones because it
was the cheapest in the file's own terms: zero new data, zero new store, and
a page template (`CategoryLanding.jsx`) already proven twice this week for
"take `TOOLS`, filter it, render a public read-only grid." New public
`/new` route and `NewTools.jsx`, no session required, reusing the
already-tested `getNewTools(30)` util (Discover's own strip calls the same
function at a 7-day window). Each card now also shows a relative "Added Xd
ago" caption via `communityData.js`'s existing `timeAgo()`. Added `/new` to
`sitemap.xml` (`changefreq daily`, since this is the one public page whose
content can change every time radar runs) and to `scripts/smoke.mjs`'s
route list, plus a "See the full feed →" link from Discover's gated strip
into the new public page. **Live on toolnaut.xyz** — pure client-side
routing off the bundled + radar-hydrated catalog; smoke-tested it rendered
41.5KB of real card content, confirming the 30-day window wasn't empty.
Kept to this run's spec: no RSS/Atom feed, no per-source badges, no
pagination beyond the 30-day window, no email digest — this page is the
honest, backend-free substitute for the already-REJECTED "digest email"
pricing claim, not an attempt to sneak it back in.

**Queued next:** per-tool Alternatives SEO pages and the embeddable
Featured-on-Toolnaut badge are both fresh, fully specced OPEN gaps and the
natural picks for tomorrow. First-session onboarding checklist, per-tool
ratings & reviews, community-submitted tools ("Suggest a tool"), PDF
roadmap export, recently-viewed tools, the tool-status-note-reason gap, the
tool graveyard page, command palette, Discover facet-counts, and the
two-thirds-scoped per-route-meta-tags gap all remain OPEN. Pro chat
assistant / Team tier, weekly digest email, and Discord community stay
REJECTED-for-build, open only as copy-correction tasks for whoever owns
pricing copy. PR #3 (community pill submit-fix, bot/claude branch) is still
open and outside this routine's scope, same as noted previously.

---

## 2026-08-27

**Radar health:** OK — 1 run in the last 26h, published 21 new tools. Feed
sits at 47 tools in `public/tools.json`, last run 06:10 UTC. Catalogue is
growing normally, no action needed.

**Researched today:** three research-hour runs continued the backlog, all
appended without needing to re-open anything. Found the "Discover's filter
chips carry no facet counts" gap (15:07 UTC) — category/price/level pills
show no result-count preview before a click, a standard faceted-search
pattern (Amazon, G2, Algolia) missing from Toolnaut's highest-traffic page.
Found and specced "Popularity signal (GitHub stars / HN points) collected by
radar, discarded before it reaches a record" (03:06 UTC) — a real pipeline
bug, not just a missing feature: `radar/sources/github.js` and
`hackernews.js` both fetch a real popularity number per candidate and
`enrich()` throws it away one function later without ever assigning it onto
the record. Also logged "Community access (Discord & forum)" as REJECTED
(09:35 UTC) — half the claim (forum) already ships, the missing half (a
Discord server) needs a human to stand up and moderate an external
community indefinitely, not a code change, following this backlog's own
precedent for un-buildable pricing-page claims.

**Shipped:** public category/role landing pages —
[`927ee5b`](https://github.com/saikiranreddy18/toolnaut/commit/927ee5b).
Picked over the popularity-signal and facet-count gaps because yesterday's
run had already flagged it as the single biggest unclaimed surface in the
whole backlog: every tool-bearing route sat behind `AppShell`'s fake session
gate, so the 700+ tool catalog had zero crawlable listing pages for a
search engine or a shared link to land on. New public `/tools/:domain`
route (one per `CATEGORY_META` domain — code/design/writing/data/
automation/learning) and `CategoryLanding.jsx`, reusing `SharedStack.jsx`'s
existing read-only card pattern, no session required. `RolesSection.jsx`'s
six landing-page cards — previously pure decoration with zero links — now
route to the domain closest to each role (a judgment call, documented in
`rolesData.js`, since the quiz's own domain answer doesn't map 1:1 from
role name). Added all 6 URLs to `sitemap.xml` and one example route to
`scripts/smoke.mjs`. **Live on toolnaut.xyz** — pure client-side routing
off the bundled catalog, nothing waits on radar or a separate deploy step.
Kept to this run's spec: no all-26-source-category expansion, no per-route
meta tags (that's the separate, still-open `usePageMeta` gap), no
pagination — just the 6 domain pages and the real links into them.

**Queued next:** popularity-signal badge and Discover facet-counts are both
still-open, fully specced S-size gaps, either a natural pick for tomorrow's
run. Per-tool ratings & reviews, command palette, recently-viewed tools,
tool-status-note reason, PDF roadmap export, and the two-thirds-scoped
per-route meta-tags gap (blocked on a `ToolDetail`/`Compare` public-route
decision) remain OPEN. Discord/chat-assistant/Team-tier/digest-email
findings stay REJECTED-for-build, open only as copy-correction tasks for
whoever owns pricing copy.

---

## 2026-08-26

**Radar health:** OK — 1 run in the last 26h, published 21 new tools. Feed
sits at 26 tools in `public/tools.json` since the last run (02:18 UTC);
catalogue is growing normally, no action needed.

**Researched today:** four research-hour runs plus one deeper audit pass.
Found and specced: recently-viewed tools (Amazon/G2-style "continue
browsing" rail — the signal already exists on every `ToolDetail` mount, it's
just never captured); a tool-status warning with no reason attached (52
catalog entries are marked "Uncertain" and 47 of them already have a
one-sentence editorial reason in `note`, but nothing ever renders it — an
easy trust win, data already written); command palette / ⌘K quick-jump
(700+ tools deep with no way to jump to one without nav-then-filter); and
category/role landing pages ("best AI tools for X" — the single biggest
unclaimed SEO surface found so far, since every tool-bearing route sits
behind the fake session gate and `RolesSection`'s six cards are pure
decoration with zero links). A fifth pass re-audited `planData.js` one more
time and found the Student/Pro tiers' "weekly digest email" and
"personalized alerts" promises have nothing behind them — logged
**REJECTED** (needs real email/push infrastructure this repo has none of),
same treatment as the chat-assistant/Team-tier finding from yesterday.

**Shipped:** skills graph —
[`bf156a0`](https://github.com/saikiranreddy18/toolnaut/commit/bf156a010e614b2d5399ad30a187c731e5cf352f).
Picked over the newer research-hour finds because it closes the last
unbacked claim on the homepage's FeaturesSection — "Progress Tracking: a
skills graph that grows with you and shows exactly where the gaps are" had
nothing behind it except per-tool progress rings, no aggregate view across
the 6 galaxy domains. New pure `skillCoverage.js` (`getDomainCoverage`)
groups the resolved stack by domain and scores mean progress per domain;
new `SkillGraph.jsx` renders one bar per domain with a color chip, a
tool-count badge, and — for any domain with zero tools — an "Explore →"
link straight into Discover pre-filtered to that domain. Wired into
`Stack.jsx` between the streak card and today's drop. **Live on
toolnaut.xyz** — client-rendered off existing `localStorage` state, nothing
waits on the radar pipeline or a separate deploy step.

**Queued next:** category/role landing pages is now the highest-value OPEN
item — it's the biggest unclaimed SEO surface in the backlog, already
speced as a public `/tools/:domain` route reusing `SharedStack.jsx`'s card
pattern. First-session onboarding checklist, per-tool ratings & reviews,
command palette, recently-viewed tools, tool-status-note reason, PDF
roadmap export, and per-route meta tags are all still OPEN and fully
specced. The Pro chat assistant / Team tier and the weekly-digest-email
findings remain REJECTED-for-build but open as copy-correction tasks for
whoever owns pricing copy.

---

## 2026-08-25

**Radar health:** OK — 1 run in the last 24h, published 5 new tools (73
candidates seen, 12 passed filtering, 0 stuck in review). Catalogue is
growing normally.

**Researched today:** the 00:15 UTC run found and specced a new gap
(per-route page title/meta description — every page from `ToolDetail` to
the just-shipped `Compare`/`SharedStack` shares one static `<title>` and
`og:description` from `index.html`, which both hurts long-tail SEO and
undercuts the share-stack feature's own social previews). The 15:35 UTC run
re-audited `planData.js` after finding two prior false claims there
(favorites, PDF export) and found two more — the Pro chat assistant (an
honest, self-labelled "canned replies" stub in `ChatPanel.jsx` sold on
`/pricing` as live Claude-powered Q&A) and the entire Team tier (needs real
multi-user accounts this SPA has none of) — both logged **REJECTED**, since
both need a backend this repo can't build, per this backlog's own ranking
rule. No new PR-facing bug found today; a stale bugfix PR (#3, three days
old) sits outside this routine's scope since it pushes to master directly
rather than through PRs.

**Shipped:** favorites/bookmarks —
[`4fe402f`](https://github.com/saikiranreddy18/toolnaut/commit/4fe402f).
Picked over the skills-graph and onboarding-checklist gaps because it's a
direct, checkable false claim on `/pricing` today (Student tier promises
"Save up to 10 favorite tools", Pro promises "Unlimited") with genuinely
nothing behind it — worse than a features-section platitude, it's a
paying-tier claim. New `favoritesStore.js` mirrors `stackStore.js`'s exact
shape (localStorage, try/catch on throw). A heart-toggle button now sits
next to "⚡ ADD" on every `Discover.jsx` card and next to "ADD TO MY STACK"
on `ToolDetail.jsx`, both wired to the new store. New `/app/favorites`
page renders a read-only-ish card grid (unfavorite + add-to-stack per
card) and a "SAVED" entry now sits in `AppShell`'s nav (bottom nav grid
bumped from 5 to 6 columns to fit it). Shipped ungated — no plan-tier cap
enforcement, since there's no billing system in this codebase to hang a
10-tool limit off of; same scope limit already applied when the PDF-export
gap shipped. **Live on toolnaut.xyz** — client-rendered on the existing
static catalog, nothing waits on the radar pipeline.

**Queued next:** skills-graph coverage view and the first-session
onboarding checklist remain OPEN and fully specced. Per-tool ratings &
reviews (S/M) and per-route page title/meta (SEO) are also OPEN. The Pro
chat assistant / Team tier finding is REJECTED for a build but still open
as a copy-correction task for whoever owns pricing copy (soften "Claude-
powered Q&A" or gate it behind "Coming soon," per the finding's own note) —
not something this routine does unasked.

---

## 2026-08-24

**Researched today:** two runs deepened the backlog rather than adding
shallow new entries. The 06:07 UTC run specced per-tool ratings & reviews
(G2/Capterra pattern) — a `toolReviewsStore.js` mirroring the existing
`communityStore.js` layering, seed data, and a rating badge + review list +
star-picker form on `ToolDetail.jsx`. The 12:07 UTC run re-checked the
already-OPEN side-by-side comparison gap directly against
`FeaturesSection.jsx`'s marketing copy and found it was the one headline
capability ("Live Tool Comparison") with nothing behind it — the other five
either ship or had specs — making it the single highest-priority item in
the file, not just competitive parity with G2/Capterra.

**Shipped:** side-by-side tool comparison —
[`50b0471`](https://github.com/saikiranreddy18/toolnaut/commit/50b0471).
Picked it for exactly the reason the 12:07 UTC research flagged: it's the
last unbacked promise on the landing page. `Discover.jsx` gets a "Compare"
checkbox per result card (capped at 4, matching Capterra's own cap) and a
floating bottom bar once 2+ are selected, linking to a new
`/app/compare?tools=slug1,slug2` route. The new `Compare.jsx` page resolves
slugs from the query string, drops unknown ones silently, and renders a
field-by-field table (category, price, level, dev, year, audience, status,
tags, plus a Match row when the quiz is complete) as a real grid on tablet+
and stacked per-tool cards on mobile — reusing `CATEGORY_META`/
`PRICE_LABELS`/`LEVEL_LABELS` and the stack-toggle logic verbatim, no new
label maps or stores. **Live on toolnaut.xyz** — this is a client-rendered
route on the same static catalog already in the bundle, nothing waits on
the radar pipeline.

While validating, `npm run smoke` genuinely failed the new route
(`/app/compare?tools=chatgpt,claude`) with a false "redirected to
/app/compare" — `scripts/smoke.mjs`'s guarded-route check compared
`page.url()`'s bare pathname against the *raw route string including its
query string*, which can never match. This is the first authed route in
the smoke list to carry a query param, so the bug had never fired before.
Fixed the comparison to strip the query on both sides before matching;
re-ran smoke clean afterward. Folded into the same commit since it was
blocking verification of the feature itself, not a drive-by.

The repo advanced mid-run (a radar retry-timeout fix and a `v0.6.1` release
bump landed on `master` while this was in flight) — rebased cleanly, reran
all three checks against the new base, then pushed.

**Queued next:** three OPEN gaps remain, all specced to file paths — a
skills-graph coverage view for the "Progress Tracking" promise, a
first-session onboarding checklist (Notion/Linear pattern), and
favorites/bookmarks (sold on `/pricing` today, not built). Per-tool
ratings & reviews is specced but not yet ranked against the other three for
the next run.

---

## 2026-08-22

Two feature-ship cycles landed today — the schedule fired an end-of-day run
at both 12:03 and 18:03 UTC. Recorded together since they're the same
calendar day.

**Researched today:** three gaps landed in `docs/research-backlog.md`, all
specced to file paths/line numbers — share/export a personal stack
(StackShare/Futurepedia pattern), side-by-side tool comparison (Capterra/G2
pattern), and surfacing tool freshness ("new this week", Product
Hunt/Futurepedia/There's An AI For That pattern).

**Shipped (12:03 UTC run):** surface tool freshness on Discover —
[`2d7d192`](https://github.com/saikiranreddy18/toolnaut/commit/2d7d192f7f8b9d3a3110e8dcbb33117c23bf5b2e).
Picked over the other two OPEN gaps because it was the cheapest by the
backlog's own ranking rule (users touched × obviousness ÷ build size): radar
already stamps a correct, once-only `discoveredAt` on every tool
(`radar/enrich.js`), it just never reached the app, so `FeaturesSection.jsx`'s
"Weekly Fresh Finds" line had nothing behind it. Plumbed `discoveredAt`
through both `FIELDS` boundaries (`radar/scripts/sync-to-app.js`,
`src/utils/liveCatalog.js`), added a pure `src/utils/newTools.js`
(`isNewTool`/`getNewTools`), and surfaced it on `Discover.jsx` as a "🆕 New
this week" strip plus a per-card badge. No backend, no new dependency, no
new route — 61 lines. All three checks green (102 radar tests, build,
11-route smoke) before push.

**Shipped (18:03 UTC run):** share your stack via a public read-only link —
[`42bdc99`](https://github.com/saikiranreddy18/toolnaut/commit/42bdc9942cd9738c792b164b07d365e92f4dde80).
Next-highest-ranked OPEN gap after tool freshness shipped. A stack was stuck
in localStorage with no way out — no share link, no export — while
StackShare's whole growth loop is public stack URLs. Added a pure
`src/utils/shareStack.js` (`encodeStackSlugs`/`decodeStackSlugs`, slugs only
so an old link survives persona/quiz changes), a new public `/s/:slugs`
route (`src/pages/SharedStack.jsx`, outside `AppShell`'s session guard,
degrades quietly on an unknown slug instead of crashing), and a "🔗 Share"
button on `Stack.jsx` that copies the link — mirrors `Learning.jsx`'s
existing copy-to-clipboard/transient-label pattern, no new UI primitive.
Visible on the live site immediately: no pipeline dependency, static
client-side routing only. 92 lines. All three checks green (102 radar
tests, build, 12-route smoke incl. the new `/s/:slugs` route) before push.

**Queued next:** side-by-side tool comparison (Capterra/G2 pattern) is the
one remaining OPEN gap, fully specced (new page + route, checkbox selection
capped at 4, S/M build size) — good pick for the next feature run.

---

## 2026-08-22 — baseline

Set up by hand; the routine writes every section after this one.

**Shipped today (before this log existed):** 20 commits — 15 test-coverage
additions across the radar pipeline, 2 perf memoizations (Discover,
ToolDetail), a chat-panel keyboard-focus and Escape fix, a duplicate-input-id
fix, and an InstallPrompt localStorage guard.

**Observation that prompted this change:** three quarters of the work was test
coverage. Tests are the safest thing an hourly agent can always find, and the
radar module is nearly exhausted. From tomorrow the hourly runs research the
market instead, and the last run of each day ships a feature from the gap list.

**Queued:** first research pass populates docs/research-backlog.md.
