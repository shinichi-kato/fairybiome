# チャットボット テスト環境セットアップガイド

## 概要

このドキュメントは、開発中のAurulaチャットボットとCopilotが会話してテストする環境の使用方法を説明します。

## 環境構成

### 1. ブラウザベース対話テスト（推奨）

**URL**: `http://localhost:3000/test-chatbot`

**機能**：
- 🤖 リアルタイムチャット インターフェース
- 📋 自動テストケース実行
- 📊 スコア表示とメタデータ表示
- 💾 結果のエクスポート機能

**セットアップ**：
```bash
# 開発サーバー起動
npm run dev

# ブラウザで以下を開く
# http://localhost:3000/test-chatbot
```

### 2. コマンドラインテスト

**スクリプト**: `scripts/test-chatbot-automation.mjs`

**機能**：
- 🔄 複数テストケースの自動実行
- 📈 成功率レポート
- 💾 JSON形式での結果エクスポート

**使用方法**：
```bash
# 基本実行
node scripts/test-chatbot-automation.mjs

# 詳細出力
node scripts/test-chatbot-automation.mjs --verbose

# 結果をファイルにエクスポート
node scripts/test-chatbot-automation.mjs --export results.json
```

### 3. HTMLレポート生成

**スクリプト**: `scripts/test-chatbot-report.mjs`

**機能**：
- 📄 テスト結果をHTML形式で可視化
- 📊 グラフとスコア表示
- 🎨 見やすいレイアウト

**使用方法**：
```bash
# テスト結果から HTML レポート生成
node scripts/test-chatbot-report.mjs results.json

# 出力先を指定
node scripts/test-chatbot-report.mjs results.json --output my-report.html
```

## 使用シーン別ガイド

### シーン1: 開発中の動作確認

**目的**: 新しいエピソードやロジック変更の即座確認

**手順**：
```bash
# 1. 開発サーバー起動
npm run dev

# 2. ブラウザで http://localhost:3000/test-chatbot を開く

# 3. テストケースを選択して実行
# または手動でメッセージを入力

# 4. メタデータ表示で選択エピソードとスコアを確認
```

**ポイント**：
- 「メタデータ表示」ボタンで詳細情報のON/OFF
- 目的エピソードが選択されているか確認
- 複数ターンの会話フローが正常か検証

### シーン2: 自動化テストと結果レポート

**目的**: CI/CDパイプラインや定期的な品質確認

**手順**：
```bash
# 1. 自動テスト実行
node scripts/test-chatbot-automation.mjs --export results.json

# 2. HTMLレポート生成
node scripts/test-chatbot-report.mjs results.json --output test-report.html

# 3. ブラウザでレポートを開く
# 成功率と失敗理由を確認
```

**ポイント**：
- `--verbose` オプションでスコア詳細を確認
- 失敗したテストケースの原因を分析
- エピソードの `factor` 設定を調整

### シーン3: Copilotとの対話テスト

**目的**: AIアシスタントと会話しながら動作検証

**手順**：
```bash
# 1. 開発サーバー起動
npm run dev

# 2. VS Code の Copilot Chat で以下のように入力

## ユーザーメッセージ例：
"チャットボットをテストしてください。
http://localhost:3000/test-chatbot にアクセスして、
以下のテストケースを実行して結果をレポートしてください：

1. 「学校生活について教えて」入力時にschool.episodeが選択される
2. 「こんにちは」入力時にgreeting.episodeが選択される  
3. 「占いをしてください」入力時にfortune.episodeが選択される"

## Copilotからの応答結果を確認
# - テスト実行結果
# - スクリーンショット
# - 推奨される修正内容
```

## テストケース一覧

### greeting.episode (基本挨拶)
- `こんにちは` → greeting.episode 選択
- `今日はどう？` → greeting.episode 選択

### school.episode (学校関連)
- `学校生活について教えて` → school.episode 選択
- `学校での友達関係について` → school.episode 選択

### fortune.episode (占い)
- `占いをしてください` → fortune.episode 選択
- `明日の運勢は？` → fortune.episode 選択

### reframing.episode (感情的対応)
- `最近疲れました` → reframing.episode 選択
- `どうしたらいい？` → reframing.episode 選択

### notFound.episode (未対応キーワード)
- `xyzzzzzzz` → notFound.episode 選択
- `わけわかりません` → notFound.episode 選択

## API仕様

### POST /api/test-chat

チャットボットのテストエンドポイント

**リクエスト**：
```json
{
  "message": "ユーザーメッセージ"
}
```

**レスポンス**：
```json
{
  "message": "ボットの応答",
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
    "userMessage": "学校生活について教えて",
    "timestamp": "2024-11-22T10:15:00Z"
  }
}
```

**メタデータの意味**：
- `selectedEpisode`: 選択されたエピソード名
- `score`: 選択エピソードの最高スコア
- `allScores`: すべてのエピソードのスコア（高い順に並ぶ）
- `debug.timestamp`: リクエスト処理時刻

## トラブルシューティング

### 問題: すべてのテストが失敗する

**原因**：
- エピソードファイルが見つからない
- EpisodeStorage の初期化に失敗

**解決方法**：
```bash
# 1. ボットディレクトリの確認
ls -la static/bots/Aurula/

# 2. エピソードファイルが存在することを確認
ls -la static/bots/Aurula/*.episode.json

# 3. 開発サーバーログで詳細エラーを確認
npm run dev # コンソール出力を確認
```

### 問題: 特定のエピソードが選択されない

**原因**：
- エピソードの `factor` 設定が不適切
- キーワード抽出ロジックがマッチしていない

**解決方法**：
```bash
# 1. 該当エピソードのスコアを確認
node scripts/test-chatbot-automation.mjs --verbose

# 2. エピソード設定を確認
cat static/bots/Aurula/school.episode.json | grep -A 20 '"factor"'

# 3. factor の amplitude を調整（大きくするとスコア上昇）
# 4. precision を下げるとマッチ閾値が低下
```

### 問題: API が 404 エラーを返す

**原因**：
- 開発サーバーが起動していない
- ファイルパスが異なる

**解決方法**：
```bash
# 1. 開発サーバー再起動
npm run dev

# 2. ファイルが正しい場所にあることを確認
file src/app/api/test-chat/route.ts
```

## パフォーマンス最適化

### 大規模テスト実行時

```bash
# タイムアウト設定でテスト実行
timeout 300 node scripts/test-chatbot-automation.mjs --export results.json
```

### メモリ使用量削減

```bash
# Node.js メモリ制限設定
node --max-old-space-size=1024 scripts/test-chatbot-automation.mjs
```

## ログ出力

すべてのテスト関連ログは以下に出力されます：

- **コンソール**: リアルタイム出力
- **APIレスポンス**: `debug` フィールド含む
- **HTMLレポート**: タイムスタンプとテスト結果

## 次のステップ

1. **手動テスト** (ブラウザ): `http://localhost:3000/test-chatbot`
2. **自動テスト** (CLI): `node scripts/test-chatbot-automation.mjs`
3. **結果分析** (HTML): `node scripts/test-chatbot-report.mjs results.json`
4. **エピソード調整**: 失敗したテストケースに基づいて factor を修正
5. **CI/CD統合**: パイプラインにテスト実行を追加

## 参考資料

- [PHASE1_IMPLEMENTATION.md](../PHASE1_IMPLEMENTATION.md) - エピソード最適化ガイド
- [src/EpisodeStorage](../src/EpisodeStorage) - エピソードストレージの実装
- [static/bots/Aurula](../static/bots/Aurula) - エピソード設定ファイル

## サポート

問題が発生した場合は、以下の情報と共に報告してください：

- テストケース ID
- 期待される選択エピソード
- 実際に選択されたエピソード
- すべてのエピソードのスコア
- エラーメッセージ（あれば）

---

**最終更新**: 2024年11月22日
**バージョン**: 1.0.0
