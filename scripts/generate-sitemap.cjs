const fs = require('fs');
const path = require('path');

const baseUrl = 'https://leadrep.ai';

const routes = [
  { url: '/', priority: '1.0', changefreq: 'weekly' },
  { url: '/get-started', priority: '0.9', changefreq: 'weekly' },
  { url: '/signin', priority: '0.7', changefreq: 'monthly' },
  { url: '/signup', priority: '0.7', changefreq: 'monthly' },
  { url: '/terms', priority: '0.5', changefreq: 'yearly' },
  { url: '/data-privacy', priority: '0.5', changefreq: 'yearly' },
  { url: '/imprint', priority: '0.5', changefreq: 'yearly' },
  { url: '/dpa', priority: '0.5', changefreq: 'yearly' }
];

const generateSitemap = () => {
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(route => `  <url>
    <loc>${baseUrl}${route.url}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

  const distPath = path.join(__dirname, '../dist');
  if (!fs.existsSync(distPath)) {
    fs.mkdirSync(distPath, { recursive: true });
  }
  
  fs.writeFileSync(path.join(distPath, 'sitemap.xml'), sitemap);
  console.log('Sitemap generated successfully!');
};

generateSitemap();