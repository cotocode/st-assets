#!/usr/bin/env node
/**
 * 扫描当前目录下的角色图片（*.webp / *.png / *.jpg / *.jpeg），按角色前缀自动生成 manifest.json。
 * 用法：node update-manifest.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PREFIXES = ['shen_xingci', 'gu_qingyue', 'sophia', 'tang_nianxia', 'su_qingxu', 'xiaowa'];
const IMG_RE = /\.(webp|png|jpe?g)$/i;

const files = fs.readdirSync(__dirname)
  .filter((f) => IMG_RE.test(f))
  .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));

const manifest = {};
for (const prefix of PREFIXES) {
  const matched = files.filter((f) => f.startsWith(prefix + '_'));
  if (matched.length > 0) manifest[prefix] = matched;
}

const outPath = path.join(__dirname, 'manifest.json');
fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log('[OK] 已更新 manifest.json：', Object.fromEntries(Object.entries(manifest).map(([k, v]) => [k, v.length + ' 张'])));
