export function TabContent({ activeTab, analysis, onCopy, theme }) {
  const contentClass = `text-sm ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`
  const labelClass = `text-xs font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} mb-1 uppercase`
  const boxClass = `p-3 rounded ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'} mb-3`

  if (activeTab === 'analysis') {
    return (
      <div className="space-y-4">
        <div className={boxClass}>
          <p className={labelClass}>Content Type</p>
          <p className={`${contentClass} font-semibold`}>{analysis.contentAnalysis.contentType}</p>
        </div>

        <div className={boxClass}>
          <p className={labelClass}>Intent</p>
          <p className={contentClass}>{analysis.contentAnalysis.intent}</p>
        </div>

        <div className={boxClass}>
          <p className={labelClass}>Domain</p>
          <p className={contentClass}>{analysis.contentAnalysis.domain}</p>
        </div>

        <div className={boxClass}>
          <p className={labelClass}>Tone</p>
          <p className={contentClass}>{analysis.contentAnalysis.tone}</p>
        </div>

        <div className={boxClass}>
          <p className={labelClass}>Audience</p>
          <p className={contentClass}>{analysis.contentAnalysis.audience.join(', ')}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className={boxClass}>
            <p className={labelClass}>Words</p>
            <p className={contentClass}>{analysis.contentAnalysis.wordCount}</p>
          </div>
          <div className={boxClass}>
            <p className={labelClass}>Clarity</p>
            <p className={contentClass}>{analysis.retentionData.overallScores.clarity}/10</p>
          </div>
        </div>
      </div>
    )
  }

  if (activeTab === 'hooks') {
    return (
      <div className="space-y-4">
        <div className={boxClass}>
          <p className={labelClass}>Current Hook</p>
          <p className={contentClass}>"{analysis.hookAnalysis.currentHook}"</p>
        </div>

        <div className={boxClass}>
          <p className={labelClass}>Hook Score</p>
          <p className={`text-lg font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>
            {analysis.hookAnalysis.score}/10
          </p>
          <p className={contentClass}>{analysis.hookAnalysis.scoreExplanation}</p>
        </div>

        <div>
          <p className={labelClass}>Improved Hooks</p>
          {analysis.hookAnalysis.improvedHooks.map((hook, idx) => (
            <div key={idx} className={boxClass}>
              <p className={`${contentClass} font-semibold mb-1`}>{idx + 1}. {hook.hook}</p>
              <p className={`text-xs ${theme === 'dark' ? 'text-slate-500' : 'text-slate-500'}`}>{hook.reason}</p>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (activeTab === 'rewrite') {
    return (
      <div className="space-y-4">
        <div className={boxClass}>
          <p className={labelClass}>Original</p>
          <p className={contentClass}>{analysis.rewriteVersion.original.substring(0, 200)}...</p>
        </div>

        <div className={boxClass}>
          <p className={labelClass}>Rewritten (Human)</p>
          <p className={contentClass}>{analysis.rewriteVersion.rewritten.substring(0, 200)}...</p>
          <button
            onClick={() => onCopy(analysis.rewriteVersion.rewritten)}
            className={`mt-2 text-xs px-2 py-1 rounded ${theme === 'dark' ? 'bg-slate-700 hover:bg-slate-600' : 'bg-slate-200 hover:bg-slate-300'}`}
          >
            Copy Full
          </button>
        </div>

        <div>
          <p className={labelClass}>Techniques Used</p>
          {analysis.rewriteVersion.techniques.map((tech, idx) => (
            <div key={idx} className={`${contentClass} text-xs mb-2`}>
              • {tech}
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (activeTab === 'viral') {
    return (
      <div className="space-y-4">
        <div className={boxClass}>
          <p className={labelClass}>Viral Potential</p>
          <p className={`text-lg font-bold ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>
            {analysis.viralScore.level}
          </p>
        </div>

        <div className={boxClass}>
          <p className={labelClass}>Score</p>
          <p className={contentClass}>{analysis.viralScore.score}/10</p>
        </div>

        <div className={boxClass}>
          <p className={labelClass}>Analysis</p>
          <p className={contentClass}>{analysis.viralScore.reasoning}</p>
        </div>

        <div>
          <p className={labelClass}>Viral Factors</p>
          {Object.entries(analysis.viralScore.factors).map(([key, value]) => (
            <div key={key} className={boxClass}>
              <p className={`text-xs font-semibold capitalize ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                {key.replace(/([A-Z])/g, ' $1')}
              </p>
              <p className={contentClass}>{value.score}/10</p>
              <p className={`text-xs ${theme === 'dark' ? 'text-slate-500' : 'text-slate-500'}`}>{value.reason}</p>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (activeTab === 'posting') {
    return (
      <div className="space-y-4">
        <div className={boxClass}>
          <p className={labelClass}>Best Posting Window</p>
          <p className={contentClass}>{analysis.postingPlan.postingWindow.timeRange} {analysis.postingPlan.postingWindow.timezone}</p>
          <p className={`text-xs ${theme === 'dark' ? 'text-slate-500' : 'text-slate-500'}`}>{analysis.postingPlan.postingWindow.reasoning}</p>
        </div>

        <div className={boxClass}>
          <p className={labelClass}>Hashtag Strategy</p>
          <div className="flex flex-wrap gap-2 mt-2">
            {analysis.postingPlan.hashtagStrategy.recommended.map((tag, idx) => (
              <span key={idx} className={`text-xs px-2 py-1 rounded ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-300'}`}>
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className={boxClass}>
          <p className={labelClass}>Format Suggestion</p>
          <p className={contentClass}>{analysis.formatSuggestion.recommendedFormat}</p>
          <p className={`text-xs ${theme === 'dark' ? 'text-slate-500' : 'text-slate-500'} mt-2`}>{analysis.formatSuggestion.reasoning}</p>
        </div>

        <div className={boxClass}>
          <p className={labelClass}>Follow-up Ideas</p>
          {analysis.postingPlan.followUp.suggestions.slice(0, 2).map((suggestion, idx) => (
            <div key={idx} className={`text-xs mb-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
              <p className="font-semibold">{suggestion.type}</p>
              <p className={`${theme === 'dark' ? 'text-slate-500' : 'text-slate-500'}`}>{suggestion.timing}</p>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return null
}