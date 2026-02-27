'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/store/authStore';
import { useAnalysis } from '@/store/analysisStore';
import { LoginForm } from '@/components/LoginForm';
import { AnalysisPanel } from '@/components/AnalysisPanel';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function Home() {
  const { user, token, logout } = useAuth();
  const { currentAnalysis, analyze, generateHooks, generateRewrite, generateFormat, generatePostingStrategy, isLoading, error, clearError } = useAnalysis();
  const [content, setContent] = useState('');

  if (!user || !token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <LoginForm />
      </div>
    );
  }

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    clearError();
    await analyze(content, token);
  };

  const handleGenerateHooks = async () => {
    if (!currentAnalysis) return;
    await generateHooks(currentAnalysis, token);
  };

  const handleGenerateRewrite = async () => {
    if (!currentAnalysis) return;
    await generateRewrite(currentAnalysis.originalContent, token);
  };

  const handleGenerateFormat = async () => {
    if (!currentAnalysis) return;
    await generateFormat(currentAnalysis.originalContent, currentAnalysis.contentType, token);
  };

  const handleGeneratePostingStrategy = async () => {
    if (!currentAnalysis) return;
    await generatePostingStrategy(currentAnalysis.contentType, currentAnalysis.audiences[0], currentAnalysis.intent, token);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600 dark:text-blue-400">RetentionOS Pro</h1>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <span className="text-sm text-gray-600 dark:text-gray-400">{user.email}</span>
            <button
              onClick={logout}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left side - Input */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Paste Your Content
              </h2>
              <form onSubmit={handleAnalyze} className="space-y-4">
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Paste your Web3 content here... (tweet, thread, article, etc.)"
                  className="w-full h-64 p-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />

                <button
                  type="submit"
                  disabled={!content.trim() || isLoading}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-3 px-4 rounded-lg transition"
                >
                  {isLoading ? 'Analyzing...' : '🚀 Analyze Content'}
                </button>
              </form>

              {error && (
                <div className="mt-4 p-3 bg-red-100 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-lg">
                  <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
                </div>
              )}
            </div>

            {/* Copy buttons */}
            {currentAnalysis && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 space-y-3">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
                <button
                  onClick={() => copyToClipboard(currentAnalysis.originalContent)}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-white rounded-lg text-sm font-medium transition"
                >
                  📋 Copy Original
                </button>
                {currentAnalysis.optimizedVersion && (
                  <button
                    onClick={() => copyToClipboard(currentAnalysis.optimizedVersion!)}
                    className="w-full px-4 py-2 bg-green-100 dark:bg-green-900/20 hover:bg-green-200 dark:hover:bg-green-900/40 text-green-700 dark:text-green-400 rounded-lg text-sm font-medium transition"
                  >
                    ✨ Copy Optimized
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right side - Analysis results */}
          <div>
            {currentAnalysis ? (
              <AnalysisPanel
                analysis={currentAnalysis}
                token={token}
                onGenerateHooks={handleGenerateHooks}
                onGenerateRewrite={handleGenerateRewrite}
                onGenerateFormat={handleGenerateFormat}
                onGeneratePostingStrategy={handleGeneratePostingStrategy}
                isLoading={isLoading}
              />
            ) : (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-12 text-center">
                <p className="text-gray-500 dark:text-gray-400 text-lg">
                  Paste content on the left to get started
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}