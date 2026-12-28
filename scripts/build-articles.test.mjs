import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  buildArticlesFromDir,
  cleanObsidianText,
  parseArticleMarkdown,
  parseFrontmatter,
  syncSitemapXml,
} from './build-articles.mjs';

test('parseFrontmatter parses booleans, quoted strings, and YAML lists', () => {
  const raw = `---
id: "bai-test"
published: false
title: "Tiêu đề: có dấu hai chấm"
summary: 'Single ''quoted'' text'
tags:
  - bai-viet
  - vi
---

Nội dung đoạn một.`;

  const { data, body } = parseFrontmatter(raw);
  assert.equal(data.id, 'bai-test');
  assert.equal(data.published, false);
  assert.equal(data.title, 'Tiêu đề: có dấu hai chấm');
  assert.equal(data.summary, "Single 'quoted' text");
  assert.deepEqual(data.tags, ['bai-viet', 'vi']);
  assert.equal(body.trim(), 'Nội dung đoạn một.');
});

test('cleanObsidianText strips %%comments%% and resolves [[wikilinks]] cleanly', () => {
  const input =
    'Căn cứ [[BLDS 2015|Điều 328 BLDS 2015]] và [[Án lệ 03]]\n%%ghi chú nội bộ%%\ntrước Tòa.';
  assert.equal(cleanObsidianText(input), 'Căn cứ Điều 328 BLDS 2015 và Án lệ 03 trước Tòa.');
});

test('parseArticleMarkdown parses table, footnote, closing paragraphs, and skips published: false drafts', () => {
  const draft = `---
id: "nhap"
published: false
title: "Bản nháp"
---

Chưa xuất bản.`;
  assert.equal(parseArticleMarkdown(draft, { lang: 'vi', filename: 'nhap.md' }), null);

  const publishedMd = `---
id: "phan-tich-hop-dong"
published: true
displayTitle: "Phân Tích Hợp Đồng"
rawDate: "2026-12-01"
badge: "HỢP ĐỒNG"
---

Đoạn mở đầu với [[BLDS 2015|Điều 401]]. %%nháp%%

| Cột A | Cột B |
| --- | --- |
| Giá trị 1 | Nội dung [[Văn bản\\|rút gọn]] |

> (*) Chú thích bảng.

Đoạn kết luận cuối bài.`;

  const article = parseArticleMarkdown(publishedMd, {
    lang: 'vi',
    filename: 'phan-tich-hop-dong.md',
  });

  assert.equal(article.id, 'phan-tich-hop-dong');
  assert.equal(article.title, 'PHÂN TÍCH HỢP ĐỒNG');
  assert.equal(article.displayTitle, 'Phân Tích Hợp Đồng');
  assert.equal(article.date, '1 Tháng 12, 2026');
  assert.equal(article.rawDate, '2026-12-01');
  assert.deepEqual(article.introParagraphs, ['Đoạn mở đầu với Điều 401.']);
  assert.deepEqual(article.table, {
    headers: ['Cột A', 'Cột B'],
    rows: [['Giá trị 1', 'Nội dung rút gọn']],
    footnote: '(*) Chú thích bảng.',
  });
  assert.deepEqual(article.closingParagraphs, ['Đoạn kết luận cuối bài.']);
});

test('parseArticleMarkdown supports articles without tables and fills defaults', () => {
  const md = `---
displayTitle: "Ghi Chú Tố Tụng Nhanh"
rawDate: "2026-12-10"
---

Đoạn thứ nhất trình bày ngắn gọn về thời hiệu khởi kiện.

Đoạn thứ hai lưu ý người đọc giữ chứng từ gốc.`;

  const article = parseArticleMarkdown(md, {
    lang: 'vi',
    filename: 'ghi-chu-to-tung-nhanh.md',
  });

  assert.equal(article.id, 'ghi-chu-to-tung-nhanh');
  assert.equal(article.table, undefined);
  assert.deepEqual(article.introParagraphs, [
    'Đoạn thứ nhất trình bày ngắn gọn về thời hiệu khởi kiện.',
    'Đoạn thứ hai lưu ý người đọc giữ chứng từ gốc.',
  ]);
  assert.deepEqual(article.closingParagraphs, []);
  assert.ok(article.readTime.includes('phút đọc'));
});

test('buildArticlesFromDir falls back EN to VI when translation file is not yet created and syncSitemapXml updates URLs', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'obsidian-articles-'));
  try {
    fs.mkdirSync(path.join(tmpDir, 'vi'), { recursive: true });
    fs.mkdirSync(path.join(tmpDir, 'en'), { recursive: true });
    fs.writeFileSync(
      path.join(tmpDir, 'vi', 'bai-moi.md'),
      `---\npublished: true\ndisplayTitle: "Bài Mới"\nrawDate: "2026-12-12"\n---\n\nNội dung mới.`,
      'utf8'
    );
    fs.writeFileSync(
      path.join(tmpDir, 'vi', 'bai-nhap.md'),
      `---\npublished: false\ndisplayTitle: "Nháp"\nrawDate: "2026-12-13"\n---\n\nChưa xong.`,
      'utf8'
    );

    const built = buildArticlesFromDir(tmpDir);
    assert.equal(built.vi.length, 1);
    assert.equal(built.en.length, 1);
    assert.equal(built.vi[0].id, 'bai-moi');
    assert.equal(built.en[0].id, 'bai-moi');

    const tmpSitemap = path.join(tmpDir, 'sitemap.xml');
    fs.writeFileSync(
      tmpSitemap,
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset>\n  <url>\n    <loc>https://hoabestrong.com/kien-thuc-phap-luat/</loc>\n  </url>\n  <url>\n    <loc>https://hoabestrong.com/kien-thuc-phap-luat/cu/</loc>\n  </url>\n</urlset>`,
      'utf8'
    );
    const changed = syncSitemapXml(tmpSitemap, built.vi);
    assert.equal(changed, true);
    const xml = fs.readFileSync(tmpSitemap, 'utf8');
    assert.ok(xml.includes('<loc>https://hoabestrong.com/kien-thuc-phap-luat/bai-moi/</loc>'));
    assert.equal(xml.includes('/cu/</loc>'), false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('parseArticleMarkdown parses optional checklist frontmatter with Obsidian cleanup and default title', () => {
  const withCustomTitle = `---
displayTitle: "Bài Có Checklist"
rawDate: "2026-12-28"
checklistTitle: "Danh mục kiểm tra nhanh"
checklist:
  - "Chuẩn bị [[Luật Đất đai|CCCD bản sao]] %%kiểm tra hạn%%"
  - "Đơn yêu cầu hòa giải"
---

Nội dung hướng dẫn.`;

  const parsed = parseArticleMarkdown(withCustomTitle, {
    lang: 'vi',
    filename: 'bai-co-checklist.md',
  });
  assert.deepEqual(parsed.checklist, {
    title: 'Danh mục kiểm tra nhanh',
    items: ['Chuẩn bị CCCD bản sao', 'Đơn yêu cầu hòa giải'],
  });

  const withDefaultTitle = `---
displayTitle: "Checklist Article"
rawDate: "2026-12-28"
checklist:
  - "Prepare ID copy"
---

Guide body.`;
  const parsedEn = parseArticleMarkdown(withDefaultTitle, {
    lang: 'en',
    filename: 'checklist-article.md',
  });
  assert.deepEqual(parsedEn.checklist, {
    title: 'Document & Procedure Self-Checklist',
    items: ['Prepare ID copy'],
  });
});

test('content/articles vault loads published VI and EN articles cleanly', () => {
  const vault = buildArticlesFromDir(new URL('../content/articles', import.meta.url).pathname);
  assert.equal(vault.vi.length >= 10, true);
  assert.equal(vault.en.length >= vault.vi.length, true);
  for (const article of vault.vi) {
    assert.ok(/^[a-z0-9-]+$/.test(article.id));
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(article.rawDate));
    assert.equal(article.introParagraphs.length > 0, true);
  }
});
