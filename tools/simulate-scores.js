// 配点の偏りチェック：ai-match.html の QUESTIONS から配点を読み、右/左の全1024通りを総当たりする。
// 使い方: node tools/simulate-scores.js
// 目安: 単独マッチ率（ChatGPT / Gemini / Claude）の差が ±3pt 以内なら OK（spec-v2.md §3）
const fs = require("fs");
const path = require("path");

const html = fs.readFileSync(path.join(__dirname, "..", "ai-match.html"), "utf8");
const block = html.slice(html.indexOf("var QUESTIONS"), html.indexOf("var SUBSIDY_RULES"));
const T = [...block.matchAll(/s: \[(\d+), (\d+), (\d+)\]/g)].map(m => m.slice(1).map(Number));
const NAMES = ["ChatGPT", "Gemini", "Claude"];
if (T.length === 0) { console.error("QUESTIONS の配点が見つかりません"); process.exit(1); }

const N = T.length, total = 1 << N;
const r = { single: [0, 0, 0], double: 0, triple: 0, explore: 0, pct: [] };
for (let m = 0; m < total; m++) {
  const t = [0, 0, 0]; let likes = 0, maxPossible = 0;
  T.forEach((s, i) => { if (m >> i & 1) { likes++; maxPossible += Math.max(...s); s.forEach((v, k) => t[k] += v); } });
  if (likes <= 1) { r.explore++; continue; }
  const o = [0, 1, 2].sort((a, b) => t[b] - t[a] || a - b);
  if (t[o[0]] === t[o[2]]) { r.triple++; continue; }
  if (t[o[0]] === t[o[1]]) { r.double++; continue; }
  r.single[o[0]]++;
  r.pct.push(Math.round(60 + 39 * t[o[0]] / maxPossible));
}
const p = n => (n / total * 100).toFixed(1) + "%";
r.pct.sort((a, b) => a - b);
const spread = (Math.max(...r.single) - Math.min(...r.single)) / total * 100;

console.log(`質問 ${N}問 / ${total}通り`);
console.log("合計点      :", NAMES.map((n, k) => `${n} ${T.reduce((a, s) => a + s[k], 0)}`).join(" / "));
console.log("単独マッチ  :", NAMES.map((n, k) => `${n} ${p(r.single[k])}`).join(" / "));
console.log("ダブル      :", p(r.double), " トリプル:", p(r.triple), " 探索中:", p(r.explore));
console.log("相性%       : min", r.pct[0], "/ 中央値", r.pct[r.pct.length >> 1], "/ max", r.pct.at(-1));
console.log(spread <= 3 ? `OK（単独マッチ率の差 ${spread.toFixed(1)}pt）` : `NG：単独マッチ率の差が ${spread.toFixed(1)}pt あります`);
process.exit(spread <= 3 ? 0 : 1);
