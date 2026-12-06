Change log
===========
# v0.40.2
* websocket-driver, cross-spawn, fast-xml-parser bumped

# v0.40.1
## Changed
* next.jsのアップグレード

# v0.40.0
## Added
* ユーザ用のアバター追加
* テスト用API追加

# v0.39.0
## Added
* ログ出力機能
* Orchestratorにパートの繰り返しを抑制する機構を追加
* EmoGeologyにキャンセル動作を追加

## Added
* 
# v0.38.3
## Changed
* EpisodePart内でメッセージの履歴に未採択のinnerVoiceを残さない変更

# v0.38.2
### Fixed
* 認証UIの内製化(zod依存を外す)
* チャット画面でのUI修正
* テキスト展開周辺のデバッグ

# v0.38.1
## Changed
* package update

# v0.38
## Added
* EmoGeologyパートを追加。ユーザの出来事、その時の感情、出来事の重要さをヒアリングして記憶する。

# v0.37.1
## Changed
* nodejsのバージョンを22.23.4に更新

# v0.37.0
## Added
* EpisodePartにoutputTagsを使ったランダム文生成機能を追加

# v0.36.0
## Added
* 同じ話題を繰り返すことを抑制するため、refractoryとpenalty.repetationというパラメータを導入した。refractoryは0より大かつ1より小さい値で値が大きいほど長期に渡って同じ話題が抑制される。penalty.repetationは抑制の強さ

# v0.35.1
## Fixed
* ユーザ返答の時刻が特徴量に反映されていない問題の対処
* 辞書のパラメータ調整と内容追加
* エラーメッセージがUIに出力されるよう変更

# v0.35.0
## Added
* チャットボットのアバターにpngも使用可能にした

# v0.34.1
## Fixed
* innerVoiceではuser/bot発言を許可、output前に発言候補がuser行ならbot
  行を探すよう修正

# v0.34.0
## Added
* role違いの返答を抑制するためroleにpenaltyを設定

## Fixed
* 返答候補がuser行の場合bot行にいきあたるまで次を探すよう修正
* 辞書調整

# v0.33.0
## Added
* 未知語を出現順に{UNKNOWN_1}、{UNKNOWN_2}...に割り当てる
* 未知語が未取得の場合`それ`にフォールバック

## Fixed
* パートのinnerVoiceが無限連鎖しない改善
* role, targetが特徴量に含まれていなかった点の対処（1-hot vector化）

# v0.32.1
## Fixed
* episodeのemoがoutputまで伝播しない問題の対処
* {you}が復元されない問題の対処
* version表示


# v0.32.0
## Fixed
* ユーザアバターのパス修正
* Retriever.retrieve()に事前計算した特徴量行列が反映されない問題の対処

# v0.31.0
## Fixed
* reframing.episode.jsonでのfactor記述漏れ修正
* Retriever.retrieve()に事前計算した特徴量行列が反映されない問題の対処

## Changed
* {user} {bot}などのencode/decode
* Aurula/avatar/anticipation.svgの変更


## TODO
* 心の声の表示法
* reactivityの実装（contextに含まれるので不要かも）
* user発言をbotが使う際の変形
* {I} {you}などのタグ化
* 昼夜遷移イベント
* ログ学習
* ユーザの元気状態アバター
* common下のtag辞書を有効化
* attentionが効く範囲を強く長く
* スコア表示


# v0.30.4
## Fixed
* .github/workflows/girebase-hosting-merge.ymlの修正

# v0.30.3
## Changed
* static下のファイル構成を/static/files.jsonファイルとして出力し環境変数化しない変更
* 静的サイト化テスト

# v0.30.2
## Fixed
* staticを読むAPIを除去

# v0.30.1
## Fixed
* アバターがemoを反映する修正
* episode.jsonのfactor名修正
* 吹き出しのデザイン修正
