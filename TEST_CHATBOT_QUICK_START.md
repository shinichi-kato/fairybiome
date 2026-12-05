# 🤖 チャットボット テスト環境 - クイックスタートガイド

開発中のAurulaチャットボットとCopilotが会話してテストする環境が完成しました！

## 🚀 3つのテスト方法

### 1️⃣ ブラウザテストダッシュボード（推奨）

最も直感的で、リアルタイムに動作確認できます。

```bash
# 開発サーバー起動
npm run dev

# ブラウザで以下を開く
# http://localhost:3000/test-chatbot
```

**できること**：
- ✨ リアルタイムでチャットボットと会話
- 📋 テストケース一覧から自動実行
- 📊 各メッセージのエピソード選択とスコアを表示
- 💾 会話結果をJSON形式でエクスポート
- 🔄 リセットして新たなテスト開始

**画面構成**：
```
┌─────────────────────────────────────────┐
│  🤖 チャットボット テストダッシュボード   │
├─────────────────────────────────────────┤
│                                         │
│  チャットエリア      テストケースパネル  │
│  ┌────────────┐    ┌──────────────┐   │
│  │            │    │学校関連       │   │
│  │  会話表示  │    │greeting      │   │
│  │  スコア情報│    │fortune       │   │
│  │            │    │reframing     │   │
│  │入力フィールド  │    │notFound      │   │
│  └────────────┘    └──────────────┘   │
└─────────────────────────────────────────┘
```

### 2️⃣ コマンドラインテスト（CI/CD向け）

自動テストと結果レポート生成に最適です。

```bash
# テスト実行（結果を表示）
node scripts/test-chatbot-automation.mjs

# 詳細出力
node scripts/test-chatbot-automation.mjs --verbose

# 結果をJSON形式で保存
node scripts/test-chatbot-automation.mjs --export results.json
```

**出力例**：
```
======================================================================
🤖 チャットボット自動テスト開始
======================================================================

✅ greeting - 挨拶
✅ greeting - 日常会話
❌ 学校 - 基本
❌ 学校 - 友達関係
...

======================================================================
📊 テスト結果サマリー
======================================================================
✅ 成功: 2/10
❌ 失敗: 8/10
⏱️  実行時間: 8ms
成功率: 20.0%
======================================================================
```

### 3️⃣ HTMLレポート生成（結果分析向け）

テスト結果を美しいHTMLレポートで可視化します。

```bash
# テスト実行して結果を保存
node scripts/test-chatbot-automation.mjs --export results.json

# HTMLレポート生成
node scripts/test-chatbot-report.mjs results.json

# ブラウザで開く
open report.html  # macOS
# または
start report.html  # Windows
# または
firefox report.html  # Linux
```

## 🧪 テストケース一覧

| テストID | 入力 | 期待するエピソード | 説明 |
|---------|------|------------------|------|
| `greeting-hello` | こんにちは | greeting.episode | 基本的な挨拶 |
| `greeting-howday` | 今日はどう？ | greeting.episode | 日常会話 |
| `school-basics` | 学校生活について教えて | school.episode | 学校関連 |
| `school-friends` | 学校での友達関係について | school.episode | 友達関連 |
| `fortune-divination` | 占いをしてください | fortune.episode | 占い要求 |
| `fortune-luck` | 明日の運勢は？ | fortune.episode | 運勢質問 |
| `reframing-tired` | 最近疲れました | reframing.episode | 感情的 |
| `reframing-help` | どうしたらいい？ | reframing.episode | 相談 |
| `notfound-gibberish` | xyzzzzzzz | notFound.episode | 未対応キーワード |
| `notfound-unknown` | わけわかりません | notFound.episode | 不明な入力 |

## 💡 使用例

### 例1: 新機能の開発確認

```bash
# 1. 開発サーバー起動
npm run dev

# 2. ブラウザで http://localhost:3000/test-chatbot を開く

# 3. 新しいエピソードをテスト
# - 右側のテストケースをクリックして実行
# - または左側のチャットエリアに直接入力

# 4. メタデータ表示で選択エピソードを確認
# - 📌 Episode: school.episode
# - ⭐ Score: 6.50
```

### 例2: CI/CDパイプラインに組み込む

```bash
#!/bin/bash
# .github/workflows/test.yml 内で実行

- name: Run chatbot tests
  run: |
    node scripts/test-chatbot-automation.mjs --export results.json
    node scripts/test-chatbot-report.mjs results.json --output test-report.html

- name: Upload report
  uses: actions/upload-artifact@v3
  with:
    name: chatbot-test-report
    path: test-report.html
```

### 例3: Copilotと会話しながらテスト

```
👤 ユーザー:
"チャットボットをテストしてください。
http://localhost:3000/test-chatbot にアクセスして
以下のテストケースを実行してください：

1. 「学校生活について教えて」入力時に school.episode が選択される
2. 「こんにちは」入力時に greeting.episode が選択される
3. 複数ターンで会話が続く

テストの様子をスクリーンショットとともに
結果をレポートしてください。"

🤖 Copilot:
(ブラウザを開いて、テストを実行して、スクリーンショットを撮影)
(テスト結果を分析して、推奨される改善を提案)
```

## 🔧 トラブルシューティング

### Q: テストダッシュボードが開かない

**A**: 開発サーバーが起動していることを確認してください。
```bash
# サーバーログで確認
npm run dev

# 別ターミナルで確認
curl -s http://localhost:3000/test-chatbot | head -20
```

### Q: テストが全て失敗する

**A**: school.episode が存在しないか、エピソード形式が異なる可能性があります。
```bash
# ファイル確認
ls -la static/bots/Aurula/*.episode.json

# school.episode を確認
head -20 static/bots/Aurula/school.episode.json
```

### Q: スコアが0になっている

**A**: キーワード抽出ロジックを確認してください。
```bash
# verbose フラグで詳細確認
node scripts/test-chatbot-automation.mjs --verbose
```

## 📁 ファイル構成

```
fairybiome/
├── src/app/test-chatbot/
│   └── page.tsx                        # テストダッシュボード UI
├── src/app/api/test-chat/
│   └── route.ts                        # テスト API エンドポイント
├── scripts/
│   ├── test-chatbot-automation.mjs     # 自動テスト実行スクリプト
│   └── test-chatbot-report.mjs         # HTML レポート生成スクリプト
├── TEST_CHATBOT_GUIDE.md               # 詳細ガイド（このファイル）
└── TEST_CHATBOT_QUICK_START.md         # クイックスタート（このファイル）
```

## 📊 API リファレンス

### POST /api/test-chat

```bash
curl -X POST http://localhost:3000/api/test-chat \
  -H "Content-Type: application/json" \
  -d '{"message":"学校について教えて"}'
```

**レスポンス**:
```json
{
  "message": "学校のことですね。学校での経験は大事ですね。",
  "selectedEpisode": "school.episode",
  "score": 6.5,
  "allScores": {
    "greeting.episode": 5.2,
    "school.episode": 6.5,
    "fortune.episode": 2.1,
    "reframing.episode": 3.8,
    "notFound.episode": 1.0,
    "offstage.episode": 0.5
  },
  "debug": {
    "userMessage": "学校について教えて",
    "timestamp": "2024-11-22T10:15:00Z"
  }
}
```

## 🎯 次のステップ

1. **手動テスト**: ブラウザダッシュボードで基本動作確認
2. **自動テスト**: 修正後に CLI テストで検証
3. **レポート確認**: HTML レポートで成功率を確認
4. **エピソード調整**: factor 設定を修正（PHASE1_IMPLEMENTATION.md 参照）
5. **CI/CD 統合**: パイプラインにテスト実行を追加

## 📚 参考資料

- [TEST_CHATBOT_GUIDE.md](TEST_CHATBOT_GUIDE.md) - 詳細ガイド
- [PHASE1_IMPLEMENTATION.md](PHASE1_IMPLEMENTATION.md) - エピソード最適化ガイド
- [src/EpisodeStorage](src/EpisodeStorage) - ストレージ実装

## 💬 サポート

問題が発生した場合は、以下の情報を含めて報告してください：

- テストケース ID
- 期待されるエピソード
- 実際に選択されたエピソード
- すべてのエピソードのスコア
- エラーメッセージ

---

**環境セットアップ完了日**: 2024年11月22日  
**バージョン**: 1.0.0  
**対象アプリ**: Fairybiome (Aurula チャットボット)
