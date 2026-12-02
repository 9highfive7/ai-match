// claude.ai のページ公開用ファイルを作る：ai-match.html → dist/ai-match.html
// 公開時に <!doctype>/<html>/<head>/<body> は自動で付くため、それらと charset/viewport の meta を取り除く。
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
  .replace(/<meta charset="utf-8" \/>\s*/i, "")
  .replace(/<meta name="viewport"[^>]*>\s*/i, "")
  .replace(/(<meta name="claude:viewport-fit-sides"[^>]*>)/, '$1\n<script>document.documentElement.lang = "ja";</script>');

if (/<\/?(html|head|body)\b|<!doctype/i.test(s)) { console.error("ラッパータグが残っています"); process.exit(1); }
fs.mkdirSync(path.join(root, "dist"), { recursive: true });
fs.writeFileSync(path.join(root, "dist", "ai-match.html"), s);
console.log("dist/ai-match.html を作成しました（" + s.length + " 文字）");
