// 配点の偏りチェック：ai-match.html の SERVICES / QUESTIONS から配点を読み、左/右の全パターン（2^問題数）を総当たりする。
// 使い方: node tools/simulate-scores.js
// 合格ライン（spec-v2.md §3-3）:
//   1. 単独マッチ率（サービスごと）の差が ±3pt 以内 … どのAIも同じくらい出る
//   2. 単独マッチのとき、1位と2位の相性%の差が3pt以下になる割合が 15% 以下 … 「差が出ない」結果になりにくい
const fs = require("fs");
const path = require("path");

const html = fs.readFileSync(path.join(__dirname, "..", "ai-match.html"), "utf8");
const from = html.indexOf("const SERVICES"), to = html.indexOf("const REDUCED");
if (from < 0 || to < 0) { console.error("ai-match.html に SERVICES / QUESTIONS が見つかりません"); process.exit(1); }
// SERVICES と QUESTIONS の間に画面を触るコード（擬人化パターンの表示）があるので、document をダミーにして読む
const fakeDocument = { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] };
const { SERVICES, QUESTIONS } = new Function("document", "window", html.slice(from, to) + "; return { SERVICES, QUESTIONS };")(fakeDocument, {});
const NAMES = SERVICES.map(s => s.name);
const S = NAMES.length;
if (QUESTIONS.length === 0) { console.error("QUESTIONS が見つかりません"); process.exit(1); }
if (QUESTIONS.some(q => !q.a || !q.b)) { console.error("左（a）・右（b）の答えがないカードがあります"); process.exit(1); }
if (QUESTIONS.some(q => q.a.s.length !== S || q.b.s.length !== S)) { console.error(`配点の数がサービス数（${S}）と合わない答えがあります`); process.exit(1); }
const Q = QUESTIONS.map(q => [q.a.s, q.b.s]);

const N = Q.length, total = 1 << N;
const possible = NAMES.map((_, k) => Q.reduce((a, [A, B]) => a + Math.max(A[k], B[k]), 0));
const pct = (t, k) => Math.round(100 * t[k] / possible[k]);
const ties = new Array(S + 1).fill(0);          // ties[k] = 1位がk者同点だった回数（k>=2）
const single = new Array(S).fill(0), tops = [], gaps = [];
const sides = NAMES.map((_, k) => [Q.filter(([A]) => A[k] >= 3).length, Q.filter(([, B]) => B[k] >= 3).length]);

for (let m = 0; m < total; m++) {
  const t = new Array(S).fill(0);
  Q.forEach(([A, B], i) => (m >> i & 1 ? B : A).forEach((v, k) => t[k] += v));
  const top = Math.max(...t), k = t.filter(v => v === top).length;
  if (k > 1) { ties[k]++; continue; }
  const i = t.indexOf(top);
  single[i]++;
  tops.push(pct(t, i));
  gaps.push(pct(t, i) - Math.max(...t.map((_, j) => j === i ? -Infinity : pct(t, j))));
}
const p = n => (n / total * 100).toFixed(1) + "%";
const med = a => [...a].sort((x, y) => x - y)[a.length >> 1];
const spread = (Math.max(...single) - Math.min(...single)) / total * 100;
const closeRate = gaps.filter(g => g <= 3).length / gaps.length * 100;
const tieLabel = { 2: "ダブル", 3: "トリプル" };

console.log(`サービス ${S}つ / 二択 ${N}問 / ${total}通り`);
console.log("取れる最高点:", NAMES.map((n, k) => `${n} ${possible[k]}`).join(" / "));
console.log("得意の左右  :", NAMES.map((n, k) => `${n} 左${sides[k][0]}・右${sides[k][1]}`).join(" / "));
console.log("単独マッチ  :", NAMES.map((n, k) => `${n} ${p(single[k])}`).join(" / "));
console.log("同点        :", ties.map((c, k) => k >= 2 && c ? `${tieLabel[k] || k + "者同点"} ${p(c)}` : null).filter(Boolean).join(" / "));
console.log("1位の相性%  : min", Math.min(...tops), "/ 中央値", med(tops), "/ max", Math.max(...tops));
console.log("1位と2位の差: 中央値", med(gaps), "pt / 差3pt以下", closeRate.toFixed(0) + "%");
const ok1 = spread <= 3, ok2 = closeRate <= 15;
console.log(ok1 ? `OK（単独マッチ率の差 ${spread.toFixed(1)}pt）` : `NG：単独マッチ率の差が ${spread.toFixed(1)}pt あります`);
console.log(ok2 ? `OK（1位と2位の差が3pt以下は ${closeRate.toFixed(0)}%）` : `NG：1位と2位の差が3pt以下の結果が ${closeRate.toFixed(0)}% あります`);
process.exit(ok1 && ok2 ? 0 : 1);
