// Renders one static 1200x630 og:image per galaxy domain (category) to
// public/og/<category>.png.
//
// WHY STATIC AND BUILD-TIME, NOT PER-BUILD. A category's display name and
// accent color almost never change, so there is nothing to regenerate on a
// normal deploy — same reasoning as scripts/make-checkout-logo.mjs, which
// this copies the render technique from line-for-line (Playwright
// setContent -> screenshot, no new dependency). Run by hand after a
// CATEGORY_META edit:  node scripts/make-category-og-images.mjs
import { chromium } from 'playwright'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const { CATEGORY_META } = await import(pathToFileURL(resolve('src/utils/toolsCatalog.js')).href)

const W = 1200
const H = 630
const ICON = readFileSync('public/icon.svg', 'utf8').replace(/width="\d+"/, 'width="40"').replace(/height="\d+"/, 'height="40"')

const html = (name, color) => `
<body style="margin:0;width:${W}px;height:${H}px;background:#060609;overflow:hidden">
  <div style="position:absolute;inset:0;background:radial-gradient(circle at 18% 85%, ${color}33, transparent 60%)"></div>
  <div style="position:absolute;top:56px;left:64px;display:flex;align-items:center;gap:14px">
    ${ICON}
    <span style="font-family:system-ui,sans-serif;font-weight:700;font-size:28px;color:#e8ecf4;letter-spacing:-0.02em">Toolnaut</span>
  </div>
  <div style="position:absolute;left:64px;top:230px;width:1072px">
    <div style="font-family:system-ui,sans-serif;font-weight:800;font-size:116px;line-height:1.05;color:${color};letter-spacing:-0.03em">${name}</div>
    <div style="font-family:system-ui,sans-serif;font-weight:500;font-size:34px;color:#9ca3af;margin-top:18px">AI tools for ${name.toLowerCase()}, compared</div>
  </div>
</body>`

mkdirSync('public/og', { recursive: true })

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })

for (const [slug, meta] of Object.entries(CATEGORY_META)) {
  await page.setContent(html(meta.name, meta.color), { waitUntil: 'networkidle' })
  const path = resolve(`public/og/${slug}.png`)
  await page.screenshot({ path })
  console.log(`wrote public/og/${slug}.png  ${W}x${H}  ${readFileSync(path).length} bytes`)
}

await browser.close()
