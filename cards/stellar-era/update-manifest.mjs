#!/usr/bin/env node
/**
 * 扫描当前目录下的角色图片与 deck/ 牌桌图片，按文件内容生成 8 位短哈希版本参数 (?v=xxxxxxxx)，
 * 输出 manifest.json，彻底避免 jsDelivr / 浏览器强缓存导致同名覆写不生效。
 * 用法：node update-manifest.mjs
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PREFIXES = ['shen_xingci', 'gu_qingyue', 'sophia', 'tang_nianxia', 'su_qingxu', 'xiaowa'];
const IMG_RE = /\.(webp|png|jpe?g)$/i;

function hash8(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha1').update(buf).digest('hex').slice(0, 8);
}

const files = fs.readdirSync(__dirname)
  .filter((f) => IMG_RE.test(f))
  .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));

const manifest = {};
for (const prefix of PREFIXES) {
  const matched = files.filter((f) => f.startsWith(prefix + '_'));
  if (matched.length > 0) {
    manifest[prefix] = matched.map((f) => `${f}?v=${hash8(path.join(__dirname, f))}`);
  }
}

const deckDir = path.join(__dirname, 'deck');
if (fs.existsSync(deckDir)) {
  const deckFiles = fs.readdirSync(deckDir)
    .filter((f) => IMG_RE.test(f))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  const deckMap = {};
  for (const f of deckFiles) {
    const slug = f.replace(IMG_RE, '');
    deckMap[slug] = `deck/${f}?v=${hash8(path.join(deckDir, f))}`;
  }
  if (Object.keys(deckMap).length > 0) {
    manifest.deck = deckMap;
  }
}

const outPath = path.join(__dirname, 'manifest.json');
fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
const summary = Object.fromEntries(
  Object.entries(manifest).map(([k, v]) => [k, Array.isArray(v) ? `${v.length} 张` : `${Object.keys(v).length} 张`])
);
console.log('[OK] 已更新 manifest.json：', summary);
