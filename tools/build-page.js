// claude.ai のページ公開用ファイルを作る：ai-match.html → dist/ai-match.html
// - 公開時に <!doctype>/<html>/<head>/<body> は自動で付くため、それらと charset/viewport の meta を取り除く
// - img/ 以下の画像は1ファイルで動くように data URI に埋め込む
// 使い方: node tools/build-page.js
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
let s = fs.readFileSync(path.join(root, "ai-match.html"), "utf8");
s = s
  .replace(/<!doctype html>\s*/i, "")
  .replace(/<html[^>]*>\s*/i, "").replace(/<\/html>\s*/i, "")
  .replace(/<head>\s*/i, "").replace(/<\/head>\s*/i, "")
  .replace(/<body>\s*/i, "").replace(/<\/body>\s*/i, "")
  .replace(/<meta charset="[^"]*"\s*\/?>\s*/i, "")
  .replace(/<meta name="viewport"[^>]*>\s*/i, "");
s = '<script>document.documentElement.lang = "ja";</script>\n' + s;

let count = 0;
s = s.replace(/(["'])(img\/[\w\/.-]+\.jpe?g)\1/g, (_, q, rel) => {
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) { console.error("画像が見つかりません: " + rel); process.exit(1); }
  count++;
  return q + "data:image/jpeg;base64," + fs.readFileSync(file).toString("base64") + q;
});

if (/<\/?(html|head|body)\b|<!doctype/i.test(s)) { console.error("ラッパータグが残っています"); process.exit(1); }
if (/["']img\//.test(s)) { console.error("埋め込めていない画像パスがあります"); process.exit(1); }
fs.mkdirSync(path.join(root, "dist"), { recursive: true });
fs.writeFileSync(path.join(root, "dist", "ai-match.html"), s);
console.log(`dist/ai-match.html を作成しました（画像 ${count} 枚を埋め込み、${(s.length / 1024 / 1024).toFixed(2)} MB）`);
