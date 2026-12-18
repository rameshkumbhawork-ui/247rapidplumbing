const fs = require('fs-extra');
const path = require('path');

async function buildSite() {
  console.log('Starting static site build...');
  
  // Read config
  const siteData = await fs.readJson('./data/sites.json');
  
  // Ensure public directory exists
  await fs.ensureDir('./public');

  // Generate sitemap.xml
  let sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  sitemap += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  sitemap += `  <url><loc>${siteData.domain}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>\n`;
  
  for (const city of siteData.cities) {
    sitemap += `  <url><loc>${siteData.domain}/${city.slug}.html</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>\n`;
  }
  
  sitemap += `</urlset>`;
  await fs.writeFile('./public/sitemap.xml', sitemap);
  console.log('Generated public/sitemap.xml');

  // Generate index.html from template
  const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Emergency Plumbing Referral Network | ${siteData.brand}</title>
  <link rel="canonical" href="${siteData.domain}/" />
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "PlumbingService",
    "name": "${siteData.brand}",
    "telephone": "${siteData.trackingPhoneHref.replace('tel:', '')}",
    "priceRange": "$$"
  }
  </script>
</head>
<body>
  <h1>${siteData.brand}</h1>
  <p>Emergency Slab Leaks, Burst Pipes & Water Heaters across Texas.</p>
  <p>Call our 24/7 dispatch:</p>
  <a href="${siteData.trackingPhoneHref}">${siteData.trackingPhoneDisplay}</a>
</body>
</html>`;

  await fs.writeFile('./public/index.html', indexHtml);
  
  // Generate city pages
  for (const city of siteData.cities) {
    const cityHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Emergency Plumbing in ${city.name}, ${city.state} | ${siteData.brand}</title>
  <link rel="canonical" href="${siteData.domain}/${city.slug}.html" />
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "PlumbingService",
    "name": "${siteData.brand} - ${city.name}",
    "areaServed": "${city.name}, ${city.state}",
    "telephone": "${siteData.trackingPhoneHref.replace('tel:', '')}"
  }
  </script>
</head>
<body>
  <h1>Emergency Plumbing in ${city.name}, ${city.state}</h1>
  <p>Need urgent plumbing repairs in ${city.name}? Our local dispatch is ready 24/7.</p>
  <a href="${siteData.trackingPhoneHref}">Call Dispatch: ${siteData.trackingPhoneDisplay}</a>
</body>
</html>`;

    await fs.writeFile(`./public/${city.slug}.html`, cityHtml);
    console.log(`Generated public/${city.slug}.html`);
  }

  console.log('Build complete!');
}

buildSite().catch(console.error);
