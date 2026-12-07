import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_ORIGIN, ROUTE_META } from '../src/utils/router.js';
import { TRANSLATIONS } from '../src/i18n/translations.js';
import { LEGAL_KNOWLEDGE } from '../src/i18n/legalKnowledge.js';
import { getAllPracticeAreas } from '../src/i18n/practiceAreas.js';
import { FEE_SCHEDULE_ITEMS } from '../src/i18n/feeSchedule.js';
import { LEGAL_FORM_NICHES, SHOPEE_SHOP_URL } from '../src/i18n/legalForms.js';
import { PRIVACY_POLICY_CONTENT } from '../src/i18n/privacyPolicy.js';
import { TERMS_OF_USE_CONTENT } from '../src/i18n/termsOfUse.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const FIRM_NAME = 'Công ty Luật TNHH Hoà Quyên';

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function renderShellNav() {
  return `
    <header class="border-b border-slate-200 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <a href="/" class="font-extrabold text-[#0F2144]">HQVN — CÔNG TY LUẬT TNHH HOÀ QUYÊN</a>
        <nav class="hidden lg:flex items-center gap-5 text-sm text-slate-700">
          <a href="/luat-su">Giới thiệu</a>
          <a href="/#linh-vuc">Lĩnh vực hành nghề</a>
          <a href="/bang-gia">Bảng giá dịch vụ</a>
          <a href="/bieu-mau">Biểu mẫu</a>
          <a href="/kien-thuc-phap-luat">Kiến thức pháp luật</a>
          <a href="/lien-he">Liên hệ</a>
        </nav>
      </div>
    </header>
  `;
}

function renderHomeBody() {
  const vi = TRANSLATIONS.vi;
  return `
    ${renderShellNav()}
    <main id="main-content" class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <section>
        <p class="text-xs font-bold uppercase tracking-widest text-slate-700">${esc(vi.hero.eyebrow)}</p>
        <h1 class="text-3xl sm:text-5xl font-extrabold text-[#0F2144] mt-3">${esc(vi.hero.headlineLine1)} ${esc(vi.hero.headlineLine2)}</h1>
        <p class="mt-4 text-slate-700">${esc(vi.hero.subtitle)}</p>
        <div class="mt-6 flex flex-wrap gap-4">
          <a href="/lien-he">${esc(vi.hero.primaryCta)}</a>
          <a href="/bang-gia">${esc(vi.hero.secondaryCta)}</a>
        </div>
      </section>
      <section id="linh-vuc">
        <h2 class="text-2xl font-bold text-[#0F2144]">${esc(vi.services.title)}</h2>
        <ul>
          ${vi.services.items.map((item) => `<li><strong>${esc(item.title)}</strong>: ${esc(item.shortDesc)}</li>`).join('')}
        </ul>
      </section>
    </main>
  `;
}

function renderLawyerBody() {
  const bio = TRANSLATIONS.vi.lawyerBio;
  return `
    ${renderShellNav()}
    <main id="main-content" class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <h1 class="text-3xl font-bold text-[#0F2144] font-serif">${esc(bio.name)}</h1>
      <p>${esc(bio.role)} • ${esc(bio.locations)}</p>
      <p>ĐT: ${esc(bio.phoneFormatted)} • Email: ${esc(bio.email)}</p>
      <h2>${esc(bio.practiceTitle)}</h2>
      <ul>${bio.practiceAreas.map((area) => `<li>${esc(area)}</li>`).join('')}</ul>
      ${bio.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}
      <h2>${esc(bio.educationTitle)}</h2>
      <ul>${bio.educationItems.map((edu) => `<li>${esc(edu)}</li>`).join('')}</ul>
      <h2>${esc(bio.barTitle)}</h2>
      <ul>${bio.barItems.map((bar) => `<li>${esc(bar)}</li>`).join('')}</ul>
      <p><a href="/lien-he">${esc(bio.contactBtn)}</a></p>
    </main>
  `;
}

function renderFeeScheduleBody() {
  return `
    ${renderShellNav()}
    <main id="main-content" class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <h1 class="text-3xl font-bold text-[#0F2144] font-serif">Bảng giá dịch vụ luật sư</h1>
      <p>Biểu phí tham chiếu gồm 20 hạng mục tư vấn, soạn thảo, đại diện ngoài tố tụng và tranh tụng dân sự tại Tòa án nhân dân các cấp (chưa gồm thuế GTGT/VAT và án phí, lệ phí Nhà nước; miễn công tác phí nội tỉnh tại TP.HCM &amp; Đắk Lắk).</p>
      <table>
        <thead>
          <tr><th>STT</th><th>Dịch vụ pháp lý</th><th>Mức phí tham chiếu (VNĐ)</th><th>Ghi chú</th></tr>
        </thead>
        <tbody>
          ${FEE_SCHEDULE_ITEMS.map(
            (item) => `
              <tr>
                <td>${esc(item.stt)}</td>
                <td>${esc(item.service.vi)}</td>
                <td>${esc(item.fee.vi)}${esc(item.unit?.vi || '')}</td>
                <td>${esc(item.note.vi)}</td>
              </tr>`
          ).join('')}
        </tbody>
      </table>
      <p><a href="/lien-he">Đặt lịch tư vấn vụ việc</a></p>
    </main>
  `;
}

function renderLegalFormsBody() {
  return `
    ${renderShellNav()}
    <main id="main-content" class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <h1 class="text-3xl font-bold text-[#0F2144] font-serif">Biểu mẫu Pháp luật In sẵn &amp; Checklist Điền Hồ sơ</h1>
      <p>Tra cứu checklist kiểm tra hồ sơ miễn phí và đặt bộ ấn phẩm giấy A4 / sổ carbon 2–3 liên giao hàng vật lý toàn quốc qua gian hàng Shopee (${esc(SHOPEE_SHOP_URL)}).</p>
      ${LEGAL_FORM_NICHES.map(
        (niche) => `
          <section id="${esc(niche.id)}">
            <h2>${esc(niche.vi.title)} (${esc(niche.vi.priceRange)})</h2>
            <p>${esc(niche.vi.summary)}</p>
            <h3>${esc(niche.vi.checklistTitle)}</h3>
            <ol>${niche.vi.checklist.map((item) => `<li>${esc(item)}</li>`).join('')}</ol>
            <ul>
              ${niche.vi.tiers.map((tier) => `<li><strong>${esc(tier.code)} — ${esc(tier.name)}</strong>: ${esc(tier.price)} ${esc(tier.currency)}</li>`).join('')}
            </ul>
          </section>`
      ).join('')}
      <p><a href="${esc(SHOPEE_SHOP_URL)}" rel="noopener noreferrer">Mở gian hàng Shopee</a></p>
    </main>
  `;
}

function renderContactBody() {
  const contact = TRANSLATIONS.vi.contactPage;
  return `
    ${renderShellNav()}
    <main id="main-content" class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <h1 class="text-3xl font-bold text-[#0F2144]">${esc(contact.title)}</h1>
      <p>${esc(contact.form.confidentialityText)}</p>
      <p>${esc(contact.sidebar.daklakOfficeTitle)}: ${esc(contact.sidebar.daklakAddress)}</p>
      <p>${esc(contact.sidebar.hcmOfficeTitle)}: ${esc(contact.sidebar.hcmAddress)}</p>
      <p>Hotline 24/7: ${esc(contact.sidebar.hotlineVal)} • Email: gautamahoa@gmail.com</p>
      <p><a href="/chinh-sach-bao-mat">Chính sách Bảo mật Dữ liệu Cá nhân</a> • <a href="/dieu-khoan-su-dung">Điều khoản Sử dụng &amp; Miễn trừ</a></p>
    </main>
  `;
}

function renderKnowledgeListBody() {
  const vi = LEGAL_KNOWLEDGE.vi;
  return `
    ${renderShellNav()}
    <main id="main-content" class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <h1 class="text-3xl font-extrabold text-[#0F2144] font-serif">${esc(vi.pageTitle)}</h1>
      <p>${esc(vi.desc)}</p>
      <div class="space-y-6">
        ${vi.articles
          .map(
            (article) => `
              <article>
                <h2><a href="/kien-thuc-phap-luat/${esc(article.id)}">${esc(article.displayTitle || article.title)}</a></h2>
                <p>${esc(article.date)} • ${esc(article.author)} • ${esc(article.readTime)}</p>
                <p>${esc(article.summary)}</p>
              </article>`
          )
          .join('')}
      </div>
    </main>
  `;
}

function renderPracticeAreaBody(area) {
  return `
    ${renderShellNav()}
    <main id="main-content" class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <p><a href="/#linh-vuc">Lĩnh vực hành nghề</a> / ${esc(area.shortName)}</p>
      <h1 class="text-3xl font-bold text-[#0F2144] font-serif">${esc(area.title)}</h1>
      ${(area.overview || []).map((p) => `<p>${esc(p)}</p>`).join('')}
      <h2>Bao gồm các dịch vụ</h2>
      <ol>${(area.servicesList || []).map((svc) => `<li>${esc(svc)}</li>`).join('')}</ol>
      <p><a href="/lien-he">Liên hệ ngay</a> • <a href="/bang-gia">Xem bảng giá tham khảo</a></p>
    </main>
  `;
}

function renderArticleBody(article) {
  return `
    ${renderShellNav()}
    <main id="main-content" class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <p><a href="/kien-thuc-phap-luat">${esc(LEGAL_KNOWLEDGE.vi.backToListBtn)}</a></p>
      <p>${esc(article.badge)} • ${esc(article.readTime)}</p>
      <h1 class="text-3xl font-bold text-[#1E345B] font-serif">${esc(article.displayTitle || article.title)}</h1>
      <p>${esc(article.date)} • ${esc(article.author)}</p>
      ${(article.introParagraphs || []).map((p) => `<p>${esc(p)}</p>`).join('')}
      ${
        article.table
          ? `<table>
              <thead><tr>${article.table.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
              <tbody>${article.table.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
            </table>
            ${article.table.footnote ? `<p>${esc(article.table.footnote)}</p>` : ''}`
          : ''
      }
      ${(article.closingParagraphs || []).map((p) => `<p>${esc(p)}</p>`).join('')}
      <p><a href="/luat-su">${esc(LEGAL_KNOWLEDGE.vi.lawyerName)} — ${esc(LEGAL_KNOWLEDGE.vi.lawyerRole)}</a></p>
    </main>
  `;
}

function renderPolicyBody(doc) {
  return `
    ${renderShellNav()}
    <main id="main-content" class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <h1 class="text-3xl font-bold text-[#0F2144] font-serif">${esc(doc.title)}</h1>
      ${doc.articles
        .map(
          (art) => `
            <section id="${esc(art.id)}">
              <h2>${esc(art.heading)}</h2>
              ${art.intro ? `<p>${esc(art.intro)}</p>` : ''}
              ${(art.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join('')}
              ${
                art.bullets
                  ? `<ul>${art.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`
                  : ''
              }
              ${art.callout ? `<p><strong>${esc(art.callout.title)}:</strong> ${esc(art.callout.text)}</p>` : ''}
            </section>`
        )
        .join('')}
    </main>
  `;
}

export function buildPageHtml(templateHtml, page) {
  const canonicalUrl = page.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${page.path}`;
  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(page.title)}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/>/,
    () => `<meta name="description" content="${esc(page.description)}" />`
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/>/,
    () => `<link rel="canonical" href="${esc(canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/>/,
    () => `<meta property="og:title" content="${esc(page.title)}" />`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*"\s*\/>/,
    () => `<meta property="og:description" content="${esc(page.description)}" />`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*"\s*\/>/,
    () => `<meta property="og:url" content="${esc(canonicalUrl)}" />`
  );

  if (page.ogType) {
    html = html.replace(
      /<meta property="og:type" content="[^"]*"\s*\/>/,
      () => `<meta property="og:type" content="${esc(page.ogType)}" />`
    );
  }

  const headAdditions = [];
  if (page.noindex) {
    headAdditions.push('    <meta name="robots" content="noindex, nofollow" />');
  }
  if (page.pwaAdmin) {
    headAdditions.push('    <link rel="manifest" href="/admin-manifest.webmanifest" />');
    headAdditions.push('    <meta name="apple-mobile-web-app-capable" content="yes" />');
    headAdditions.push('    <meta name="apple-mobile-web-app-status-bar-style" content="default" />');
    headAdditions.push('    <meta name="apple-mobile-web-app-title" content="Hòa CRM" />');
  }
  if (page.jsonLd) {
    headAdditions.push(`    <script type="application/ld+json">${escapeJsonLd(page.jsonLd)}</script>`);
  }
  if (headAdditions.length > 0) {
    html = html.replace('  </head>', () => `${headAdditions.join('\n')}\n  </head>`);
  }

  html = html.replace('<div id="root"></div>', () => `<div id="root">${page.bodyHtml}</div>`);
  return html;
}

export function buildAllRoutes() {
  const routes = [
    {
      path: '/',
      title: ROUTE_META.home.vi.title,
      description: ROUTE_META.home.vi.description,
      bodyHtml: renderHomeBody(),
    },
    {
      path: '/luat-su',
      title: ROUTE_META.lawyer.vi.title,
      description: ROUTE_META.lawyer.vi.description,
      bodyHtml: renderLawyerBody(),
    },
    {
      path: '/bang-gia',
      title: ROUTE_META.feeSchedule.vi.title,
      description: ROUTE_META.feeSchedule.vi.description,
      bodyHtml: renderFeeScheduleBody(),
    },
    {
      path: '/bieu-mau',
      title: ROUTE_META.forms.vi.title,
      description: ROUTE_META.forms.vi.description,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: ROUTE_META.forms.vi.title,
        description: ROUTE_META.forms.vi.description,
        url: `${SITE_ORIGIN}/bieu-mau`,
        sameAs: SHOPEE_SHOP_URL,
      },
      bodyHtml: renderLegalFormsBody(),
    },
    {
      path: '/lien-he',
      title: ROUTE_META.contact.vi.title,
      description: ROUTE_META.contact.vi.description,
      bodyHtml: renderContactBody(),
    },
    {
      path: '/kien-thuc-phap-luat',
      title: ROUTE_META.knowledge.vi.title,
      description: ROUTE_META.knowledge.vi.description,
      bodyHtml: renderKnowledgeListBody(),
    },
    {
      path: '/chinh-sach-bao-mat',
      title: ROUTE_META.privacy.vi.title,
      description: ROUTE_META.privacy.vi.description,
      bodyHtml: renderPolicyBody(PRIVACY_POLICY_CONTENT.vi),
    },
    {
      path: '/dieu-khoan-su-dung',
      title: ROUTE_META.terms.vi.title,
      description: ROUTE_META.terms.vi.description,
      bodyHtml: renderPolicyBody(TERMS_OF_USE_CONTENT.vi),
    },
    {
      path: '/quan-tri',
      title: ROUTE_META.admin.vi.title,
      description: ROUTE_META.admin.vi.description,
      noindex: true,
      pwaAdmin: true,
      bodyHtml: `${renderShellNav()}<main id="main-content" class="max-w-md mx-auto py-16 px-4"><h1>Cổng Quản Trị Nội Bộ</h1></main>`,
    },
  ];

  for (const area of getAllPracticeAreas('vi')) {
    const cleanPath = `/linh-vuc/${area.slug}`;
    const fullUrl = `${SITE_ORIGIN}${cleanPath}`;
    routes.push({
      path: cleanPath,
      title: `${area.title} | ${FIRM_NAME}`,
      description: area.shortDesc,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: area.title,
        description: area.shortDesc,
        serviceType: area.shortName,
        areaServed: 'VN',
        provider: {
          '@type': 'LegalService',
          name: FIRM_NAME,
          url: `${SITE_ORIGIN}/`,
        },
        url: fullUrl,
      },
      bodyHtml: renderPracticeAreaBody(area),
    });
  }

  for (const article of LEGAL_KNOWLEDGE.vi.articles) {
    const cleanPath = `/kien-thuc-phap-luat/${article.id}`;
    const fullUrl = `${SITE_ORIGIN}${cleanPath}`;
    const title = `${article.displayTitle || article.title} | ${FIRM_NAME}`;
    routes.push({
      path: cleanPath,
      title,
      description: article.summary,
      ogType: 'article',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: article.displayTitle || article.title,
        description: article.summary,
        datePublished: article.rawDate,
        author: {
          '@type': 'Person',
          name: article.author || 'Võ Văn Hoà (Luật sư tập sự)',
        },
        publisher: {
          '@type': 'Organization',
          name: FIRM_NAME,
          url: `${SITE_ORIGIN}/`,
          logo: {
            '@type': 'ImageObject',
            url: `${SITE_ORIGIN}/logo-hqvn-emblem.png`,
          },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': fullUrl,
        },
      },
      bodyHtml: renderArticleBody(article),
    });
  }

  return routes;
}

function main() {
  const indexHtmlPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error('dist/index.html not found. Run `vite build` before prerendering.');
  }

  const templateHtml = fs.readFileSync(indexHtmlPath, 'utf8');
  const pages = buildAllRoutes();

  for (const page of pages) {
    const html = buildPageHtml(templateHtml, page);
    const outPath =
      page.path === '/'
        ? indexHtmlPath
        : path.join(DIST_DIR, page.path.replace(/^\/+/, ''), 'index.html');
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html, 'utf8');
  }

  console.log(`Pre-rendered ${pages.length} static routes into dist/.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
