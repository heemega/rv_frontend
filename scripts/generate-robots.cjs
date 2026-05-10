// scripts/generate-robots.js

const fs = require('fs');
const path = require('path');
require('dotenv').config();

const env = process.env.VITE_DOMAIN_URL || 'development';
const content =
  env === 'https://leadrep.ai'
    ? 'User-agent: *\nAllow: /'
    : 'User-agent: *\nDisallow: /';

const outPath = path.join(__dirname, '..', 'public', 'robots.txt');

fs.writeFileSync(outPath, content);
console.log(`✅ Generated robots.txt for ${env}`);
