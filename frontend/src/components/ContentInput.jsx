export function ContentInput({ content, setContent, onAnalyze, loading, theme }) {
  const charCount = content.length
  const wordCount = content.trim().split(/\s+/).length

  return (
    <div className="flex flex-col h-full">
      <div className="mb-4">
        <h2 className={`text-lg font-semibold mb-2 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
          Paste your content
        </h2>
        <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
          Tweet, thread, article, or any Web3 content
        </p>
      </div>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Paste your content here and hit Analyze..."
        className={`flex-1 p-4 rounded border-2 focus:outline-none resize-none transition ${
          theme === 'dark'
            ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-500 focus:border-blue-500'
            : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-blue-500'
        }`}
      />

      <div className={`flex items-center justify-between mt-4 text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
        <div className="space-x-4">
          <span>{charCount} characters</span>
          <span>{wordCount} words</span>
        </div>

        <button
          onClick={onAnalyze}
          disabled={loading || !content.trim()}
          className={`px-6 py-2 rounded font-semibold transition disabled:opacity-50 ${
            loading
              ? theme === 'dark'
                ? 'bg-slate-700 text-slate-400'
                : 'bg-slate-300 text-slate-500'
              : theme === 'dark'
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-blue-500 text-white hover:bg-blue-600'
          }`}
        >
          {loading ? 'Analyzing...' : 'Analyze'}
        </button>
      </div>
    </div>
  )
}