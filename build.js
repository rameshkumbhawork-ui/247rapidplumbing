const fs = require('fs');
const path = require('path');

function buildSite() {
  console.log('Starting automated build...');
  const raw = fs.readFileSync(path.join(__dirname, 'data', 'cities.json'), 'utf8');
  const data = JSON.parse(raw);
  const { brand, domain, phoneDisplay, phoneHref, cities } = data;
  const phoneClean = phoneHref.replace('tel:', '');

  // 1. Sitemap
  const ns = 'http://' + 'www.' + 'sitemaps.org/schemas/sitemap/0.9';
  const urls = [domain + '/'].concat(cities.map(c => domain + '/' + c.slug + '.html'));
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="' + ns + '">\n' +
    urls.map(u => '  <url><loc>' + u + '</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>').join('\n') +
    '\n</urlset>';
  fs.writeFileSync(path.join(__dirname, 'sitemap.xml'), xml);

  // 2. Shared Footer & CSS
  const footerHtml = '<div class="footer"><p>Disclaimer: ' + brand + '.com is a service to assist homeowners in connecting with local independent service providers. We do not warrant or guarantee any work performed; homeowners must verify contractor licensing and insurance. Any persons shown in photos or videos are actors or models. Contact: support@247rapidplumbingusa.com</p><p><a href="index.html">Home</a> | <a href="privacy.html">Privacy Policy</a> | <a href="terms.html">Terms of Service</a> | <a href="disclaimer.html">Disclaimer</a></p></div>';

  const css = [
    ':root{--p:#0b2545;--s:#134074;--a:#e63946;--bg:#f0f4f8;--t:#1e293b}',
    '*{box-sizing:border-box}body{font-family:system-ui,Arial,sans-serif;margin:0;padding:0 0 75px;background:var(--bg);color:var(--t);line-height:1.6}',
    '.notice{background:#ffb703;color:#000;text-align:center;font-size:12px;font-weight:700;padding:6px 10px}',
    '.hdr{background:var(--p);color:#fff;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;position:sticky;top:0;z-index:99}',
    '.logo{font-size:18px;font-weight:800;color:#fff;text-decoration:none}.logo span{color:#ffb703}',
    '.cta{background:var(--a);color:#fff;padding:9px 14px;text-decoration:none;border-radius:6px;font-weight:700;font-size:13px}',
    '.hero{background:linear-gradient(135deg,var(--p),var(--s));color:#fff;padding:40px 20px;text-align:center}',
    '.badge{display:inline-block;background:rgba(255,255,255,.15);padding:5px 12px;border-radius:20px;font-size:12px;font-weight:600;margin-bottom:12px}',
    '.hero h1{margin:0 0 12px;font-size:26px;font-weight:800}.hero p{max-width:650px;margin:0 auto 20px;font-size:15px}',
    '.btn{display:inline-block;background:#10b981;color:#fff;font-size:17px;font-weight:800;padding:14px 26px;border-radius:8px;text-decoration:none}',
    '.grid4{max-width:900px;margin:-20px auto 20px;padding:0 15px;display:grid;grid-template-columns:repeat(4,1fr);gap:10px}',
    '.card{background:#fff;padding:14px 10px;border-radius:8px;text-align:center;box-shadow:0 4px 12px rgba(0,0,0,.08);border-bottom:3px solid var(--s)}',
    '.card strong{display:block;font-size:15px;color:var(--p)}.card span{font-size:12px;color:#64748b}',
    '.box{max-width:900px;margin:15px auto;padding:20px;background:#fff;border-radius:10px;box-shadow:0 2px 10px rgba(0,0,0,.05)}',
    'h2{color:var(--p);font-size:20px;border-bottom:2px solid #e2e8f0;padding-bottom:8px;margin-top:24px}h2:first-child{margin-top:0}',
    '.qbox{background:#f8fafc;border:1px solid #cbd5e1;border-left:5px solid #10b981;padding:16px;border-radius:8px;margin:16px 0}',
    '.sbox{background:#fff1f2;border:1px solid #fecdd3;border-left:5px solid var(--a);padding:16px;border-radius:8px;margin:16px 0}',
    '.grid2,.grid3{display:grid;gap:14px;margin-top:14px}.grid2{grid-template-columns:1fr 1fr}.grid3{grid-template-columns:repeat(3,1fr)}',
    '.item{background:#f8fafc;padding:14px;border:1px solid #e2e8f0;border-radius:8px;font-size:14px}',
    '.cgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin-top:14px}',
    '.clink{display:block;background:#eef6f9;padding:11px 14px;border-left:4px solid var(--p);text-decoration:none;color:var(--p);font-weight:700;border-radius:4px}',
    'details{background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:12px;margin-bottom:10px}summary{font-weight:700;color:var(--p);cursor:pointer}',
    '.dock{position:fixed;bottom:0;left:0;right:0;background:var(--p);padding:10px;text-align:center;z-index:99}',
    '.dock a{display:inline-block;background:#10b981;color:#fff;text-decoration:none;font-weight:800;font-size:15px;padding:12px 20px;border-radius:6px;width:100%;max-width:500px}',
    '.footer{text-align:center;padding:24px 15px;font-size:13px;color:#64748b}.footer a{color:var(--p);text-decoration:none;font-weight:600}',
    '@media(max-width:700px){.grid4{grid-template-columns:repeat(2,1fr)}.grid2,.grid3{grid-template-columns:1fr}}'
  ].join('');
  // 3. Generate index.html
  const cityLinks = cities.map(c => '<a href="' + c.slug + '.html" class="clink">📍 ' + c.name + ', ' + c.state + '</a>').join('');
  const idxHtml = [
    '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
    '<title>247 Rapid Plumbing USA - Connect With Independent Plumbers</title>',
    '<meta name="description" content="Connect with available independent plumbers across Texas. Responding plumbers confirm availability, timing, and quotes directly.">',
    '<link rel="canonical" href="' + domain + '/" /><style>' + css + '</style></head><body>',
    '<div class="hdr"><a href="index.html" class="logo">247<span>RapidPlumbing</span>USA</a><a href="' + phoneHref + '" class="cta">📞 Call Now</a></div>',
    '<div class="hero"><h1>Connect With Independent Emergency Plumbers Across Texas</h1>',
    '<p>Burst Pipes • Slab Leaks • Water Heater Failures • Local Referral Network</p>',
    '<a href="' + phoneHref + '" class="btn">📞 Call to Connect: ' + phoneDisplay + '</a></div>',
    '<div class="box"><h2>How We Connect You With Independent Plumbers</h2><div class="grid3">',
    '<div class="item"><strong>1. Call Our Referral Line</strong><p>Call to get routed to an available independent plumbing contractor in your area.</p></div>',
    '<div class="item"><strong>2. Independent Plumber Match</strong><p>We connect callers directly with independent local plumbers serving your zip code.</p></div>',
    '<div class="item"><strong>3. Direct Confirmation &amp; Quote</strong><p>The responding plumber will confirm their availability, arrival timing, and provide a direct quote.</p></div>',
    '</div><h2>Active Texas Service Areas (' + cities.length + ' Cities)</h2>',
    '<p>Select your city below for local water hardness insights, infrastructure details, and independent plumber connections:</p>',
    '<div class="cgrid">' + cityLinks + '</div></div>' + footerHtml + '</body></html>'
  ].join('');
  fs.writeFileSync(path.join(__dirname, 'index.html'), idxHtml);

  // 4. Generate City Pages
  for (const city of cities) {
    const nearby = cities.filter(c => c.slug !== city.slug).slice(0, 6)
      .map(c => '<a href="' + c.slug + '.html" style="display:inline-block;background:#fff;border:1px solid #cbd5e1;padding:6px 10px;border-radius:4px;color:#0b2545;font-weight:600;text-decoration:none;margin:4px">' + c.name + ', ' + c.state + '</a>').join('');

    const schema = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'PlumbingService',
          name: '247 Rapid Plumbing USA - ' + city.name,
          url: domain + '/' + city.slug + '.html',
          telephone: phoneClean,
          areaServed: { '@type': 'City', name: city.name, addressRegion: city.state, postalCode: city.zip_codes }
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'How do I get a quote and arrival timing in ' + city.name + ', ' + city.state + '?',
              acceptedAnswer: { '@type': 'Answer', text: 'When you call our referral line for ' + city.name + ' zip codes ' + city.zip_codes.join(' and ') + ', we connect you directly with an available independent local plumber who will confirm availability, timing, and provide a quote directly.' }
            },
            {
              '@type': 'Question',
              name: 'Are connected plumbers licensed by the State of Texas?',
              acceptedAnswer: { '@type': 'Answer', text: 'We refer calls to independent plumbing contractors serving ' + city.county + ' who hold active Texas State Board of Plumbing Examiners (TSBPE) licensing and liability insurance.' }
            }
          ]
        }
      ]
    });

    const page = [
      '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
      '<title>Emergency Plumber in ' + city.name + ', ' + city.state + ' | Independent Plumber Referral</title>',
      '<meta name="description" content="Connect with available independent emergency plumbers in ' + city.name + ', ' + city.state + ' (' + city.zip_codes.join(', ') + '). Call for a direct quote from an independent plumber.">',
      '<link rel="canonical" href="' + domain + '/' + city.slug + '.html" />',
      '<script type="application/ld+json">' + schema + '</script><style>' + css + '</style></head><body>',
      '<div class="notice">⚡ ' + city.name.toUpperCase() + ', ' + city.state + ' REFERRAL LINE • Connect directly with independent local plumbers</div>',
      '<div class="hdr"><a href="index.html" class="logo">247<span>RapidPlumbing</span>USA</a><a href="' + phoneHref + '" class="cta">📞 Call Now</a></div>',
      '<div class="hero"><div class="badge">✔ Serving Zip Codes ' + city.zip_codes.join(' &amp; ') + ' • ' + city.county + ', ' + city.state + '</div>',
      '<h1>Connect With Independent Emergency Plumbers in ' + city.name + ', ' + city.state + '</h1>',
      '<p>We connect callers directly with independent local plumbers for burst pipes, slab leaks, water heaters, and sewer backups. Call for a direct quote, availability, and timing.</p>',
      '<a href="' + phoneHref + '" class="btn">📞 TAP TO CALL FOR A QUOTE: ' + phoneDisplay + '</a></div>',
      '<div class="grid4"><div class="card"><strong>Direct Match</strong><span>Independent Plumbers</span></div><div class="card"><strong>Local Network</strong><span>Referral Line</span></div><div class="card"><strong>TSBPE</strong><span>Licensed Contractors</span></div><div class="card"><strong>Call for Quote</strong><span>Direct Pricing</span></div></div>',
      '<div class="box"><h2>Request a Direct Plumbing Quote in ' + city.name + ', ' + city.state + '</h2>',
      '<div class="qbox"><strong>Need an Estimate for Your ' + city.name + ' Plumbing Issue?</strong><p>Call our referral line to connect directly with an available independent plumber in ' + city.county + ' who will assess your needs and provide a quote directly.</p><a href="' + phoneHref + '" class="cta">📞 Call ' + phoneDisplay + ' for a Direct Quote</a></div>',
      '<div class="sbox"><strong>🚨 Active Water Leak or Gas Smell? Do This First:</strong><ul><li><strong>Shut Off Main Water Valve:</strong> Turn the curb-stop valve clockwise to stop flooding immediately.</li><li><strong>Protect Electrical Panels:</strong> Never step into standing water near outlets.</li><li><strong>Smell Gas?</strong> Evacuate immediately and call emergency services from outside.</li></ul></div>',
      '<h2>' + city.name + ' Local Water &amp; Infrastructure Insights</h2><div class="grid2">',
      '<div class="item"><strong>💧 ' + city.water_source + ' Water</strong><p>' + city.name + ' water tests around <strong>' + city.water_hardness + '</strong>, which accelerates mineral scale inside water heaters and supply lines.</p></div>',
      '<div class="item"><strong>🌱 ' + city.soil_type + ' &amp; Weather Risks</strong><p>' + city.freeze_risk + '</p></div></div>',
      '<h2>Emergency Plumbing Services in ' + city.name + '</h2><div class="grid3">',
      '<div class="item"><strong>Burst Pipe Repair</strong><p>Copper, PEX, and PVC emergency repiping.</p></div>',
      '<div class="item"><strong>Hydro-Jetting &amp; Drains</strong><p>Root removal and main sewer line clearing.</p></div>',
      '<div class="item"><strong>Water Heater Rescue</strong><p>Gas, electric, and tankless leak replacement.</p></div>',
      '<div class="item"><strong>Slab Leak Detection</strong><p>Acoustic &amp; thermal under-foundation locating.</p></div>',
      '<div class="item"><strong>Sump &amp; Lift Pumps</strong><p>Backup pump replacement during heavy storms.</p></div>',
      '<div class="item"><strong>Gas Line Leaks</strong><p>Pressure testing and code-compliant repair.</p></div></div>',
      '<h2>Neighborhoods &amp; Zip Codes Covered</h2><p>Serving homeowners across <strong>' + city.neighborhoods + '</strong> (Zip Codes: <strong>' + city.zip_codes.join(', ') + '</strong>).</p>',
      '<h2>' + city.name + ' Plumbing FAQs</h2>',
      '<details open><summary>How do I get a quote and arrival timing in ' + city.name + '?</summary><p>Call our referral line to connect directly with an independent plumber serving ' + city.zip_codes.join(' and ') + '. The responding plumber confirms availability, timing, and quotes directly.</p></details>',
      '<details><summary>Are connected technicians licensed in Texas?</summary><p>Yes, we connect callers with independent contractors holding active Texas State Board of Plumbing Examiners (TSBPE) licenses.</p></details>',
      '<div style="background:#f1f5f9;padding:14px;border-radius:8px;margin-top:20px"><strong>Nearby Texas Locations:</strong><br><a href="index.html" style="display:inline-block;background:#fff;border:1px solid #cbd5e1;padding:6px 10px;border-radius:4px;color:#0b2545;font-weight:600;text-decoration:none;margin:4px">← All Cities</a>' + nearby + '</div>',
      '</div>' + footerHtml + '<div class="dock"><a href="' + phoneHref + '">📞 CALL FOR A QUOTE IN ' + city.name.toUpperCase() + ': ' + phoneDisplay + '</a></div></body></html>'
    ].join('');

    fs.writeFileSync(path.join(__dirname, city.slug + '.html'), page);
    console.log('Generated ' + city.slug + '.html');
  }
  console.log('Build complete!');
}

buildSite();
