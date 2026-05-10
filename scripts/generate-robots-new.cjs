const fs = require('fs');
const path = require('path');

const generateRobotsTxt = () => {
  const robotsContent = `User-agent: *
Allow: /

# Sitemap
Sitemap: https://leadrep.ai/sitemap.xml

# Block admin and sensitive areas
Disallow: /admin/
Disallow: /api/
Disallow: /user-sequence/
Disallow: /shared-leads/
Disallow: /reset-password
Disallow: /pay
Disallow: /successful-payment
Disallow: /cancel-payment

# Allow important pages
Allow: /
Allow: /get-started
Allow: /blog
Allow: /signin
Allow: /signup
Allow: /terms
Allow: /data-privacy
Allow: /imprint
Allow: /dpa
`;

  const distPath = path.join(__dirname, '../dist');
  if (!fs.existsSync(distPath)) {
    fs.mkdirSync(distPath, { recursive: true });
  }
  
  fs.writeFileSync(path.join(distPath, 'robots.txt'), robotsContent);
  console.log('Robots.txt generated successfully!');
};

generateRobotsTxt();