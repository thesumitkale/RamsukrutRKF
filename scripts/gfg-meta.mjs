// Gives the Games for Good short links their own link previews (WhatsApp, LinkedIn, X).
// Link previews never run JavaScript, so the tags must be in the HTML file itself.
// Runs after vite build and rewrites dist/gamesforgood/index.html and dist/gfgteams/index.html.
import { readFileSync, writeFileSync } from 'node:fs'

const img = 'https://ramsukrut.com/og-gamesforgood-v2.jpg'
const alt = 'Games for Good by Ramsukrut Kalyan Foundation: Rally for Health on 5 December and Run for Education on 12 December, Pune'

const pages = [
  {
    file: 'dist/activities/index.html',
    url: 'https://ramsukrut.com/activities',
    title: 'Activities | Ramsukrut Kalyan Foundation',
    ogTitle: 'Ramsukrut activities: Rojgar Melava, Games for Good and more',
    desc: 'Every big Ramsukrut event in one place, with its story, photos and results.',
    img: 'https://ramsukrut.com/og-gfg-2026.jpg',
    alt: 'Players lift the Games for Good 2026 trophy',
  },
  {
    file: 'dist/rojgarmelava/index.html',
    url: 'https://ramsukrut.com/rojgarmelava',
    title: 'Rojgar Melava 2026 | Ramsukrut Kalyan Foundation',
    ogTitle: 'The companies came to the village: Rojgar Melava 2026',
    desc: '23 companies came to Dawadi on 29 September 2026. 1,800+ candidates were interviewed and 150+ young people were selected the same day.',
    img: 'https://ramsukrut.com/og-rojgarmelava-2026.jpg',
    alt: 'Young job seekers in the hall at the Ramsukrut job fair, Dawadi',
  },
  {
    file: 'dist/gamesforgood/index.html',
    url: 'https://ramsukrut.com/gamesforgood',
    title: 'Games for Good 2026 | Ramsukrut Kalyan Foundation',
    ogTitle: 'Games for Good 2026: the champions, scores and photos',
    desc: 'Six companies, two days, two sports, for rural health and education. See the badminton and box cricket champions, results, photos and videos.',
    img: 'https://ramsukrut.com/og-gfg-2026.jpg',
    alt: 'Players lift the Games for Good 2026 trophy',
  },
  {
    file: 'dist/gfgteams/index.html',
    url: 'https://ramsukrut.com/gfgteams',
    title: 'Team sheet | Games for Good 2026 | Ramsukrut Kalyan Foundation',
    ogTitle: 'Games for Good team sheet: players and cricket captains',
    desc: 'Box cricket team sheet, Sat 12 Dec. Team reporting: 8:00 AM IST. First match: 9:00 AM IST. Hosts: Sanjay and Srushti. Commentators: Yogesh and Ganesh. Official scoring: Ramsukrut Desk.',
  },
  {
    file: 'dist/gfgphotos/index.html',
    url: 'https://ramsukrut.com/gfgphotos',
    title: 'Find your photos | Games for Good 2026 | Ramsukrut Kalyan Foundation',
    ogTitle: 'Games for Good: find your photos with a selfie',
    desc: 'Take a selfie and see every photo you are in from Games for Good, badminton on 5 Dec and box cricket on 12 Dec. Your selfie stays on your phone.',
  },
  {
    file: 'dist/gfgupload/index.html',
    url: 'https://ramsukrut.com/gfgupload',
    title: 'Share your photos | Games for Good 2026 | Ramsukrut Kalyan Foundation',
    ogTitle: 'Games for Good: share your photos',
    desc: 'Took photos at Games for Good? Add them here, no login needed, so everyone in them can find themselves with a selfie.',
  },
]

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;')

for (const p of pages) {
  let html = readFileSync(p.file, 'utf8')
  const set = (re, value) => {
    if (!re.test(html)) throw new Error('gfg-meta: tag not found ' + re + ' in ' + p.file)
    html = html.replace(re, (m, a, b) => a + value + b)
  }
  set(/(<title>)[^<]*(<\/title>)/, esc(p.title))
  set(/(<meta name="description" content=")[^"]*(")/, esc(p.desc))
  set(/(<link rel="canonical" href=")[^"]*(")/, p.url)
  set(/(<meta property="og:title" content=")[^"]*(")/, esc(p.ogTitle))
  set(/(<meta property="og:description" content=")[^"]*(")/, esc(p.desc))
  set(/(<meta property="og:url" content=")[^"]*(")/, p.url)
  set(/(<meta property="og:image" content=")[^"]*(")/, p.img || img)
  set(/(<meta property="og:image:secure_url" content=")[^"]*(")/, p.img || img)
  set(/(<meta property="og:image:alt" content=")[^"]*(")/, esc(p.alt || alt))
  set(/(<meta name="twitter:title" content=")[^"]*(")/, esc(p.ogTitle))
  set(/(<meta name="twitter:description" content=")[^"]*(")/, esc(p.desc))
  set(/(<meta name="twitter:image" content=")[^"]*(")/, p.img || img)
  set(/(<meta name="twitter:image:alt" content=")[^"]*(")/, esc(p.alt || alt))
  writeFileSync(p.file, html)
  console.log('gfg-meta: link preview tags written to ' + p.file)
}
