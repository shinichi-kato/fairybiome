#!/usr/bin/env node

/**
 * test-chatbot-automation.mjs
 * 
 * チャットボットの自動テストスクリプト
 * 複数のテストケースを実行して、エピソード選択の正確性を検証します
 * 
 * 使用方法:
 *   node scripts/test-chatbot-automation.mjs
 *   node scripts/test-chatbot-automation.mjs --verbose
 *   node scripts/test-chatbot-automation.mjs --export results.json
 */

import { EpisodeStorage } from '../src/EpisodeStorage/EpisodeStorage.js';
import fs from 'fs';
import path from 'path';

const BOT_NAME = 'Aurula';
const BOT_PATH = path.join(process.cwd(), 'static', 'bots', BOT_NAME);

const EPISODES = [
  'greeting.episode',
  'fortune.episode',
  'reframing.episode',
  'notFound.episode',
  'offstage.episode',
  'school.episode',
];

// テストケース定義
const TEST_CASES = [
  {
    id: 'school-basics',
    name: '学校 - 基本',
    inputs: ['学校生活について教えて'],
    expectedEpisode: 'school.episode',
    description: 'school.episodeが正しく選択されるか'
  },
  {
    id: 'school-friends',
    name: '学校 - 友達関係',
    inputs: ['学校での友達関係について'],
    expectedEpisode: 'school.episode',
    description: 'school.episodeで友達関連の話題に対応'
  },
  {
    id: 'greeting-hello',
    name: 'greeting - 挨拶',
    inputs: ['こんにちは'],
    expectedEpisode: 'greeting.episode',
    description: 'greeting.episodeが基本的な挨拶に対応'
  },
  {
    id: 'greeting-howday',
    name: 'greeting - 日常会話',
    inputs: ['今日はどう？'],
    expectedEpisode: 'greeting.episode',
    description: 'greeting.episodeで日常会話に対応'
  },
  {
    id: 'fortune-divination',
    name: '占い - 基本',
    inputs: ['占いをしてください'],
    expectedEpisode: 'fortune.episode',
    description: 'fortune.episodeが占い関連の要求に対応'
  },
  {
    id: 'fortune-luck',
    name: '占い - 運勢',
    inputs: ['明日の運勢は？'],
    expectedEpisode: 'fortune.episode',
    description: 'fortune.episodeで運勢についての質問に対応'
  },
  {
    id: 'reframing-tired',
    name: 'reframing - 疲労',
    inputs: ['最近疲れました'],
    expectedEpisode: 'reframing.episode',
    description: 'reframing.episodeが感情的な入力に対応'
  },
  {
    id: 'reframing-help',
    name: 'reframing - 相談',
    inputs: ['どうしたらいい？'],
    expectedEpisode: 'reframing.episode',
    description: 'reframing.episodeで相談に対応'
  },
  {
    id: 'notfound-gibberish',
    name: '未対応 - 意味不明',
    inputs: ['xyzzzzzzz'],
    expectedEpisode: 'notFound.episode',
    description: 'notFound.episodeで対応できないキーワードに対応'
  },
  {
    id: 'notfound-unknown',
    name: '未対応 - 不明',
    inputs: ['わけわかりません'],
    expectedEpisode: 'notFound.episode',
    description: 'notFound.episodeで不明な入力に対応'
  }
];

class ChatbotTester {
  constructor(options = {}) {
    this.verbose = options.verbose || false;
    this.results = [];
    this.storage = new EpisodeStorage('test-automation');
  }

  async run() {
    console.log('\n' + '='.repeat(70));
    console.log('🤖 チャットボット自動テスト開始');
    console.log('='.repeat(70) + '\n');

    const startTime = Date.now();
    let passCount = 0;
    let failCount = 0;

    for (const testCase of TEST_CASES) {
      const result = await this.runTestCase(testCase);
      this.results.push(result);

      if (result.passed) {
        passCount++;
        console.log(`✅ ${result.name}`);
      } else {
        failCount++;
        console.log(`❌ ${result.name}`);
      }

      if (this.verbose) {
        console.log(`   期待: ${result.expectedEpisode}`);
        console.log(`   実際: ${result.selectedEpisode}`);
        console.log(`   スコア: ${result.score.toFixed(2)}`);
        console.log('');
      }
    }

    const duration = Date.now() - startTime;

    // サマリー
    console.log('\n' + '='.repeat(70));
    console.log('📊 テスト結果サマリー');
    console.log('='.repeat(70));
    console.log(`✅ 成功: ${passCount}/${TEST_CASES.length}`);
    console.log(`❌ 失敗: ${failCount}/${TEST_CASES.length}`);
    console.log(`⏱️  実行時間: ${duration}ms`);
    console.log(`成功率: ${((passCount / TEST_CASES.length) * 100).toFixed(1)}%`);
    console.log('='.repeat(70) + '\n');

    return {
      passed: failCount === 0,
      passCount,
      failCount,
      duration,
      results: this.results
    };
  }

  async runTestCase(testCase) {
    const scores = {};
    let highestScore = -Infinity;
    let selectedEpisode = 'notFound.episode';

    // 最初のインプットのみを使用
    const userInput = testCase.inputs[0];

    for (const episodeName of EPISODES) {
      const episodePath = path.join(BOT_PATH, `${episodeName}.json`);

      if (!fs.existsSync(episodePath)) {
        scores[episodeName] = 0;
        continue;
      }

      try {
        // ローカルJSONファイルから直接読み込み
        const episodeJson = JSON.parse(fs.readFileSync(episodePath, 'utf-8'));
        const score = this.calculateScore(userInput, episodeJson);
        scores[episodeName] = score;

        if (score > highestScore) {
          highestScore = score;
          selectedEpisode = episodeName;
        }
      } catch (error) {
        if (this.verbose) {
          console.error(`⚠️ Error loading ${episodeName}: ${error.message}`);
        }
        scores[episodeName] = 0;
      }
    }

    const passed = selectedEpisode === testCase.expectedEpisode;

    return {
      id: testCase.id,
      name: testCase.name,
      userInput,
      expectedEpisode: testCase.expectedEpisode,
      selectedEpisode,
      score: highestScore,
      allScores: scores,
      passed,
      description: testCase.description
    };
  }

  calculateScore(userInput, episode) {
    if (!episode) {
      return 0;
    }

    // エピソードは data 配列を使用
    const data = episode.data || [];
    if (!Array.isArray(data)) {
      return 0;
    }

    let maxScore = 0;

    for (const row of data) {
      // null またはコメント行はスキップ
      if (!row || typeof row === 'string') {
        continue;
      }

      // row は [role, text, ...] 形式
      if (Array.isArray(row) && row.length >= 2) {
        const text = row[1] || '';
        
        // ユーザー入力がテキストに含まれているかチェック
        if (text && typeof text === 'string' && userInput.includes(text.substring(0, 3))) {
          maxScore += 1;
        }

        // キーワード抽出と照合
        const keywords = this.extractKeywords(text);
        for (const keyword of keywords) {
          if (userInput.includes(keyword)) {
            maxScore += 1;
          }
        }
      }
    }

    // 基本スコアを加算
    const baseScore = episode.factor?.amplitude || 1.0;
    return maxScore + baseScore;
  }

  extractKeywords(text) {
    if (!text) return [];

    // 日本語の単語を2文字以上で抽出
    const keywords = text.match(/[\u4E00-\u9FFF\u3040-\u309F\u30A0-\u30FF]{2,}/g) || [];
    return [...new Set(keywords)];
  }
}

async function main() {
  const args = process.argv.slice(2);
  const verbose = args.includes('--verbose');
  const exportIndex = args.indexOf('--export');
  const exportPath = exportIndex !== -1 ? args[exportIndex + 1] : null;

  try {
    const tester = new ChatbotTester({ verbose });
    const summary = await tester.run();

    if (exportPath) {
      const data = {
        timestamp: new Date().toISOString(),
        summary: {
          totalTests: TEST_CASES.length,
          passed: summary.passCount,
          failed: summary.failCount,
          successRate: ((summary.passCount / TEST_CASES.length) * 100).toFixed(1) + '%',
          duration: summary.duration + 'ms'
        },
        results: summary.results
      };

      fs.writeFileSync(exportPath, JSON.stringify(data, null, 2));
      console.log(`💾 結果をエクスポート: ${exportPath}`);
    }

    process.exit(summary.passed ? 0 : 1);
  } catch (error) {
    console.error('❌ テスト実行エラー:', error);
    process.exit(1);
  }
}

main();
