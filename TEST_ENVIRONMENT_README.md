# 🤖 チャットボット テスト環境

開発中のAurulaチャットボットとCopilotが会話してテストする環境を構築しました。

## 🎯 何ができる？

### ✨ 3つのテスト方法

| 方法 | UI | 自動化 | 推奨用途 |
|------|-----|--------|---------|
| **ブラウザダッシュボード** | ✅ web | ❌ 手動 | 開発中の動作確認 |
| **CLI自動テスト** | ❌ terminal | ✅ 自動 | CI/CD, 定期テスト |
| **HTMLレポート** | ✅ web | ❌ 手動 | 結果分析、共有 |

## 🚀 クイックスタート（30秒）

```bash
# 1. 開発サーバー起動
npm run dev

# 2. ブラウザで開く
# http://localhost:3000/test-chatbot

# 3. テストケース選択して実行
# またはメッセージ入力
```

✅ **完了！** ブラウザで対話的にテストできます。

## 📖 詳しくはこちら

| ドキュメント | 対象 | 内容 |
|-------------|------|------|
| **[TEST_CHATBOT_QUICK_START.md](TEST_CHATBOT_QUICK_START.md)** | 初心者向け | 3つのテスト方法を5分で習得 |
| **[TEST_CHATBOT_GUIDE.md](TEST_CHATBOT_GUIDE.md)** | 実装者向け | 詳細な使用方法・API仕様・トラブルシューティング |
| **[TEST_CHATBOT_IMPLEMENTATION.md](TEST_CHATBOT_IMPLEMENTATION.md)** | 開発者向け | 実装概要・技術スタック・拡張方法 |
| **[PHASE1_IMPLEMENTATION.md](PHASE1_IMPLEMENTATION.md)** | 最適化担当者 | エピソード factor 調整ガイド |

## 🏗️ ファイル構成

```
fairybiome/
├── 📄 TEST_CHATBOT_QUICK_START.md          # ← ここから始める
├── 📄 TEST_CHATBOT_GUIDE.md                # ← 詳細ガイド
├── 📄 TEST_CHATBOT_IMPLEMENTATION.md       # ← 技術仕様
│
├── src/app/
│   ├── test-chatbot/
│   │   └── page.tsx                        # ブラウザダッシュボード
│   └── api/test-chat/
│       └── route.ts                        # テスト API エンドポイント
│
├── scripts/
│   ├── test-chatbot-automation.mjs         # 自動テスト実行
│   └── test-chatbot-report.mjs             # HTML レポート生成
│
└── static/bots/Aurula/
    ├── greeting.episode.json
    ├── fortune.episode.json
    ├── reframing.episode.json
    ├── notFound.episode.json
    ├── offstage.episode.json
    └── main.orchestrator.json
```

## 🎮 使用例

### 例1: 開発中に動作確認

```bash
# 1. サーバー起動
npm run dev

# 2. http://localhost:3000/test-chatbot を開く

# 3. テストケースを選択実行
#    または自由にメッセージ入力

# 4. メタデータ表示で結果確認
#    📌 Episode: school.episode
#    ⭐ Score: 6.50
```

### 例2: 自動テストと結果レポート

```bash
# テスト実行してJSON保存
node scripts/test-chatbot-automation.mjs --export results.json

# 成功率
# ✅ 成功: 2/10
# ❌ 失敗: 8/10
# 成功率: 20.0%

# HTMLレポート生成
node scripts/test-chatbot-report.mjs results.json

# report.html をブラウザで開く
```

### 例3: Copilot と会話しながらテスト

```
👤 "チャットボットをテストして結果を見せてください。
   http://localhost:3000/test-chatbot にアクセスして
   「学校について」「占いして」と入力して、
   どのエピソードが選択されるか確認してください。"

🤖 Copilot が:
  - ブラウザを開く
  - テストを実行
  - スクリーンショット撮影
  - 結果をレポート
```

## 🧪 テストケース

| # | 入力 | 期待するエピソード | 説明 |
|---|-----|-----------------|------|
| 1 | こんにちは | greeting.episode | 基本的な挨拶 |
| 2 | 今日はどう？ | greeting.episode | 日常会話 |
| 3 | 学校生活について教えて | school.episode | 学校関連 |
| 4 | 学校での友達関係について | school.episode | 友達関連 |
| 5 | 占いをしてください | fortune.episode | 占い要求 |
| 6 | 明日の運勢は？ | fortune.episode | 運勢質問 |
| 7 | 最近疲れました | reframing.episode | 感情的 |
| 8 | どうしたらいい？ | reframing.episode | 相談 |
| 9 | xyzzzzzzz | notFound.episode | 未対応キーワード |
| 10 | わけわかりません | notFound.episode | 不明な入力 |

## 📊 結果例

**ブラウザダッシュボード**
```
┌─ 🤖 チャットボット テストダッシュボード ─────────────────┐
│                                                           │
│  ユーザー: こんにちは                                      │
│  📌 Episode: greeting.episode                            │
│  ⭐ Score: 7.50                                          │
│                                                           │
│  ボット: こんにちは。今日はどんな一日でしたか？           │
│  📌 Episode: greeting.episode                            │
│  ⭐ Score: 7.50                                          │
│                                                           │
│  📊 最後のスコア                                           │
│  greeting.episode      7.50 ████████████                 │
│  reframing.episode     3.20 ████                         │
│  fortune.episode       2.10 ███                          │
│  school.episode        1.80 ██                           │
│  notFound.episode      1.00 █                            │
│  offstage.episode      0.50                              │
│                                                           │
└───────────────────────────────────────────────────────────┘
```

**CLIテスト結果**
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

## 🔧 主な機能

### ブラウザダッシュボード
- ✨ リアルタイムチャット
- 📋 テストケース一覧 (5個)
- 📊 メタデータ表示 (エピソード、スコア)
- 💾 結果エクスポート (JSON)
- 🔄 リセット機能

### 自動テスト
- 🔄 10個テストケースを一括実行
- 📈 成功率レポート
- 💾 JSON形式でエクスポート
- 🔍 詳細出力モード (`--verbose`)

### HTMLレポート
- 📄 美しいHTMLレポート
- 📊 グラフとスコア表示
- 🎨 レスポンシブデザイン
- 📱 モバイル対応

## 🌐 API

```bash
# テストAPIを直接呼び出し
curl -X POST http://localhost:3000/api/test-chat \
  -H "Content-Type: application/json" \
  -d '{"message":"学校について教えて"}'
```

**レスポンス例**:
```json
{
  "message": "学校のことですね。学校での経験は大事ですね。",
  "selectedEpisode": "school.episode",
  "score": 6.5,
  "allScores": {
    "greeting.episode": 5.2,
    "school.episode": 6.5,
    "fortune.episode": 2.1,
    ...
  }
}
```

## ❓ よくある質問

**Q: テストダッシュボードが開かない**
```bash
npm run dev  # サーバー起動確認
curl http://localhost:3000/test-chatbot
```

**Q: テストが全て失敗する**
```bash
# school.episode が存在するか確認
ls -la static/bots/Aurula/school.episode.json

# 詳細確認
node scripts/test-chatbot-automation.mjs --verbose
```

**Q: スコアが0になっている**
```bash
# キーワード抽出ロジック確認
head -50 static/bots/Aurula/school.episode.json
```

詳細は [TEST_CHATBOT_GUIDE.md](TEST_CHATBOT_GUIDE.md) のトラブルシューティング参照。

## 🚀 次のステップ

1. ✅ **ブラウザテスト** → `http://localhost:3000/test-chatbot`
2. 📊 **CLI自動テスト** → `node scripts/test-chatbot-automation.mjs`
3. 📄 **HTMLレポート** → `node scripts/test-chatbot-report.mjs results.json`
4. 🔧 **エピソード調整** → `static/bots/Aurula/*.episode.json` を編集
5. 🔄 **CI/CD統合** → パイプラインにテスト実行を追加

## 📞 サポート

問題が発生した場合は、以下の情報を含めて報告してください：

- テストケース ID
- 期待されるエピソード
- 実際に選択されたエピソード
- すべてのエピソードのスコア
- エラーメッセージ

## 📝 ドキュメント

- [TEST_CHATBOT_QUICK_START.md](TEST_CHATBOT_QUICK_START.md) - 🎯 ここから始める
- [TEST_CHATBOT_GUIDE.md](TEST_CHATBOT_GUIDE.md) - 📖 詳細ガイド
- [TEST_CHATBOT_IMPLEMENTATION.md](TEST_CHATBOT_IMPLEMENTATION.md) - 🛠️ 技術仕様

---

**セットアップ完了日**: 2024年11月22日  
**対象アプリ**: Fairybiome (Aurula チャットボット)  
**バージョン**: 1.0.0
