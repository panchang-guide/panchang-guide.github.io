/* Run: node tools/generate-seo-files.cjs https://your-public-domain.com[/repo] */
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const input = process.argv[2];
if (!input || !/^https:\/\//i.test(input)) {
  console.error('Provide the final HTTPS site URL, e.g. https://example.com or https://owner.github.io/repository');
  process.exit(1);
}
const base = input.replace(/\/$/, '');
function walk(dir) {
  return fs.readdirSync(dir, {withFileTypes:true}).flatMap(entry => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return entry.isFile() && entry.name.toLowerCase() === 'index.html' ? [full] : [];
  });
}
const files = walk(root).filter(file => !file.includes(`${path.sep}tools${path.sep}`) && !file.includes(`${path.sep}rahukaal${path.sep}`));
function routeFor(file) {
  const rel = path.relative(root, path.dirname(file)).split(path.sep).filter(Boolean);
  return rel.length ? `/${rel.join('/')}/` : '/';
}
const routes = files.map(file => ({file, route:routeFor(file)}));
for (const item of routes) {
  const langHindi = item.route === '/hi/' || item.route.startsWith('/hi/');
  const enRoute = langHindi ? item.route.replace(/^\/hi(?=\/|$)/, '') || '/' : item.route;
  const hiRoute = langHindi ? item.route : `/hi${item.route === '/' ? '/' : item.route}`;
  let html = fs.readFileSync(item.file, 'utf8');
  html = html.replace(/\n?\s*<link rel="canonical"[^>]*>/gi, '');
  html = html.replace(/\n?\s*<link rel="alternate" hreflang="[^"]+"[^>]*>/gi, '');
  const tags = [
    `<link rel="canonical" href="${base}${item.route}">`,
    `<link rel="alternate" hreflang="en" href="${base}${enRoute}">`,
    `<link rel="alternate" hreflang="hi" href="${base}${hiRoute}">`,
    `<link rel="alternate" hreflang="x-default" href="${base}${enRoute}">`
  ].join('');
  html = html.replace('</head>', `${tags}</head>`);
  const isHindi = item.route === '/hi/' || item.route.startsWith('/hi/');
  const locale = isHindi ? 'hi_IN' : 'en_IN';
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const descMatch = html.match(/<meta[^>]+name=[\"']description[\"'][^>]+content=[\"']([^\"']*)[\"']/i) || html.match(/<meta[^>]+content=[\"']([^\"']*)[\"'][^>]+name=[\"']description[\"']/i);
  const socialTitle = (titleMatch ? titleMatch[1].replace(/<[^>]+>/g, '').trim() : 'Panchang Guide').replace(/&amp;/g, '&').replace(/\"/g, '&quot;');
  const socialDesc = (descMatch ? descMatch[1] : 'Daily Panchang and traditional timing calculators by city.').replace(/\"/g, '&quot;');
  html = html.replace(/<meta\\s+property=[\"']og:locale[\"'][^>]*>/gi, '').replace(/<meta\\s+property=[\"']og:image(?::[^\"']+)?[\"'][^>]*>/gi, '').replace(/<meta\\s+name=[\"']twitter:[^\"']+[\"'][^>]*>/gi, '');
  const social = `<meta property=\"og:locale\" content=\"${locale}\"><meta property=\"og:image\" content=\"${base}/assets/images/social-preview.png\"><meta property=\"og:image:width\" content=\"1200\"><meta property=\"og:image:height\" content=\"630\"><meta name=\"twitter:card\" content=\"summary_large_image\"><meta name=\"twitter:title\" content=\"${socialTitle}\"><meta name=\"twitter:description\" content=\"${socialDesc}\"><meta name=\"twitter:image\" content=\"${base}/assets/images/social-preview.png\">`;
  html = html.replace('</head>', `${social}</head>`);
  fs.writeFileSync(item.file, html, 'utf8');
}
const entries = routes.map(({route}) => `  <url><loc>${base}${route}</loc></url>`).join('\n');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
fs.writeFileSync(path.join(root, 'sitemap.xml'), sitemap, 'utf8');
fs.writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`, 'utf8');
console.log(`Generated canonical/hreflang tags for ${routes.length} pages and sitemap.xml`);
