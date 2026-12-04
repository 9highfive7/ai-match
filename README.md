# AIマッチ診断

マッチングアプリ風の「どっち派？」二択カード（12問、コードを書く人は18問）をスワイプすると、自分に合うAIサービス（ChatGPT / Gemini / Claude / Microsoft Copilot / GitHub Copilot / Cursor / Perplexity）と、会社補助（料金の50%、1サービスにつき月5,000円まで）の目安がわかる社内向け診断ページです。2027年1月に始まるAIサブスク補助にあわせて作っています。

- 依存なしのHTML（Vanilla JS）＋画像フォルダ `img/`。回答はどこにも送信・保存しません
- 最初に操作する人の性別（男性／女性／答えない）を選び、AIパートナーは反対の性別（答えない場合は男女ミックス）で表示します
- 公開ページ（GitHub Pages、URLを知っていれば誰でも閲覧可）：https://9highfive7.github.io/ai-match/
- 公開ページ（claude.ai、共有設定した人のみ閲覧可）：https://claude.ai/artifact/NyuK9S9btLZLNhMJ1G7HKK

## ファイル

| ファイル | 内容 |
|----------|------|
| `ai-match.html` | 本体。`img/` と同じ場所に置けばブラウザで直接開けます |
| `img/partner/` | AIパートナーの写真（サービスID-male / female.jpg） |
| `img/card/` | 二択カードの答えごとの写真（q01〜q15.jpg を使い回し。どの答えにどれを使うかは ai-match.html の QUESTIONS が正） |
| `dist/ai-match.html` | claude.ai のページ公開用。画像を埋め込んだ1ファイル（`tools/build-page.js` で生成） |
| `spec-v2.md` | 仕様 v2.5（配点・判定ロジック・料金の確認結果・人事確認結果・テスト観点） |
| `card-mockup.html` | カード見た目の認識合わせ用モック（A案を採用。「わかる！」型のころのまま） |
| `Aimatutizhen Duan.html` | 最初の試作（MUSE案ベース、参考として保存） |
| `tools/simulate-scores.js` | 配点の偏りと差の開き方のチェック（ふだん使い・コード編をそれぞれ全通り総当たり） |
| `tools/build-page.js` | 公開用ファイルの生成 |

## 使い方

```bash
# 配点を変えたら必ず実行（OK だけなら合格。合格ラインは spec-v2.md §3-4）
node tools/simulate-scores.js

# 公開用ファイルを作り直す（ai-match.html か img/ を変えたら実行）
node tools/build-page.js
```

## 公開前に確認すること

- [x] 各プランの月額を確認し、`ai-match.html` の `SERVICES` の `priceJpy` と `checkedAt` に記入（2026-12-02。確認元は spec-v2.md §6-2）
- [ ] ChatGPT・Cursor・Perplexity は公式ページを直接開けなかったので、公開前にブラウザで一度確認
- [ ] コード編の表示（Claude Pro で Claude Code、ChatGPT Plus で Codex、Google AI Pro で Antigravity が使えるか）を各社の公式で確認
- [ ] 公式サイトのURL（`officialUrl`）が開けるか確認
- [ ] 公式アイコン（`LOGOS`）が各社の最新ロゴのままか確認（ロゴ変更があれば各社公式サイトから取り直す）
- [ ] iPhone / Android の実機で、スワイプとページのスクロールが干渉しないか確認

## 社内ルール（2026-12-02 人事確認済み、補助の割合は 2026-12-04 追加）

- 補助は契約料金の50%（1サービスにつき月5,000円まで）。月払いのみ（年払いは対象外）。毎月請求書を提出
- 会社の情報・現場の情報・個人情報はAIに入力しない

### 未定（決まるまでページには書かない）

- 税込かどうか、ドル建てプランの円換算の基準
- アプリからの契約が対象か、複数契約の扱い
