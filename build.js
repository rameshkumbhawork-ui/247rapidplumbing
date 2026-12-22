const fs = require('fs');
const path = require('path');

function buildSite() {
  console.log('Starting 247RapidPlumbingUSA automated build...');

  const rawData = fs.readFileSync(path.join(__dirname, 'data', 'cities.json'), 'utf8');
  const siteData = JSON.parse(rawData);
  const { brand, domain, phoneDisplay, phoneHref, cities } = siteData;
  const phoneClean = phoneHref.replace('tel:', '');

  // 1. Generate sitemap.xml
  const smNs = 'http://' + 'www.' + 'sitemaps.org/schemas/sitemap/0.9';
  let sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="${smNs}">\n`;
  sitemap += `  <url><loc>${domain}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>\n`;
  for (const city of cities) {
    sitemap += `  <url><loc>${domain}/${city.slug}.html</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>\n`;
  }
  sitemap += `</urlset>`;
  fs.writeFileSync(path.join(__dirname, 'sitemap.xml'), sitemap);
  console.log('Generated sitemap.xml');

  // 2. Generate index.html
  const cityLinksHtml = cities
    .map(c => `        <a href="${c.slug}.html" class="city-link">📍 ${c.name}, ${c.state}</a>`)
    .join('\n');

  const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>247 Rapid Plumbing USA - Connect With Independent Plumbers</title>
    <meta name="description" content="Connect with available independent plumbers across Texas. Responding plumbers confirm their availability and timing directly.">
    <link rel="canonical" href="${domain}/" />
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": "${brand}",
      "url": "${domain}",
      "description": "Free online referral network connecting homeowners with independent plumbing contractors across Texas."
    }
    </script>
    <style>
        * { box-sizing: border-box; }
        body { font-family: Arial, sans-serif; margin: 0; padding: 0; background: #f4f7f9; color: #222; line-height: 1.6; }
        .header { background: #0f2942; color: #fff; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; gap: 10px; }
        .logo { font-size: 17px; font-weight: bold; color: #ff9900; overflow: hidden; text-overflow: ellipsis; }
        .cta-top { background: #e63946; color: #fff; padding: 8px 12px; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 13px; white-space: nowrap; flex-shrink: 0; }
        .hero { background: #1d3557; color: #fff; padding: 40px 18px; text-align: center; }
        .hero h1 { margin: 0 0 12px; font-size: 25px; line-height: 1.3; }
        .call-btn { display: inline-block; background: #2a9d8f; color: #fff; font-size: 18px; font-weight: bold; padding: 14px 26px; border-radius: 8px; text-decoration: none; margin-top: 15px; box-shadow: 0 4px 10px rgba(0,0,0,0.3); max-width: 100%; }
        .container { max-width: 850px; margin: 16px auto; padding: 20px; background: #fff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
        .step-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 15px; margin: 20px 0; }
        .step-card { background: #f8f9fa; padding: 15px; border: 1px solid #ddd; border-radius: 6px; }
        .city-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin-top: 15px; }
        .city-link { display: block; background: #eef6f9; padding: 12px 15px; border-left: 4px solid #1d3557; text-decoration: none; color: #0f2942; font-weight: bold; border-radius: 4px; }
        .city-link:hover { background: #dcebf2; }
        .footer { text-align: center; padding: 20px 15px; font-size: 13px; color: #666; }
        .footer a { color: #1d3557; text-decoration: none; }
    </style>
</head>
<body>
<div class="header">
    <div class="logo">${brand}</div>
    <a href="${phoneHref}" class="cta-top">📞 Call Now</a>
</div>
<div class="hero">
    <h1>Connect With Independent Emergency Plumbers Across Texas</h1>
    <p>Burst Pipes • Slab Leaks • Water Heater Failures • 24/7 Local Referral Network</p>
    <a href="${phoneHref}" class="call-btn">📞 Call to Connect: ${phoneDisplay}</a>
</div>
<div class="container">
    <h2>How We Connect You With Independent Plumbers</h2>
    <div class="step-grid">
        <div class="step-card">
            <h3>1. Call Our Referral Line</h3>
            <p>Call day or night to get routed to an available independent plumbing contractor in your area.</p>
        </div>
        <div class="step-card">
            <h3>2. Independent Plumber Match</h3>
            <p>We connect callers directly with independent local plumbers serving your zip code.</p>
        </div>
        <div class="step-card">
            <h3>3. Direct Confirmation & Pricing</h3>
            <p>The responding plumber will confirm their availability, arrival timing, and upfront pricing directly with you.</p>
        </div>
    </div>
    <h2>Active Texas Service Areas (${cities.length} Cities)</h2>
    <p>Select your city below for local repair cost estimates, water hardness data, and independent plumber connections:</p>
    <div class="city-grid">
${cityLinksHtml}
    </div>
</div>
<div class="footer">
    <p>247RapidPlumbingUSA.com is a free online referral service connecting homeowners with independent plumbing contractors. Contact: support@247rapidplumbingusa.com</p>
    <p><a href="index.html">Home</a> | <a href="privacy.html">Privacy Policy</a> | <a href="terms.html">Terms of Service</a></p>
</div>
</body>
</html>`;

  fs.writeFileSync(path.join(__dirname, 'index.html'), indexHtml);
  console.log('Generated index.html');
  // 3. Generate individual city pages
  for (const city of cities) {
    const nearbyLinks = cities
      .filter(c => c.slug !== city.slug)
      .slice(0, 6)
      .map(c => `        <a href="${c.slug}.html">${c.name}, ${c.state}</a>`)
      .join('\n');

    const cityHtml = [
      '<!DOCTYPE html>',
      '<html lang="en">',
      '<head>',
      '    <meta charset="UTF-8">',
      '    <meta name="viewport" content="width=device-width, initial-scale=1.0">',
      `    <title>24/7 Emergency Plumber in ${city.name}, ${city.state} | Independent Plumber Referral</title>`,
      `    <meta name="description" content="Connect with available independent emergency plumbers in ${city.name}, ${city.state} (${city.zip_codes.join(', ')}) for burst pipes, slab leaks, water heaters & sewer backups. Responding plumbers confirm availability and timing directly.">`,
      `    <link rel="canonical" href="${domain}/${city.slug}.html" />`,
      '    <script type="application/ld+json">',
      '    {',
      '      "@context": "https://schema.org",',
      '      "@graph": [',
      '        {',
      '          "@type": "PlumbingService",',
      `          "name": "247 Rapid Plumbing USA - ${city.name}",`,
      `          "url": "${domain}/${city.slug}.html",`,
      `          "telephone": "${phoneClean}",`,
      '          "priceRange": "$$",',
      '          "openingHours": "Mo-Su 00:00-23:59",',
      '          "areaServed": {',
      '            "@type": "City",',
      `            "name": "${city.name}",`,
      `            "addressRegion": "${city.state}",`,
      `            "postalCode": ${JSON.stringify(city.zip_codes)}`,
      '          }',
      '        },',
      '        {',
      '          "@type": "FAQPage",',
      '          "mainEntity": [',
      '            {',
      '              "@type": "Question",',
      `              "name": "How quickly can an emergency plumber respond in ${city.name}, ${city.state}?",`,
      '              "acceptedAnswer": {',
      '                "@type": "Answer",',
      `                "text": "We connect callers in ${city.name} zip codes ${city.zip_codes.join(' and ')} with independent local plumbers 24/7. Once connected, the responding plumber will confirm their availability and arrival timing directly with you."`,
      '              }',
      '            },',
      '            {',
      '              "@type": "Question",',
      '              "name": "Are connected plumbers licensed by the State of Texas?",',
      '              "acceptedAnswer": {',
      '                "@type": "Answer",',
      `                "text": "We refer calls to independent plumbing contractors serving ${city.county} who hold active Texas State Board of Plumbing Examiners (TSBPE) licensing and liability insurance."`,
      '              }',
      '            }',
      '          ]',
      '        }',
      '      ]',
      '    }',
      '    </script>',
      '    <style>',
      '        :root { --primary: #0b2545; --secondary: #134074; --accent: #e63946; --bg: #f0f4f8; --text: #1e293b; }',
      '        * { box-sizing: border-box; }',
      '        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; margin: 0; padding: 0 0 75px 0; background: var(--bg); color: var(--text); line-height: 1.6; }',
      '        .top-notice { background: #ffb703; color: #000; text-align: center; font-size: 12px; font-weight: 700; padding: 6px 10px; }',
      '        .header { background: var(--primary); color: #fff; padding: 14px 18px; display: flex; justify-content: space-between; align-items: center; gap: 10px; position: sticky; top: 0; z-index: 100; box-shadow: 0 2px 10px rgba(0,0,0,0.2); }',
      '        .logo { font-size: 18px; font-weight: 800; color: #fff; text-decoration: none; }',
      '        .logo span { color: #ffb703; }',
      '        .cta-top { background: var(--accent); color: #fff; padding: 9px 14px; text-decoration: none; border-radius: 6px; font-weight: 700; font-size: 13px; white-space: nowrap; flex-shrink: 0; }',
      '        .hero { background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%); color: #fff; padding: 40px 20px; text-align: center; }',
      '        .badge { display: inline-block; background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.3); padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; margin-bottom: 12px; }',
      '        .hero h1 { margin: 0 0 12px; font-size: 27px; font-weight: 800; line-height: 1.25; }',
      '        .hero p { max-width: 650px; margin: 0 auto 20px; font-size: 15px; opacity: 0.92; }',
      '        .call-btn { display: inline-block; background: #10b981; color: #fff; font-size: 18px; font-weight: 800; padding: 15px 28px; border-radius: 8px; text-decoration: none; box-shadow: 0 6px 18px rgba(16,185,129,0.4); max-width: 100%; }',
      '        .trust-grid { max-width: 920px; margin: -20px auto 20px; padding: 0 15px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }',
      '        .trust-card { background: #fff; padding: 14px 10px; border-radius: 8px; text-align: center; box-shadow: 0 4px 12px rgba(0,0,0,0.08); border-bottom: 3px solid var(--secondary); }',
      '        .trust-card strong { display: block; font-size: 16px; color: var(--primary); }',
      '        .trust-card span { font-size: 12px; color: #64748b; }',
      '        .container { max-width: 900px; margin: 15px auto; padding: 20px; background: #fff; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }',
      '        h2 { color: var(--primary); font-size: 21px; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; margin-top: 26px; }',
      '        h2:first-child { margin-top: 0; }',
      '        .calc-box { background: #f8fafc; border: 1px solid #cbd5e1; border-left: 5px solid var(--primary); padding: 18px; border-radius: 8px; margin: 18px 0; }',
      '        label { font-size: 14px; font-weight: 700; color: #334155; display: block; margin-bottom: 6px; }',
      '        select { width: 100%; padding: 12px; border: 1px solid #94a3b8; border-radius: 6px; font-size: 14px; background: #fff; color: #111; margin-bottom: 12px; }',
      '        .calc-btn { background: var(--primary); color: #fff; border: none; padding: 13px 20px; font-size: 15px; font-weight: 700; border-radius: 6px; cursor: pointer; width: 100%; }',
      '        .calc-result { margin-top: 15px; padding: 14px; background: #ecfdf5; border: 1px solid #6ee7b7; border-radius: 6px; color: #065f46; font-weight: 700; font-size: 15px; }',
      '        .safety-box { background: #fff1f2; border: 1px solid #fecdd3; border-left: 5px solid var(--accent); padding: 16px; border-radius: 8px; margin: 20px 0; }',
      '        .safety-box h3 { margin: 0 0 8px; color: #9f1239; font-size: 17px; }',
      '        .safety-box ul { margin: 0; padding-left: 20px; font-size: 14px; color: #881337; }',
      '        .local-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 15px; }',
      '        .data-card { background: #f8fafc; padding: 16px; border: 1px solid #e2e8f0; border-radius: 8px; }',
      '        .data-card h3 { margin: 0 0 8px; font-size: 16px; color: var(--secondary); }',
      '        .srv-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 15px; }',
      '        .srv-item { background: #f1f5f9; padding: 14px; border-radius: 6px; font-size: 14px; }',
      '        .srv-item strong { display: block; color: var(--primary); margin-bottom: 4px; }',
      '        details { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px 15px; margin-bottom: 10px; }',
      '        summary { font-weight: 700; color: var(--primary); cursor: pointer; font-size: 15px; }',
      '        details p { margin: 10px 0 0; font-size: 14px; color: #475569; }',
      '        .nearby-links { background: #f1f5f9; padding: 15px; border-radius: 8px; margin-top: 25px; font-size: 14px; }',
      '        .nearby-links a { display: inline-block; background: #fff; border: 1px solid #cbd5e1; padding: 6px 12px; border-radius: 4px; color: var(--primary); font-weight: 600; text-decoration: none; margin: 5px 6px 0 0; }',
      '        .sticky-dock { position: fixed; bottom: 0; left: 0; right: 0; background: var(--primary); padding: 10px 15px; display: flex; justify-content: center; align-items: center; z-index: 999; box-shadow: 0 -3px 12px rgba(0,0,0,0.25); }',
      '        .sticky-dock a { background: #10b981; color: #fff; text-decoration: none; font-weight: 800; font-size: 15px; padding: 12px 20px; border-radius: 6px; width: 100%; max-width: 500px; text-align: center; }',
      '        .footer { text-align: center; padding: 25px 15px; font-size: 13px; color: #64748b; }',
      '        .footer a { color: var(--primary); text-decoration: none; font-weight: 600; }',
      '        @media(max-width: 700px) { .trust-grid { grid-template-columns: repeat(2, 1fr); margin-top: -15px; } .local-grid, .srv-grid { grid-template-columns: 1fr; } .hero h1 { font-size: 23px; } }',
      '    </style>',
      '<body>',
      `<div class="top-notice">⚡ ${city.name.toUpperCase()}, ${city.state} REFERRAL LINE • Connect directly with independent local plumbers who confirm their availability & timing</div>`,
      '<div class="header">',
      '    <a href="index.html" class="logo">247<span>RapidPlumbing</span>USA</a>',
      `    <a href="${phoneHref}" class="cta-top">📞 Call Now</a>`,
      '</div>',
      '<div class="hero">',
      `    <div class="badge">✔ Serving Zip Codes ${city.zip_codes.join(' & ')} • ${city.county}, ${city.state}</div>`,
      `    <h1>Connect With Independent 24/7 Emergency Plumbers in ${city.name}, ${city.state}</h1>`,
      '    <p>We connect callers directly with independent local plumbers for burst pipes, slab leaks, water heater failures, and sewer backups. The responding plumber will confirm their availability and timing directly.</p>',
      `    <a href="${phoneHref}" class="call-btn">📞 TAP TO CALL REFERRAL LINE: ${phoneDisplay}</a>`,
      '</div>',
      '<div class="trust-grid">',
      '    <div class="trust-card"><strong>Direct Match</strong><span>Independent Plumbers</span></div>',
      '    <div class="trust-card"><strong>24 / 7 / 365</strong><span>Referral Line</span></div>',
      '    <div class="trust-card"><strong>TSBPE</strong><span>Licensed Contractors</span></div>',
      '    <div class="trust-card"><strong>Upfront</strong><span>Direct Quotes</span></div>',
      '</div>',
      '<div class="container">',
      `    <h2>Interactive ${city.name} Plumbing Cost Estimator</h2>`,
      `    <p>Select your plumbing emergency below to view typical local repair ranges for ${city.name} & ${city.county}:</p>`,
      '    <div class="calc-box">',
      '        <label for="issue">Select Plumbing Emergency:</label>',
      '        <select id="issue" onchange="updatePrice()">',
      `            <option value="${city.rates.burst}">Burst Pipe / Active Water Leak</option>`,
      `            <option value="${city.rates.sewer}">Main Sewer Line / Drain Backup</option>`,
      `            <option value="${city.rates.heater}">Gas or Electric Water Heater Repair</option>`,
      `            <option value="${city.rates.slab}">Foundation Slab Leak Detection</option>`,
      `            <option value="${city.rates.toilet}">Overflowing Toilet / Failed Shutoff</option>`,
      '        </select>',
      `        <button type="button" class="calc-btn" onclick="updatePrice()">Check ${city.name} Local Estimate</button>`,
      '        <div id="result" class="calc-result">',
      `            Estimated ${city.name} Repair Range: ${city.rates.burst}<br>`,
      `            <span style="font-size:13px; font-weight:normal;">*General local estimate. Call ${phoneDisplay} to connect with an independent plumber for exact pricing and availability.</span>`,
      '        </div>',
      '    </div>',
      '    <div class="safety-box">',
      '        <h3>🚨 Active Water Leak or Gas Smell? Do This First:</h3>',
      '        <ul>',
      '            <li><strong>Shut Off Main Water Valve:</strong> Locate your curb-stop box near the street or garage wall and turn the valve clockwise to stop flooding immediately.</li>',
      '            <li><strong>Protect Electrical Panels:</strong> Never step into standing water near outlets or appliances.</li>',
      '            <li><strong>Smell Gas?</strong> Evacuate the home immediately and contact emergency services from outside before scheduling water heater repair.</li>',
      '        </ul>',
      '    </div>',
      `    <h2>${city.name} Local Water & Infrastructure Insights</h2>`,
      '    <div class="local-grid">',
      '        <div class="data-card">',
      `            <h3>💧 ${city.water_source} Water</h3>`,
      `            <p>${city.name} water tests around <strong>${city.water_hardness}</strong>. High mineral content accelerates sediment scale inside water heaters, PRV valves, and older supply lines.</p>`,
      '        </div>',
      '        <div class="data-card">',
      `            <h3>🌱 ${city.soil_type} & Weather Risks</h3>`,
      `            <p>${city.freeze_risk}</p>`,
      '        </div>',
      '    </div>',
      `    <h2>24/7 Emergency Services Available in ${city.name}</h2>`,
      '    <div class="srv-grid">',
      '        <div class="srv-item"><strong>Burst Pipe Repair</strong>Copper, PEX, and PVC emergency repiping and leak clamping.</div>',
      '        <div class="srv-item"><strong>Hydro-Jetting & Drains</strong>High-pressure root removal and main sewer line clearing.</div>',
      '        <div class="srv-item"><strong>Water Heater Rescue</strong>Gas, electric, and tankless emergency leak replacement.</div>',
      '        <div class="srv-item"><strong>Slab Leak Detection</strong>Non-invasive acoustic & thermal under-foundation locating.</div>',
      '        <div class="srv-item"><strong>Sump & Lift Pumps</strong>Immediate backup pump replacement during heavy storms.</div>',
      '        <div class="srv-item"><strong>Gas Line Leaks</strong>Emergency pressure testing and code-compliant line repair.</div>',
      '    </div>',
      '    <h2>Neighborhoods & Zip Codes Covered</h2>',
      `    <p>We connect homeowners with independent local technicians across <strong>${city.neighborhoods}</strong> (Zip Codes: <strong>${city.zip_codes.join(', ')}</strong>).</p>`,
      `    <h2>${city.name} Emergency Plumbing FAQs</h2>`,
      '    <details open>',
      `        <summary>How do I confirm when an emergency plumber can arrive in ${city.name}, ${city.state}?</summary>`,
      `        <p>When you call our referral line, we connect you directly with an available independent plumber serving zip codes ${city.zip_codes.join(' and ')}. The responding plumber will confirm their availability and estimated arrival timing directly with you.</p>`,
      '    </details>',
      '    <details>',
      '        <summary>Are connected technicians licensed in Texas?</summary>',
      '        <p>Yes. We connect callers with independent local contractors holding active Texas State Board of Plumbing Examiners (TSBPE) licenses and liability insurance.</p>',
      '    </details>',
      '    <details>',
      '        <summary>Do you connect callers for emergency plumbing on weekends?</summary>',
      `        <p>Yes, our referral line operates 24/7 in ${city.county}, connecting callers with available independent plumbers on nights, weekends, and holidays.</p>`,
      '    </details>',
      '    <div class="nearby-links">',
      '        <strong>Nearby Texas Referral Locations:</strong><br>',
      '        <a href="index.html">← All Texas Cities</a>',
      nearbyLinks,
      '    </div>',
      '</div>',
      '<div class="footer">',
      `    <p><strong>247RapidPlumbingUSA.com</strong> is a free 24/7 emergency plumbing referral platform connecting homeowners in ${city.name}, ${city.state} with independent licensed contractors.</p>`,
      '    <p><a href="index.html">Home</a> • <a href="privacy.html">Privacy Policy</a> • <a href="terms.html">Terms of Service</a></p>',
      '</div>',
      '<div class="sticky-dock">',
      `    <a href="${phoneHref}">📞 CALL TO CONNECT IN ${city.name.toUpperCase()}: ${phoneDisplay}</a>`,
      '</div>',
      '<script>',
      'function updatePrice() {',
      '    var val = document.getElementById("issue").value;',
      `    document.getElementById("result").innerHTML = "Estimated ${city.name} Repair Range: " + val + "<br><span style='font-size:13px; font-weight:normal;'>*General local estimate. Call ${phoneDisplay} to connect with an independent plumber for exact pricing and availability.</span>";`,
      '}',
      '</script>',
      '</body>',
      '</html>'
    ].join('\n');

    fs.writeFileSync(path.join(__dirname, `${city.slug}.html`), cityHtml);
    console.log(`Generated ${city.slug}.html`);
  }

  console.log('Automated build complete!');
}

buildSite();
      
