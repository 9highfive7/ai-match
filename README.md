# AIマッチ診断

マッチングアプリ風のカードを12枚スワイプすると、自分に合うAIサービス（ChatGPT / Gemini / Claude / Copilot）と、会社補助（月5,000円まで）の目安がわかる社内向け診断ページです。2027年1月に始まるAIサブスク補助にあわせて作っています。

- 依存なしのHTML 1ファイル（Vanilla JS）。回答はどこにも送信・保存しません
- 公開ページ（GitHub Pages、URLを知っていれば誰でも閲覧可）：https://9highfive7.github.io/ai-match/
- 公開ページ（claude.ai、共有設定した人のみ閲覧可）：https://claude.ai/artifact/NyuK9S9btLZLNhMJ1G7HKK

## ファイル

| ファイル | 内容 |
|----------|------|
| `ai-match.html` | 本体。ブラウザで直接開けます |
| `dist/ai-match.html` | claude.ai のページ公開用（`tools/build-page.js` で生成） |
| `spec-v2.md` | 仕様 v2.2（配点・判定ロジック・人事確認結果・テスト観点） |
| `card-mockup.html` | カード見た目の認識合わせ用モック（A案を採用） |
| `Aimatutizhen Duan.html` | 最初の試作（MUSE案ベース、参考として保存） |
| `tools/simulate-scores.js` | 配点の偏りチェック（全4096通りを総当たり） |
| `tools/build-page.js` | 公開用ファイルの生成 |

## 使い方

```bash
# 配点を変えたら必ず実行（単独マッチ率の差が±3pt以内なら OK）
node tools/simulate-scores.js

# 公開用ファイルを作り直す
node tools/build-page.js
```

## 公開前に確認すること

- [ ] 各プランの税込・円換算の月額を公式サイトで確認し、`ai-match.html` の `SERVICES` にある `priceJpy` と `checkedAt` に記入（空のあいだは「要確認」表示）
- [ ] 公式サイトのURL（`officialUrl`）が開けるか確認
- [ ] 公式アイコン（`LOGOS`）が各社の最新ロゴのままか確認（ロゴ変更があれば各社公式サイトから取り直す）
- [ ] iPhone / Android の実機で、スワイプとページのスクロールが干渉しないか確認

## 社内ルール（2026-12-02 人事確認済み）

- 補助は月5,000円まで。月払いのみ（年払いは対象外）。毎月請求書を提出
- 会社の情報・現場の情報・個人情報はAIに入力しない

### 未定（決まるまでページには書かない）

- 税込かどうか、ドル建てプランの円換算の基準
- アプリからの契約が対象か、複数契約の扱い
