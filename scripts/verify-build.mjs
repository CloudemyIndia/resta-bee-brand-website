import { readFileSync, readdirSync, statSync } from 'node:fs';
import assert from 'node:assert/strict';
const walk = (p) => readdirSync(p).flatMap(n => {const f = `${p}/${n}`;return statSync(f).isDirectory() ? walk(f) : [f];});
const files = walk('dist');
assert(!files.some(f => /\.(docx|xlsx|md)$/.test(f)), 'Private/source documents must not ship');
const pagesCms = readFileSync('.pages.yml', 'utf8');
const blogCollectionAt = pagesCms.indexOf('- name: blog-articles');
const marketingCmsPart = blogCollectionAt >= 0 ? pagesCms.slice(0, blogCollectionAt) : pagesCms;
const blogCmsPart = blogCollectionAt >= 0 ? pagesCms.slice(blogCollectionAt) : '';

function parseCmsFieldPaths(text) {
  const collectionFieldsAt = text.indexOf('    fields:\n');
  assert(collectionFieldsAt >= 0, 'Collection has a fields list');
  const cmsFieldPaths = new Set();
  const fieldStack = [];
  for (const line of text.slice(collectionFieldsAt).split('\n')) {
    const field = line.match(/^(\s*)- name:\s*([A-Za-z0-9_-]+)\s*$/);
    if (!field) continue;
    const indent = field[1].length;
    while (fieldStack.length && fieldStack.at(-1).indent >= indent) fieldStack.pop();
    const name = field[2];
    cmsFieldPaths.add([...fieldStack.map(item => item.name), name].join('.'));
    fieldStack.push({ indent, name });
  }
  return cmsFieldPaths;
}

const collectContentFields = (value, targetSet, prefix = '') => {
  if (Array.isArray(value)) {
    for (const item of value) if (item && typeof item === 'object') collectContentFields(item, targetSet, prefix);
    return;
  }
  if (!value || typeof value !== 'object') return;
  for (const [name, item] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${name}` : name;
    targetSet.add(path);
    collectContentFields(item, targetSet, path);
  }
};

const marketingCmsFields = parseCmsFieldPaths(marketingCmsPart);
const marketingContentFields = new Set();
const pageContentFiles = readdirSync('src/content/pages').filter(file => file.endsWith('.json'));
assert(pageContentFiles.length > 0, 'Astro page content entries exist');
for (const file of pageContentFiles) collectContentFields(JSON.parse(readFileSync(`src/content/pages/${file}`, 'utf8')), marketingContentFields);
for (const path of marketingContentFields) assert(marketingCmsFields.has(path), `Pages CMS is missing marketing content field ${path}`);
for (const path of marketingCmsFields) assert(marketingContentFields.has(path), `Pages CMS marketing field ${path} is unused by page content`);
console.log(`Pages CMS fields match ${pageContentFiles.length} Astro page content entries.`);

if (blogCmsPart) {
  const blogCmsFields = parseCmsFieldPaths(blogCmsPart);
  const blogContentFields = new Set();
  const blogContentFiles = readdirSync('src/content/blog').filter(file => file.endsWith('.json'));
  assert(blogContentFiles.length > 0, 'Astro blog content entries exist');
  for (const file of blogContentFiles) collectContentFields(JSON.parse(readFileSync(`src/content/blog/${file}`, 'utf8')), blogContentFields);
  for (const path of blogContentFields) assert(blogCmsFields.has(path), `Pages CMS is missing blog content field ${path}`);
  const optionalBlogCmsFields = new Set(['featuredImage', 'featuredImage.src', 'featuredImage.alt', 'featuredImage.width', 'featuredImage.height', 'featuredImage.caption']);
  for (const path of blogCmsFields) assert(blogContentFields.has(path) || optionalBlogCmsFields.has(path), `Pages CMS blog field ${path} is unused by blog content`);
  console.log(`Pages CMS fields match ${blogContentFiles.length} Astro blog content entries.`);
}
const generatedHtml = files.filter(file => file.endsWith('.html')).map(file => readFileSync(file, 'utf8'));
assert(generatedHtml.every(html => !html.includes('90444 15050') && !html.includes('+919044415050')), 'Generated pages do not contain the replaced phone number');
assert(generatedHtml.every(html => !html.includes('/cdn-cgi/l/email-protection')), 'Generated pages do not contain broken Cloudflare email-protection URLs');
const softwareApplications = [];
function collectSoftwareApplications(value) {
  if (Array.isArray(value)) {
    for (const item of value) collectSoftwareApplications(item);
    return;
  }
  if (!value || typeof value !== 'object') return;
  const types = Array.isArray(value['@type']) ? value['@type'] : [value['@type']];
  if (types.includes('SoftwareApplication')) softwareApplications.push(value);
  for (const item of Object.values(value)) collectSoftwareApplications(item);
}
for (const html of generatedHtml) {
  for (const match of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    collectSoftwareApplications(JSON.parse(match[1]));
  }
}
for (const app of softwareApplications) {
  assert(typeof app.name === 'string' && app.name.trim(), 'SoftwareApplication schema has a name');
  const offers = Array.isArray(app.offers) ? app.offers : [app.offers];
  assert(offers.some(offer => offer && typeof offer === 'object' && typeof offer.price !== 'undefined'), 'SoftwareApplication schema has offers.price');
  assert(offers.filter(offer => offer && Number(offer.price) !== 0).every(offer => offer.priceCurrency), 'Priced SoftwareApplication offers declare a currency');
  const reviews = Array.isArray(app.review) ? app.review : [app.review];
  const hasReview = reviews.some(review => review && typeof review === 'object' && review.reviewRating?.ratingValue !== undefined && (typeof review.author === 'string' ? review.author.trim() : review.author?.name?.trim()));
  const aggregateRating = app.aggregateRating;
  const hasAggregateRating = aggregateRating && typeof aggregateRating === 'object' && aggregateRating.ratingValue !== undefined && (aggregateRating.ratingCount !== undefined || aggregateRating.reviewCount !== undefined);
  assert(hasReview || hasAggregateRating, 'SoftwareApplication schema has a review or aggregateRating with rating evidence');
}
let checkedMailtoLinks = 0;
for (const html of generatedHtml) {
  const scriptFreeHtml = html.replace(/<script\b[\s\S]*?<\/script>/gi, '');
  const publicEmailOutsideMarkers = scriptFreeHtml.replace(/<!--email_off-->[\s\S]*?<!--\/email_off-->/g, '');
  assert(!publicEmailOutsideMarkers.includes('hello@restabee.com'), 'Public email addresses in generated pages are enclosed by Cloudflare email-off markers');
  for (const match of html.matchAll(/<a\b(?=[^>]*\bhref=["']mailto:)[^>]*>[\s\S]*?<\/a>/gi)) {
    const openingMarker = html.lastIndexOf('<!--email_off-->', match.index);
    const closingMarker = html.indexOf('<!--/email_off-->', match.index + match[0].length);
    assert(openingMarker >= 0 && closingMarker >= match.index + match[0].length, 'Every mailto link is enclosed by Cloudflare email-off markers');
    checkedMailtoLinks += 1;
  }
}
assert(checkedMailtoLinks > 0, 'Generated pages contain protected public contact links');
console.log(`Cloudflare email markers cover ${checkedMailtoLinks} mailto links across ${generatedHtml.length} HTML pages; ${softwareApplications.length} SoftwareApplication schema item(s) meet Google's required-property checks.`);
const home = readFileSync('dist/index.html', 'utf8');
const featuresIndex = readFileSync('dist/features/index.html', 'utf8');
const contact = readFileSync('dist/contact/index.html', 'utf8');
const privacy = readFileSync('dist/privacy-policy/index.html', 'utf8');
assert.equal((home.match(/<h1[\s>]/g) || []).length, 1, 'Exactly one H1');
assert(home.includes('Illustrative'), 'Mockups must be labelled');
const homeBody = home.slice(home.indexOf('<body'));
const countWebBadgeLinks = (html) => (html.match(/href="https:\/\/app\.restabee\.com"[^>]*aria-label="Open the RestaBee web app \(opens in a new tab\)"/g) || []).length;
assert.equal((homeBody.match(/https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.restabee\.pos/g) || []).length, 2, 'Homepage places the Play Store badge under its title and in the device showcase');
assert.equal(countWebBadgeLinks(homeBody), 2, 'Homepage offers web app access under its title and in the device showcase');
assert(homeBody.indexOf('google-play-badge--hero') > homeBody.indexOf('</h1>'), 'Homepage hero places the Play Store badge beneath its title');
assert(homeBody.indexOf('google-play-badge--standard') > homeBody.indexOf('id="device-showcase-title"'), 'Homepage device showcase includes the Play Store badge');
assert(home.includes('aria-label="Get the RestaBee POS app on Google Play (opens in a new tab)"') && home.includes('/images/google-play-badge-en.png'), 'Play Store badge has an accessible link name and the official badge artwork');
assert(home.includes('aria-label="Open the RestaBee web app (opens in a new tab)"') && home.includes('Available as a') && home.includes('Web App'), 'Homepage web app badge has an accessible name and reference-matched label');
const appAccessBadges = readFileSync('src/components/AppAccessBadges.astro', 'utf8');
assert((appAccessBadges.match(/height: 56px/g) || []).length >= 2, 'Play Store and web app badges are both 56px high');
assert(readFileSync('dist/images/google-play-badge-en.png').length > 1000, 'Official Play Store badge asset is published');
for (const label of ['RestaBee POS floor view · sample restaurant data', 'RestaBee POS kitchen screen · sample restaurant data', 'RestaBee table QR and menu · Table T3', 'RestaBee POS menu · desktop · sample menu data', 'RestaBee POS menu · tablet · sample menu data', 'RestaBee POS menu · phone · sample menu data']) assert(home.includes(label), `Homepage labels its real product visual: ${label}`);
assert(home.includes('Table QR ordering') && home.includes('Dine-in restaurants') && home.includes('Staff-entered delivery'), 'Homepage service types include Table QR ordering and core service modes');
assert.equal((home.match(/class="glance-item"/g) || []).length, 6, 'Homepage feature glance has six discovery links');
assert.equal((home.match(/class="capability-number"/g) || []).length, 4, 'Homepage workflow overview has four concise capability links');
assert.equal((home.match(/<details\b/g) || []).length, 6, 'Homepage has five concise FAQs and the mobile navigation disclosure');
assert(!home.includes('menu-preferences') && !home.includes('menuPhotoVariant') && !home.includes('central-menu-desktop.webp') && !home.includes('Your next outlet.'), 'Homepage moves menu preference visuals and central menu showcase to feature pages');
assert(home.includes('/features/restaurant-billing-software/') && home.includes('/features/restaurant-menu-management/') && home.includes('/features/multi-outlet-restaurant-management/'), 'Homepage feature overview links to its dedicated pages');
assert(!home.includes('SoftwareApplication'), 'Homepage does not emit app rich-result data without a verified review');
const title = home.match(/<title>(.*?)<\/title>/)?.[1] || '';
const description = home.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
assert(title.includes('Restaurant POS Software India') && title.includes('RestaBee'), 'Homepage title targets the primary keyword and brand');
assert(description.length >= 140 && description.length <= 160, `Homepage meta description length is ${description.length}, expected 140–160`);
assert(home.includes('<meta name="robots" content="index,follow"'), 'Homepage is indexable');
assert(home.includes('<link rel="canonical" href="https://restabee.com/"'), 'Homepage has the canonical domain URL');
assert(home.includes('<link rel="describedby" href="https://restabee.com/llms.txt"'), 'Homepage links to its llms.txt guide');
assert(home.includes('<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"') && readFileSync('dist/apple-touch-icon.png').length > 1000, 'Apple touch icon is linked and published');
assert(home.includes('<meta property="og:title"') && home.includes('<meta property="og:description"'), 'Open Graph title and description exist');
assert(home.includes('<meta property="og:image" content="https://restabee.com/og-restaurant-pos.png"'), 'Open Graph image uses an absolute production URL');
assert(home.includes('<meta property="og:image:width" content="1200"') && home.includes('<meta property="og:image:height" content="630"'), 'Open Graph image dimensions are declared');
assert(home.includes('<meta name="twitter:card" content="summary_large_image"') && home.includes('<meta name="twitter:title"') && home.includes('<meta name="twitter:description"') && home.includes('<meta name="twitter:image"'), 'Complete large social card metadata exists');
const shareImage = readFileSync('dist/og-restaurant-pos.png');
assert(shareImage.length > 1000 && shareImage.readUInt32BE(16) === 1200 && shareImage.readUInt32BE(20) === 630, 'Social sharing image is a 1200×630 PNG');
for (const image of [...home.matchAll(/<img\b[^>]*>/g)].map(match => match[0])) {
  assert(/\balt=/.test(image), 'Every homepage image has an alt attribute');
  assert(/\bwidth=/.test(image) && /\bheight=/.test(image), 'Every homepage image reserves its dimensions');
}
const jsonLd = home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
assert(jsonLd, 'JSON-LD structured data exists');
const schema = JSON.parse(jsonLd);
assert.deepEqual(schema['@graph'].map(entity => entity['@type']), ['Organization', 'WebSite', 'WebPage'], 'Organization, WebSite and WebPage schema graph');
assert(readFileSync('dist/images/restabee-mark.webp').length > 1000, 'Organization logo URL resolves to a published asset');
const robots = readFileSync('dist/robots.txt', 'utf8');
assert(robots.includes('User-agent: *') && robots.includes('Allow: /') && robots.includes('Sitemap: https://restabee.com/sitemap.xml'), 'robots.txt permits crawling and references the canonical sitemap');
const llms = readFileSync('dist/llms.txt', 'utf8');
assert(llms.startsWith('# RestaBee') && llms.includes('https://restabee.com/features/') && llms.includes('https://restabee.com/solutions/') && llms.includes('https://restabee.com/#capabilities') && llms.includes('https://restabee.com/pricing/') && llms.includes('https://restabee.com/restaurant-management-software/') && llms.includes('https://restabee.com/features/restaurant-billing-software/') && llms.includes('https://restabee.com/features/split-billing/') && llms.includes('https://restabee.com/features/restaurant-gst-billing/') && llms.includes('https://restabee.com/features/kitchen-display-system/') && llms.includes('https://restabee.com/features/kot-management/') && llms.includes('https://restabee.com/features/restaurant-menu-management/') && llms.includes('https://restabee.com/features/multi-outlet-restaurant-management/') && llms.includes('https://restabee.com/features/restaurant-order-management/') && llms.includes('https://restabee.com/features/restaurant-table-management/') && llms.includes('https://restabee.com/features/qr-code-table-ordering/') && llms.includes('https://restabee.com/features/restaurant-cash-management/') && llms.includes('https://restabee.com/features/restaurant-sales-reports/') && llms.includes('https://restabee.com/features/restaurant-staff-management/') && llms.includes('https://restabee.com/solutions/cafe-pos/') && llms.includes('https://restabee.com/solutions/qsr-pos/') && llms.includes('https://restabee.com/solutions/takeaway-pos/') && llms.includes('https://restabee.com/solutions/cloud-kitchen-pos/') && llms.includes('https://restabee.com/solutions/bakery-pos/') && llms.includes('https://restabee.com/contact/') && llms.includes('https://restabee.com/about/') && llms.includes('https://restabee.com/privacy-policy/') && llms.includes('https://restabee.com/blog/') && llms.includes('https://restabee.com/blog/what-is-kot-in-restaurant/') && llms.includes('https://restabee.com/blog/what-is-restaurant-pos/') && llms.includes('https://restabee.com/blog/best-restaurant-pos-software-india/') && llms.includes('https://restabee.com/blog/kot-vs-kds/') && llms.includes('https://restabee.com/blog/restaurant-gst-bill-format/') && llms.includes('https://restabee.com/blog/how-to-switch-restaurant-pos/') && llms.includes('https://restabee.com/blog/restaurant-menu-management-guide/') && llms.includes('https://restabee.com/blog/free-vs-paid-restaurant-billing-software/') && llms.includes('https://restabee.com/blog/qr-table-ordering-guide/') && llms.includes('https://restabee.com/blog/petpooja-alternative/') && llms.includes('https://restabee.com/blog/restaurant-staff-shift-management-guide/') && llms.includes('https://restabee.com/blog/restaurant-opening-closing-checklist/') && llms.includes('https://restabee.com/blog/restaurant-inventory-management-guide/') && llms.includes('https://restabee.com/blog/restaurant-daily-sales-report-template/') && llms.includes('https://restabee.com/blog/restaurant-pos-hardware-checklist/') && llms.includes('https://restabee.com/blog/restaurant-food-waste-log-template/'), 'llms.txt includes every current blog guide');
const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
const sitemapUrls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
const solutionsIndex = readFileSync('dist/solutions/index.html', 'utf8');
assert.equal((solutionsIndex.match(/<h1[\s>]/g) || []).length, 1, 'Solutions directory has exactly one H1');
assert(solutionsIndex.includes('<title>Restaurant POS Solutions by Service Type | RestaBee</title>') && solutionsIndex.includes('<link rel="canonical" href="https://restabee.com/solutions/"') && solutionsIndex.includes('<meta name="robots" content="index,follow"'), 'Solutions directory has unique metadata, a self-canonical and is indexable');
assert(solutionsIndex.includes('WebPage') && solutionsIndex.includes('BreadcrumbList'), 'Solutions directory includes page and breadcrumb schema');
const solutionsDescription = solutionsIndex.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
assert(solutionsDescription.length >= 50 && solutionsDescription.length <= 170, 'Solutions description meets the configured SEO length limits');
assert(solutionsIndex.includes('<a href="/solutions/" aria-current="page">Solutions</a>') && solutionsIndex.includes('aria-label="Mobile navigation"'), 'Solutions directory is active in the shared navigation, including its mobile menu');
for (const route of ['/solutions/cafe-pos/','/solutions/qsr-pos/','/solutions/takeaway-pos/','/solutions/cloud-kitchen-pos/','/solutions/bakery-pos/']) assert(solutionsIndex.includes(`href="${route}"`), `Solutions directory links to existing route ${route}`);
const publishedBlogEntries = readdirSync('src/content/blog')
  .filter((name) => name.endsWith('.json'))
  .map((name) => JSON.parse(readFileSync(`src/content/blog/${name}`, 'utf8')));
const blogUrls = publishedBlogEntries.map(({ slug }) => `https://restabee.com/blog/${slug}/`);
const staticSitemap = readFileSync('src/content/discovery/sitemap.xml', 'utf8');
const staticSitemapUrls = [...staticSitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
assert.deepEqual([...sitemapUrls].sort(), [...staticSitemapUrls, ...blogUrls].sort(), 'Sitemap contains every canonical public route exactly once');
for (const url of blogUrls) assert(llms.includes(`](${url})`), `llms.txt links to ${url}`);
const billing = readFileSync('dist/features/restaurant-billing-software/index.html', 'utf8');
const splitBilling = readFileSync('dist/features/split-billing/index.html', 'utf8');
const restaurantGstBilling = readFileSync('dist/features/restaurant-gst-billing/index.html', 'utf8');
const pricing = readFileSync('dist/pricing/index.html', 'utf8');
const kitchen = readFileSync('dist/features/kitchen-display-system/index.html', 'utf8');
const kot = readFileSync('dist/features/kot-management/index.html', 'utf8');
const menu = readFileSync('dist/features/restaurant-menu-management/index.html', 'utf8');
const cafePos = readFileSync('dist/solutions/cafe-pos/index.html', 'utf8');
const qsrPos = readFileSync('dist/solutions/qsr-pos/index.html', 'utf8');
const takeawayPos = readFileSync('dist/solutions/takeaway-pos/index.html', 'utf8');
const cloudKitchenPos = readFileSync('dist/solutions/cloud-kitchen-pos/index.html', 'utf8');
const bakeryPos = readFileSync('dist/solutions/bakery-pos/index.html', 'utf8');
const cashManagement = readFileSync('dist/features/restaurant-cash-management/index.html', 'utf8');
const salesReports = readFileSync('dist/features/restaurant-sales-reports/index.html', 'utf8');
assert.equal((salesReports.match(/<h1[\s>]/g) || []).length, 1, 'Restaurant sales reports page has exactly one H1');
assert(salesReports.includes('<title>Restaurant Sales Reporting Software | RestaBee</title>'), 'Sales reports page targets its workbook primary query');
const salesTitle = salesReports.match(/<title>(.*?)<\/title>/)?.[1] || '';
const salesDescription = salesReports.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
assert(salesTitle.length <= 65 && salesDescription.length >= 50 && salesDescription.length <= 170, 'Sales reports metadata stays within configured length limits');
assert(salesReports.includes('<link rel="canonical" href="https://restabee.com/features/restaurant-sales-reports/"') && salesReports.includes('<meta name="robots" content="index,follow"'), 'Sales reports route is indexable and self-canonical');
const salesSchemaText = salesReports.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
assert(salesSchemaText, 'Sales reports page includes structured data');
const salesSchema = JSON.parse(salesSchemaText);
assert.equal(salesSchema['@type'], 'WebPage', 'Sales reports route uses WebPage schema');
assert.equal(salesSchema.breadcrumb['@type'], 'BreadcrumbList', 'Sales reports schema describes its visible breadcrumb');
assert(salesReports.includes('restaurant sales reporting software') && salesReports.includes('restaurant sales report') && salesReports.includes('restaurant POS reports') && salesReports.includes('restaurant analytics software') && salesReports.includes('restaurant sales dashboard'), 'Sales reports page covers its workbook keyword cluster');
assert(salesReports.includes('RestaBee Reports · phone') && salesReports.includes('Sample restaurant data') && salesReports.includes('/pos-images/restabee-pos-reports-mobile.webp'), 'Sales reports page uses the real Reports phone capture and identifies sample data');
assert(readFileSync('dist/pos-images/restabee-pos-reports-mobile.webp').length > 1000, 'Sales reports phone screenshot is published');
assert(salesReports.includes('invoice or credit posting business date') && salesReports.includes('payment or refund posting business date') && salesReports.includes('collections and returns') && salesReports.includes('shift variance'), 'Sales reports page explains report measures and date definitions');
for (const reportName of ['Issued sales and credits','Item sales','Category sales','Discounts and credits','Confirmed collections and returns','Tax components','Open receivables','Cash shifts and variance','Tips collected and returned','Orders and kitchen service','Audit history']) assert(salesReports.includes(reportName), `Sales reports page lists ${reportName}`);
assert(salesReports.includes('reports-group-sales') && salesReports.includes('reports-group-collections-and-finance') && salesReports.includes('reports-group-operations'), 'Sales report entries are organized into the three product catalog groups');
assert(salesReports.includes('separate, read-only Audit history view') && salesReports.includes('event timestamp in the selected timezone'), 'Sales reports page describes audit history separately with its own date basis');
assert(salesReports.includes('/features/restaurant-cash-management/') && salesReports.includes('/features/multi-outlet-restaurant-management/') && salesReports.includes('/#demo'), 'Sales reports page links to related routes and demo');
assert(salesReports.includes('aria-label="Breadcrumb"') && salesReports.includes('aria-labelledby="reports-title"') && salesReports.includes('<main id="main"'), 'Sales reports page uses labelled semantic landmarks');
for (const image of [...salesReports.matchAll(/<img\b[^>]*>/g)].map(match => match[0])) assert(/\balt=/.test(image) && /\bwidth=/.test(image) && /\bheight=/.test(image), 'Sales reports screenshot has alt text and reserved dimensions');
assert.equal((cashManagement.match(/<h1[\s>]/g) || []).length, 1, 'Cash management page has exactly one H1');
assert(cashManagement.includes('<title>Restaurant Cashier Software for Shift Control | RestaBee</title>'), 'Cash management page targets the workbook primary query');
assert(cashManagement.includes('<link rel="canonical" href="https://restabee.com/features/restaurant-cash-management/"') && cashManagement.includes('<meta name="robots" content="index,follow"'), 'Cash management page is indexable and self-canonical');
assert(cashManagement.includes('WebPage') && cashManagement.includes('BreadcrumbList') && cashManagement.includes('restaurant-cash-management/'), 'Cash management page includes page and breadcrumb schema');
const cashSchemaText = cashManagement.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
assert(cashSchemaText, 'Cash management page includes structured data');
const cashSchema = JSON.parse(cashSchemaText);
assert.equal(cashSchema['@type'], 'WebPage', 'Cash management route uses WebPage schema');
assert.equal(cashSchema.breadcrumb['@type'], 'BreadcrumbList', 'Cash management schema describes its visible breadcrumb');
assert(cashManagement.includes('restaurant cashier software') && cashManagement.includes('cashier software') && cashManagement.includes('restaurant cash management') && cashManagement.includes('cash shift management') && cashManagement.includes('restaurant cash register software'), 'Cash management page covers the mapped keyword cluster');
assert(cashManagement.includes('RestaBee My Shift · phone') && cashManagement.includes('Sample restaurant data') && cashManagement.includes('/pos-images/restabee-pos-my-shift-mobile.webp'), 'Cash management page uses the real My Shift phone capture and identifies sample data');
assert(cashManagement.includes('opening float') && cashManagement.includes('cash added or taken out') && cashManagement.includes('closing count') && cashManagement.includes('variance') && cashManagement.includes('customer due'), 'Cash management page covers verified shift and due workflows');
assert(cashManagement.includes('/features/restaurant-billing-software/') && cashManagement.includes('/features/') && cashManagement.includes('/#demo'), 'Cash management page links to relevant routes and demo');
assert(cashManagement.includes('aria-label="Breadcrumb"') && cashManagement.includes('aria-labelledby="cash-title"') && cashManagement.includes('<main id="main"'), 'Cash management page uses labelled semantic landmarks');
for (const image of [...cashManagement.matchAll(/<img\b[^>]*>/g)].map(match => match[0])) assert(/\balt=/.test(image) && /\bwidth=/.test(image) && /\bheight=/.test(image), 'Cash management screenshot has alt text and reserved dimensions');
assert.equal((cafePos.match(/<h1[\s>]/g) || []).length, 1, 'Cafe POS page has exactly one H1');
assert(cafePos.includes('<title>Cafe POS Software for Counter and Tables | RestaBee</title>'), 'Cafe POS title targets the workbook query');
assert(cafePos.includes('<link rel=\"canonical\" href=\"https://restabee.com/solutions/cafe-pos/\"') && cafePos.includes('<meta name=\"robots\" content=\"index,follow\"'), 'Cafe POS route has a self-canonical and is indexable');
assert(cafePos.includes('WebPage') && cafePos.includes('BreadcrumbList') && cafePos.includes('solutions/cafe-pos/'), 'Cafe POS route includes page and breadcrumb schema');
assert(cafePos.includes('RestaBee POS order entry') && cafePos.includes('Sample restaurant menu data') && cafePos.includes('/pos-images/restabee-restaurant-pos-menu-with-photos-desktop.webp') && cafePos.includes('/pos-images/restabee-restaurant-pos-menu-tablet.webp') && cafePos.includes('/pos-images/restabee-restaurant-pos-menu-with-photos-mobile.webp'), 'Cafe page uses real responsive POS menu captures and labels sample data');
assert(cafePos.includes('/pos-images/restabee-pos-reports-mobile.webp') && cafePos.includes('Sample restaurant data'), 'Cafe page uses and labels the real Reports phone screen');
assert(cafePos.includes('drink variants') && cafePos.includes('milk') && cafePos.includes('modifier') && cafePos.includes('barista') && cafePos.includes('item and category sales'), 'Cafe page covers its mapped supported workflows');
assert(cafePos.includes('/features/restaurant-menu-management/') && cafePos.includes('/features/restaurant-billing-software/') && cafePos.includes('/features/kitchen-display-system/') && cafePos.includes('/#qr-ordering') && cafePos.includes('/#demo'), 'Cafe page links to related published workflows');
assert(cafePos.includes('aria-label=\"Breadcrumb\"') && cafePos.includes('aria-labelledby=\"cafe-title\"') && cafePos.includes('<main id=\"main\"'), 'Cafe page uses semantic landmarks and labelled headings');
for (const image of [...cafePos.matchAll(/<img\b[^>]*>/g)].map(match => match[0])) assert(/\balt=/.test(image) && /\bwidth=/.test(image) && /\bheight=/.test(image), 'Cafe POS images have alternative text and dimensions');

assert.equal((qsrPos.match(/<h1[\s>]/g) || []).length, 1, 'QSR POS page has exactly one H1');
assert(qsrPos.includes('<title>QSR POS Software for Quick Service Counters | RestaBee</title>'), 'QSR POS title targets the workbook query');
assert(qsrPos.includes('<link rel="canonical" href="https://restabee.com/solutions/qsr-pos/"') && qsrPos.includes('<meta name="robots" content="index,follow"'), 'QSR POS route has a self-canonical and is indexable');
assert(qsrPos.includes('WebPage') && qsrPos.includes('BreadcrumbList') && qsrPos.includes('solutions/qsr-pos/'), 'QSR POS route includes page and breadcrumb schema');
assert(qsrPos.includes('RestaBee POS order entry') && qsrPos.includes('Sample restaurant menu data') && qsrPos.includes('/pos-images/restabee-restaurant-pos-menu-with-photos-desktop.webp') && qsrPos.includes('/pos-images/restabee-restaurant-pos-menu-tablet.webp') && qsrPos.includes('/pos-images/restabee-restaurant-pos-menu-with-photos-mobile.webp'), 'QSR page uses real responsive POS menu captures and labels sample data');
assert(qsrPos.includes('/pos-images/restabee-pos-reports-mobile.webp') && qsrPos.includes('Sample restaurant data'), 'QSR page uses and labels the real Reports phone screen');
assert(qsrPos.includes('qsr pos') && qsrPos.includes('quick service restaurant software') && qsrPos.includes('fast food restaurant software'), 'QSR page covers its mapped keywords');
assert(qsrPos.includes('/features/kitchen-display-system/') && qsrPos.includes('/features/kot-management/') && qsrPos.includes('/features/restaurant-billing-software/') && qsrPos.includes('/#demo'), 'QSR page links to related published workflows');
assert(qsrPos.includes('aria-label="Breadcrumb"') && qsrPos.includes('aria-labelledby="qsr-title"') && qsrPos.includes('<main id="main"'), 'QSR page uses semantic landmarks and labelled headings');
for (const image of [...qsrPos.matchAll(/<img\b[^>]*>/g)].map(match => match[0])) assert(/\balt=/.test(image) && /\bwidth=/.test(image) && /\bheight=/.test(image), 'QSR POS images have alternative text and dimensions');

assert.equal((takeawayPos.match(/<h1[\s>]/g) || []).length, 1, 'Takeaway POS page has exactly one H1');
assert(takeawayPos.includes('<title>Takeaway POS Software for Restaurant Parcel Counters | RestaBee</title>'), 'Takeaway POS title targets the workbook query');
assert(takeawayPos.includes('<link rel="canonical" href="https://restabee.com/solutions/takeaway-pos/"') && takeawayPos.includes('<meta name="robots" content="index,follow"'), 'Takeaway POS route has a self-canonical and is indexable');
assert(takeawayPos.includes('WebPage') && takeawayPos.includes('BreadcrumbList') && takeawayPos.includes('solutions/takeaway-pos/'), 'Takeaway POS route includes page and breadcrumb schema');
assert(takeawayPos.includes('RestaBee POS order entry') && takeawayPos.includes('Sample restaurant menu data') && takeawayPos.includes('/pos-images/restabee-restaurant-pos-menu-with-photos-desktop.webp') && takeawayPos.includes('/pos-images/restabee-restaurant-pos-menu-tablet.webp') && takeawayPos.includes('/pos-images/restabee-restaurant-pos-menu-with-photos-mobile.webp'), 'Takeaway page uses real responsive POS menu captures and labels sample data');
assert(takeawayPos.includes('/pos-images/restabee-pos-reports-mobile.webp') && takeawayPos.includes('Sample restaurant data'), 'Takeaway page uses and labels the real Reports phone screen');
assert(takeawayPos.includes('takeaway pos') && takeawayPos.includes('takeaway billing software') && takeawayPos.includes('restaurant billing app'), 'Takeaway page covers its mapped keywords');
assert(takeawayPos.includes('/features/restaurant-billing-software/') && takeawayPos.includes('/features/kot-management/') && takeawayPos.includes('/features/restaurant-cash-management/') && takeawayPos.includes('/#demo'), 'Takeaway page links to related published workflows');
assert(takeawayPos.includes('aria-label="Breadcrumb"') && takeawayPos.includes('aria-labelledby="takeaway-title"') && takeawayPos.includes('<main id="main"'), 'Takeaway page uses semantic landmarks and labelled headings');
for (const image of [...takeawayPos.matchAll(/<img\b[^>]*>/g)].map(match => match[0])) assert(/\balt=/.test(image) && /\bwidth=/.test(image) && /\bheight=/.test(image), 'Takeaway POS images have alternative text and dimensions');

assert.equal((cloudKitchenPos.match(/<h1[\s>]/g) || []).length, 1, 'Cloud kitchen POS page has exactly one H1');
assert(cloudKitchenPos.includes('<title>Cloud Kitchen POS Software for Delivery Brands | RestaBee</title>'), 'Cloud kitchen POS title targets the workbook query');
assert(cloudKitchenPos.includes('<link rel="canonical" href="https://restabee.com/solutions/cloud-kitchen-pos/"') && cloudKitchenPos.includes('<meta name="robots" content="index,follow"'), 'Cloud kitchen POS route has a self-canonical and is indexable');
assert(cloudKitchenPos.includes('WebPage') && cloudKitchenPos.includes('BreadcrumbList') && cloudKitchenPos.includes('solutions/cloud-kitchen-pos/'), 'Cloud kitchen POS route includes page and breadcrumb schema');
assert(cloudKitchenPos.includes('RestaBee Central Menu') && (cloudKitchenPos.includes('Sample catalog data') || cloudKitchenPos.includes('Sample restaurant menu data')) && cloudKitchenPos.includes('/pos-images/restabee-restaurant-pos-central-menu-desktop.webp') && cloudKitchenPos.includes('/pos-images/restabee-restaurant-pos-central-menu-mobile.webp'), 'Cloud kitchen page uses real central menu captures and labels sample data');
assert(cloudKitchenPos.includes('/pos-images/restabee-pos-reports-mobile.webp') && cloudKitchenPos.includes('Sample restaurant data'), 'Cloud kitchen page uses and labels the real Reports phone screen');
assert(cloudKitchenPos.includes('cloud kitchen pos') && cloudKitchenPos.includes('cloud kitchen billing software') && cloudKitchenPos.includes('cloud kitchen software'), 'Cloud kitchen page covers its mapped keywords');
assert(cloudKitchenPos.includes('/features/restaurant-menu-management/') && cloudKitchenPos.includes('/features/kitchen-display-system/') && cloudKitchenPos.includes('/features/multi-outlet-restaurant-management/') && cloudKitchenPos.includes('/#demo'), 'Cloud kitchen page links to related published workflows');
assert(cloudKitchenPos.includes('aria-label="Breadcrumb"') && cloudKitchenPos.includes('aria-labelledby="cloud-title"') && cloudKitchenPos.includes('<main id="main"'), 'Cloud kitchen page uses semantic landmarks and labelled headings');
for (const image of [...cloudKitchenPos.matchAll(/<img\b[^>]*>/g)].map(match => match[0])) assert(/\balt=/.test(image) && /\bwidth=/.test(image) && /\bheight=/.test(image), 'Cloud kitchen POS images have alternative text and dimensions');

assert.equal((bakeryPos.match(/<h1[\s>]/g) || []).length, 1, 'Bakery POS page has exactly one H1');
assert(bakeryPos.includes('Bakery POS Software for Counter Sales') && bakeryPos.includes('Custom Orders | RestaBee'), 'Bakery POS title targets the workbook query');
assert(bakeryPos.includes('<link rel="canonical" href="https://restabee.com/solutions/bakery-pos/"') && bakeryPos.includes('<meta name="robots" content="index,follow"'), 'Bakery POS route has a self-canonical and is indexable');
assert(bakeryPos.includes('WebPage') && bakeryPos.includes('BreadcrumbList') && bakeryPos.includes('solutions/bakery-pos/'), 'Bakery POS route includes page and breadcrumb schema');
assert(bakeryPos.includes('RestaBee POS order entry') && bakeryPos.includes('Sample restaurant menu data') && bakeryPos.includes('/pos-images/restabee-restaurant-pos-menu-with-photos-desktop.webp') && bakeryPos.includes('/pos-images/restabee-restaurant-pos-menu-tablet.webp') && bakeryPos.includes('/pos-images/restabee-restaurant-pos-menu-with-photos-mobile.webp'), 'Bakery page uses real responsive POS menu captures and labels sample data');
assert(bakeryPos.includes('/pos-images/restabee-pos-reports-mobile.webp') && bakeryPos.includes('Sample restaurant data'), 'Bakery page uses and labels the real Reports phone screen');
assert(bakeryPos.includes('bakery pos software') && bakeryPos.includes('bakery billing software') && bakeryPos.includes('pos for bakery'), 'Bakery page covers its mapped keywords');
assert(bakeryPos.includes('/features/restaurant-billing-software/') && bakeryPos.includes('/features/restaurant-cash-management/') && bakeryPos.includes('/features/restaurant-menu-management/') && bakeryPos.includes('/#demo'), 'Bakery page links to related published workflows');
assert(bakeryPos.includes('aria-label="Breadcrumb"') && bakeryPos.includes('aria-labelledby="bakery-title"') && bakeryPos.includes('<main id="main"'), 'Bakery page uses semantic landmarks and labelled headings');
for (const image of [...bakeryPos.matchAll(/<img\b[^>]*>/g)].map(match => match[0])) assert(/\balt=/.test(image) && /\bwidth=/.test(image) && /\bheight=/.test(image), 'Bakery POS images have alternative text and dimensions');
const tableManagement = readFileSync('dist/features/restaurant-table-management/index.html', 'utf8');
assert.equal((tableManagement.match(/<h1[\s>]/g) || []).length, 1, 'Table management page has exactly one H1');
assert(tableManagement.includes('<title>Restaurant Table Management Software | RestaBee POS</title>'), 'Table management page targets the workbook primary query');
assert(tableManagement.includes('<link rel=\"canonical\" href=\"https://restabee.com/features/restaurant-table-management/\"') && tableManagement.includes('<meta name=\"robots\" content=\"index,follow\"'), 'Table page is indexable and self-canonical');
assert(tableManagement.includes('WebPage') && tableManagement.includes('BreadcrumbList') && tableManagement.includes('restaurant-table-management/'), 'Table page includes page and breadcrumb schema');
assert(tableManagement.includes('RestaBee POS floor view') && tableManagement.includes('Sample restaurant data') && tableManagement.includes('restabee-restaurant-pos-floor-view-desktop.webp') && tableManagement.includes('restabee-restaurant-pos-floor-view-mobile.webp'), 'Table page uses responsive real floor captures and labels sample data');
const tableManagementLower = tableManagement.toLowerCase();
assert(tableManagementLower.includes('waiting parties') && tableManagementLower.includes('bill requested') && tableManagementLower.includes('needs cleaning') && tableManagement.includes('Table QR ordering'), 'Table page covers floor workflow and keeps QR ordering distinct');
assert(tableManagement.includes('/features/restaurant-order-management/') && tableManagement.includes('/features/restaurant-billing-software/') && tableManagement.includes('/#demo'), 'Table page links to relevant existing workflows');
assert(tableManagement.includes('aria-label=\"Breadcrumb\"') && tableManagement.includes('aria-labelledby=\"table-title\"') && tableManagement.includes('<main id=\"main\"'), 'Table page uses labelled semantic landmarks');
for (const image of [...tableManagement.matchAll(/<img\b[^>]*>/g)].map(match => match[0])) assert(/\balt=/.test(image) && /\bwidth=/.test(image) && /\bheight=/.test(image), 'Table page images have alt text and reserved dimensions');
assert(tableManagement.includes('/features/qr-code-table-ordering/'), 'Table management page links to the dedicated QR ordering feature page');
const qrOrdering = readFileSync('dist/features/qr-code-table-ordering/index.html', 'utf8');
assert.equal((qrOrdering.match(/<h1[\s>]/g) || []).length, 1, 'Table QR ordering page has exactly one H1');
assert(qrOrdering.includes('<title>Restaurant QR Code Ordering System | RestaBee</title>') && qrOrdering.includes('https://restabee.com/features/qr-code-table-ordering/') && qrOrdering.includes('index,follow'), 'Table QR page has its mapped title, self-canonical and indexability');
assert(qrOrdering.includes('WebPage') && qrOrdering.includes('BreadcrumbList') && qrOrdering.includes('aria-label=\"Breadcrumb\"'), 'Table QR page includes page and breadcrumb schema');
assert(qrOrdering.toLowerCase().includes('restaurant qr code ordering system') && qrOrdering.toLowerCase().includes('qr code table ordering') && qrOrdering.toLowerCase().includes('restaurant qr menu') && qrOrdering.toLowerCase().includes('scan to order') && qrOrdering.toLowerCase().includes('table ordering system'), 'Table QR page covers its mapped query cluster');
assert(qrOrdering.includes('/pos-images/restabee-table-qr-ordering-menu-t3.webp') && qrOrdering.includes('/pos-images/restabee-table-qr-ordering-code-t3.webp') && qrOrdering.includes('RestaBee guest menu · Table T3') && qrOrdering.includes('Sample menu data') && qrOrdering.includes('not a live ordering code'), 'Table QR page uses supplied menu and sample QR visuals with accurate labels');
assert(qrOrdering.includes('staff review') && qrOrdering.includes('/features/restaurant-table-management/') && qrOrdering.includes('/features/restaurant-order-management/') && qrOrdering.includes('/features/kot-management/') && qrOrdering.includes('/pricing/'), 'Table QR page describes staff acceptance and links related workflows');
assert(qrOrdering.includes('aria-labelledby=\"qr-ordering-title\"') && qrOrdering.includes('<main id=\"main\"'), 'Table QR page has labelled semantic landmarks');
for (const image of [...qrOrdering.matchAll(/<img\b[^>]*>/g)].map(match => match[0])) assert(/\balt=/.test(image) && /\bwidth=/.test(image) && /\bheight=/.test(image), 'Table QR page images have alt text and reserved dimensions');
const orderManagement = readFileSync('dist/features/restaurant-order-management/index.html', 'utf8');
assert(orderManagement.includes('<title>Restaurant POS Ordering System in India | RestaBee</title>') && orderManagement.includes('<link rel="canonical" href="https://restabee.com/features/restaurant-order-management/"') && orderManagement.includes('<meta name="robots" content="index,follow"'), 'Order management page has a unique title, canonical and indexability');
assert.equal((orderManagement.match(/<h1[\s>]/g) || []).length, 1, 'Order management page has exactly one H1');
assert(orderManagement.includes('restaurant POS ordering system') && orderManagement.includes('restaurant ordering and billing system') && orderManagement.includes('restaurant order management system') && orderManagement.includes('kitchen orders'), 'Order management page covers the workbook keyword cluster');
assert(orderManagement.includes('/pos-images/restabee-restaurant-pos-menu-desktop.webp') && orderManagement.includes('/pos-images/restabee-restaurant-pos-menu-tablet.webp') && orderManagement.includes('/pos-images/restabee-restaurant-pos-menu-mobile.webp') && orderManagement.includes('RestaBee POS order entry') && orderManagement.includes('Sample restaurant data'), 'Order management page uses responsive real product screenshots with separate sample-data label');
for (const asset of ['restabee-restaurant-pos-menu-desktop.webp','restabee-restaurant-pos-menu-tablet.webp','restabee-restaurant-pos-menu-mobile.webp']) assert(readFileSync(`dist/pos-images/${asset}`).length > 1000, `Order management screenshot asset publishes: ${asset}`);
const orderSchemaText = orderManagement.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
assert(orderSchemaText, 'Order management page has structured data');
const orderSchema = JSON.parse(orderSchemaText);
assert.equal(orderSchema['@type'], 'WebPage', 'Order management page uses WebPage schema');
assert.equal(orderSchema.breadcrumb['@type'], 'BreadcrumbList', 'Order management schema describes its visible breadcrumb');
for (const image of [...orderManagement.matchAll(/<img\b[^>]*>/g)].map(match => match[0])) assert(/\balt=/.test(image) && /\bwidth=/.test(image) && /\bheight=/.test(image), 'Order management screenshot has alt text and reserved dimensions');
assert(orderManagement.includes('/features/kot-management/') && orderManagement.includes('/features/restaurant-billing-software/') && orderManagement.includes('/features/restaurant-menu-management/') && orderManagement.includes('/#demo'), 'Order management page links to relevant built pages and demo enquiry');
const menuSource = readFileSync('src/pages/features/restaurant-menu-management.astro', 'utf8');
assert.equal((featuresIndex.match(/<h1[\s>]/g) || []).length, 1, 'Features directory has exactly one H1');
assert(featuresIndex.includes('<title>Restaurant POS Features for Daily Service | RestaBee</title>'), 'Features directory has a distinct page title');
assert(featuresIndex.includes('<link rel="canonical" href="https://restabee.com/features/"') && featuresIndex.includes('<meta name="robots" content="index,follow"'), 'Features directory has self-canonical and is indexable');
assert(featuresIndex.includes('WebPage') && featuresIndex.includes('BreadcrumbList') && featuresIndex.includes('aria-label="Breadcrumb"'), 'Features directory includes matching page and breadcrumb semantics');
const featuresJsonLd = featuresIndex.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
assert(featuresJsonLd, 'Features directory includes structured data');
const featuresSchema = JSON.parse(featuresJsonLd);
assert.equal(featuresSchema['@type'], 'WebPage', 'Features directory schema identifies a WebPage');
assert.equal(featuresSchema.breadcrumb['@type'], 'BreadcrumbList', 'Features directory schema describes its visible breadcrumb');
const featuresTitle = featuresIndex.match(/<title>(.*?)<\/title>/)?.[1] || '';
const featuresDescription = featuresIndex.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
assert(featuresTitle.length <= 65 && featuresDescription.length >= 50 && featuresDescription.length <= 170, 'Features directory metadata meets configured length limits');
for (const image of [...featuresIndex.matchAll(/<img\b[^>]*>/g)].map(match => match[0])) assert(/\balt=/.test(image) && /\bwidth=/.test(image) && /\bheight=/.test(image), 'Features directory screenshots have alt text and reserved dimensions');
for (const route of ['/features/restaurant-order-management/','/solutions/cafe-pos/','/features/restaurant-table-management/','/features/qr-code-table-ordering/','/features/restaurant-cash-management/','/features/restaurant-sales-reports/','/features/restaurant-staff-management/','/features/restaurant-billing-software/','/features/split-billing/','/features/restaurant-gst-billing/','/features/kot-management/','/features/kitchen-display-system/','/features/restaurant-menu-management/','/features/multi-outlet-restaurant-management/','/restaurant-management-software/']) assert(featuresIndex.includes(`href="${route}"`), `Features directory links to supported destination ${route}`);
assert(featuresIndex.includes('RestaBee POS order entry') && featuresIndex.includes('Sample restaurant data') && featuresIndex.includes('restabee-restaurant-pos-menu-desktop.webp'), 'Features directory uses a real POS screen and separately labels sample data');
assert(featuresIndex.includes('RestaBee POS') && ['Web','Android','iPhone','Mac','Windows'].every(platform => new RegExp(`<span[^>]*>${platform}</span>`).test(featuresIndex)), 'Features directory describes the product and supported platforms');
assert.equal((featuresIndex.match(/class="feature-card"/g) || []).length, 15, 'Features directory includes the restaurant management pillar and fourteen feature/solution links');

const staffManagement = readFileSync('dist/features/restaurant-staff-management/index.html', 'utf8');
assert.equal((staffManagement.match(/<h1[\s>]/g) || []).length, 1, 'Staff management page has exactly one H1');
assert(staffManagement.includes('<title>Restaurant Staff Management Software | RestaBee</title>'), 'Staff management page targets its workbook primary keyword');
assert(staffManagement.includes('<link rel="canonical" href="https://restabee.com/features/restaurant-staff-management/"') && staffManagement.includes('<meta name="robots" content="index,follow"'), 'Staff management page is indexable and self-canonical');
const staffSchemaText = staffManagement.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
assert(staffSchemaText && JSON.parse(staffSchemaText)['@type'] === 'WebPage' && JSON.parse(staffSchemaText).breadcrumb['@type'] === 'BreadcrumbList', 'Staff management schema matches its visible page and breadcrumb');
assert(staffManagement.includes('restaurant staff management software') && staffManagement.includes('restaurant staff scheduling') && staffManagement.includes('restaurant attendance management'), 'Staff page covers the workbook primary and support terms with explicit product scope');
assert(staffManagement.includes('restabee-pos-my-shift-mobile.webp') && staffManagement.includes('RestaBee My Shift · phone') && staffManagement.includes('Sample restaurant data'), 'Staff management page uses a genuine product screenshot and separately labels sample data');
assert(staffManagement.includes('Invite and assign') && staffManagement.includes('Area manager') && staffManagement.includes('permission') && staffManagement.includes('restaurant attendance management') && staffManagement.includes('Cash shifts in RestaBee'), 'Staff page reflects available staff access controls and its scheduling boundary');
for (const image of [...staffManagement.matchAll(/<img\b[^>]*>/g)].map(match => match[0])) assert(/\balt=/.test(image) && /\bwidth=/.test(image) && /\bheight=/.test(image), 'Staff management image has alt text and reserved dimensions');

const about = readFileSync('dist/about/index.html', 'utf8');
assert.equal((about.match(/<h1[\s>]/g) || []).length, 1, 'About page has exactly one H1');
assert(about.includes('<link rel="canonical" href="https://restabee.com/about/"') && about.includes('<meta name="robots" content="index,follow"'), 'About page is indexable and self-canonical');
const aboutTitle = about.match(/<title>(.*?)<\/title>/)?.[1] || '';
const aboutDescription = about.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
assert(aboutTitle.length <= 65 && aboutDescription.length >= 50 && aboutDescription.length <= 170, 'About page metadata meets the configured length limits');
const aboutSchemaText = about.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
assert(aboutSchemaText && JSON.parse(aboutSchemaText)['@type'] === 'AboutPage' && JSON.parse(aboutSchemaText).mainEntity.parentOrganization.name === 'Cloudemy Digital Technologies Pvt. Ltd.', 'About schema identifies the page and product owner');
assert(about.includes('Cloudemy Digital Technologies Pvt. Ltd.') && about.includes('https://cloudemy.in/about/') && about.includes('RestaBee is a product'), 'About page identifies Cloudemy as owner and links company details');
assert(!about.includes('trusted software partner') && !about.includes('you can trust'), 'About page avoids trust-seeking claims');

const managementPillar = readFileSync('dist/restaurant-management-software/index.html', 'utf8');
assert.equal((managementPillar.match(/<h1[\s>]/g) || []).length, 1, 'Restaurant management pillar has exactly one H1');
assert(managementPillar.includes('<title>Restaurant Management Software for Restaurants | RestaBee</title>'), 'Restaurant management pillar targets the workbook primary keyword');
assert(managementPillar.includes('<link rel="canonical" href="https://restabee.com/restaurant-management-software/"') && managementPillar.includes('<meta name="robots" content="index,follow"'), 'Restaurant management pillar is indexable and self-canonical');
assert(managementPillar.includes('WebPage') && managementPillar.includes('BreadcrumbList') && managementPillar.includes('restaurant-management-software/'), 'Restaurant management pillar includes page and breadcrumb schema');
const pillarJsonLd = managementPillar.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
assert(pillarJsonLd, 'Restaurant management pillar includes structured data');
const pillarSchema = JSON.parse(pillarJsonLd);
assert.equal(pillarSchema['@type'], 'WebPage', 'Restaurant management pillar schema identifies a WebPage');
assert.equal(pillarSchema.breadcrumb['@type'], 'BreadcrumbList', 'Restaurant management pillar schema describes its visible breadcrumb');
const pillarTitle = managementPillar.match(/<title>(.*?)<\/title>/)?.[1] || '';
const pillarDescription = managementPillar.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
assert(pillarTitle.length >= 50 && pillarTitle.length <= 65 && pillarDescription.length >= 50 && pillarDescription.length <= 170, 'Restaurant management pillar title and description meet length limits');
for (const phrase of ['restaurant management software','restaurant software','restaurant software solutions','restaurant management system software']) assert(managementPillar.toLowerCase().includes(phrase), `Restaurant management pillar covers mapped keyword: ${phrase}`);
assert(managementPillar.toLowerCase().includes('restaurant management software for teams in india'), 'Restaurant management pillar covers the India primary-query modifier in natural word order');
assert(managementPillar.toLowerCase().includes('restaurant software for teams in india'), 'Restaurant management pillar covers the India restaurant software intent in natural word order');
assert(managementPillar.includes('restaurant-workflow') && managementPillar.includes('Table QR orders') && managementPillar.includes('role-based workspaces'), 'Restaurant management pillar explains the connected workflow and role scope');
for (const route of ['/features/restaurant-order-management/','/features/restaurant-table-management/','/features/kot-management/','/features/restaurant-menu-management/','/features/restaurant-billing-software/','/features/restaurant-sales-reports/','/features/multi-outlet-restaurant-management/','/#qr-ordering','/#demo']) assert(managementPillar.includes(`href="${route}"`), `Restaurant management pillar links to ${route}`);
assert(managementPillar.includes('/features/kitchen-display-system/') && managementPillar.includes('/solutions/cafe-pos/'), 'Restaurant management pillar links to kitchen display and cafe workflows');
assert.equal((managementPillar.match(/<details\b/g) || []).length, 7, 'Restaurant management pillar includes six native FAQ disclosures and the shared mobile navigation disclosure');
assert(managementPillar.includes('<main id="main"') && managementPillar.includes('aria-label="Breadcrumb"') && managementPillar.includes('aria-labelledby="pillar-title"'), 'Restaurant management pillar uses a named main landmark and breadcrumb');
assert(/<summary\b/.test(managementPillar) && /<span aria-hidden="true"[^>]*>\+<\/span>/.test(managementPillar), 'Restaurant management FAQs use native disclosures with decorative controls hidden from assistive technology');
for (const image of [...managementPillar.matchAll(/<img\b[^>]*>/g)].map(match => match[0])) assert(/\balt=/.test(image) && /\bwidth=/.test(image) && /\bheight=/.test(image), 'Restaurant management screenshots have alternative text and dimensions');
assert(managementPillar.includes('RestaBee POS order entry · desktop') && managementPillar.includes('RestaBee Floor · desktop') && managementPillar.includes('RestaBee Kitchen Queue · desktop') && managementPillar.includes('Sample restaurant data'), 'Restaurant management pillar uses real product screens with a separate sample-data label');
const pillarMainMarkup = managementPillar.match(/<main\b[^>]*>[\s\S]*?<\/main>/)?.[0] || '';
assert((pillarMainMarkup.match(/fetchpriority="high"/g) || []).length === 1 && (pillarMainMarkup.match(/loading="lazy"/g) || []).length === 2, 'Only the hero screenshot loads eagerly; the two lower screenshots are lazy-loaded');

const multiOutlet = readFileSync('dist/features/multi-outlet-restaurant-management/index.html', 'utf8');
assert.equal((billing.match(/<h1[\s>]/g) || []).length, 1, 'Billing page has exactly one H1');
assert(billing.includes('<title>Restaurant Billing Software in India | RestaBee</title>'), 'Billing page title targets its primary feature and India modifier');
const billingTitle = billing.match(/<title>(.*?)<\/title>/)?.[1] || '';
const billingDescription = billing.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
assert(billingTitle.length <= 60 && billingDescription.length <= 160 && billingDescription.length > 0, 'Billing page title and description stay within editorial length limits');
assert(billing.includes('<link rel="canonical" href="https://restabee.com/features/restaurant-billing-software/"'), 'Billing page has a self-canonical');
assert(billing.includes('Configured tax profiles') && billing.includes('eligible unissued checks') && billing.includes('automatic reconciliation with banks'), 'Billing copy includes supported scope and payment boundary');
const billingJsonLd = billing.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
assert(billingJsonLd && billing.indexOf('application/ld+json') < billing.indexOf('</head>'), 'Billing page has in-head JSON-LD');
const billingSchema = JSON.parse(billingJsonLd);
assert.equal(billingSchema['@type'], 'WebPage', 'Billing route uses WebPage schema');
assert.equal(billingSchema.breadcrumb['@type'], 'BreadcrumbList', 'Billing route schema describes its visible breadcrumb');
for (const [label, html, canonical, phrase] of [
  ['Split billing', splitBilling, 'https://restabee.com/features/split-billing/', 'split bills'],
  ['Restaurant GST billing', restaurantGstBilling, 'https://restabee.com/features/restaurant-gst-billing/', 'restaurant gst billing software'],
]) {
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${label} page has exactly one H1`);
  assert(html.includes(`<link rel="canonical" href="${canonical}"`) && html.includes('<meta name="robots" content="index,follow"'), `${label} route is indexable and self-canonical`);
  const metaTitle = html.match(/<title>(.*?)<\/title>/)?.[1] || '';
  const metaDescription = html.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
  assert(metaTitle.length <= 65 && metaDescription.length >= 50 && metaDescription.length <= 170, `${label} metadata fits title and description limits`);
  const structuredText = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  assert(structuredText, `${label} page includes JSON-LD`);
  const structured = JSON.parse(structuredText);
  assert.equal(structured['@type'], 'WebPage', `${label} page uses WebPage schema`);
  assert.equal(structured.breadcrumb['@type'], 'BreadcrumbList', `${label} schema describes the visible breadcrumb`);
  assert(html.toLowerCase().includes(phrase), `${label} page includes its mapped primary phrase`);
  assert(html.includes('/pos-images/restabee-restaurant-pos-menu-desktop.webp') && html.includes('/pos-images/restabee-restaurant-pos-menu-tablet.webp') && html.includes('/pos-images/restabee-restaurant-pos-menu-mobile.webp') && html.includes('Sample restaurant data') && !html.includes('Illustrative product screen'), `${label} page uses responsive real product screenshots and labels sample data separately`);
  const productImage = [...html.matchAll(/<img\b[^>]*>/g)].map(match => match[0]).find(image => image.includes('/pos-images/restabee-restaurant-pos-menu-desktop.webp'));
  assert(productImage && /\balt="[^"]+"/.test(productImage) && /\bwidth="\d+"/.test(productImage) && /\bheight="\d+"/.test(productImage), `${label} screenshot has meaningful alt text and reserved dimensions`);
  assert(html.includes('aria-label="Breadcrumb"') && html.includes('<main id="main"') && html.includes('aria-labelledby='), `${label} page uses labelled landmarks and headings`);
}
assert(splitBilling.includes('separate guest checks') && splitBilling.includes('Cash plus UPI') && splitBilling.includes('/features/restaurant-billing-software/') && splitBilling.includes('/features/restaurant-gst-billing/'), 'Split billing page distinguishes item checks from mixed tenders and links related billing pages');
assert(restaurantGstBilling.includes('5% composition levy on aggregate turnover') && restaurantGstBilling.includes('Bill of supply') && restaurantGstBilling.includes('2.5% CGST') && restaurantGstBilling.includes('GSTIN') && restaurantGstBilling.includes('cbic-gst.gov.in'), 'GST page distinguishes composition and regular GST, includes invoice scope and official CBIC references');
assert((splitBilling.match(/<details\b/g) || []).length >= 7 && (restaurantGstBilling.match(/<details\b/g) || []).length >= 7, 'Both Phase 2B pages answer common workflow questions');
assert(splitBilling.includes('/features/restaurant-gst-billing/') && restaurantGstBilling.includes('/features/split-billing/'), 'Phase 2B pages cross-link their related billing workflows');
for (const image of [...billing.matchAll(/<img\b[^>]*>/g)].map(match => match[0])) assert(/\balt=/.test(image) && /\bwidth=/.test(image) && /\bheight=/.test(image), 'Billing page images have alt text and reserved dimensions');
const commonBlock = (html, tag) => html.match(new RegExp(`<${tag} class="site-${tag}"[\\s\\S]*?<\\/${tag}>`))?.[0]?.replaceAll(' aria-current="page"', '');
assert.equal(commonBlock(home, 'header'), commonBlock(managementPillar, 'header'), 'Restaurant management pillar shares the homepage header');
assert.equal(commonBlock(home, 'footer'), commonBlock(managementPillar, 'footer'), 'Restaurant management pillar shares the homepage footer');
assert.equal(commonBlock(home, 'header'), commonBlock(cafePos, 'header'), 'Cafe page shares the site header');
assert.equal(commonBlock(home, 'footer'), commonBlock(cafePos, 'footer'), 'Cafe page shares the site footer');
assert.equal(commonBlock(home, 'header'), commonBlock(qsrPos, 'header'), 'QSR POS page shares the site header');
assert.equal(commonBlock(home, 'footer'), commonBlock(qsrPos, 'footer'), 'QSR POS page shares the site footer');
assert.equal(commonBlock(home, 'header'), commonBlock(takeawayPos, 'header'), 'Takeaway POS page shares the site header');
assert.equal(commonBlock(home, 'footer'), commonBlock(takeawayPos, 'footer'), 'Takeaway POS page shares the site footer');
assert.equal(commonBlock(home, 'header'), commonBlock(cloudKitchenPos, 'header'), 'Cloud kitchen POS page shares the site header');
assert.equal(commonBlock(home, 'footer'), commonBlock(cloudKitchenPos, 'footer'), 'Cloud kitchen POS page shares the site footer');
assert.equal(commonBlock(home, 'header'), commonBlock(bakeryPos, 'header'), 'Bakery POS page shares the site header');
assert.equal(commonBlock(home, 'footer'), commonBlock(bakeryPos, 'footer'), 'Bakery POS page shares the site footer');
assert.equal(commonBlock(home, 'header'), commonBlock(tableManagement, 'header'), 'Table page shares the site header');
assert.equal(commonBlock(home, 'footer'), commonBlock(tableManagement, 'footer'), 'Table page shares the site footer');
assert.equal(commonBlock(home, 'header'), commonBlock(cashManagement, 'header'), 'Cash management page shares the site header');
assert.equal(commonBlock(home, 'footer'), commonBlock(cashManagement, 'footer'), 'Cash management page shares the site footer');
assert.equal(commonBlock(home, 'header'), commonBlock(salesReports, 'header'), 'Sales reports page shares the site header');
assert.equal(commonBlock(home, 'footer'), commonBlock(salesReports, 'footer'), 'Sales reports page shares the site footer');
assert.equal(commonBlock(home, 'header'), commonBlock(featuresIndex, 'header'), 'Features directory shares the route-oriented header');
assert.equal(commonBlock(home, 'footer'), commonBlock(featuresIndex, 'footer'), 'Features directory shares the site footer');
assert.equal(commonBlock(home, 'header'), commonBlock(contact, 'header'), 'Contact page shares the site header');
assert.equal(commonBlock(home, 'footer'), commonBlock(contact, 'footer'), 'Contact page shares the site footer');
assert.equal(commonBlock(home, 'header'), commonBlock(staffManagement, 'header'), 'Staff management shares the route-oriented header');
assert.equal(commonBlock(home, 'footer'), commonBlock(staffManagement, 'footer'), 'Staff management shares the site footer');
assert.equal(commonBlock(home, 'header'), commonBlock(about, 'header'), 'About page shares the route-oriented header');
assert.equal(commonBlock(home, 'footer'), commonBlock(about, 'footer'), 'About page shares the site footer');
assert.equal((home.match(/<nav class="footer-link-group/g) || []).length, 3, 'Shared footer has three link columns');
assert(home.includes('aria-label="Features links"') && home.includes('/features/'), 'Shared footer groups feature links under a Features column');
assert(home.includes('href="/features/restaurant-sales-reports/"'), 'Shared footer links to the restaurant sales reports page');
assert(home.includes('aria-label="Product links"') && home.includes('href="/restaurant-management-software/"'), 'Shared Product footer links to the restaurant management pillar');
assert(home.includes('href="/solutions/">Solutions by restaurant type</a>'), 'Product footer links to the Solutions directory');
const footerFeatures = commonBlock(home, 'footer')?.match(/<nav class="footer-link-group footer-feature-links"[\s\S]*?<\/nav>/)?.[0] || '';
const footerHelpful = commonBlock(home, 'footer')?.match(/<nav class="footer-link-group" aria-label="Helpful links"[\s\S]*?<\/nav>/)?.[0] || '';
assert(!footerFeatures.includes('/features/">Explore all features'), 'Features directory remains in the main navigation, not duplicated in the footer Features group');
assert(footerHelpful.includes('href="/contact/"') && footerHelpful.includes('href="/about/"') && footerHelpful.includes('Helpful links'), 'Helpful links footer column includes About and Contact');
assert(footerHelpful.includes('href="/privacy-policy/"'), 'Helpful links footer column includes the Privacy Policy');
assert(footerHelpful.includes('href="/blog/"'), 'Helpful links footer column includes Blog and guides');
assert(footerHelpful.includes('href="/solutions/">Solutions</a>'), 'Helpful links footer column includes Solutions');
assert(home.includes('href="/privacy-policy/"'), 'Homepage demo form links to the Privacy Policy');
assert(home.includes('© 2026 RestaBee, A Cloudemy Product'), 'Shared footer carries the Cloudemy product attribution');
assert(home.includes('tel:+918960915050') && home.includes('+91 8960915050') && !home.includes('90444 15050'), 'Homepage publishes only the updated phone number');
assert.equal((contact.match(/<h1[\s>]/g) || []).length, 1, 'Contact page has exactly one H1');
assert(contact.includes('<title>Contact RestaBee | Sales and Product Support</title>'), 'Contact page title names brand and intent');
const contactDescription = contact.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
assert(contactDescription.length >= 50 && contactDescription.length <= 170, 'Contact description meets SEO length limits');
assert(contact.includes('<link rel="canonical" href="https://restabee.com/contact/"') && contact.includes('<meta name="robots" content="index,follow"'), 'Contact page is indexable with a self-canonical');
const contactJsonLd = contact.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
assert(contactJsonLd, 'Contact page includes JSON-LD');
assert.equal(JSON.parse(contactJsonLd)['@type'], 'ContactPage', 'Contact page uses ContactPage schema');
assert(contact.includes('hello@restabee.com') && contact.includes('+91 8960915050') && contact.includes('Cloudemy Digital Technologies Pvt. Ltd.') && contact.includes('/#demo') && contact.includes('https://cloudemy.in/'), 'Contact page lists updated contact channels, company owner and demo route');
assert(contact.includes('/pos-images/restabee-restaurant-pos-menu-mobile.webp') && contact.includes('RestaBee POS menu · phone') && contact.includes('Sample restaurant data'), 'Contact page uses a real phone screenshot with separate product and sample-data labels');
for (const route of [home, contact]) {
  assert(route.includes('id="demo-form"') && route.includes('name="restaurant"') && route.includes('name="city"') && route.includes('name="phone"') && route.includes('name="outlets"') && route.includes('name="interest"'), 'Homepage and Contact share the complete demo form');
  assert(route.includes('/api/public/leads') && route.includes('INVALID_REQUEST') && route.includes('LIMIT_EXCEEDED') && route.includes('WORKFLOW_NOT_READY'), 'Homepage and Contact share the same lead API feedback flow');
}
for (const image of [...contact.matchAll(/<img\b[^>]*>/g)].map(match => match[0])) assert(/\balt=/.test(image) && /\bwidth=/.test(image) && /\bheight=/.test(image), 'Contact page images have alt text and reserved dimensions');
const mainNavigation = home.match(/<nav class="desktop-nav"[\s\S]*?<\/nav>/)?.[0] || '';
assert.equal((mainNavigation.match(/<a\b/g) || []).length, 7, 'Main navigation lists Home, Features, Solutions, Pricing, Contact, Blog and About');
assert(/<a href="\/" aria-current="page">Home<\/a>/.test(mainNavigation) && !mainNavigation.includes('POS overview'), 'Main navigation labels the homepage Home');
assert(mainNavigation.includes('href="/solutions/">Solutions</a>'), 'Solutions appears in the desktop main navigation');
assert.equal(commonBlock(home, 'header'), commonBlock(solutionsIndex, 'header'), 'Solutions directory shares the site header');
assert.equal(commonBlock(home, 'footer'), commonBlock(solutionsIndex, 'footer'), 'Solutions directory shares the site footer');
assert(mainNavigation.includes('href="/contact/"') && contact.includes('aria-current="page"'), 'Contact appears in the main navigation and has the current-page state');
assert(mainNavigation.includes('href="/blog/"'), 'Blog appears in the desktop main navigation');
assert(mainNavigation.includes('href="/about/">About</a>'), 'About appears in the desktop main navigation');
const mobileNavigation = home.match(/<nav aria-label="Mobile navigation"[\s\S]*?<\/nav>/)?.[0] || '';
assert(/<a href="\/" aria-current="page">Home<\/a>/.test(mobileNavigation) && mobileNavigation.includes('href="/about/">About</a>'), 'Mobile navigation labels Home and links About');
assert(about.includes('href="/about/"') && about.includes('aria-current="page"'), 'About appears in the main navigation and has its current-page state');
assert.equal((privacy.match(/<h1[\s>]/g) || []).length, 1, 'Privacy Policy has exactly one H1');
assert(privacy.includes('<link rel="canonical" href="https://restabee.com/privacy-policy/"') && privacy.includes('<meta name="robots" content="index,follow"'), 'Privacy Policy has an indexable self-canonical');
const privacyTitle = privacy.match(/<title>(.*?)<\/title>/)?.[1] || '';
const privacyDescription = privacy.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
assert(privacyTitle.length <= 65 && privacyDescription.length >= 50 && privacyDescription.length <= 170, 'Privacy Policy title and description meet the configured length limits');
const privacySchemaText = privacy.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
assert(privacySchemaText && JSON.parse(privacySchemaText)['@type'] === 'WebPage' && JSON.parse(privacySchemaText).breadcrumb['@type'] === 'BreadcrumbList', 'Privacy Policy structured data describes a WebPage and visible breadcrumb');
assert(privacy.includes('12 months') && privacy.includes('3 months after the subscription expires') && privacy.includes('hello@restabee.com') && privacy.includes('Cloudemy Digital Technologies Pvt. Ltd.'), 'Privacy Policy reflects owner-provided contact, entity and retention terms');
assert(privacy.includes('processing locations have not yet been verified') && home.includes('href="/privacy-policy/">Privacy Policy</a>'), 'Privacy Policy discloses unresolved provider locations and is linked from the shared form');
assert.equal(commonBlock(home, 'footer'), commonBlock(privacy, 'footer'), 'Privacy Policy shares the site footer');
assert(!privacy.includes('90444 15050') && !contact.includes('90444 15050') && contact.includes('href="https://cloudemy.in/"'), 'Public Contact and Privacy pages use updated contact/company information');
assert.equal(commonBlock(home, 'header'), commonBlock(billing, 'header'), 'Homepage and feature page share the same route-oriented header');
assert.equal(commonBlock(home, 'footer'), commonBlock(billing, 'footer'), 'Homepage and feature page share the same footer');
assert.equal(commonBlock(home, 'header'), commonBlock(pricing, 'header'), 'Pricing page shares the route-oriented header');
assert.equal(commonBlock(home, 'footer'), commonBlock(pricing, 'footer'), 'Pricing page shares the site footer');
assert.equal(commonBlock(home, 'header'), commonBlock(kitchen, 'header'), 'Kitchen display page shares the route-oriented header');
assert.equal(commonBlock(home, 'footer'), commonBlock(kitchen, 'footer'), 'Kitchen display page shares the site footer');
assert.equal(commonBlock(home, 'header'), commonBlock(kot, 'header'), 'KOT page shares the route-oriented header');
assert.equal(commonBlock(home, 'footer'), commonBlock(kot, 'footer'), 'KOT page shares the site footer');
assert.equal((menu.match(/<h1[\s>]/g) || []).length, 1, 'Menu management page has exactly one H1');
assert(menu.includes('<title>Restaurant Menu Management Software | RestaBee</title>'), 'Menu page title targets the primary keyword');
const menuDescription = menu.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
assert(menuDescription.length >= 50 && menuDescription.length <= 170, 'Menu page meta description meets SEO length limits');
assert(menu.includes('<link rel="canonical" href="https://restabee.com/features/restaurant-menu-management/"') && menu.includes('<meta name="robots" content="index,follow"'), 'Menu page has self-canonical and is indexable');
assert.equal((menu.match(/<details\b/g) || []).length, 11, 'Menu page includes ten FAQs and shared mobile navigation disclosure');
for (const image of [...menu.matchAll(/<img\b[^>]*>/g)].map(match => match[0])) assert(/\balt=/.test(image) && /\bwidth=/.test(image) && /\bheight=/.test(image), 'Menu page images have alt text and reserved dimensions');
assert(menu.includes('/pos-images/restabee-restaurant-pos-central-menu-desktop.webp') && menu.includes('/pos-images/restabee-restaurant-pos-central-menu-mobile.webp') && menu.includes('/pos-images/restabee-restaurant-pos-menu-tablet.webp') && menu.includes('/pos-images/restabee-restaurant-pos-menu-mobile.webp'), 'Menu page maps the matching uncropped central catalog and POS menu captures');
assert(menu.includes('/pos-images/restabee-restaurant-pos-menu-with-photos-desktop.webp') && menu.includes('/pos-images/restabee-restaurant-pos-menu-with-photos-mobile.webp') && menu.includes('With dish photos') && menu.includes('Without dish photos'), 'Menu page shows both user-selectable POS menu display variants');
assert(menu.includes('RestaBee Central Menu') && menu.includes('RestaBee POS menu') && menu.includes('Sample catalog data') && menu.includes('Sample restaurant data') && !menu.includes('Illustrative product screen'), 'Menu page identifies product screens and separately identifies sample data');
const menuLower = menu.toLowerCase();
assert(menuLower.includes('central menu') && menuLower.includes('independent outlet menu') && menuLower.includes('local customizations') && menu.includes('Review the release'), 'Menu page covers central publication and outlet menu modes');
const menuJsonLd = menu.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
assert(menuJsonLd && menu.indexOf('application/ld+json') < menu.indexOf('</head>'), 'Menu page has in-head structured data');
const menuSchema = JSON.parse(menuJsonLd);
assert.equal(menuSchema['@type'], 'WebPage', 'Menu page uses WebPage schema');
assert.equal(menuSchema.breadcrumb['@type'], 'BreadcrumbList', 'Menu schema describes its visible breadcrumb');
assert(menu.includes('/features/kot-management/') && menu.includes('/features/multi-outlet-restaurant-management/') && menu.includes('/pricing/') && menu.includes('/#demo'), 'Menu page links to related built pages and demo enquiry');
assert(menuSource.includes('.menu-control-copy h2+p:not(.menu-kicker){margin-top:18px}') && menuSource.includes('.menu-screen-pos{margin-top:clamp(40px,4vw,56px)') && menuSource.includes('.menu-screen-pos{margin-top:28px'), 'Menu product section separates its heading, POS frame and mobile frame');
assert.equal((multiOutlet.match(/<h1[\s>]/g) || []).length, 1, 'Multi-outlet page has exactly one H1');
assert(multiOutlet.includes('<title>Multi Outlet Restaurant POS | RestaBee</title>'), 'Multi-outlet page targets the workbook primary keyword');
assert(multiOutlet.includes('<link rel="canonical" href="https://restabee.com/features/multi-outlet-restaurant-management/"') && multiOutlet.includes('<meta name="robots" content="index,follow"'), 'Multi-outlet page has self-canonical and is indexable');
assert(multiOutlet.includes('WebPage') && multiOutlet.includes('BreadcrumbList') && multiOutlet.includes('multi-outlet-restaurant-management/'), 'Multi-outlet page includes page and breadcrumb schema');
const multiOutletLower = multiOutlet.toLowerCase();
assert(multiOutlet.includes('RestaBee Central Menu') && multiOutlet.includes('RestaBee Reports') && multiOutletLower.includes('sample catalog data') && multiOutletLower.includes('sample outlet report'), 'Multi-outlet page labels real screenshots and sample data');
assert(multiOutletLower.includes('permissions') && multiOutletLower.includes('independent menu') && multiOutletLower.includes('confirmed collections') && multiOutlet.includes('/features/restaurant-menu-management/') && multiOutlet.includes('/pricing/') && multiOutlet.includes('/#demo'), 'Multi-outlet page covers outlet boundaries and related routes');
assert(multiOutlet.includes('aria-label="Breadcrumb"') && multiOutlet.includes('aria-labelledby="outlet-title"') && multiOutlet.includes('<main id="main"'), 'Multi-outlet page renders semantic navigation and a labelled main landmark');
assert(multiOutlet.includes('srcset="/pos-images/restabee-restaurant-pos-central-menu-mobile.webp"') && multiOutlet.includes('restabee-pos-reports-mobile.webp'), 'Multi-outlet page maps the correct mobile product captures');
for (const image of [...multiOutlet.matchAll(/<img\b[^>]*>/g)].map(match => match[0])) {
  assert(/\balt=/.test(image) && /\bwidth=/.test(image) && /\bheight=/.test(image), 'Multi-outlet product screenshots have descriptive alternatives and reserved dimensions');
}
assert(readFileSync('dist/pos-images/restabee-restaurant-pos-central-menu-desktop.webp').length > 1000 && readFileSync('dist/pos-images/restabee-pos-reports-mobile.webp').length > 1000, 'Multi-outlet page screenshot assets publish');
assert.equal(commonBlock(home, 'header'), commonBlock(menu, 'header'), 'Menu page shares the route-oriented header');
assert.equal(commonBlock(home, 'footer'), commonBlock(menu, 'footer'), 'Menu page shares the site footer');
assert(billing.includes('/pos-images/restabee-restaurant-pos-menu-desktop.webp') && billing.includes('/pos-images/restabee-restaurant-pos-menu-tablet.webp') && billing.includes('/pos-images/restabee-restaurant-pos-menu-mobile.webp'), 'Billing page uses the matching desktop, tablet and phone order-entry screens');
assert(billing.includes('RestaBee POS order entry') && billing.includes('Sample restaurant data') && !billing.includes('Illustrative product screen'), 'Billing page identifies the real POS screenshot and marks sample data separately');
assert(billing.includes('billing-order') && billing.includes('billing-services') && billing.includes('billing-corrections') && billing.includes('billing-faq'), 'Billing page covers order entry, service types, correction workflow and billing FAQs');
assert((billing.match(/<details\b/g) || []).length >= 7, 'Billing page answers common billing and collection questions');
const pricingContent = JSON.parse(readFileSync('src/content/pages/pricing.json', 'utf8'));
const expectedCorePrice = pricingContent.pricingOptions.coreAnnualPrice;
const expectedCorePriceLabel = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(expectedCorePrice);
const expectedPricingTitle = pricingContent.seo.title;
const expectedPricingDescription = pricingContent.seo.description;
assert.equal((pricing.match(/<h1[\s>]/g) || []).length, 1, 'Pricing page has exactly one H1');
assert(pricing.includes(`<title>${expectedPricingTitle}</title>`), 'Pricing title reflects the CMS-managed pricing page title');
const pricingTitle = pricing.match(/<title>(.*?)<\/title>/)?.[1] || '';
const pricingDescription = pricing.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
assert(pricingTitle.length <= 65 && pricingDescription.length >= 50 && pricingDescription.length <= 170, 'Pricing title and description meet configured SEO limits');
assert.equal(pricingDescription, expectedPricingDescription, 'Pricing meta description is CMS-managed');
assert(pricing.includes('<link rel="canonical" href="https://restabee.com/pricing/"') && pricing.includes('<meta name="robots" content="index,follow"'), 'Pricing page has a self-canonical and is indexable');
assert(pricing.includes('restaurant POS software price') && pricing.includes(expectedCorePriceLabel) && pricing.includes('Core') && pricing.includes('Table QR ordering') && pricing.includes('Kitchen Display System') && pricing.includes('Basic inventory management'), 'Pricing page publishes CMS-managed Core price, included scope and paid add-ons');
assert(!pricing.includes('{{corePrice}}'), 'Pricing page renders every CMS price token before publication');
assert(pricing.includes('10:00 am to 10:00 pm IST') && pricing.includes('Web') && pricing.includes('Android') && pricing.includes('iOS') && pricing.includes('Mac') && pricing.includes('Windows'), 'Pricing page lists supported platforms and support hours');
assert.equal((pricing.match(/https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.restabee\.pos/g) || []).length, 1, 'Pricing page includes one Play Store badge in the supported-devices section');
assert.equal(countWebBadgeLinks(pricing), 1, 'Pricing page includes one web app badge in the supported-devices section');
assert(pricing.includes('aria-label="Get the RestaBee POS app on Google Play (opens in a new tab)"') && pricing.includes('/images/google-play-badge-en.png'), 'Pricing Play Store badge has an accessible name and the official badge artwork');
assert(pricing.includes('aria-label="Open the RestaBee web app (opens in a new tab)"') && pricing.includes('Available as a') && pricing.includes('Web App'), 'Pricing web app badge has an accessible name and reference-matched label');
assert(pricing.includes('Sample restaurant data') && pricing.includes('/pos-images/restabee-restaurant-pos-menu-desktop.webp'), 'Pricing page identifies the genuine POS screenshot and sample records');
assert.equal((pricing.match(/<details\b/g) || []).length, 10, 'Pricing page includes nine FAQs and shared mobile navigation disclosure');
const pricingJsonLd = pricing.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
assert(pricingJsonLd && pricing.indexOf('application/ld+json') < pricing.indexOf('</head>'), 'Pricing page has in-head structured data');
const pricingSchema = JSON.parse(pricingJsonLd);
assert.equal(pricingSchema['@type'], 'WebPage', 'Pricing route uses WebPage schema');
assert.equal(pricingSchema.breadcrumb['@type'], 'BreadcrumbList', 'Pricing schema describes its visible breadcrumb');
assert.equal(pricingSchema.mainEntity['@type'], 'Service', 'Pricing page identifies the Core subscription as a service');
assert.equal(pricingSchema.mainEntity.offers['@type'], 'Offer', 'Core subscription has an Offer entity');
assert.equal(pricingSchema.mainEntity.offers.price, pricingContent.pricingOptions.coreUsdAnnualPrice, 'Structured offer price matches the default USD Core launch price');
assert.equal(pricingSchema.mainEntity.offers.priceCurrency, 'USD', 'Structured offer uses the default USD currency code');
const usdFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const inrFormat = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
for (const page of [home, pricing]) {
  const unscopedMarkup = page.replace(/ data-astro-cid-[\w-]+/g, '');
  assert(unscopedMarkup.includes('data-market="international" class="launch-offer"') && unscopedMarkup.includes('data-market="india" class="launch-offer" hidden'), 'Both routes show USD by default and hide INR until detection');
  assert.equal(unscopedMarkup.split(pricingContent.pricingOptions.coreLaunchOfferNote).length - 1, 2, 'Each market renders the CMS-managed launch offer note');
  assert(!page.includes('Pricing market'), 'Market detection requires no currency dropdown');
  assert(unscopedMarkup.includes(`<strong>${expectedCorePriceLabel}</strong>`), 'Both routes render the CMS-managed INR launch price');
  assert(page.includes(pricingContent.pricingOptions.coreLaunchOfferLabel) && unscopedMarkup.includes(`<s>${inrFormat.format(pricingContent.pricingOptions.coreInrRegularAnnualPrice)}</s>`), 'Both routes render the regular INR price and offer label');
  assert(unscopedMarkup.includes(`<strong>${usdFormat.format(pricingContent.pricingOptions.coreUsdAnnualPrice)}</strong>`), 'Both routes render the CMS-managed annual USD launch price');
  assert(unscopedMarkup.includes(`<s>${usdFormat.format(pricingContent.pricingOptions.coreUsdRegularAnnualPrice)}</s>`), 'Both routes strike through the regular USD price');
}
assert(pricing.includes('<main id="main"') && pricing.includes('aria-label="Breadcrumb"'), 'Pricing page has labelled landmarks');
assert.equal((kitchen.match(/<h1[\s>]/g) || []).length, 1, 'Kitchen display page has exactly one H1');
assert(kitchen.includes('<title>Kitchen Display System for Restaurants | RestaBee</title>'), 'Kitchen display title targets the workbook primary query');
const kitchenDescription = kitchen.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
assert(kitchenDescription.length >= 50 && kitchenDescription.length <= 170, 'Kitchen display meta description meets SEO length limits');
assert(kitchen.includes('<link rel="canonical" href="https://restabee.com/features/kitchen-display-system/"') && kitchen.includes('<meta name="robots" content="index,follow"'), 'Kitchen display page has self-canonical and is indexable');
assert.equal((kitchen.match(/<details\b/g) || []).length, 7, 'Kitchen display page includes six FAQs and shared mobile navigation disclosure');
for (const image of [...kitchen.matchAll(/<img\b[^>]*>/g)].map(match => match[0])) assert(/\balt=/.test(image) && /\bwidth=/.test(image) && /\bheight=/.test(image), 'Kitchen page images have alt text and reserved dimensions');
assert(kitchen.includes('/pos-images/restabee-restaurant-pos-kitchen-display-desktop.webp') && kitchen.includes('/pos-images/restabee-restaurant-pos-kitchen-display-mobile.webp'), 'Kitchen page maps uncropped desktop and phone captures to matching widths');
assert(kitchen.includes('RestaBee Kitchen Queue') && kitchen.includes('Sample restaurant data') && !kitchen.includes('Illustrative product screen'), 'Kitchen page labels the real interface and identifies sample data separately');
const kitchenJsonLd = kitchen.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
assert(kitchenJsonLd && kitchen.indexOf('application/ld+json') < kitchen.indexOf('</head>'), 'Kitchen page has in-head structured data');
const kitchenSchema = JSON.parse(kitchenJsonLd);
assert.equal(kitchenSchema['@type'], 'WebPage', 'Kitchen page uses WebPage schema');
assert.equal(kitchenSchema.breadcrumb['@type'], 'BreadcrumbList', 'Kitchen page schema describes its visible breadcrumb');
assert.equal((kot.match(/<h1[\s>]/g) || []).length, 1, 'KOT page has exactly one H1');
assert(kot.includes('<title>Kitchen Order Ticket System for Restaurants | RestaBee</title>'), 'KOT title targets the workbook primary query');
const kotDescription = kot.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
assert(kotDescription.length >= 50 && kotDescription.length <= 170, 'KOT meta description meets SEO length limits');
assert(kot.includes('<link rel="canonical" href="https://restabee.com/features/kot-management/"') && kot.includes('<meta name="robots" content="index,follow"'), 'KOT page has self-canonical and is indexable');
assert.equal((kot.match(/<details\b/g) || []).length, 8, 'KOT page includes seven FAQs and shared mobile navigation disclosure');
for (const image of [...kot.matchAll(/<img\b[^>]*>/g)].map(match => match[0])) assert(/\balt=/.test(image) && /\bwidth=/.test(image) && /\bheight=/.test(image), 'KOT page images have alt text and reserved dimensions');
assert(kot.includes('/pos-images/restabee-restaurant-pos-kitchen-display-desktop.webp') && kot.includes('/pos-images/restabee-restaurant-pos-kitchen-display-mobile.webp'), 'KOT page maps real desktop and mobile kitchen screenshots to matching widths');
assert(kot.includes('RestaBee Kitchen Queue') && kot.includes('Sample restaurant data') && kot.includes('KOT-000057') && kot.includes('Table T3') && !kot.includes('Illustrative product screen'), 'KOT page labels the real product capture and its sample data');
assert(!kot.includes('Sample ticket shown') && !kot.includes('Sample ticket: Paneer Tikka'), 'KOT page omits the removed sample-ticket caption');
assert(!kot.includes('₹') && kot.includes('without menu prices'), 'KOT page keeps ticket details separate from customer pricing');
const kotJsonLd = kot.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
assert(kotJsonLd && kot.indexOf('application/ld+json') < kot.indexOf('</head>'), 'KOT page has in-head structured data');
const kotSchema = JSON.parse(kotJsonLd);
assert.equal(kotSchema['@type'], 'WebPage', 'KOT page uses WebPage schema');
assert.equal(kotSchema.breadcrumb['@type'], 'BreadcrumbList', 'KOT schema describes its visible breadcrumb');
assert(kot.includes('/features/kitchen-display-system/') && kot.includes('/features/restaurant-billing-software/') && kot.includes('/#demo'), 'KOT page links to related product pages and demo enquiry');
assert(kitchen.includes('/features/kot-management/'), 'Kitchen display page links to KOT management');

const blogIndex = readFileSync('dist/blog/index.html', 'utf8');
for (const { slug } of publishedBlogEntries) {
  const path = `/blog/${slug}/`;
  assert(blogIndex.includes(`href="${path}"`), `Blog index links to ${path}`);
  assert(files.includes(`dist${path}index.html`), `Build emits ${path}`);
}

const blogIndexTemplate = readFileSync('src/pages/blog/index.astro', 'utf8');
assert(blogIndexTemplate.includes("getCollection('blog')") && !blogIndexTemplate.includes('publish !== false'), 'Blog listing includes every blog collection entry without a publication exception');
assert.equal((blogIndex.match(/<h1[\s>]/g) || []).length, 1, 'Blog index page has exactly one H1');
assert(blogIndex.includes('<title>Restaurant Management &amp; POS Guides | RestaBee Blog</title>') || blogIndex.includes('<title>Restaurant Management & POS Guides | RestaBee Blog</title>'), 'Blog index has primary SEO title');
assert(blogIndex.includes('<link rel="canonical" href="https://restabee.com/blog/"'), 'Blog index has self-canonical');
assert(blogIndex.includes('CollectionPage') && blogIndex.includes('BreadcrumbList'), 'Blog index includes CollectionPage structured data');
assert(blogIndex.includes('href="/blog/what-is-kot-in-restaurant/"') && blogIndex.includes('href="/blog/restaurant-pos-buying-checklist/"') && blogIndex.includes('href="/blog/restaurant-pos-cost-india/"') && blogIndex.includes('href="/blog/what-is-restaurant-pos/"') && blogIndex.includes('href="/blog/best-restaurant-pos-software-india/"') && blogIndex.includes('href="/blog/kot-vs-kds/"') && blogIndex.includes('href="/blog/restaurant-gst-bill-format/"') && blogIndex.includes('href="/blog/how-to-switch-restaurant-pos/"') && blogIndex.includes('href="/blog/restaurant-menu-management-guide/"') && blogIndex.includes('href="/blog/free-vs-paid-restaurant-billing-software/"') && blogIndex.includes('href="/blog/qr-table-ordering-guide/"') && blogIndex.includes('href="/blog/petpooja-alternative/"') && blogIndex.includes('href="/blog/restaurant-staff-shift-management-guide/"') && blogIndex.includes('href="/blog/restaurant-opening-closing-checklist/"') && blogIndex.includes('href="/blog/restaurant-inventory-management-guide/"') && blogIndex.includes('href="/blog/restaurant-daily-sales-report-template/"') && blogIndex.includes('href="/blog/restaurant-pos-hardware-checklist/"') && blogIndex.includes('href="/blog/restaurant-food-waste-log-template/"'), 'Blog index links to every current guide');
const blogCollectionCount = readdirSync('src/content/blog').filter(file => file.endsWith('.json')).length;
assert.equal((blogIndex.match(/class="article-card"/g) || []).length, blogCollectionCount, 'Blog index renders one card for every blog collection entry');
assert(blogIndex.includes(`${blogCollectionCount} guides published`), 'Blog index count matches the rendered article cards');
assert(blogIndex.includes('<a href="/blog/" aria-current="page">Blog</a>'), 'Blog index marks Blog as the current navigation page');

const foodCostRoute = '/blog/food-cost-calculator/';
const foodCostPage = readFileSync('dist/blog/food-cost-calculator/index.html', 'utf8');
assert.equal((foodCostPage.match(/<h1[\s>]/g) || []).length, 1, 'Food cost calculator has exactly one H1');
assert(foodCostPage.includes(`<link rel="canonical" href="https://restabee.com${foodCostRoute}"`) && foodCostPage.includes('<meta name="robots" content="index,follow"'), 'Food cost calculator is indexable with a self-canonical');
assert(foodCostPage.includes('BlogPosting') && foodCostPage.includes('BreadcrumbList'), 'Food cost calculator uses the shared article schema');
assert(foodCostPage.includes('data-recipe-tool') && foodCostPage.includes('data-ingredient-template') && foodCostPage.indexOf('data-recipe-tool') < foodCostPage.indexOf('data-food-cost'), 'Recipe calculator leads and the period calculator follows');
assert(foodCostPage.includes('role="status"') && foodCostPage.includes('<noscript>'), 'Food cost calculators have a results region and manual fallback');
assert(blogIndex.includes(`href="${foodCostRoute}"`), 'Blog index links to the food cost calculator');
assert(readFileSync('dist/blog/restaurant-menu-management-guide/index.html', 'utf8').includes(`href="${foodCostRoute}"`), 'Menu management guide links to the food cost calculator');

const kotArticle = readFileSync('dist/blog/what-is-kot-in-restaurant/index.html', 'utf8');
assert.equal((kotArticle.match(/<h1[\s>]/g) || []).length, 1, 'KOT article has exactly one H1');
assert(kotArticle.includes('<title>What is a KOT in a Restaurant? Meaning &amp; Format | RestaBee</title>') || kotArticle.includes('<title>What is a KOT in a Restaurant? Meaning & Format | RestaBee</title>'), 'KOT article has primary SEO title');
assert(kotArticle.includes('<link rel="canonical" href="https://restabee.com/blog/what-is-kot-in-restaurant/"'), 'KOT article has self-canonical');
assert(kotArticle.includes('BlogPosting') && kotArticle.includes('BreadcrumbList'), 'KOT article includes BlogPosting structured data');
assert(kotArticle.includes('href="/features/kot-management/"') && kotArticle.includes('href="/features/kitchen-display-system/"'), 'KOT article cross-links to commercial features');
assert(kotArticle.includes('<a href="/blog/" aria-current="page">Blog</a>'), 'KOT article marks Blog as the current navigation section');

const checklistArticle = readFileSync('dist/blog/restaurant-pos-buying-checklist/index.html', 'utf8');
assert.equal((checklistArticle.match(/<h1[\s>]/g) || []).length, 1, 'Checklist article has exactly one H1');
assert(checklistArticle.includes('BlogPosting') && checklistArticle.includes('BreadcrumbList'), 'Checklist article includes BlogPosting schema');
assert(checklistArticle.includes('href="/pricing/"') && checklistArticle.includes('href="/features/restaurant-billing-software/"'), 'Checklist article links to pricing and billing');

const costArticle = readFileSync('dist/blog/restaurant-pos-cost-india/index.html', 'utf8');
assert.equal((costArticle.match(/<h1[\s>]/g) || []).length, 1, 'Cost article has exactly one H1');
assert(costArticle.includes('BlogPosting') && costArticle.includes('BreadcrumbList'), 'Cost article includes BlogPosting schema');
assert(costArticle.includes('Three-year Core calculation at the published starting price checked 25 November 2026'), 'Cost article dates its updated Core calculation');
const posExplainer = readFileSync('dist/blog/what-is-restaurant-pos/index.html', 'utf8');
const vendorComparison = readFileSync('dist/blog/best-restaurant-pos-software-india/index.html', 'utf8');
const kotVsKds = readFileSync('dist/blog/kot-vs-kds/index.html', 'utf8');
const gstBillGuide = readFileSync('dist/blog/restaurant-gst-bill-format/index.html', 'utf8');
const posMigrationGuide = readFileSync('dist/blog/how-to-switch-restaurant-pos/index.html', 'utf8');
const menuManagementGuide = readFileSync('dist/blog/restaurant-menu-management-guide/index.html', 'utf8');
for (const [name, page, route, minimumSources] of [
  ['POS explainer', posExplainer, 'what-is-restaurant-pos', 4],
  ['POS comparison', vendorComparison, 'best-restaurant-pos-software-india', 5],
  ['KOT versus KDS', kotVsKds, 'kot-vs-kds', 5],
  ['Restaurant GST bill format', gstBillGuide, 'restaurant-gst-bill-format', 5],
  ['Restaurant POS migration', posMigrationGuide, 'how-to-switch-restaurant-pos', 3],
  ['Restaurant menu management guide', menuManagementGuide, 'restaurant-menu-management-guide', 3],
]) {
  assert.equal((page.match(/<h1[\s>]/g) || []).length, 1, `${name} has one H1`);
  assert(page.includes(`<link rel="canonical" href="https://restabee.com/blog/${route}/"`) && page.includes('name="robots" content="index,follow"'), `${name} has an indexable self-canonical`);
  assert(page.includes('BlogPosting') && page.includes('BreadcrumbList'), `${name} has BlogPosting and breadcrumb schema`);
  const articleTitle = page.match(/<title>(.*?)<\/title>/)?.[1] || '';
  const articleDescription = page.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
  assert(articleTitle.length >= 20 && articleTitle.length <= 75 && articleDescription.length >= 50 && articleDescription.length <= 170, `${name} title and description meet site metadata limits`);
  const articleJsonLd = page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  const parsedArticleSchema = JSON.parse(articleJsonLd || 'null');
  assert.equal(parsedArticleSchema?.['@type'], 'BlogPosting', `${name} structured data parses as BlogPosting`);
  assert.equal(parsedArticleSchema?.url, `https://restabee.com/blog/${route}/`, `${name} BlogPosting URL matches the visible canonical`);
  assert((page.match(/class="source-note"/g) || []).length >= 3, `${name} cites sources beside researched sections`);
  assert((page.match(/class="article-sources"/g) || []).length === 1 && (page.match(/target="_blank" rel="noopener noreferrer"/g) || []).length >= minimumSources, `${name} lists its linked research sources accessibly`);
}
assert(vendorComparison.includes('checked on 29 November 2026') && vendorComparison.includes('Petpooja') && vendorComparison.includes('Restroworks') && vendorComparison.includes('GoFrugal') && vendorComparison.includes('SlickPOS'), 'Vendor comparison dates its research and includes named providers');
assert(posExplainer.includes('POS stands for point of sale') && posExplainer.includes('href="/features/restaurant-billing-software/"'), 'POS explainer defines the acronym and links to relevant product detail');
assert(kotVsKds.includes('href="/features/kitchen-display-system/"') && kotVsKds.includes('href="/features/kot-management/"') && kotVsKds.includes('Fallback planning'), 'KOT vs KDS guide covers equipment/fallback and links to product detail');
assert(kotArticle.includes('href="/blog/kot-vs-kds/"') && !kotArticle.includes('Comparison: Thermal Paper KOT vs Kitchen Display System'), 'KOT guide links to the dedicated comparison without duplicating its comparison table');
assert(gstBillGuide.includes('href="/features/restaurant-gst-billing/"') && gstBillGuide.includes('CBIC: GST Rates for Goods and Services') && gstBillGuide.includes('FSSAI: Licence or Registration Number on Bills'), 'Restaurant GST bill guide cites official rules and links to related billing features');
assert(posMigrationGuide.includes('href="/features/restaurant-order-management/"') && posMigrationGuide.includes('launch checklist'), 'POS migration guide includes operational cutover checks and links to order management');
assert(menuManagementGuide.includes('href="/features/restaurant-menu-management/"') && menuManagementGuide.includes('href="/features/multi-outlet-restaurant-management/"'), 'Menu guide links to menu and multi-outlet product detail');
const freeVsPaidGuide = readFileSync('dist/blog/free-vs-paid-restaurant-billing-software/index.html', 'utf8');
const petpoojaAlternativeGuide = readFileSync('dist/blog/petpooja-alternative/index.html', 'utf8');
const qrTableOrderingGuide = readFileSync('dist/blog/qr-table-ordering-guide/index.html', 'utf8');
const staffShiftGuide = readFileSync('dist/blog/restaurant-staff-shift-management-guide/index.html', 'utf8');
const openingClosingChecklist = readFileSync('dist/blog/restaurant-opening-closing-checklist/index.html', 'utf8');
for (const [name, page, route, minimumSources] of [
  ['Free versus paid restaurant billing software', freeVsPaidGuide, 'free-vs-paid-restaurant-billing-software', 3],
  ['QR code restaurant menu guide', qrTableOrderingGuide, 'qr-table-ordering-guide', 2],
  ['Petpooja alternative guide', petpoojaAlternativeGuide, 'petpooja-alternative', 7],
  ['Restaurant opening and closing checklist', openingClosingChecklist, 'restaurant-opening-closing-checklist', 2],
]) {
  assert.equal((page.match(/<h1[\s>]/g) || []).length, 1, `${name} has one H1`);
  assert(page.includes(`<link rel="canonical" href="https://restabee.com/blog/${route}/"`) && page.includes('name="robots" content="index,follow"'), `${name} has an indexable self-canonical`);
  assert(page.includes('BlogPosting') && page.includes('BreadcrumbList'), `${name} has BlogPosting and breadcrumb schema`);
  const articleTitle = page.match(/<title>(.*?)<\/title>/)?.[1] || '';
  const articleDescription = page.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
  assert(articleTitle.length >= 20 && articleTitle.length <= 75 && articleDescription.length >= 50 && articleDescription.length <= 170, `${name} title and description meet site metadata limits`);
  assert((page.match(/class="source-note"/g) || []).length >= 2, `${name} cites its research beside relevant sections`);
  assert((page.match(/class="article-sources"/g) || []).length === 1 && (page.match(/target="_blank" rel="noopener noreferrer"/g) || []).length >= minimumSources, `${name} lists linked sources accessibly`);
}
assert(freeVsPaidGuide.includes('up to ₹12 lakh') && freeVsPaidGuide.includes('href="/pricing/"') && freeVsPaidGuide.includes('href="/features/restaurant-billing-software/"'), 'Free-plan guide uses the verified Zoho offer and relevant RestaBee links');
assert(qrTableOrderingGuide.includes('WCAG 2.2') && qrTableOrderingGuide.includes('href="/blog/restaurant-pos-buying-checklist/"') && qrTableOrderingGuide.includes('staff review'), 'QR guide covers accessibility, operator checklist and staff handoff');
assert(petpoojaAlternativeGuide.includes('name="robots" content="index,follow"') && petpoojaAlternativeGuide.includes('application/ld+json') && petpoojaAlternativeGuide.includes('This comparison reports published details'), 'Petpooja article is a normal indexable source-led guide');
assert(blogIndex.includes('href="/blog/petpooja-alternative/"') && sitemap.includes('https://restabee.com/blog/petpooja-alternative/'), 'Petpooja guide appears in the blog listing and sitemap');
assert(!petpoojaAlternativeGuide.includes('working draft') && !petpoojaAlternativeGuide.includes('hands-on Petpooja product review'), 'Petpooja article has no internal draft status copy');
assert.equal((staffShiftGuide.match(/<h1[\s>]/g) || []).length, 1, 'Restaurant staff shift guide has one H1');
assert(staffShiftGuide.includes('<link rel="canonical" href="https://restabee.com/blog/restaurant-staff-shift-management-guide/"') && staffShiftGuide.includes('name="robots" content="index,follow"'), 'Restaurant staff shift guide is indexable and self-canonical');
assert(staffShiftGuide.includes('BlogPosting') && staffShiftGuide.includes('BreadcrumbList') && staffShiftGuide.includes('restaurant staff management software'), 'Restaurant staff shift guide includes article schema and its editorial keyword');
assert(staffShiftGuide.includes('href="/features/restaurant-staff-management/"') && staffShiftGuide.includes('href="/features/restaurant-cash-management/"'), 'Restaurant staff shift guide links to supported staff-access and cash-close workflows');
assert(staffShiftGuide.includes('does not create employee rosters') && staffShiftGuide.includes('not an employee time clock or a payroll calculation'), 'Restaurant staff shift guide states current capability boundaries');
assert(staffShiftGuide.includes('href="/blog/restaurant-opening-closing-checklist/"'), 'Staff shift guide links daily station checks to the opening and closing checklist');
assert.equal((openingClosingChecklist.match(/<h1[\s>]/g) || []).length, 1, 'Opening and closing checklist has exactly one H1');
assert(openingClosingChecklist.includes('<link rel="canonical" href="https://restabee.com/blog/restaurant-opening-closing-checklist/"') && openingClosingChecklist.includes('name="robots" content="index,follow"'), 'Opening and closing checklist is indexable with a self-canonical');
assert(openingClosingChecklist.includes('BlogPosting') && openingClosingChecklist.includes('BreadcrumbList') && openingClosingChecklist.includes('restaurant opening checklist'), 'Opening and closing checklist includes article schema and its primary query');
assert(openingClosingChecklist.includes('href="/features/restaurant-cash-management/"') && openingClosingChecklist.includes('href="/blog/restaurant-staff-shift-management-guide/"') && openingClosingChecklist.includes('href="/features/restaurant-menu-management/"'), 'Opening and closing checklist links to adjacent, distinct workflows');
assert(openingClosingChecklist.includes('href="https://fssai.gov.in/inspection/inspection-matrices"') && openingClosingChecklist.includes('href="https://fssai.gov.in/business/guidance"'), 'Opening and closing checklist cites official FSSAI guidance');
assert(sitemap.includes('https://restabee.com/blog/restaurant-opening-closing-checklist/'), 'Opening and closing checklist appears in the sitemap');
assert(sitemap.includes('https://restabee.com/blog/restaurant-pos-hardware-checklist/') && sitemap.includes('https://restabee.com/blog/restaurant-food-waste-log-template/'), 'Hardware checklist and food waste log appear in the sitemap');
const inventoryGuide = readFileSync('dist/blog/restaurant-inventory-management-guide/index.html', 'utf8');
const dailySalesTemplate = readFileSync('dist/blog/restaurant-daily-sales-report-template/index.html', 'utf8');
for (const [name, page, route, minimumSources] of [
  ['Restaurant inventory management guide', inventoryGuide, 'restaurant-inventory-management-guide', 4],
  ['Restaurant daily sales report template', dailySalesTemplate, 'restaurant-daily-sales-report-template', 4],
]) {
  assert.equal((page.match(/<h1[\s>]/g) || []).length, 1, `${name} has one H1`);
  assert(page.includes(`<link rel=\"canonical\" href=\"https://restabee.com/blog/${route}/\"`) && page.includes('name=\"robots\" content=\"index,follow\"'), `${name} has an indexable self-canonical`);
  assert(page.includes('BlogPosting') && page.includes('BreadcrumbList'), `${name} has BlogPosting and breadcrumb schema`);
  const articleTitle = page.match(/<title>(.*?)<\/title>/)?.[1] || '';
  const articleDescription = page.match(/<meta name=\"description\" content=\"([^\"]*)\"/)?.[1] || '';
  assert(articleTitle.length >= 20 && articleTitle.length <= 75 && articleDescription.length >= 50 && articleDescription.length <= 170, `${name} title and description meet site metadata limits`);
  assert((page.match(/class=\"source-note\"/g) || []).length >= 2, `${name} cites research beside relevant sections`);
  assert((page.match(/class=\"article-sources\"/g) || []).length === 1 && (page.match(/target=\"_blank\" rel=\"noopener noreferrer\"/g) || []).length >= minimumSources, `${name} lists linked research sources accessibly`);
}
assert(inventoryGuide.includes('restaurant inventory management') && inventoryGuide.includes('href=\"/downloads/restaurant-inventory-count-sheet.csv\"') && inventoryGuide.includes('href=\"/blog/food-cost-calculator/\"'), 'Inventory guide includes its keyword, downloadable count sheet, and a distinct food-cost link');
assert(dailySalesTemplate.includes('restaurant daily sales report format') && dailySalesTemplate.includes('href=\"/downloads/restaurant-daily-sales-report-template.csv\"') && dailySalesTemplate.includes('href=\"/features/restaurant-sales-reports/\"'), 'Daily sales guide includes its keyword, template download, and relevant reporting feature');
for (const [file, phrase] of [
  ['dist/downloads/restaurant-inventory-count-sheet.csv', 'Book closing quantity'],
  ['dist/downloads/restaurant-daily-sales-report-template.csv', 'Net sales']
]) assert(readFileSync(file, 'utf8').includes(phrase), `${file} is published with its expected template fields`);

const posHardwareGuide = readFileSync('dist/blog/restaurant-pos-hardware-checklist/index.html', 'utf8');
const foodWasteLogGuide = readFileSync('dist/blog/restaurant-food-waste-log-template/index.html', 'utf8');
for (const [name, page, route, minimumSources] of [
  ['Restaurant POS hardware checklist', posHardwareGuide, 'restaurant-pos-hardware-checklist', 3],
  ['Restaurant food waste log template', foodWasteLogGuide, 'restaurant-food-waste-log-template', 6],
]) {
  assert.equal((page.match(/<h1[\s>]/g) || []).length, 1, `${name} has one H1`);
  assert(page.includes(`<link rel=\"canonical\" href=\"https://restabee.com/blog/${route}/\"`) && page.includes('name=\"robots\" content=\"index,follow\"'), `${name} has an indexable self-canonical`);
  assert(page.includes('BlogPosting') && page.includes('BreadcrumbList'), `${name} has BlogPosting and breadcrumb schema`);
  const articleTitle = page.match(/<title>(.*?)<\/title>/)?.[1] || '';
  const articleDescription = page.match(/<meta name=\"description\" content=\"([^\"]*)\"/)?.[1] || '';
  assert(articleTitle.length >= 20 && articleTitle.length <= 75 && articleDescription.length >= 50 && articleDescription.length <= 170, `${name} title and description meet site metadata limits`);
  assert((page.match(/class=\"source-note\"/g) || []).length >= 2, `${name} cites research beside relevant sections`);
  assert((page.match(/class=\"article-sources\"/g) || []).length === 1 && (page.match(/target=\"_blank\" rel=\"noopener noreferrer\"/g) || []).length >= minimumSources, `${name} lists linked research sources accessibly`);
}
assert(posHardwareGuide.includes('restaurant POS hardware checklist') && posHardwareGuide.includes('href=\"/downloads/restaurant-pos-hardware-checklist.csv\"') && posHardwareGuide.includes('href=\"/blog/restaurant-pos-buying-checklist/\"') && posHardwareGuide.includes('href=\"/blog/what-is-kot-in-restaurant/\"'), 'Hardware guide has its keyword, checklist download, and distinct buying/KOT links');
assert(foodWasteLogGuide.includes('restaurant food waste log template') && foodWasteLogGuide.includes('href=\"/downloads/restaurant-food-waste-log-template.csv\"') && foodWasteLogGuide.includes('href=\"/blog/restaurant-inventory-management-guide/\"') && foodWasteLogGuide.includes('href=\"/blog/food-cost-calculator/\"'), 'Waste log guide has its keyword, template download, and distinct inventory/food-cost links');
for (const [file, phrase] of [
  ['dist/downloads/restaurant-pos-hardware-checklist.csv', 'Exact model'],
  ['dist/downloads/restaurant-food-waste-log-template.csv', 'Recorded by']
]) assert(readFileSync(file, 'utf8').includes(phrase), `${file} is published with its expected template fields`);

const builtBlogPages = [kotArticle, checklistArticle, costArticle, posExplainer, vendorComparison, kotVsKds, gstBillGuide, posMigrationGuide, menuManagementGuide, freeVsPaidGuide, petpoojaAlternativeGuide, qrTableOrderingGuide, staffShiftGuide, openingClosingChecklist, inventoryGuide, dailySalesTemplate, posHardwareGuide, foodWasteLogGuide];
assert(builtBlogPages.every(page => !page.includes('/pos-images/') && !page.includes('product-screen-frame')), 'Blog articles do not use POS screenshots or device frames');
assert(builtBlogPages.every(page => !page.includes('print-checklist') && !page.includes('printable-checklist') && !page.includes('data-print-checklist')), 'Blog articles do not include print-only checklist controls');
const blogArticleTemplate = readFileSync('src/pages/blog/[slug].astro', 'utf8');
assert(!blogArticleTemplate.includes('isPublished') && !blogArticleTemplate.includes('publish !== false'), 'Blog article template uses the same indexable publication path for every article');
assert(blogArticleTemplate.includes('max-width: 780px') && blogArticleTemplate.includes('max-height: min(52svh, 440px)'), 'Optional custom blog images use the smaller unframed image layout');
assert(kot.includes('href="/blog/what-is-kot-in-restaurant/"') && kitchen.includes('href="/blog/what-is-kot-in-restaurant/"'), 'KOT and kitchen-display feature pages link to the KOT guide');
const pricingPage = readFileSync('dist/pricing/index.html', 'utf8');
assert(pricingPage.includes('href="/#demo"') && pricingPage.includes('href="/pricing/"'), 'Pricing page links to the demo enquiry and canonical route');
const notFound = readFileSync('dist/404.html', 'utf8');
assert(notFound.includes('<meta name="robots" content="noindex,follow"'), '404 page is noindex');
const ids = new Set([...home.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
for (const [, id] of home.matchAll(/href="#([^"]+)"/g)) assert(ids.has(id), `Missing anchor ${id}`);
const inlineJs = [...home.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].filter(m => !m[1].includes('application/ld+json') && !m[1].includes('application/json')).reduce((n,m) => n + Buffer.byteLength(m[2]), 0);
const js = inlineJs + files.filter(f=>f.endsWith('.js')).reduce((n,f)=>n+statSync(f).size,0);
assert(js < 30000, `Client JavaScript budget exceeded: ${js}`);
console.log(`Static checks passed: ${files.length} files; ${js} bytes client JavaScript; anchors, indexability and discovery routes verified.`);
