/**
 * Test Chat API Endpoint
 * 
 * チャットボットのテスト用エンドポイント
 * - ユーザーメッセージを受け取る
 * - エピソード選択ロジックを実行
 * - スコア情報を含むレスポンスを返す
 */

import { EpisodeStorage } from '@/EpisodeStorage/EpisodeStorage';

const BOT_NAME = 'Aurula';

export async function POST(request: Request) {
  try {
    const { message } = await request.json();

    if (!message || !message.trim()) {
      return Response.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // エピソードストレージの初期化
    const storage = new EpisodeStorage('test-session');

    // メインオーケストレータをロード
    await storage.deploy(BOT_NAME, 'main.orchestrator');

    // 各エピソードのスコアを計算
    const episodeNames = [
      'greeting.episode',
      'fortune.episode',
      'reframing.episode',
      'notFound.episode',
      'offstage.episode',
      'school.episode'
    ] as const;

    const allScores: Record<string, number> = {};
    let highestScore = -Infinity;
    let selectedEpisode: string = 'notFound.episode';

    for (const episodeName of episodeNames) {
      try {
        const episode = await storage.deploy(BOT_NAME, episodeName);
        
        // スコア計算（EpisodeStorageの内部ロジックを利用）
        const score = calculateEpisodeScore(message, episode);
        allScores[episodeName] = score;

        if (score > highestScore) {
          highestScore = score;
          selectedEpisode = episodeName;
        }
      } catch (error) {
        console.error(`Failed to load episode ${episodeName}:`, error);
        allScores[episodeName] = 0;
      }
    }

    // 選択されたエピソードでレスポンスを生成
    const botMessage = generateResponse(selectedEpisode);

    return Response.json({
      message: botMessage,
      selectedEpisode,
      score: highestScore,
      allScores,
      debug: {
        userMessage: message,
        timestamp: new Date().toISOString(),
      }
    });

  } catch (error) {
    console.error('Error in test-chat API:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

/**
 * エピソードのスコアを計算
 * 簡易版 - 実装は EpisodeStorage の実装に合わせて調整が必要
 */
function calculateEpisodeScore(userMessage: string, episode: unknown): number {
  if (!episode || typeof episode !== 'object' || !('rows' in episode)) {
    return 0;
  }

  let maxScore = 0;
  const rows = (episode as { rows: unknown[] }).rows;

  for (const row of rows) {
    
    // ユーザーメッセージに含まれるキーワード数でスコア計算
    let score = 0;
    const rowObj = row as { content?: string };
    const content = rowObj.content || '';
    const keywords = extractKeywords(content);
    for (const keyword of keywords) {
      if (userMessage.includes(keyword)) {
        score += 1;
      }
    }

    maxScore = Math.max(maxScore, score);
  }

  // 基本スコアを加算
  const episodeObj = episode as { factor?: { amplitude?: number } };
  const baseScore = episodeObj.factor?.amplitude || 1.0;
  return maxScore + baseScore;
}

/**
 * テキストからキーワードを抽出
 */
function extractKeywords(text: string): string[] {
  if (!text) return [];
  
  // 日本語の単語を2文字以上で抽出（簡易版）
  const keywords = text
    .match(/[\u4E00-\u9FFF\u3040-\u309F\u30A0-\u30FF]{2,}/g) || [];

  return [...new Set(keywords)];
}

/**
 * エピソードに応じてレスポンスを生成
 */
function generateResponse(episodeName: string): string {
  const responses: Record<string, string[]> = {
    'greeting.episode': [
      'こんにちは。今日はどんな一日でしたか？',
      'そうですか。もっと詳しく教えてください。',
      'ありがとうございます。何かお手伝いできることはありますか？',
    ],
    'school.episode': [
      '学校のことですね。学校での経験は大事ですね。',
      '学校での関係について話してくれてありがとう。',
      '学校生活は大変なこともありますが、良い思い出もありますね。',
    ],
    'fortune.episode': [
      '占いですね。あなたの運勢を見てみましょう。',
      '今日の運勢はとても良いようです。',
      '未来は明るいと思いますよ。',
    ],
    'reframing.episode': [
      'そのような気持ちなんですね。別の見方もあるかもしれません。',
      '大変なことがあるんですね。一緒に考えましょう。',
      'そう感じるのは自然なことです。でも視点を変えると...',
    ],
    'notFound.episode': [
      'それについてはよくわかりませんが、何か手伝えることがあれば...',
      'ごめんなさい、その話題はちょっと得意ではありません。',
      '別のことでしたら、お話ししましょう。',
    ],
    'offstage.episode': [
      'そうですか。別の話をしましょうか？',
      'わかりました。では別のことについて...',
      'そうですね。では別の話をしましょう。',
    ]
  };

  const episodeResponses = responses[episodeName] || responses['notFound.episode'];
  const randomIndex = Math.floor(Math.random() * episodeResponses.length);

  return episodeResponses[randomIndex];
}
