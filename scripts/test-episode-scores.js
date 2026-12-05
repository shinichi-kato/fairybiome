#!/usr/bin/env node

/**
 * test-episode-scores.js
 * 
 * 複数のエピソードのスコア計算を比較するスクリプト
 * 
 * 使用方法:
 *   node scripts/test-episode-scores.js "ユーザー入力"
 * 
 * 例:
 *   node scripts/test-episode-scores.js "学校に行きたい"
 *   node scripts/test-episode-scores.js "占いをしてください"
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
  'school.episode', // 新規追加
];

async function testEpisodeScores(userInput) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`Testing: "${userInput}"`);
  console.log(`${'='.repeat(60)}\n`);

  const results = [];

  for (const episodeName of EPISODES) {
    const episodePath = path.join(BOT_PATH, `${episodeName}.json`);
    
    // ファイルの存在確認
    if (!fs.existsSync(episodePath)) {
      console.log(`⚠️  ${episodeName}: File not found`);
      continue;
    }

    try {
      const storage = new EpisodeStorage('dummy');
      const deployed = await storage.deploy(BOT_NAME, episodeName);
      
      if (!deployed) {
        console.log(`❌ ${episodeName}: Deploy failed`);
        continue;
      }

      // retrieve を実行（verbose=true でデバッグ情報を取得）
      const result = storage.retrieve(userInput, false, { 
        recordInput: false, 
        verbose: true 
      });

      if (result?.status === 'ok') {
        results.push({
          episode: episodeName,
          score: result.score,
          text: result.row?.[1] || 'N/A',
          matchedRowIndex: result.matchedRowIndex,
          status: 'ok'
        });
        console.log(`✅ ${episodeName.padEnd(25)} | Score: ${(result.score).toFixed(4).padStart(7)} | Matched: Row ${result.matchedRowIndex}`);
        console.log(`   Response: "${result.row?.[1]?.substring(0, 50)}..."`);
      } else if (result?.status === 'low score') {
        results.push({
          episode: episodeName,
          score: null,
          text: result.message || 'No candidate above threshold',
          status: 'low score'
        });
        console.log(`⚠️  ${episodeName.padEnd(25)} | Low score (threshold not met)`);
        console.log(`   Debug: ${result.message}`);
      } else {
        results.push({
          episode: episodeName,
          score: null,
          text: result?.message || 'Unknown error',
          status: result?.status || 'error'
        });
        console.log(`❌ ${episodeName.padEnd(25)} | ${result?.message || 'Unknown error'}`);
      }
    } catch (err) {
      console.error(`💥 ${episodeName}: ${err.message}`);
      results.push({
        episode: episodeName,
        score: null,
        text: err.message,
        status: 'exception'
      });
    }
  }

  // ランキング表示
  console.log(`\n${'='.repeat(60)}`);
  console.log('Ranking by Score:');
  console.log(`${'='.repeat(60)}\n`);

  const ranked = results
    .filter((r) => r.status === 'ok')
    .sort((a, b) => (b.score || 0) - (a.score || 0));

  if (ranked.length === 0) {
    console.log('No episodes matched with sufficient score.');
  } else {
    ranked.forEach((r, index) => {
      const mark = index === 0 ? '🏆' : `${index + 1}.`;
      console.log(`${mark} ${r.episode.padEnd(25)} | Score: ${(r.score).toFixed(4).padStart(7)}`);
    });

    console.log(`\n📊 Top choice: ${ranked[0].episode} (score: ${ranked[0].score.toFixed(4)})`);
  }

  // Factor 比較
  console.log(`\n${'='.repeat(60)}`);
  console.log('Factor Comparison (amplitude & precision):');
  console.log(`${'='.repeat(60)}\n`);

  for (const episodeName of EPISODES) {
    const episodePath = path.join(BOT_PATH, `${episodeName}.json`);
    if (fs.existsSync(episodePath)) {
      const data = JSON.parse(fs.readFileSync(episodePath, 'utf-8'));
      const factor = data.factor || {};
      console.log(`${episodeName.padEnd(25)} | amplitude: ${(factor.amplitude ?? 1).toString().padStart(4)}, precision: ${(factor.precision ?? 0.6).toString().padStart(4)}`);
    }
  }

  console.log(`\n${'='.repeat(60)}\n`);
}

// メイン処理
const userInput = process.argv[2];
if (!userInput) {
  console.error('Usage: node scripts/test-episode-scores.js "user input"');
  console.error('Example: node scripts/test-episode-scores.js "学校に行きたい"');
  process.exit(1);
}

testEpisodeScores(userInput).catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
