'use client';

import { Analysis } from '@/store/analysisStore';
import { ScoreBadge } from './ScoreBadge';
import { ContentTypeTag } from './ContentTypeTag';
import { useState } from 'react';

interface AnalysisPanelProps {
  analysis: Analysis;
  token: string;
  onGenerateHooks: () => void;
  onGenerateRewrite: () => void;
  onGenerateFormat: () => void;
  onGeneratePostingStrategy: () => void;
  isLoading: boolean;
}

export function AnalysisPanel({
  analysis,
  token,
  onGenerateHooks,
  onGenerateRewrite,
  onGenerateFormat,
  onGeneratePostingStrategy,
  isLoading,
}: AnalysisPanelProps) {
  const [activeTab, setActiveTab] = useState<'analysis' | 'hooks' | 'rewrite' | 'viral' | 'posting'>('analysis');

  const tabs = [
    { id: 'analysis', label: '📊 Analysis' },
    { id: 'hooks', label: '🎣 Hook Fix' },
    { id: 'rewrite', label: '✨ Human Rewrite' },
    { id: 'viral', label: '🚀 Viral Strategy' },
    { id: 'posting', label: '📅 Posting Plan' },
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
      {/* Header with badges */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <ContentTypeTag type={analysis.contentType} intent={analysis.intent} />
      </div>

      {/* Score section */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Scores</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ScoreBadge label="Hook Score" score={analysis.scores.hook} />
          <ScoreBadge label="Clarity" score={analysis.scores.clarity} />
          <ScoreBadge label="Retention" score={analysis.scores.retention} />
          <ScoreBadge label="Viral Potential" score={analysis.scores.viral} />
          <ScoreBadge label="Authenticity" score={analysis.scores.authenticity} />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-3 font-medium text-sm whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400'
                : 'text-gray-600 dark:text-gray-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {activeTab === 'analysis' && (
          <div className="space-y-6">
            {/* Weak Points */}
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Weak Points</h4>
              {analysis.weakPoints.length > 0 ? (
                <ul className="space-y-2">
                  {analysis.weakPoints.map((point, idx) => (
                    <li key={idx} className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border-l-4 border-red-500">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{point.issue}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">"{point.sentence}"</p>
                      <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">→ {point.suggestion}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-600 dark:text-gray-400">No weak points detected!</p>
              )}
            </div>

            {/* AI Patterns */}
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">AI Writing Patterns</h4>
              {analysis.aiPatterns.length > 0 ? (
                <ul className="space-y-2">
                  {analysis.aiPatterns.map((pattern, idx) => (
                    <li key={idx} className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg border-l-4 border-yellow-500">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{pattern.reason}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Match: "{pattern.match}"</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-600 dark:text-gray-400">Content looks human-written!</p>
              )}
            </div>

            {/* Audience */}
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Target Audiences</h4>
              <div className="flex flex-wrap gap-2">
                {analysis.audiences.map((audience) => (
                  <span key={audience} className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-xs font-medium rounded-full">
                    {audience}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'hooks' && (
          <div className="space-y-4">
            <button
              onClick={onGenerateHooks}
              disabled={isLoading || !analysis.id}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-lg"
            >
              {isLoading ? 'Generating...' : 'Generate Improved Hooks'}
            </button>
            {analysis.hooks && (
              <div className="space-y-3">
                {analysis.hooks.map((hook, idx) => (
                  <div key={idx} className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border-l-4 border-green-500">
                    <p className="text-sm text-gray-900 dark:text-white">{hook}</p>
                    <button
                      onClick={() => navigator.clipboard.writeText(hook)}
                      className="text-xs text-green-600 dark:text-green-400 mt-2 hover:underline"
                    >
                      Copy
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'rewrite' && (
          <div className="space-y-4">
            <button
              onClick={onGenerateRewrite}
              disabled={isLoading}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-lg"
            >
              {isLoading ? 'Rewriting...' : 'Generate Human Rewrite'}
            </button>
            {analysis.optimizedVersion && (
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border-l-4 border-blue-500">
                <p className="text-sm text-gray-900 dark:text-white whitespace-pre-wrap">{analysis.optimizedVersion}</p>
                <button
                  onClick={() => navigator.clipboard.writeText(analysis.optimizedVersion!)}
                  className="text-xs text-blue-600 dark:text-blue-400 mt-2 hover:underline"
                >
                  Copy
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'viral' && (
          <div className="space-y-4">
            <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
              <p className="text-sm text-gray-900 dark:text-white">
                <strong>Viral Probability:</strong>{' '}
                {analysis.scores.viral >= 7
                  ? '🚀 High'
                  : analysis.scores.viral >= 5
                  ? '📊 Medium'
                  : '📉 Low'}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'posting' && (
          <div className="space-y-4">
            <button
              onClick={onGeneratePostingStrategy}
              disabled={isLoading}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-lg"
            >
              {isLoading ? 'Generating...' : 'Generate Posting Strategy'}
            </button>
            {analysis.postingStrategy && (
              <div className="space-y-3 bg-gray-50 dark:bg-gray-700/30 p-4 rounded-lg">
                <div>
                  <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Timing</p>
                  <p className="text-sm text-gray-900 dark:text-white">{analysis.postingStrategy.timing}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">Hashtags</p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {analysis.postingStrategy.hashtags?.map((tag: string) => (
                      <span key={tag} className="text-xs text-blue-600 dark:text-blue-400">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}