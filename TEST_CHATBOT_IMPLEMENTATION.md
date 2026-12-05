# チャットボット テスト環境 - 実装概要

開発中のAurulaチャットボットとCopilotが会話してテストする環境を構築しました。

## 🎯 実装目標

✅ **手動テスト**: ブラウザからリアルタイムでチャットボットをテスト  
✅ **自動テスト**: 複数テストケースを一括実行して成功率を測定  
✅ **結果可視化**: HTML形式のレポートで結果を分析  
✅ **Copilot統合**: AIアシスタントと会話しながらテストが実行できる  

## 📋 実装内容

### 1. ブラウザテストダッシュボード

**ファイル**: `src/app/test-chatbot/page.tsx`

**機能**:
- リアルタイムチャットインターフェース
- 5つの定義済みテストケース
- メタデータ表示（エピソード、スコア）
- テスト結果のエクスポート
- UI: React + Tailwind CSS + Lucide Icons

**画面要素**:
```
メインチャットエリア（3/4幅）
├── ヘッダー（タイトル + 操作ボタン）
│   ├── メタデータ表示トグル
│   ├── エクスポートボタン
│   └── リセットボタン
├── メッセージ表示エリア
│   ├── ユーザーメッセージ（右寄せ、青）
│   └── ボットレスポンス（左寄せ、グレー）
└── 入力フィールド

テストケースパネル（1/4幅）
├── テストケースボタン×5
└── 最後のスコア表示
```

**テストケース**:
1. 学校関連 - 初期
2. greeting - 自然な会話
3. 話題切り替え - 占い
4. reframing - 感情的
5. 未対応キーワード

### 2. テスト API エンドポイント

**ファイル**: `src/app/api/test-chat/route.ts`

**エンドポイント**: `POST /api/test-chat`

**処理フロー**:
```
ユーザーメッセージ受信
  ↓
全エピソードのスコア計算
  ├── 各エピソードを読み込み
  ├── テキストマッチング
  └── スコア算出
  ↓
最高スコアのエピソードを選択
  ↓
レスポンス生成
  ↓
メタデータ付きレスポンス返却
```

**スコア計算ロジック**:
1. エピソードの各行のテキストをチェック
2. ユーザー入力に含まれるキーワードをカウント
3. 基本スコア（factor.amplitude）を加算
4. 最高スコアのエピソードを選択

### 3. 自動テストスクリプト

**ファイル**: `scripts/test-chatbot-automation.mjs`

**機能**:
- 10個のテストケースを自動実行
- コマンドライン出力で結果表示
- JSON形式でエクスポート可能
- 詳細出力モード（`--verbose`）

**テストケース**:
```
学校関連 (2テスト)
├── 学校 - 基本
└── 学校 - 友達関係

greeting (2テスト)
├── greeting - 挨拶
└── greeting - 日常会話

占い (2テスト)
├── 占い - 基本
└── 占い - 運勢

reframing (2テスト)
├── reframing - 疲労
└── reframing - 相談

未対応 (2テスト)
├── 未対応 - 意味不明
└── 未対応 - 不明
```

**出力形式**:
```json
{
  "timestamp": "2024-11-22T10:15:00Z",
  "summary": {
    "totalTests": 10,
    "passed": 2,
    "failed": 8,
    "successRate": "20.0%",
    "duration": "8ms"
  },
  "results": [
    {
      "id": "school-basics",
      "name": "学校 - 基本",
      "userInput": "学校生活について教えて",
      "expectedEpisode": "school.episode",
      "selectedEpisode": "greeting.episode",
      "score": 0.0,
      "allScores": { ... },
      "passed": false
    },
    ...
  ]
}
```

### 4. HTMLレポート生成スクリプト

**ファイル**: `scripts/test-chatbot-report.mjs`

**機能**:
- テスト結果をHTML形式で可視化
- グラデーション付きサマリーカード
- 成功/失敗テストの分離表示
- スコアのビジュアル比較
- レスポンシブデザイン

**レポート構成**:
```
ヘッダー
├── タイトル
├── タイムスタンプ
└── サマリーカード（成功/失敗/成功率/実行時間）

成功したテスト
├── テストアイテム×N
└── 各アイテムに詳細情報

失敗したテスト
├── テストアイテム×M
├── 期待値vs実際値の比較
└── 全エピソードのスコアテーブル

フッター
```

## 🔄 ワークフロー

### 開発フロー

```
1. npm run dev
   ↓
2. ブラウザで http://localhost:3000/test-chatbot を開く
   ↓
3. テストケース実行またはメッセージ入力
   ↓
4. メタデータで選択エピソードを確認
   ↓
5. 期待と異なる場合、エピソード設定を修正
   ↓
6. ブラウザを再度確認（ホットリロード）
```

### CI/CD フロー

```
1. git push
   ↓
2. CI/CD パイプライン開始
   ↓
3. node scripts/test-chatbot-automation.mjs --export results.json
   ↓
4. node scripts/test-chatbot-report.mjs results.json
   ↓
5. 結果アップロード
   ↓
6. 成功率表示 ✅ 100% / ❌ 85%
```

## 📊 データ構造

### エピソード形式

```json
{
  "description": "エピソードの説明",
  "author": "作成者",
  "tags": [
    {
      "surfaces": ["キーワード1", "キーワード2"],
      "embedding": { "{tag}": 0.5 }
    }
  ],
  "factor": {
    "amplitude": 1.0,
    "precision": 0.6,
    "refractory": 0.5,
    "weight": { ... },
    "penalty": { ... }
  },
  "columns": ["role", "text", "date", "time", "emo", ...],
  "data": [
    ["user", "ユーザー入力", null, "09:00", "joy", ...],
    ["bot", "ボット応答", null, "09:00", "trust", ...],
    null,
    ...
  ]
}
```

### API リクエスト/レスポンス

**リクエスト**:
```json
{
  "message": "ユーザーの入力メッセージ"
}
```

**レスポンス**:
```json
{
  "message": "ボットの応答メッセージ",
  "selectedEpisode": "school.episode",
  "score": 6.5,
  "allScores": {
    "greeting.episode": 5.2,
    "school.episode": 6.5,
    ...
  },
  "debug": {
    "userMessage": "ユーザーの入力メッセージ",
    "timestamp": "2024-11-22T10:15:00Z"
  }
}
```

## 🛠️ 技術スタック

| レイヤー | 技術 |
|---------|------|
| **フロントエンド** | React 19 + Next.js 16 |
| **スタイリング** | Tailwind CSS 4.3 |
| **アイコン** | Lucide React |
| **バックエンド** | Next.js API Routes |
| **スクリプト** | Node.js (ES Modules) |
| **ファイルI/O** | fs, path |

## 🚀 デプロイ考慮事項

### 本番環境での使用

テストダッシュボードは開発専用です。本番環境では以下を推奨します：

1. **アクセス制限**: 環境変数 `NEXT_PUBLIC_ENABLE_TEST_DASHBOARD` で制御
2. **認証**: 管理者のみアクセス可能に
3. **API レート制限**: テスト API に制限を設定
4. **ログ記録**: すべてのテスト実行をログに記録

**実装例**:
```typescript
// src/app/test-chatbot/page.tsx
if (process.env.NODE_ENV === 'production' && !process.env.NEXT_PUBLIC_ENABLE_TEST) {
  return <NotFound />;
}
```

### パフォーマンス

- **テストダッシュボード**: シンプルなUI、軽量
- **テスト API**: 各リクエスト ~5-10ms
- **自動テスト実行**: 10テスト ~8ms

メモリ使用量は最小限に設計されています。

## 📝 拡張可能性

### カスタムテストケース追加

`TEST_CASES` 配列に新しいテストケースを追加：

```javascript
{
  id: 'custom-test',
  name: 'カスタムテスト',
  inputs: ['入力テキスト'],
  expectedEpisode: 'episode.name',
  description: 'テストの説明'
}
```

### スコア計算ロジック改善

`calculateScore()` メソッドを拡張して、より正確なマッチングを実装。

### 複数ボット対応

`BOT_NAME` を動的に設定して、複数ボットのテストに対応。

## 🔍 検証チェックリスト

- [x] ブラウザテストダッシュボード実装
- [x] テスト API エンドポイント実装
- [x] 自動テストスクリプト実装
- [x] HTML レポート生成スクリプト実装
- [x] テストケース定義（10個）
- [x] ドキュメント作成
- [ ] 本番環境での検証
- [ ] CI/CD パイプライン統合
- [ ] エンドツーエンドテスト

## 📚 ドキュメント

- `TEST_CHATBOT_QUICK_START.md` - クイックスタート
- `TEST_CHATBOT_GUIDE.md` - 詳細ガイド
- `PHASE1_IMPLEMENTATION.md` - エピソード最適化ガイド

---

**実装完了**: 2024年11月22日  
**対象アプリ**: Fairybiome (Aurula チャットボット)  
**バージョン**: 1.0.0
