export function ScoresBadges({ analysis, theme }) {
  const { contentAnalysis, hookAnalysis, viralScore, aiPatterns, retentionData } = analysis

  const getScoreBgColor = (score) => {
    if (score >= 8) return 'from-green-900 to-green-800'
    if (score >= 6) return 'from-blue-900 to-blue-800'
    if (score >= 4) return 'from-yellow-900 to-yellow-800'
    return 'from-red-900 to-red-800'
  }

  const ScoreBadge = ({ label, score, icon }) => (
    <div className={`bg-gradient-to-r ${getScoreBgColor(score)} p-3 rounded flex items-center justify-between`}>
      <div className="text-sm">
        <p className="text-slate-300 text-xs">{label}</p>
        <p className="text-white font-bold text-lg">{score}/10</p>
      </div>
      <div className="text-2xl">{icon}</div>
    </div>
  )

  return (
    <div className="grid grid-cols-2 gap-3 mb-6">
      <ScoreBadge label="Hook" score={hookAnalysis.score} icon="🎣" />
      <ScoreBadge label="Viral" score={viralScore.score} icon="🚀" />
      <ScoreBadge label="Clarity" score={retentionData.overallScores.clarity} icon="✨" />
      <ScoreBadge label="Human" score={10 - aiPatterns.overallAIScore} icon="👤" />

      <div className={`col-span-2 p-3 rounded text-sm ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-200'}`}>
        <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Type</p>
        <p className={`font-semibold capitalize ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
          {contentAnalysis.contentType} • {contentAnalysis.intent}
        </p>
      </div>
    </div>
  )
}