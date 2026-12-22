import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildAllRoutes, buildPageHtml } from './prerender.mjs';
import { LEGAL_KNOWLEDGE } from '../src/i18n/legalKnowledge.js';
import { getAllPracticeAreas } from '../src/i18n/practiceAreas.js';
import { SITE_ORIGIN } from '../src/utils/router.js';

const TEMPLATE_HTML = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const SITEMAP_XML = fs.readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');

test('buildAllRoutes returns unique paths matching sitemap.xml plus noindex /quan-tri', () => {
  const routes = buildAllRoutes();
  const paths = routes.map((r) => r.path);
  const expectedArticleCount = LEGAL_KNOWLEDGE.vi.articles.length;
  const expectedPracticeCount = getAllPracticeAreas('vi').length;
  const expectedIndexableCount = 7 + expectedPracticeCount + expectedArticleCount;

  assert.equal(expectedArticleCount >= 10, true);
  assert.equal(routes.length, expectedIndexableCount + 1);
  assert.equal(new Set(paths).size, routes.length);

  const adminRoute = routes.find((r) => r.path === '/quan-tri');
  assert.equal(adminRoute?.noindex, true);

  const indexableSet = new Set(
    routes
      .filter((r) => !r.noindex)
      .map((r) => (r.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${r.path}/`))
  );
  const sitemapHtmlLocs = Array.from(SITEMAP_XML.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1]).filter(
    (loc) => !loc.endsWith('/llms.txt')
  );

  assert.equal(indexableSet.size, expectedIndexableCount);
  assert.deepEqual(new Set(sitemapHtmlLocs), indexableSet);
});

test('practice area and article routes emit valid Service and Article JSON-LD metadata', () => {
  const routes = buildAllRoutes();
  const practiceRoutes = routes.filter((r) => r.path.startsWith('/linh-vuc/'));
  const articleRoutes = routes.filter((r) => r.path.startsWith('/kien-thuc-phap-luat/'));

  assert.equal(practiceRoutes.length, getAllPracticeAreas('vi').length);
  for (const route of practiceRoutes) {
    assert.equal(route.jsonLd?.['@type'], 'Service');
    assert.equal(route.jsonLd?.url, `${SITE_ORIGIN}${route.path}/`);
  }

  assert.equal(articleRoutes.length, LEGAL_KNOWLEDGE.vi.articles.length);
  for (const route of articleRoutes) {
    assert.equal(route.ogType, 'article');
    assert.equal(route.jsonLd?.['@type'], 'Article');
    assert.equal(route.jsonLd?.mainEntityOfPage?.['@id'], `${SITE_ORIGIN}${route.path}/`);
  }
});

test('buildPageHtml updates SEO meta tags, handles noindex flag, and escapes HTML/JSON-LD scripts', () => {
  const articleHtml = buildPageHtml(TEMPLATE_HTML, {
    path: '/kien-thuc-phap-luat/test-bai-viet',
    title: 'Phân tích </script><script>alert(1)</script>',
    description: 'Mô tả "trích dẫn" & <tag>',
    ogType: 'article',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: '</script><script>alert(1)</script>',
    },
    bodyHtml: '<main><p>Nội dung thử</p></main>',
  });

  assert.ok(articleHtml.includes('<title>Phân tích &lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;</title>'));
  assert.ok(articleHtml.includes('<meta name="description" content="Mô tả &quot;trích dẫn&quot; &amp; &lt;tag&gt;" />'));
  assert.ok(articleHtml.includes('<link rel="canonical" href="https://hoabestrong.com/kien-thuc-phap-luat/test-bai-viet/" />'));
  assert.ok(articleHtml.includes('<meta property="og:type" content="article" />'));
  assert.equal(articleHtml.includes('<meta name="robots" content="noindex, nofollow" />'), false);
  assert.ok(articleHtml.includes('<div id="root"><main><p>Nội dung thử</p></main></div>'));
  assert.ok(articleHtml.includes('\\u003c/script>\\u003cscript>alert(1)\\u003c/script>'));

  const noindexHtml = buildPageHtml(TEMPLATE_HTML, {
    path: '/quan-tri',
    title: 'Quản trị',
    description: 'Nội bộ',
    noindex: true,
    bodyHtml: '<main>Admin</main>',
  });
  assert.ok(noindexHtml.includes('<meta name="robots" content="noindex, nofollow" />'));
});

test('buildPageHtml preserves literal $&, $$, and $1 sequences in title, description, and bodyHtml', () => {
  const html = buildPageHtml(TEMPLATE_HTML, {
    path: '/bang-gia',
    title: 'Chi phí $& / $$ / $1 minh bạch',
    description: 'Mức phí $& và $$ không đổi ($1)',
    bodyHtml: '<main><p>Số tiền $&amp; và $$ giữ nguyên $1</p></main>',
  });

  assert.ok(html.includes('<title>Chi phí $&amp; / $$ / $1 minh bạch</title>'));
  assert.ok(html.includes('<meta name="description" content="Mức phí $&amp; và $$ không đổi ($1)" />'));
  assert.ok(html.includes('<div id="root"><main><p>Số tiền $&amp; và $$ giữ nguyên $1</p></main></div>'));
});

test('/quan-tri route injects iOS PWA manifest and Apple web-app tags without affecting public routes', () => {
  const manifest = JSON.parse(
    fs.readFileSync(new URL('../public/admin-manifest.webmanifest', import.meta.url), 'utf8')
  );
  assert.equal(manifest.start_url, '/quan-tri');
  assert.equal(manifest.display, 'standalone');

  const routes = buildAllRoutes();
  const adminRoute = routes.find((r) => r.path === '/quan-tri');
  const homeRoute = routes.find((r) => r.path === '/');
  assert.equal(adminRoute?.pwaAdmin, true);
  assert.equal(Boolean(homeRoute?.pwaAdmin), false);

  const adminHtml = buildPageHtml(TEMPLATE_HTML, adminRoute);
  assert.ok(adminHtml.includes('<link rel="manifest" href="/admin-manifest.webmanifest" />'));
  assert.ok(adminHtml.includes('<meta name="apple-mobile-web-app-capable" content="yes" />'));
  assert.ok(adminHtml.includes('viewport-fit=cover'));

  const homeHtml = buildPageHtml(TEMPLATE_HTML, homeRoute);
  assert.equal(homeHtml.includes('admin-manifest.webmanifest'), false);
  assert.equal(homeHtml.includes('apple-mobile-web-app-capable'), false);
});
