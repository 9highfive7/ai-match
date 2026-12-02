// 配点の偏りチェック：ai-match.html の SERVICES / QUESTIONS から配点を読み、右/左の全パターン（2^問題数）を総当たりする。
// 使い方: node tools/simulate-scores.js
// 目安: 単独マッチ率（サービスごと）の差が ±3pt 以内なら OK（spec-v2.md §3）
const fs = require("fs");
const path = require("path");

const html = fs.readFileSync(path.join(__dirname, "..", "ai-match.html"), "utf8");
const from = html.indexOf("const SERVICES"), to = html.indexOf("const REDUCED");
if (from < 0 || to < 0) { console.error("ai-match.html に SERVICES / QUESTIONS が見つかりません"); process.exit(1); }
const { SERVICES, QUESTIONS } = new Function(html.slice(from, to) + "; return { SERVICES, QUESTIONS };")();
const NAMES = SERVICES.map(s => s.name);
const T = QUESTIONS.map(q => q.s);
const S = NAMES.length;
if (T.length === 0) { console.error("QUESTIONS の配点が見つかりません"); process.exit(1); }
if (T.some(s => s.length !== S)) { console.error(`配点の数がサービス数（${S}）と合わないカードがあります`); process.exit(1); }

const N = T.length, total = 1 << N;
const ties = new Array(S + 1).fill(0);          // ties[k] = 1位がk者同点だった回数（k>=2）
const r = { single: new Array(S).fill(0), explore: 0, pct: [] };
for (let m = 0; m < total; m++) {
  const t = new Array(S).fill(0); let likes = 0, maxPossible = 0;
  T.forEach((s, i) => { if (m >> i & 1) { likes++; maxPossible += Math.max(...s); s.forEach((v, k) => t[k] += v); } });
  if (likes <= 1) { r.explore++; continue; }
  const top = Math.max(...t), k = t.filter(v => v === top).length;
  if (k > 1) { ties[k]++; continue; }
  r.single[t.indexOf(top)]++;
  r.pct.push(Math.round(60 + 39 * top / maxPossible));
}
const p = n => (n / total * 100).toFixed(1) + "%";
r.pct.sort((a, b) => a - b);
const spread = (Math.max(...r.single) - Math.min(...r.single)) / total * 100;
const tieLabel = { 2: "ダブル", 3: "トリプル" };

console.log(`サービス ${S}つ / 質問 ${N}問 / ${total}通り`);
console.log("合計点      :", NAMES.map((n, k) => `${n} ${T.reduce((a, s) => a + s[k], 0)}`).join(" / "));
console.log("単独マッチ  :", NAMES.map((n, k) => `${n} ${p(r.single[k])}`).join(" / "));
console.log("同点        :", ties.map((c, k) => k >= 2 ? `${tieLabel[k] || k + "者同点"} ${p(c)}` : null).filter(Boolean).join(" / "), " 探索中:", p(r.explore));
console.log("相性%       : min", r.pct[0], "/ 中央値", r.pct[r.pct.length >> 1], "/ max", r.pct.at(-1));
console.log(spread <= 3 ? `OK（単独マッチ率の差 ${spread.toFixed(1)}pt）` : `NG：単独マッチ率の差が ${spread.toFixed(1)}pt あります`);
process.exit(spread <= 3 ? 0 : 1);
