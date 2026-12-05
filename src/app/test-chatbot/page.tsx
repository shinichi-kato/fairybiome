'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, RotateCcw, Download, Eye, EyeOff } from 'lucide-react';

/**
 * チャットボットテストダッシュボード
 * 
 * 開発中のAurulaチャットボットと会話して、動作確認できるインターフェース
 * - エピソード選択の確認
 * - 会話フローの検証
 * - スコアリングの確認
 */

type MessageMetadata = {
  selectedEpisode?: string;
  score?: number;
  allScores?: Record<string, number>;
  timestamp: Date;
  error?: boolean;
};

type Message = {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  metadata?: MessageMetadata;
};

export default function TestChatbotDashboard() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: 'assistant',
      content: 'こんにちは。チャットボットテストダッシュボードへようこそ。',
      metadata: {
        selectedEpisode: 'greeting.episode',
        score: 7.5,
        timestamp: new Date(),
      }
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showMetadata, setShowMetadata] = useState(true);
  const [selectedTestCase, setSelectedTestCase] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // テストケース定義
  const testCases = [
    {
      id: 'school-greeting',
      name: '学校関連 - 初期',
      inputs: ['学校生活について教えて', '学校での友達関係について'],
      expectedEpisode: 'school.episode',
      description: 'school.episodeが正しく選択されるか確認'
    },
    {
      id: 'greeting-flow',
      name: 'greeting - 自然な会話',
      inputs: ['こんにちは', '今日はどう？', 'ありがとう'],
      expectedEpisode: 'greeting.episode',
      description: 'greeting.episodeで会話が続くか確認'
    },
    {
      id: 'fortune-topic-switch',
      name: '話題切り替え - 占い',
      inputs: ['学校について', '占いをしてください', '明日の運勢は？'],
      expectedEpisode: 'fortune.episode',
      description: '話題が切り替わってfootune.episodeが選択されるか確認'
    },
    {
      id: 'reframing-emotional',
      name: 'reframing - 感情的',
      inputs: ['最近疲れました', 'どうしたらいい？', 'ありがとう'],
      expectedEpisode: 'reframing.episode',
      description: '感情的な入力でrefra ming.episodeが選択されるか確認'
    },
    {
      id: 'notfound-fallback',
      name: '未対応キーワード',
      inputs: ['xyzzzzzzz', 'わけわかりません', 'help me'],
      expectedEpisode: 'notFound.episode',
      description: '未対応キーワードでnotFound.episodeが選択されるか確認'
    }
  ];

  // 自動スクロール
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // テストケース実行
  const runTestCase = async (testCase: (typeof testCases)[0]) => {
    setSelectedTestCase(testCase.id);
    setMessages([]);

    for (const userInput of testCase.inputs) {
      await new Promise(resolve => setTimeout(resolve, 500));
      await sendMessage(userInput);
    }
  };

  // メッセージ送信
  const sendMessage = async (text: string | null = null) => {
    const userMessage = text || input;
    if (!userMessage.trim()) return;

    setIsLoading(true);

    // ユーザーメッセージを追加
    const userMsg: Message = {
      id: messages.length + 1,
      role: 'user',
      content: userMessage,
      metadata: {
        timestamp: new Date(),
      }
    };
    setMessages(prev => [...prev, userMsg]);

    try {
      // チャットボットAPIを呼び出し
      const response = await fetch('/api/test-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage })
      });

      const data = await response.json();

      // ボットレスポンスを追加
      const botMsg: Message = {
        id: messages.length + 2,
        role: 'assistant',
        content: data.message,
        metadata: {
          selectedEpisode: data.selectedEpisode,
          score: data.score as number,
          allScores: data.allScores as Record<string, number> | undefined,
          timestamp: new Date(),
        }
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMsg: Message = {
        id: messages.length + 2,
        role: 'assistant',
        content: `エラーが発生しました: ${error instanceof Error ? error.message : String(error)}`,
        metadata: { 
          error: true,
          timestamp: new Date(),
        }
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
      setInput('');
    }
  };

  // エクスポート
  const exportConversation = () => {
    const exportData = {
      timestamp: new Date().toISOString(),
      testCase: selectedTestCase,
      messages: messages.map(m => ({
        role: m.role,
        content: m.content,
        metadata: m.metadata
      }))
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chatbot-test-${Date.now()}.json`;
    a.click();
  };

  // リセット
  const resetConversation = () => {
    const resetMsg: Message = {
      id: 1,
      role: 'assistant',
      content: 'チャットボットテストがリセットされました。',
      metadata: {
        selectedEpisode: 'greeting.episode',
        timestamp: new Date(),
      }
    };
    setMessages([resetMsg]);
    setInput('');
    setSelectedTestCase(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* メインチャットエリア */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-xl shadow-lg overflow-hidden flex flex-col h-[600px]">
            {/* ヘッダー */}
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-bold">🤖 チャットボット テストダッシュボード</h1>
                  <p className="text-sm text-purple-100 mt-1">Aurula - 開発中の会話テスト</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowMetadata(!showMetadata)}
                    className="p-2 hover:bg-white/20 rounded-lg transition"
                    title="メタデータ表示/非表示"
                  >
                    {showMetadata ? <Eye size={18} /> : <EyeOff size={18} />}
                  </button>
                  <button
                    onClick={exportConversation}
                    disabled={messages.length <= 1}
                    className="p-2 hover:bg-white/20 rounded-lg transition disabled:opacity-50"
                    title="会話をエクスポート"
                  >
                    <Download size={18} />
                  </button>
                  <button
                    onClick={resetConversation}
                    className="p-2 hover:bg-white/20 rounded-lg transition"
                    title="会話をリセット"
                  >
                    <RotateCcw size={18} />
                  </button>
                </div>
              </div>
            </div>

            {/* メッセージエリア */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${msg.role === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-900'
                      }`}
                  >
                    <p className="text-sm">{msg.content}</p>
                    {showMetadata && msg.metadata && (
                      <div className={`text-xs mt-2 space-y-1 ${msg.role === 'user' ? 'text-blue-100' : 'text-gray-600'
                        }`}>
                        {msg.metadata.selectedEpisode && (
                          <div>📌 Episode: {msg.metadata.selectedEpisode}</div>
                        )}
                        {msg.metadata.score && (
                          <div>⭐ Score: {msg.metadata.score.toFixed(2)}</div>
                        )}
                        {msg.metadata.error && (
                          <div>❌ Error occurred</div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 text-gray-900 px-4 py-2 rounded-lg">
                    <div className="flex gap-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* 入力エリア */}
            <div className="border-t p-4 bg-gray-50">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="メッセージを入力してください..."
                  className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={isLoading}
                />
                <button
                  onClick={() => sendMessage()}
                  disabled={isLoading || !input.trim()}
                  className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 disabled:bg-gray-400 transition flex items-center gap-2"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* テストケースパネル */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-lg p-4 max-h-[600px] overflow-y-auto">
            <h2 className="font-bold text-lg mb-3 text-gray-800">📋 テストケース</h2>
            <div className="space-y-2">
              {testCases.map((testCase) => (
                <button
                  key={testCase.id}
                  onClick={() => runTestCase(testCase)}
                  className={`w-full text-left p-3 rounded-lg transition ${selectedTestCase === testCase.id
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-800'
                    }`}
                  disabled={isLoading}
                >
                  <div className="font-semibold text-sm">{testCase.name}</div>
                  <div className={`text-xs mt-1 ${selectedTestCase === testCase.id ? 'text-blue-100' : 'text-gray-600'
                    }`}>
                    {testCase.description}
                  </div>
                  <div className={`text-xs mt-2 ${selectedTestCase === testCase.id ? 'text-blue-100' : 'text-gray-500'
                    }`}>
                    期待: {testCase.expectedEpisode}
                  </div>
                </button>
              ))}
            </div>

            {/* スコア表示 */}
            {showMetadata && messages.length > 0 && messages[messages.length - 1].role === 'assistant' && (
              <div className="mt-6 pt-4 border-t">
                <h3 className="font-bold text-sm mb-2 text-gray-800">📊 最後のスコア</h3>
                <div className="bg-gray-50 p-3 rounded-lg text-xs space-y-1 max-h-48 overflow-y-auto">
                  {(() => {
                    const allScores = messages[messages.length - 1].metadata?.allScores;
                    return allScores && Object.keys(allScores).length > 0 ? (
                      Object.entries(allScores).map(([episode, score]) => (
                        <div key={episode} className="flex justify-between">
                          <span className="font-mono text-gray-600">{episode}</span>
                          <span className={`font-bold ${score > 5 ? 'text-green-600' : 'text-gray-600'}`}>
                            {(score as number).toFixed(2)}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500">スコア情報なし</p>
                    );
                  })()}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 説明セクション */}
      <div className="max-w-7xl mx-auto mt-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="font-bold text-lg mb-3 text-gray-800">📖 使用方法</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-700">
            <div>
              <h3 className="font-semibold mb-2">1️⃣ 手動テスト</h3>
              <p>左のチャットエリアにメッセージを入力して、チャットボットの応答を確認します。</p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">2️⃣ テストケース実行</h3>
              <p>右のパネルからテストケースを選択して自動実行します。複数のメッセージを順次送信します。</p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">3️⃣ 結果分析</h3>
              <p>メタデータで選択されたエピソードとスコアを確認し、動作が正しいか検証します。</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
