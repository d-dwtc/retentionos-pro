import { TabContent } from './TabContent'

export function AnalysisPanel({ analysis, activeTab, setActiveTab, onCopy, theme }) {
  const tabs = [
    { id: 'analysis', label: '📊 Analysis' },
    { id: 'hooks', label: '🎣 Hook Fix' },
    { id: 'rewrite', label: '✍️ Rewrite' },
    { id: 'viral', label: '🚀 Viral' },
    { id: 'posting', label: '📅 Posting' }
  ]

  return (
    <div className="flex flex-col h-full">
      {/* Tab Navigation */}
      <div className={`flex gap-2 mb-4 pb-4 border-b ${theme === 'dark' ? 'border-slate-700' : 'border-slate-300'} overflow-x-auto`}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded text-sm font-medium whitespace-nowrap transition ${
              activeTab === tab.id
                ? theme === 'dark'
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-500 text-white'
                : theme === 'dark'
                ? 'text-slate-400 hover:text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto">
        <TabContent 
          activeTab={activeTab} 
          analysis={analysis}
          onCopy={onCopy}
          theme={theme}
        />
      </div>

      {/* Copy Button */}
      <button
        onClick={() => {
          let textToCopy = ''
          if (activeTab === 'rewrite') {
            textToCopy = analysis.rewriteVersion.rewritten
          } else if (activeTab === 'hooks') {
            textToCopy = analysis.hookAnalysis.improvedHooks[0].hook
          } else {
            textToCopy = analysis.contentAnalysis.contentType
          }
          onCopy(textToCopy)
        }}
        className={`mt-4 w-full py-2 rounded font-semibold transition ${
          theme === 'dark'
            ? 'bg-slate-800 text-white hover:bg-slate-700'
            : 'bg-slate-300 text-slate-900 hover:bg-slate-400'
        }`}
      >
        📋 Copy
      </button>
    </div>
  )
}