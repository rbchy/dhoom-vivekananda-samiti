// After `vite build --mode uat --outDir dist-uat` (npm run build:uat): make the test copy ready to host.
//   - every address (/admin/login, /admin/dashboard …) opens the app: _redirects (Netlify) and 404.html (GitHub Pages)
//   - search engines are told to stay away: robots.txt and a noindex tag
// See docs/ACCOUNTS-UAT.md.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dist = 'dist-uat'
const index = join(dist, 'index.html')
const html = readFileSync(index, 'utf8')
if (!html.includes('name="robots"')) writeFileSync(index, html.replace('<head>', '<head>\n    <meta name="robots" content="noindex, nofollow">'))
copyFileSync(index, join(dist, '404.html'))
writeFileSync(join(dist, '_redirects'), '/*  /index.html  200\n')
writeFileSync(join(dist, 'robots.txt'), 'User-agent: *\nDisallow: /\n')
console.log(`Test copy ready in ${dist}/ — upload this folder (docs/ACCOUNTS-UAT.md, step 4).`)
