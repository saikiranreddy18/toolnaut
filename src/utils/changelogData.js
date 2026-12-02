// Hand-authored, newest-first. Toolnaut ships almost every day; this is the
// customer-facing translation of that history (plain language, no shas, no
// commit messages) — DEVLOG.md and docs/research-backlog.md carry the
// engineering version of the same record for a human maintainer.
//
// Add one entry here whenever the daily feature run marks a backlog gap
// SHIPPED — pulled from that day's real commit, not invented.
export const CHANGELOG = [
  {
    date: '2026-12-02',
    title: "See how many members have a tool in their stack",
    body: "Tool cards in Discover now show \"In N members' stacks\" when real Toolnaut members have added that tool to their own stack — plus a new \"Most added\" sort. This was the #1 item on our own public roadmap.",
  },
  {
    date: '2026-12-01',
    title: 'Sharing a tool or category now shows the right picture',
    body: "Pasting a tool page or a category page (like /tools/design) into Slack, X, or iMessage used to preview the same homepage image no matter what you shared. Every tool and category page now shows its own category picture in the link preview.",
  },
  {
    date: '2026-11-30',
    title: 'New tools get a permanent weekly page',
    body: "\"New AI tools\" used to be a rolling 30-day list that quietly dropped each tool a month after it was found, so a link to it went stale. It now also archives every past week at its own permanent address, linked from a \"Past weeks\" list at the bottom of the page.",
  },
  {
    date: '2026-11-29',
    title: 'Copy your stack as plain text',
    body: "Your Stack page now has a \"Copy as text\" button next to the share link — it copies a plain-text, Markdown-formatted list of your tools, ready to paste into a resume bullet, a Notion page, or a Slack message, no browser required to read it.",
  },
  {
    date: '2026-11-28',
    title: 'Invite a friend, get extra trial days',
    body: "Settings now has a \"copy invite link\" button next to your account details — share it, and when someone signs up through it, you both get a week added to your trial, up to five invites.",
  },
  {
    date: '2026-11-27',
    title: 'Favicons on every tool list, not just tool pages',
    body: "Tool cards across Discover, Compare, Search, your shared stacks, collections and category pages now show the tool's real favicon — previously only the quiz result and tool detail pages did.",
  },
  {
    date: '2026-11-26',
    title: 'Add your roadmap to a real calendar',
    body: "Your 4-week roadmap now has an \"Add to calendar\" button next to the PDF export — download a calendar file with one event per week, so each milestone shows up where you already look instead of staying inside Toolnaut.",
  },
  {
    date: '2026-11-25',
    title: 'Tool logos, not just a color dot',
    body: "Every tool card and tool page now shows the tool's actual logo next to its name, instead of the small category-color dot that was our only visual identity before.",
  },
  {
    date: '2026-11-24',
    title: 'Filter by how your data is handled',
    body: "Discover now has a privacy toggle — switch it on to show only tools that are local-first, self-hosted, on-device, or carry a clear no-training guarantee, instead of having to open each tool's page to find out.",
  },
  {
    date: '2026-11-23',
    title: "See what's coming next",
    body: "The changelog only ever looked backward — now there's a \"What's next\" section below it, a plain-language roadmap of what we're building next. No dates, no promises, just the order we're working through.",
  },
  {
    date: '2026-11-22',
    title: 'Curated collections for common jobs',
    body: "Seven hand-picked tool bundles — things like \"The Solo Founder's Stack\" and \"AI Coding Crew\" — are now browsable at /collections, a quicker starting point than the full quiz when you already know the kind of work you're doing.",
  },
  {
    date: '2026-11-19',
    title: 'Free alternatives surface first',
    body: "On a paid tool's page, the \"Alternatives\" section now calls out a free option right at the top when one exists, instead of leaving you to spot it yourself further down the list.",
  },
  {
    date: '2026-11-18',
    title: 'A directory of MCP-ready tools',
    body: "Toolnaut's catalog has quietly tracked MCP (Model Context Protocol) support for a while — now there's a dedicated page for it, listing every tool that ships an MCP server.",
  },
  {
    date: '2026-11-17',
    title: 'A public API for the catalog',
    body: "/tools.json is now open to cross-origin fetches, and a new /developers page documents its fields with a live example record — no key, no signup.",
  },
  {
    date: '2026-11-16',
    title: 'See how many results a filter leads to before you click it',
    body: "Discover's category, price and level filters now show a live count next to each option, so you can tell \"Code 331\" or \"Paid 58\" apart from a dead end before you commit to a click.",
  },
  {
    date: '2026-11-15',
    title: 'Your quiz result now explains why',
    body: 'The quiz result page shows why each pick made your stack, not just its rank — the same reasoning Discover, Compare and Favorites already show.',
  },
  {
    date: '2026-11-13',
    title: 'Your ratings and reviews now show up in search results',
    body: 'Tool pages now feed star ratings and reviews into the data search engines read, so they can surface right in the search result, not just on the page.',
  },
  {
    date: '2026-10-09',
    title: 'A checklist for getting started',
    body: 'Your Stack page now shows a short checklist of what is left after the quiz — add a tool, check off a roadmap step, post in the community — and hides itself once you are done.',
  },
  {
    date: '2026-10-06',
    title: 'Rate and review tools',
    body: 'Every tool page now shows a star rating and lets you leave your own review, right alongside our match score and trust notes.',
  },
  {
    date: '2026-10-05',
    title: 'Suggest a tool or flag a wrong listing',
    body: 'Can’t find a tool, or spot one with stale info? Discover, Settings and every tool page now have a direct way to tell us.',
  },
  {
    date: '2026-10-02',
    title: 'Download a copy of your data',
    body: 'Settings now lets you download everything Toolnaut has stored for your account, not just delete it.',
  },
  {
    date: '2026-09-30',
    title: 'Add Toolnaut as a browser search engine',
    body: 'Type toolnaut.xyz into most browsers’ address bar and you can now search it directly, like any built-in search engine.',
  },
  {
    date: '2026-09-30',
    title: 'Keyboard navigation in popups now stays put',
    body: 'Tabbing through any dialog — delete account, command palette, install prompt, and more — no longer jumps you behind it into the page.',
  },
  {
    date: '2026-09-29',
    title: 'See the value of your stack, not just its cost',
    body: 'A new self-reported calculator on your Stack page estimates the time a tool saves you, right beside its cost.',
  },
  {
    date: '2026-09-29',
    title: 'Compare now shows real integration data',
    body: 'The Compare page’s "integrations" row now pulls from each tool’s own verified data instead of leaving the promise unfilled.',
  },
  {
    date: '2026-09-28',
    title: 'Jump to any tool with Cmd/Ctrl+K',
    body: 'A command palette now lets you search and jump straight to any of the 700+ tools without digging through Discover.',
  },
  {
    date: '2026-09-19',
    title: 'Compare Toolnaut to other AI directories',
    body: 'New pages break down how Toolnaut differs from other tool directories — a personalized stack and roadmap, not just a bigger list.',
  },
  {
    date: '2026-09-17',
    title: 'Status warnings now show up in your stack',
    body: 'A tool marked uncertain or degraded now shows that warning on your Stack page too, not just on its own tool page.',
  },
  {
    date: '2026-09-16',
    title: 'The spend audit is easier to find',
    body: 'The tool that flags overlapping subscriptions and estimates savings is now mentioned everywhere Pro is sold, not just buried in the app.',
  },
  {
    date: '2026-09-16',
    title: 'Fixed the Founder checkout link',
    body: 'The "Founder" pricing link now actually selects the Founder plan at checkout instead of defaulting to a different one.',
  },
  {
    date: '2026-09-15',
    title: 'The galaxy is clickable',
    body: 'Hover over a star in the interactive galaxy and click through straight to search for that tool.',
  },
  {
    date: '2026-09-14',
    title: 'Fresh Finds matches your role',
    body: 'The "New this week" strip on Discover now surfaces tools in your own domain first, instead of showing the same list to everyone.',
  },
  {
    date: '2026-09-05',
    title: 'Settings tells the truth about syncing',
    body: 'The Settings page used to say your data never leaves this device — it now correctly says when sign-in sync is on, since that backend already existed.',
  },
  {
    date: '2026-09-03',
    title: 'A real Support page',
    body: 'Questions, refund requests and account help now go to a proper /support page instead of a dead end.',
  },
  {
    date: '2026-09-02',
    title: '7-day free trial, then one payment — never a subscription',
    body: 'Full access is free for 7 days. After that it is a single one-time pass, not a recurring plan — nothing renews automatically.',
  },
  {
    date: '2026-09-02',
    title: 'Email alerts for new tools',
    body: 'Turn on notifications in Settings to hear about freshly discovered tools as the radar finds them.',
  },
  {
    date: '2026-09-01',
    title: 'Sort your search results',
    body: 'Discover now lets you sort by best match, newest, or A–Z instead of one fixed order.',
  },
  {
    date: '2026-08-31',
    title: 'Search without signing in',
    body: 'A new public search page lets anyone look up a tool by name before creating a stack.',
  },
  {
    date: '2026-08-28',
    title: 'Browse new tools without an account',
    body: 'Every tool the nightly radar finds is now visible on a public "new this month" page — no login required.',
  },
  {
    date: '2026-08-26',
    title: '"Best AI tools for X" pages',
    body: 'Each catalog domain — code, design, writing, data, automation, learning — now has its own browsable, linkable page.',
  },
  {
    date: '2026-08-23',
    title: 'Save tools to Favorites',
    body: 'Star any tool from Discover or a tool page and find it again later in Favorites.',
  },
  {
    date: '2026-08-22',
    title: 'Share, compare, and export your stack',
    body: 'Your personalized stack now has a shareable link, a side-by-side comparison view, and a plain-text export.',
  },
]
