import { safeScrollToAnchor } from './security.js';

export const SITE_ORIGIN = 'https://hoabestrong.com';

export const ROUTE_META = {
  home: {
    vi: {
      title: 'Võ Văn Hoà — Người tập sự hành nghề luật sư | Nghiên cứu Pháp lý Dân sự',
      description:
        'Trang thông tin và nghiên cứu pháp lý Dân sự cá nhân của Võ Văn Hoà (Người tập sự hành nghề luật sư): Đất đai & Bất động sản, Thừa kế, Hợp đồng dân sự và Hôn nhân gia đình tại TP.HCM & Đắk Lắk.',
    },
    en: {
      title: 'Vo Van Hoa — Trainee Lawyer | Civil Legal Research & Dossier Portal',
      description:
        'Personal Civil Law research and information portal by Vo Van Hoa (Trainee Lawyer): Land & Real Estate Disputes, Inheritance, Civil Contracts, and Matrimonial Property in Ho Chi Minh City & Dak Lak.',
    },
  },
  lawyer: {
    vi: {
      title: 'Võ Văn Hoà — Người tập sự hành nghề luật sư | Hoà Quyên • Nghiên cứu Pháp lý',
      description:
        'Hồ sơ chuyên môn Võ Văn Hoà — Người tập sự hành nghề luật sư tại TP. Hồ Chí Minh & Đắk Lắk, nền tảng Luật Kinh tế và kinh nghiệm ngân hàng OCB, VIB, Eximbank.',
    },
    en: {
      title: 'Vo Van Hoa — Trainee Lawyer | Personal Legal Profile',
      description:
        'Professional profile of Vo Van Hoa, Trainee Lawyer in Ho Chi Minh City & Dak Lak, specializing in Civil dossiers, Real Estate, Contracts, and Banking background (OCB, VIB, Eximbank).',
    },
  },
  feeSchedule: {
    vi: {
      title: 'Khung chi phí pháp lý tham khảo (20 mục) | Võ Văn Hoà — Nghiên cứu Dân sự',
      description:
        'Khung chi phí tham khảo gồm 20 nhóm công việc Dân sự phổ biến (tư vấn, soạn thảo, ngoài tố tụng và tranh tụng) giúp ước tính trước khi làm việc cùng Luật sư.',
    },
    en: {
      title: 'Reference Legal Fee Guide (20 Items) | Vo Van Hoa — Civil Legal Research',
      description:
        'Transparent reference civil fee benchmarks covering 20 advisory, drafting, pre-litigation, and courtroom civil litigation items prior to formal engagement with licensed counsel.',
    },
  },
  contact: {
    vi: {
      title: 'Gửi thông tin trao đổi hồ sơ | Võ Văn Hoà — Người tập sự hành nghề luật sư',
      description:
        'Gửi thông tin mô tả sơ bộ để trao đổi hồ sơ Dân sự hoặc liên hệ trực tiếp 098.888.6447 tại TP. Hồ Chí Minh và Đắk Lắk.',
    },
    en: {
      title: 'Submit Preliminary Inquiry | Vo Van Hoa — Trainee Lawyer',
      description:
        'Submit a preliminary civil dossier summary or call +84 98.888.6447 in Ho Chi Minh City and Dak Lak.',
    },
  },
  knowledge: {
    vi: {
      title: 'Cập Nhật Pháp Luật & Phân Tích Dân Sự | Võ Văn Hoà',
      description:
        'Tổng hợp bài phân tích pháp lý thực tiễn về Đất đai, Hợp đồng, Thừa kế, Hôn nhân và Bồi thường thiệt hại ngoài hợp đồng từ Võ Văn Hoà (Người tập sự hành nghề luật sư).',
    },
    en: {
      title: 'Legal Updates & Civil Law Insights | Vo Van Hoa',
      description:
        'In-depth legal research notes on Real Estate, Contracts, Inheritance, Matrimonial Property, and Civil Litigation from Vo Van Hoa (Trainee Lawyer).',
    },
  },
  privacy: {
    vi: {
      title: 'Chính sách Bảo mật Dữ liệu Cá nhân (HP-PDPL-03/2026) | Võ Văn Hoà',
      description:
        'Chính sách bảo vệ dữ liệu cá nhân tại website hoabestrong.com theo Luật 91/2025/QH15 và Nghị định 356/2025/NĐ-CP.',
    },
    en: {
      title: 'Personal Data Privacy Policy (HP-PDPL-03/2026) | Vo Van Hoa',
      description:
        'Personal data protection policy on hoabestrong.com pursuant to Vietnam Law No. 91/2025/QH15 and Decree No. 356/2025/ND-CP.',
    },
  },
  terms: {
    vi: {
      title: 'Điều khoản Sử dụng & Miễn trừ Trách nhiệm | Võ Văn Hoà',
      description:
        'Điều khoản sử dụng trang cá nhân hoabestrong.com, phạm vi tập sự hành nghề luật sư và nguyên tắc chưa xác lập quan hệ Luật sư – Thân chủ.',
    },
    en: {
      title: 'Terms of Use & Legal Disclaimer | Vo Van Hoa',
      description:
        'Terms of use for personal portal hoabestrong.com, Trainee Lawyer scope under Article 14 Law on Lawyers, and non-establishment of attorney-client relationship.',
    },
  },
  admin: {
    vi: {
      title: 'Cổng Quản Trị Cá Nhân | Võ Văn Hoà (hoabestrong.com)',
      description: 'Cổng quản trị tiếp nhận thông tin trao đổi hồ sơ nội bộ của Võ Văn Hoà.',
    },
    en: {
      title: 'Personal Admin Portal | Vo Van Hoa (hoabestrong.com)',
      description: 'Restricted internal dossier intake portal for Vo Van Hoa (hoabestrong.com).',
    },
  },
};

const STATIC_ROUTE_ALIASES = new Map([
  ['/luat-su', { key: 'lawyer', canonicalPath: '/luat-su' }],
  ['/gioi-thieu', { key: 'lawyer', canonicalPath: '/luat-su' }],
  ['/ve-chung-toi', { key: 'lawyer', canonicalPath: '/luat-su' }],
  ['/bang-gia', { key: 'feeSchedule', canonicalPath: '/bang-gia' }],
  ['/phi-dich-vu', { key: 'feeSchedule', canonicalPath: '/bang-gia' }],
  ['/fee-schedule', { key: 'feeSchedule', canonicalPath: '/bang-gia' }],
  ['/lien-he', { key: 'contact', canonicalPath: '/lien-he' }],
  ['/contact', { key: 'contact', canonicalPath: '/lien-he' }],
  ['/chinh-sach-bao-mat', { key: 'privacy', canonicalPath: '/chinh-sach-bao-mat' }],
  ['/privacy-policy', { key: 'privacy', canonicalPath: '/chinh-sach-bao-mat' }],
  ['/dieu-khoan-su-dung', { key: 'terms', canonicalPath: '/dieu-khoan-su-dung' }],
  ['/terms-of-use', { key: 'terms', canonicalPath: '/dieu-khoan-su-dung' }],
  ['/legal-disclaimer', { key: 'terms', canonicalPath: '/dieu-khoan-su-dung' }],
  ['/quan-tri', { key: 'admin', canonicalPath: '/quan-tri' }],
  ['/admin', { key: 'admin', canonicalPath: '/quan-tri' }],
]);

const KNOWLEDGE_PATH_RE =
  /^\/(?:cap-nhat-phap-luat|legal-updates|kien-thuc-phap-luat|kien-thuc|legal-knowledge)(?:\/([\w-]+))?$/;

const PRACTICE_PATH_RE = /^\/(?:linh-vuc|linh-vuc-hoat-dong|practice-areas)\/([\w-]+)$/;

export const PRACTICE_AREA_SLUG_MAP = new Map([
  ['tranh-tung-dan-su', 'tranh-tung-dan-su'],
  ['litigation', 'tranh-tung-dan-su'],
  ['tranh-chap-dat-dai-bat-dong-san', 'tranh-chap-dat-dai-bat-dong-san'],
  ['real-estate', 'tranh-chap-dat-dai-bat-dong-san'],
  ['thua-ke-phan-chia-di-san', 'thua-ke-phan-chia-di-san'],
  ['inheritance', 'thua-ke-phan-chia-di-san'],
  ['hop-dong-dan-su-nghia-vu-tai-san', 'hop-dong-dan-su-nghia-vu-tai-san'],
  ['contract', 'hop-dong-dan-su-nghia-vu-tai-san'],
  ['hon-nhan-va-gia-dinh', 'hon-nhan-va-gia-dinh'],
  ['family', 'hon-nhan-va-gia-dinh'],
  ['boi-thuong-thiet-hai-ngoai-hop-dong', 'boi-thuong-thiet-hai-ngoai-hop-dong'],
  ['tort', 'boi-thuong-thiet-hai-ngoai-hop-dong'],
]);

/**
 * Normalize a browser pathname or path-like string to a canonical leading-slash route without trailing slash.
 */
export function normalizePathname(pathname) {
  if (typeof pathname !== 'string') return '/';
  let clean = pathname.trim();
  const qIdx = clean.indexOf('?');
  if (qIdx !== -1) clean = clean.slice(0, qIdx);
  const hIdx = clean.indexOf('#');
  if (hIdx !== -1) clean = clean.slice(0, hIdx);
  if (!clean.startsWith('/')) clean = `/${clean}`;
  clean = clean.replace(/\/{2,}/g, '/');
  if (clean.endsWith('/index.html')) {
    clean = clean.slice(0, -'/index.html'.length) || '/';
  }
  if (clean.length > 1 && clean.endsWith('/')) {
    clean = clean.slice(0, -1);
  }
  return clean || '/';
}

/**
 * Resolve any pathname (including GitHub Pages subpath prefixes or aliases) into a canonical app route.
 */
export function resolveRoute(pathname) {
  let lower = normalizePathname(pathname).toLowerCase();
  if (lower === '/hoa-partners-lawfirm-') lower = '/';
  else if (lower.startsWith('/hoa-partners-lawfirm-/')) {
    lower = lower.slice('/hoa-partners-lawfirm-'.length) || '/';
  }

  if (lower === '/') {
    return { key: 'home', canonicalPath: '/', articleId: null };
  }

  const staticMatch = STATIC_ROUTE_ALIASES.get(lower);
  if (staticMatch) {
    return { key: staticMatch.key, canonicalPath: staticMatch.canonicalPath, articleId: null };
  }

  const knowledgeMatch = lower.match(KNOWLEDGE_PATH_RE);
  if (knowledgeMatch) {
    const articleId = knowledgeMatch[1] || null;
    return {
      key: 'knowledge',
      canonicalPath: articleId ? `/kien-thuc-phap-luat/${articleId}` : '/kien-thuc-phap-luat',
      articleId,
    };
  }

  const practiceMatch = lower.match(PRACTICE_PATH_RE);
  if (practiceMatch) {
    const practiceSlug = PRACTICE_AREA_SLUG_MAP.get(practiceMatch[1]) || null;
    if (practiceSlug) {
      return {
        key: 'practiceArea',
        canonicalPath: `/linh-vuc/${practiceSlug}`,
        articleId: null,
        practiceSlug,
      };
    }
  }

  return { key: 'home', canonicalPath: '/', articleId: null };
}

/**
 * Extract a clean pathname from legacy HashRouter URLs (`#/bang-gia` -> `/bang-gia`), ignoring plain `#anchor` links.
 */
export function parseLegacyHashPath(hash) {
  if (typeof hash !== 'string' || !hash.startsWith('#')) return null;
  const raw = hash.slice(1).trim();
  if (!raw) return null;

  if (raw.startsWith('/')) {
    return normalizePathname(raw);
  }

  // Also upgrade bare legacy route hashes like `#bang-gia` or `#kien-thuc-phap-luat/slug`
  const candidate = normalizePathname(raw);
  const resolved = resolveRoute(candidate);
  if (resolved.key !== 'home') {
    return resolved.canonicalPath;
  }

  return null;
}

/**
 * Navigate via HTML5 History API for clean paths or smooth-scroll for section anchors.
 */
export function navigate(to, { replace = false } = {}) {
  if (typeof window === 'undefined') return;
  const target = typeof to === 'string' ? to.trim() : '/';

  if (target.startsWith('#') && !target.startsWith('#/')) {
    const currentPath = normalizePathname(window.location.pathname);
    if (currentPath !== '/') {
      window.history.pushState(null, '', `/${target}`);
      window.dispatchEvent(new PopStateEvent('popstate'));
      setTimeout(() => safeScrollToAnchor(target), 80);
    } else {
      safeScrollToAnchor(target);
    }
    return;
  }

  if (target.startsWith('/#')) {
    const anchor = target.slice(1);
    const currentPath = normalizePathname(window.location.pathname);
    if (currentPath !== '/') {
      window.history[replace ? 'replaceState' : 'pushState'](null, '', target);
      window.dispatchEvent(new PopStateEvent('popstate'));
      setTimeout(() => safeScrollToAnchor(anchor), 80);
    } else {
      safeScrollToAnchor(anchor);
    }
    return;
  }

  const nextPath = normalizePathname(parseLegacyHashPath(target) || target);
  const currentPath = normalizePathname(window.location.pathname);

  if (currentPath === nextPath) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  window.history[replace ? 'replaceState' : 'pushState'](null, '', nextPath);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

/**
 * Click handler for SPA <a> links that preserves native new-tab modifier clicks.
 */
export function handleSpaLink(e, to) {
  if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)) {
    return;
  }
  if (e) e.preventDefault();
  navigate(to);
}

/**
 * Update document title, description, canonical link, Open Graph metadata, and optional noindex robots tag.
 */
export function setDocumentMeta({ title, description, canonicalPath = '/', noindex = false } = {}) {
  if (typeof document === 'undefined') return;

  if (title) {
    document.title = title;
  }

  if (description) {
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', description);
  }

  const cleanPath = normalizePathname(canonicalPath);
  const canonicalUrl = cleanPath === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${cleanPath}`;

  const canonicalEl = document.querySelector('link[rel="canonical"]');
  if (canonicalEl) canonicalEl.setAttribute('href', canonicalUrl);

  const ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl) ogUrl.setAttribute('content', canonicalUrl);

  if (title) {
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);
  }

  if (description) {
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', description);
  }

  let robotsEl = document.querySelector('meta[name="robots"]');
  if (noindex) {
    if (!robotsEl) {
      robotsEl = document.createElement('meta');
      robotsEl.setAttribute('name', 'robots');
      document.head.appendChild(robotsEl);
    }
    robotsEl.setAttribute('content', 'noindex, nofollow');
  } else if (robotsEl) {
    robotsEl.remove();
  }
}
