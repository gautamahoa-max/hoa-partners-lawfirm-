import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_ARTICLES_DIR = path.join(ROOT_DIR, 'content', 'articles');
const DEFAULT_OUTPUT_FILE = path.join(ROOT_DIR, 'src', 'i18n', 'articles.generated.js');
const DEFAULT_SITEMAP_FILE = path.join(ROOT_DIR, 'public', 'sitemap.xml');
const SITE_ORIGIN = 'https://hoabestrong.com';

const EN_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function parseScalarValue(rawValue) {
  const trimmed = rawValue.trim();
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (trimmed === 'null' || trimmed === '~') return null;

  if (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return trimmed.slice(1, -1);
    }
  }

  if (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2) {
    return trimmed.slice(1, -1).replace(/''/g, "'");
  }

  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    const inner = trimmed.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(',').map((item) => parseScalarValue(item));
  }

  return trimmed;
}

export function parseFrontmatter(raw) {
  const normalized = String(raw ?? '').replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { data: {}, body: normalized };
  }

  const [, yamlBlock, body] = match;
  const data = {};
  let currentListKey = null;

  for (const line of yamlBlock.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) {
      continue;
    }

    const listMatch = line.match(/^\s+-\s+(.*)$/);
    if (listMatch && currentListKey) {
      data[currentListKey].push(parseScalarValue(listMatch[1]));
      continue;
    }

    currentListKey = null;
    const keyMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!keyMatch) {
      continue;
    }

    const [, key, rest] = keyMatch;
    if (rest.trim() === '') {
      data[key] = [];
      currentListKey = key;
    } else {
      data[key] = parseScalarValue(rest);
    }
  }

  return { data, body };
}

export function cleanObsidianText(text) {
  return String(text ?? '')
    .replace(/%%[\s\S]*?%%/g, '')
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/\s*\n\s*/g, ' ')
    .trim();
}

function isTableSeparatorLine(line) {
  const trimmed = line.trim();
  if (!trimmed.includes('|') || !trimmed.includes('-')) return false;
  const cells = splitPipeRow(trimmed);
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function splitPipeRow(line) {
  const PLACEHOLDER = '\u0000PIPE\u0000';
  const safe = line.trim().replace(/\\\|/g, PLACEHOLDER);
  const stripped = safe.replace(/^\|/, '').replace(/\|$/, '');
  return stripped
    .split('|')
    .map((cell) => cleanObsidianText(cell.replaceAll(PLACEHOLDER, '|')));
}

function formatDisplayDate(rawDate, lang) {
  const match = String(rawDate).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return String(rawDate);
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (lang === 'en') {
    return `${EN_MONTHS[month - 1] || match[2]} ${day}, ${year}`;
  }
  return `${day} Tháng ${month}, ${year}`;
}

function estimateReadTime(paragraphs, table, lang) {
  const parts = [...paragraphs];
  if (table) {
    parts.push(...table.headers, ...table.rows.flat(), table.footnote || '');
  }
  const wordCount = parts.join(' ').trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(2, Math.ceil(wordCount / 220));
  return lang === 'en' ? `${minutes} min read` : `${minutes} phút đọc`;
}

export function parseArticleMarkdown(raw, { lang = 'vi', filename = 'article.md' } = {}) {
  const { data, body } = parseFrontmatter(raw);
  if (data.published === false) {
    return null;
  }

  const cleanBody = body.replace(/%%[\s\S]*?%%/g, '').trim();
  const blocks = cleanBody
    ? cleanBody
        .split(/\n{2,}/)
        .map((block) => block.trim())
        .filter(Boolean)
    : [];

  const introParagraphs = [];
  const closingParagraphs = [];
  let table = null;
  let expectingFootnote = false;

  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    const isTableBlock =
      !table &&
      lines.length >= 2 &&
      lines[0].includes('|') &&
      isTableSeparatorLine(lines[1]);

    if (isTableBlock) {
      const headers = splitPipeRow(lines[0]);
      const rows = lines.slice(2).map(splitPipeRow);
      table = { headers, rows };
      expectingFootnote = true;
      continue;
    }

    if (expectingFootnote && lines.every((l) => l.startsWith('>'))) {
      const footnoteText = cleanObsidianText(
        lines.map((l) => l.replace(/^>\s?/, '')).join(' ')
      );
      if (footnoteText) {
        table.footnote = footnoteText;
      }
      expectingFootnote = false;
      continue;
    }

    expectingFootnote = false;
    const paragraph = cleanObsidianText(lines.join(' '));
    if (!paragraph) continue;

    if (table) {
      closingParagraphs.push(paragraph);
    } else {
      introParagraphs.push(paragraph);
    }
  }

  const fallbackId = path.basename(filename, '.md');
  const id = String(data.id || fallbackId).trim();
  if (!id || !/^[a-z0-9-]+$/.test(id)) {
    throw new Error(`Invalid article id "${id}" in ${filename}`);
  }

  const displayTitle = String(data.displayTitle || data.title || '').trim();
  const title = String(data.title || displayTitle.toUpperCase()).trim();
  if (!title) {
    throw new Error(`Missing title/displayTitle in ${filename}`);
  }

  const rawDate = String(data.rawDate || new Date().toISOString().slice(0, 10)).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
    throw new Error(`Invalid rawDate "${rawDate}" (expected YYYY-MM-DD) in ${filename}`);
  }

  const defaultAuthor =
    lang === 'en' ? 'Vo Van Hoa (Trainee Lawyer)' : 'Võ Văn Hoà (Luật sư tập sự)';
  const firstPara = introParagraphs[0] || '';
  const defaultSummary =
    firstPara.length > 240 ? `${firstPara.slice(0, 237).trimEnd()}...` : firstPara;

  const article = {
    id,
    title,
    displayTitle: displayTitle || title,
    date: String(data.date || formatDisplayDate(rawDate, lang)),
    rawDate,
    industry: String(
      data.industry ||
        (lang === 'en'
          ? 'Real Estate, Construction, Infrastructure'
          : 'Bất động sản, Xây dựng, Cơ sở hạ tầng')
    ),
    practice: String(
      data.practice ||
        (lang === 'en' ? 'Civil Contracts & Transactions' : 'Hợp Đồng & Giao Dịch Dân Sự')
    ),
    author: String(data.author || defaultAuthor),
    badge: String(data.badge || (lang === 'en' ? 'CIVIL LAW' : 'PHÁP LÝ DÂN SỰ')),
    readTime: String(
      data.readTime || estimateReadTime([...introParagraphs, ...closingParagraphs], table, lang)
    ),
    summary: String(data.summary || defaultSummary),
    introParagraphs,
  };

  if (table) {
    article.table = table;
  }
  article.closingParagraphs = closingParagraphs;

  if (Array.isArray(data.checklist)) {
    const checklistItems = data.checklist.map((item) => cleanObsidianText(item)).filter(Boolean);
    if (checklistItems.length > 0) {
      article.checklist = {
        title: String(
          data.checklistTitle ||
            (lang === 'en'
              ? 'Document & Procedure Self-Checklist'
              : 'Checklist tự kiểm tra hồ sơ & thủ tục')
        ),
        items: checklistItems,
      };
    }
  }

  return article;
}

export function buildArticlesFromDir(articlesDir = DEFAULT_ARTICLES_DIR) {
  const result = { vi: [], en: [] };

  for (const lang of ['vi', 'en']) {
    const langDir = path.join(articlesDir, lang);
    if (!fs.existsSync(langDir)) continue;

    const seenIds = new Set();
    const files = fs
      .readdirSync(langDir)
      .filter((name) => name.endsWith('.md') && !name.startsWith('.') && !name.startsWith('_'))
      .sort();

    for (const filename of files) {
      const fullPath = path.join(langDir, filename);
      const raw = fs.readFileSync(fullPath, 'utf8');
      const parsed = parseArticleMarkdown(raw, { lang, filename });
      if (!parsed) continue;
      if (seenIds.has(parsed.id)) {
        throw new Error(`Duplicate article id "${parsed.id}" in ${langDir}`);
      }
      seenIds.add(parsed.id);
      result[lang].push(parsed);
    }

    result[lang].sort((a, b) => b.rawDate.localeCompare(a.rawDate) || a.id.localeCompare(b.id));
  }

  const enIds = new Set(result.en.map((article) => article.id));
  for (const viArticle of result.vi) {
    if (!enIds.has(viArticle.id)) {
      result.en.push({ ...viArticle });
    }
  }
  result.en.sort((a, b) => b.rawDate.localeCompare(a.rawDate) || a.id.localeCompare(b.id));

  return result;
}

export function syncSitemapXml(sitemapPath, viArticles) {
  if (!fs.existsSync(sitemapPath)) return false;
  const current = fs.readFileSync(sitemapPath, 'utf8');

  const articleEntries = viArticles
    .map(
      (article) => `  <url>
    <loc>${SITE_ORIGIN}/kien-thuc-phap-luat/${article.id}/</loc>
    <lastmod>${article.rawDate}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`
    )
    .join('\n');

  const withoutOldArticles = current.replace(
    /\s*<url>\s*<loc>https:\/\/hoabestrong\.com\/kien-thuc-phap-luat\/[^<]+<\/loc>[\s\S]*?<\/url>/g,
    ''
  );

  const hubUrlPattern = /(<url>\s*<loc>https:\/\/hoabestrong\.com\/kien-thuc-phap-luat\/?<\/loc>[\s\S]*?<\/url>)/;
  if (!hubUrlPattern.test(withoutOldArticles)) {
    throw new Error('Could not find /kien-thuc-phap-luat hub entry in sitemap.xml');
  }

  const next = withoutOldArticles.replace(hubUrlPattern, `$1\n${articleEntries}`);
  if (next === current) return false;
  fs.writeFileSync(sitemapPath, next, 'utf8');
  return true;
}

function writeIfChanged(filePath, content) {
  if (fs.existsSync(filePath) && fs.readFileSync(filePath, 'utf8') === content) {
    return false;
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
  return true;
}

function main() {
  const articles = buildArticlesFromDir(DEFAULT_ARTICLES_DIR);
  const generatedCode = `// Auto-generated by scripts/build-articles.mjs from content/articles/. Do not edit manually.\nexport const GENERATED_ARTICLES = ${JSON.stringify(articles, null, 2)};\n`;
  writeIfChanged(DEFAULT_OUTPUT_FILE, generatedCode);
  syncSitemapXml(DEFAULT_SITEMAP_FILE, articles.vi);
  console.log(`Synced ${articles.vi.length} VI and ${articles.en.length} EN articles from content/articles/.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
