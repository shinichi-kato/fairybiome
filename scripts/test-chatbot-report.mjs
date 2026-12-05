#!/usr/bin/env node

/**
 * test-chatbot-report.mjs
 * 
 * テスト結果をHTML形式のレポートで出力するスクリプト
 * 
 * 使用方法:
 *   node scripts/test-chatbot-report.mjs <test-results.json>
 *   node scripts/test-chatbot-report.mjs <test-results.json> --output report.html
 */

import fs from 'fs';
import path from 'path';

function generateReport(testResults, outputPath) {
  const { summary, results } = testResults;

  const passedTests = results.filter(r => r.passed);
  const failedTests = results.filter(r => !r.passed);

  const html = `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>チャットボット テスト結果</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 20px;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
    }
    header {
      background: white;
      border-radius: 12px;
      padding: 30px;
      margin-bottom: 30px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
    }
    h1 {
      color: #333;
      margin-bottom: 10px;
      font-size: 32px;
    }
    .subtitle {
      color: #666;
      font-size: 14px;
    }
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-top: 30px;
    }
    .summary-card {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px;
      border-radius: 8px;
      text-align: center;
    }
    .summary-card-value {
      font-size: 32px;
      font-weight: bold;
      margin-bottom: 5px;
    }
    .summary-card-label {
      font-size: 14px;
      opacity: 0.9;
    }
    .summary-card.success {
      background: linear-gradient(135deg, #34d399 0%, #10b981 100%);
    }
    .summary-card.error {
      background: linear-gradient(135deg, #f87171 0%, #ef4444 100%);
    }
    .summary-card.info {
      background: linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%);
    }
    .results-section {
      background: white;
      border-radius: 12px;
      padding: 30px;
      margin-bottom: 30px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
    }
    h2 {
      color: #333;
      margin-bottom: 20px;
      border-bottom: 2px solid #667eea;
      padding-bottom: 10px;
    }
    .test-item {
      border-left: 4px solid #ddd;
      padding: 15px;
      margin-bottom: 15px;
      background: #f9fafb;
      border-radius: 4px;
      transition: all 0.3s ease;
    }
    .test-item:hover {
      background: #f3f4f6;
      border-left-color: #667eea;
    }
    .test-item.passed {
      border-left-color: #34d399;
    }
    .test-item.failed {
      border-left-color: #f87171;
    }
    .test-title {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 600;
      color: #333;
      margin-bottom: 8px;
    }
    .test-icon {
      font-size: 20px;
    }
    .test-details {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 15px;
      margin-top: 10px;
      font-size: 14px;
    }
    .test-detail {
      display: flex;
      flex-direction: column;
    }
    .test-detail-label {
      color: #666;
      font-size: 12px;
      text-transform: uppercase;
      margin-bottom: 4px;
      font-weight: 600;
    }
    .test-detail-value {
      color: #333;
      font-family: 'Courier New', monospace;
      word-break: break-all;
    }
    .test-detail-value.match {
      color: #34d399;
      font-weight: 600;
    }
    .test-detail-value.mismatch {
      color: #f87171;
      font-weight: 600;
    }
    .scores-table {
      width: 100%;
      margin-top: 10px;
      border-collapse: collapse;
      font-size: 12px;
    }
    .scores-table th {
      background: #f3f4f6;
      padding: 8px;
      text-align: left;
      font-weight: 600;
      color: #666;
      border-bottom: 1px solid #e5e7eb;
    }
    .scores-table td {
      padding: 8px;
      border-bottom: 1px solid #e5e7eb;
    }
    .scores-table tr:hover {
      background: #f9fafb;
    }
    .score-bar {
      display: inline-block;
      height: 20px;
      border-radius: 3px;
      background: linear-gradient(90deg, #667eea, #764ba2);
      margin-left: 10px;
      position: relative;
      min-width: 100px;
    }
    .score-value {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      left: 10px;
      color: white;
      font-weight: bold;
      font-size: 11px;
    }
    footer {
      text-align: center;
      color: white;
      margin-top: 30px;
      font-size: 12px;
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>🤖 チャットボット テスト結果</h1>
      <p class="subtitle">Aurula - 開発版 ${new Date(testResults.timestamp).toLocaleString('ja-JP')}</p>
      
      <div class="summary-grid">
        <div class="summary-card success">
          <div class="summary-card-value">${summary.passed}</div>
          <div class="summary-card-label">成功</div>
        </div>
        <div class="summary-card error">
          <div class="summary-card-value">${summary.failed}</div>
          <div class="summary-card-label">失敗</div>
        </div>
        <div class="summary-card info">
          <div class="summary-card-value">${summary.successRate}</div>
          <div class="summary-card-label">成功率</div>
        </div>
        <div class="summary-card">
          <div class="summary-card-value">${summary.duration}</div>
          <div class="summary-card-label">実行時間</div>
        </div>
      </div>
    </header>

    <div class="results-section">
      <h2>✅ 成功したテスト (${passedTests.length}件)</h2>
      ${passedTests.length > 0 ? passedTests.map(test => `
        <div class="test-item passed">
          <div class="test-title">
            <span class="test-icon">✅</span>
            ${test.name}
          </div>
          <div class="test-details">
            <div class="test-detail">
              <div class="test-detail-label">入力</div>
              <div class="test-detail-value">${escapeHtml(test.userInput)}</div>
            </div>
            <div class="test-detail">
              <div class="test-detail-label">選択エピソード</div>
              <div class="test-detail-value match">${test.selectedEpisode}</div>
            </div>
            <div class="test-detail">
              <div class="test-detail-label">スコア</div>
              <div class="test-detail-value">${test.score.toFixed(2)}</div>
            </div>
          </div>
        </div>
      `).join('') : '<p style="color: #999;">成功したテストはありません</p>'}
    </div>

    ${failedTests.length > 0 ? `
    <div class="results-section">
      <h2>❌ 失敗したテスト (${failedTests.length}件)</h2>
      ${failedTests.map(test => `
        <div class="test-item failed">
          <div class="test-title">
            <span class="test-icon">❌</span>
            ${test.name}
          </div>
          <div class="test-details">
            <div class="test-detail">
              <div class="test-detail-label">入力</div>
              <div class="test-detail-value">${escapeHtml(test.userInput)}</div>
            </div>
            <div class="test-detail">
              <div class="test-detail-label">期待するエピソード</div>
              <div class="test-detail-value match">${test.expectedEpisode}</div>
            </div>
            <div class="test-detail">
              <div class="test-detail-label">実際に選択されたエピソード</div>
              <div class="test-detail-value mismatch">${test.selectedEpisode}</div>
            </div>
            <div class="test-detail">
              <div class="test-detail-label">スコア</div>
              <div class="test-detail-value">${test.score.toFixed(2)}</div>
            </div>
          </div>

          <table class="scores-table">
            <thead>
              <tr>
                <th>エピソード</th>
                <th>スコア</th>
              </tr>
            </thead>
            <tbody>
              ${Object.entries(test.allScores)
                .sort(([, a], [, b]) => b - a)
                .map(([episode, score]) => `
                  <tr>
                    <td>${episode}</td>
                    <td>
                      <span class="score-bar" style="width: ${Math.min(score * 20, 300)}px;">
                        <span class="score-value">${score.toFixed(2)}</span>
                      </span>
                    </td>
                  </tr>
                `).join('')}
            </tbody>
          </table>
        </div>
      `).join('')}
    </div>
    ` : ''}

    <footer>
      <p>Generated by Chatbot Test Automation Suite</p>
    </footer>
  </div>
</body>
</html>`;

  fs.writeFileSync(outputPath, html);
  console.log(`📄 レポートを生成しました: ${outputPath}`);
}

function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.error('❌ 使用方法: node scripts/test-chatbot-report.mjs <test-results.json> [--output report.html]');
    process.exit(1);
  }

  const inputPath = args[0];
  const outputIndex = args.indexOf('--output');
  const outputPath = outputIndex !== -1 ? args[outputIndex + 1] : path.join(path.dirname(inputPath), 'report.html');

  try {
    const testResults = JSON.parse(fs.readFileSync(inputPath, 'utf-8'));
    generateReport(testResults, outputPath);
  } catch (error) {
    console.error('❌ エラー:', error.message);
    process.exit(1);
  }
}

main();
