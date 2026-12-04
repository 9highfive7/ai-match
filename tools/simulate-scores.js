// 配点の偏りチェック：ai-match.html の SERVICES / QUESTIONS から配点を読み、左/右の全パターンを総当たりする。
// 判定は2つ（spec-v2.md §4-3）：ふだん使い（kind: 'common' のカード・5サービス）と、コード編（kind: 'dev' のカード・5つ）
// 使い方: node tools/simulate-scores.js
// 合格ライン（spec-v2.md §3-4）:
//   1. ふだん使い：単独1位になる率の差が 3pt 以内／コード編：5pt 以内（問題数が少なく1パターンの重みが大きいため）
//   2. 「そのサービス寄りの答えを全部選んだ人」は、そのサービスが単独1位で、2位と10pt以上の差がつく
//   3. 相性%は最大でも 90%（100%とは言わない）
const fs = require("fs");
const path = require("path");

const html = fs.readFileSync(path.join(__dirname, "..", "ai-match.html"), "utf8");
const from = html.indexOf("const SERVICES"), to = html.indexOf("const REDUCED");
if (from < 0 || to < 0) { console.error("ai-match.html に SERVICES / QUESTIONS が見つかりません"); process.exit(1); }
// SERVICES と QUESTIONS の間に画面を触るコード（擬人化パターンの表示）があるので、document をダミーにして読む
const fakeDocument = { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] };
const { SERVICES, QUESTIONS } = new Function("document", "window", html.slice(from, to) + "; return { SERVICES, QUESTIONS };")(fakeDocument, {});
const num = (name) => { const m = html.match(new RegExp(name + "\\s*=\\s*(\\d+)")); return m ? Number(m[1]) : null; };
const PCT_MIN = num("PCT_MIN"), PCT_MAX = num("PCT_MAX");
const ids = (name) => JSON.parse(html.match(new RegExp("const " + name + "\\s*=\\s*(\\[[\\d,\\s]+\\])"))[1]);
const MAIN_IDS = ids("MAIN_IDS"), CODE_IDS = ids("CODE_IDS");
const S = SERVICES.length;
if (QUESTIONS.some(q => !q.a || !q.b || q.a.s.length !== S || q.b.s.length !== S)) { console.error(`左右の答えか配点の数（${S}）が合わないカードがあります`); process.exit(1); }
if (PCT_MIN == null || PCT_MAX == null) { console.error("PCT_MIN / PCT_MAX が見つかりません"); process.exit(1); }

let allOk = PCT_MAX <= 90;
function check(kind, label, svIds, limit) {
  const Q = QUESTIONS.filter(q => q.kind === kind).map(q => [q.a.s, q.b.s]);
  const names = svIds.map(k => SERVICES[k].name);
  const possible = svIds.map(k => Q.reduce((a, [A, B]) => a + Math.max(A[k], B[k]), 0));
  const pctOf = (t) => svIds.map((k, j) => Math.round(PCT_MIN + (PCT_MAX - PCT_MIN) * t[k] / possible[j]));
  const N = Q.length, total = 1 << N;
  const single = new Array(svIds.length).fill(0), tops = [], gaps = [];
  let ties = 0;
  for (let m = 0; m < total; m++) {
    const t = new Array(S).fill(0);
    Q.forEach(([A, B], i) => (m >> i & 1 ? B : A).forEach((v, k) => t[k] += v));
    const p = pctOf(t), top = Math.max(...p);
    if (p.filter(v => v === top).length > 1) { ties++; continue; }
    const i = p.indexOf(top);
    single[i]++; tops.push(top);
    gaps.push(top - Math.max(...p.filter((_, j) => j !== i)));
  }
  const pc = n => (n / total * 100).toFixed(1) + "%";
  const med = a => [...a].sort((x, y) => x - y)[a.length >> 1];
  const spread = (Math.max(...single) - Math.min(...single)) / total * 100;
  console.log(`■ ${label}（${N}問 / ${total}通り）`);
  console.log("  取れる最高点:", names.map((n, j) => `${n} ${possible[j]}`).join(" / "));
  console.log("  単独1位     :", names.map((n, j) => `${n} ${pc(single[j])}`).join(" / "), ` 同点 ${pc(ties)}`);
  console.log("  1位の相性%  : min", Math.min(...tops), "/ 中央値", med(tops), "/ max", Math.max(...tops));
  console.log("  1位と2位の差: 中央値", med(gaps), "pt / 差3pt以下", (gaps.filter(g => g <= 3).length / gaps.length * 100).toFixed(0) + "%");
  let personaOk = true;
  svIds.forEach((k, j) => {
    const t = new Array(S).fill(0);
    Q.forEach(([A, B]) => (B[k] > A[k] ? B : A).forEach((v, x) => t[x] += v));
    const p = pctOf(t), order = p.map((v, x) => [v, x]).sort((a, b) => b[0] - a[0]);
    const ok = order[0][1] === j && order[0][0] - order[1][0] >= 10;
    if (!ok) personaOk = false;
    console.log(`    ${ok ? "OK" : "NG"} ${names[j]}寄り → ` + order.slice(0, 3).map(([v, x]) => `${names[x]} ${v}%`).join(", "));
  });
  const ok = spread <= limit && personaOk;
  console.log(`  ${spread <= limit ? "OK" : "NG"}（単独1位の率の差 ${spread.toFixed(1)}pt、合格ライン ${limit}pt）`);
  if (!ok) allOk = false;
}
check("common", "ふだん使い", MAIN_IDS, 3);
check("dev", "コード編", CODE_IDS, 5);
console.log(PCT_MAX <= 90 ? `OK（相性%の上限 ${PCT_MAX}%）` : `NG：相性%の上限が ${PCT_MAX}% です`);
process.exit(allOk ? 0 : 1);
