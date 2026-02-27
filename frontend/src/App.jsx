import { useState, useEffect } from 'react'
import { AnalysisPanel } from './components/AnalysisPanel'
import { Header } from './components/Header'
import { ContentInput } from './components/ContentInput'
import { ScoresBadges } from './components/ScoresBadges'

function App() {
  const [content, setContent] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [theme, setTheme] = useState('dark')
  const [mode, setMode] = useState('default')
  const [activeTab, setActiveTab] = useState('analysis')

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

  const handleAnalyze = async () => {
    if (!content.trim()) return

    setLoading(true)
    try {
      const response = await fetch(`${API_URL}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, mode })
      })

      if (response.ok) {
        const data = await response.json()
        setAnalysis(data)
        setActiveTab('analysis')
      } else {
        console.error('Analysis failed')
      }
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text)
  }

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950 text-white' : 'bg-white text-slate-950'}`}>
      <Header theme={theme} setTheme={setTheme} mode={mode} setMode={setMode} />

      <div className="flex h-[calc(100vh-80px)]">
        {/* Left Panel - Content Input */}
        <div className={`w-1/2 border-r ${theme === 'dark' ? 'border-slate-800' : 'border-slate-200'} p-6 flex flex-col overflow-hidden`}>
          <ContentInput 
            content={content} 
            setContent={setContent}
            onAnalyze={handleAnalyze}
            loading={loading}
            theme={theme}
          />
        </div>

        {/* Right Panel - Analysis Results */}
        <div className={`w-1/2 p-6 flex flex-col overflow-hidden ${theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50'}`}>
          {analysis ? (
            <>
              <ScoresBadges analysis={analysis} theme={theme} />
              <AnalysisPanel 
                analysis={analysis}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                onCopy={handleCopy}
                theme={theme}
              />
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-center">
              <div>
                <p className={`text-lg mb-2 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                  Paste your content to get started
                </p>
                <p className={`text-sm ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>
                  RetentionOS Pro analyzes hooks, retention, AI patterns, and more
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App