import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST_PROTOTYPE = path.join(ROOT_DIR, 'dist-prototype');
const INDEX_PATH = path.join(DIST_PROTOTYPE, 'index.html');
const OUT_PATH = path.join(DIST_PROTOTYPE, 'crm-prototype.html');

if (!fs.existsSync(INDEX_PATH)) {
  throw new Error('dist-prototype/index.html not found. Run vite build --config vite.prototype.config.js first.');
}

let html = fs.readFileSync(INDEX_PATH, 'utf8');

// Strip any modulepreload tags that reference ./assets/
html = html.replace(/<link[^>]+rel="modulepreload"[^>]*>\s*/gi, '');

// Inline all stylesheet links pointing to ./assets/*.css
html = html.replace(
  /<link[^>]+rel="stylesheet"[^>]+href="(\.\/assets\/[^"]+\.css)"[^>]*>/gi,
  (_, relHref) => {
    const assetPath = path.join(DIST_PROTOTYPE, relHref.replace(/^\.\//, ''));
    const css = fs.readFileSync(assetPath, 'utf8').replace(/<\/style/gi, '<\\/style');
    return `<style>\n${css}\n</style>`;
  }
);

// Inline all module scripts pointing to ./assets/*.js
html = html.replace(
  /<script\b([^>]*)src="(\.\/assets\/[^"]+\.js)"([^>]*)><\/script>/gi,
  (_, preAttrs, relHref, postAttrs) => {
    const assetPath = path.join(DIST_PROTOTYPE, relHref.replace(/^\.\//, ''));
    const js = fs.readFileSync(assetPath, 'utf8').replace(/<\/script/gi, '<\\/script');
    const isModule = /type="module"/i.test(preAttrs) || /type="module"/i.test(postAttrs);
    return isModule
      ? `<script type="module">\n${js}\n</script>`
      : `<script>\n${js}\n</script>`;
  }
);

if (/\.\/assets\//.test(html)) {
  throw new Error('Found un-inlined ./assets/ references remaining in crm-prototype.html.');
}

fs.writeFileSync(OUT_PATH, html, 'utf8');
console.log(`Bundled standalone CRM prototype (${(Buffer.byteLength(html, 'utf8') / 1024).toFixed(1)} KB) -> ${OUT_PATH}`);
