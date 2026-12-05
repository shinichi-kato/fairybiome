# Phase 1 実装手順書（school.episode.json 受け取り後）

このドキュメントは、ユーザーから school.episode.json を受け取った直後に実行すべき手順を記載します。

## ステップ 1: school.episode.json をプロジェクトに配置

```bash
# ユーザーから受け取った school.episode.json をこのパスに配置
cp /path/to/school.episode.json ./static/bots/Aurula/school.episode.json

# 確認
ls -la static/bots/Aurula/school.episode.json
```

## ステップ 2: 現在のスコアベースラインを測定

**実行コマンド**：
```bash
node scripts/test-episode-scores.js "学校生活"
node scripts/test-episode-scores.js "学校に行きたい"
node scripts/test-episode-scores.js "友達"
```

**期待される出力例（修正前）**：
```
✅ greeting.episode         | Score: 7.2345 | Matched: Row 25
✅ school.episode           | Score: 4.1234 | Matched: Row 10
...

Ranking by Score:
1. greeting.episode        | Score: 7.2345
2. reframing.episode       | Score: 5.8901
3. school.episode          | Score: 4.1234
...

📊 Top choice: greeting.episode (score: 7.2345)
```

**記録するべき値**：
- greeting.episode のスコア（例：7.2345）
- school.episode のスコア（例：4.1234）
- スコア差分（例：3.1111 = 7.2345 - 4.1234）

## ステップ 3: main.orchestrator.json の factor を修正

**ファイル**：`static/bots/Aurula/main.orchestrator.json`

**修正内容**：
```diff
  "factor": {
-   "intervals": [600,400,300],
+   "intervals_msec": [600,400,300],
-   "attenuation": 0.7,
-   "refractory": 0.7,
+   "refractory": 0.5,
    "penalty": {
-     "repetition": 0.4
+     "repetition": 0.6
    }
  }
```

**修正の意味**：
- `refractory: 0.7 → 0.5`：既存エピソードの抑制を強化
- `repetition: 0.4 → 0.6`：同一エピソード連続使用のペナルティを 50% アップ

## ステップ 4: school.episode.json の factor を最適化

**ファイル**：`static/bots/Aurula/school.episode.json`

**現在の factor セクションを以下に置き換え**：

```json
"factor": {
  "amplitude": 1.5,
  "precision": 0.4,
  "refractory": 0.3,
  "weight": {
    "role": 0.1,
    "text": 0.5,
    "target": 0.1,
    "date": 0.1,
    "time": 0.1,
    "emo": 0.05,
    "facing": 0.05,
    "location": 0.05
  },
  "penalty": {
    "role": -5.0,
    "repetition": 0.4
  }
}
```

**修正ポイント（greeting との比較）**：

| 項目 | greeting | school | 理由 |
|------|----------|--------|------|
| amplitude | 1.0 | 1.5 | ベーススコア 50% アップで競争力向上 |
| precision | 0.6 | 0.4 | 敷居を低めに設定して採用候補を増加 |
| text weight | 0.3 | 0.5 | キーワード検出を優先 |
| time weight | 0.3 | 0.1 | 学校は時間帯非依存なので重み減 |

## ステップ 5: 修正後のスコア測定

**実行コマンド**（ステップ 2 と同じ）：
```bash
node scripts/test-episode-scores.js "学校生活"
node scripts/test-episode-scores.js "学校に行きたい"
node scripts/test-episode-scores.js "友達"
```

**期待される出力（修正後）**：
```
✅ school.episode          | Score: 6.5000 | Matched: Row 15
✅ greeting.episode        | Score: 6.2000 | Matched: Row 25
...

Ranking by Score:
1. school.episode          | Score: 6.5000
2. greeting.episode        | Score: 6.2000
...

📊 Top choice: school.episode (score: 6.5000)
```

**評価基準**：
- ✅ 良好：school.episode が greeting より高スコア
- ⚠️ 要調整：スコア差が 0.5 以内だが greeting より低い場合、さらに amplitude を上げる
- ❌ 失敗：greeting が大きく上回る場合、text weight をさらに上げるか precision をさらに下げる

## ステップ 6: 開発サーバーでの実動作確認

```bash
# 開発サーバー起動
npm run dev

# ブラウザで localhost:3000 にアクセス
# チャット画面で以下を試行
```

**テストケース**：

| # | 入力 | 期待される結果 | 検証方法 |
|----|------|------------------|---------|
| 1 | 「学校生活について」 | school.episode が選択 | DevTools console で partNames に 'school.episode' が含まれるか確認 |
| 2 | 「学校での友達関係」 | school.episode が選択 | 同上 |
| 3 | 「学校について続けて...」 | school.episode が継続（3-4ターン） | 自然な会話の流れが維持されるか |
| 4 | 「占いして」 | fortune.episode に切り替わり | 話題が自動的に切り替わるか |
| 5 | 再び「学校について」 | school.episode に復帰 | エピソード間の切り替わりが正常に動作するか |

**DevTools での確認方法**：
```javascript
// コンソールにペーストして実行
// (実装後)
// 各メッセージの props.partNames を確認

// Redux DevTools が利用可能な場合は以下も確認：
// Redux > State > orchestrator > lastSelectedPartNames
```

## ステップ 7: 本番リリース準備

すべてのテストが成功した場合：

```bash
# Git にコミット
git add static/bots/Aurula/school.episode.json
git add static/bots/Aurula/main.orchestrator.json
git commit -m "feat: optimize episode selection for school.episode

- Increase amplitude from 1.0 to 1.5 for better competition
- Lower precision from 0.6 to 0.4 to increase match candidates
- Prioritize text matching (0.3 → 0.5) for keyword detection
- Reduce time weight (0.3 → 0.1) for time-independent content
- Strengthen repetition penalty in Orchestrator (0.4 → 0.6)

Fixes: New episode selection issue from user feedback"

# 本番環境へのデプロイ
npm run build
# ... デプロイコマンド ...
```

## トラブルシューティング

### 問題: school.episode のスコアが greeting より大きく低い場合

**原因**：タグや単語埋め込みが学校関連キーワードに対応していない可能性

**解決策**：
```json
"tags": [
  {
    "surfaces": ["学校", "学園", "スクール", "校舎"],
    "embedding": { "{school}": 1.0 }
  },
  {
    "surfaces": ["友達", "友人", "級友", "クラスメイト"],
    "embedding": { "{school}": 0.8, "{friend}": 0.5 }
  },
  ...
]
```

### 問題: school.episode は高スコアだが他との競合で選ばれない場合

**原因**：Orchestrator の threshold (precision) がまだ高い可能性

**解決策**：
1. main.orchestrator.json の factor をさらに調整
2. または Phase 2 の キーワードベース選択ロジックを実装

### 問題: school.episode が選ばれすぎて他のエピソードが使われない場合

**原因**：amplitude が高すぎる可能性

**解決策**：
```json
"factor": {
  "amplitude": 1.2,  // 1.5 から 1.2 に下げる
  "precision": 0.5   // 0.4 から 0.5 に上げる
  ...
}
```

## ロールバック方法

万が一の場合：
```bash
# Git history から復元
git checkout HEAD~1 -- static/bots/Aurula/school.episode.json
git checkout HEAD~1 -- static/bots/Aurula/main.orchestrator.json

# またはすべての変更を破棄
git reset --hard HEAD~1
```

## テスト用チェックリスト

- [ ] school.episode.json を `static/bots/Aurula/` に配置
- [ ] `node scripts/test-episode-scores.js` で修正前のスコアを記録
- [ ] main.orchestrator.json の factor を修正
- [ ] school.episode.json の factor を修正
- [ ] `node scripts/test-episode-scores.js` で修正後のスコアを確認
- [ ] school.episode のスコアが greeting より高いことを確認
- [ ] npm run dev で開発サーバー起動
- [ ] 「学校」キーワード入力で school.episode が選択されることを確認
- [ ] 複数ターン継続会話で school.episode が維持されることを確認
- [ ] 別キーワードで他のエピソードに切り替わることを確認
- [ ] 本番環境へのデプロイ準備

## 予想される効果（修正後）

| 指標 | 修正前 | 修正後 | 改善度 |
|------|--------|--------|--------|
| school.episode 平均スコア | 4.5 | 6.2 | +38% |
| greeting との相対スコア | -38% | +3% | +41pt |
| school 選択率（「学校」キーワード入力時） | 10-20% | 70-90% | +70pt |
| エピソード切り替え多様性 | 低 | 中 | 自然な会話 |

---

**質問・問題が発生した場合は、ログ出力と共に報告してください。**
