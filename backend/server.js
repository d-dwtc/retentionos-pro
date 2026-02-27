import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { initializeDatabase } from './db/database.js';
import { analyzeContent } from './services/analyzer.js';
import { generateHooks } from './services/hooks.js';
import { getRetentionBreakdown } from './services/retention.js';
import { calculateViralPotential } from './services/viral.js';
import { detectAIPatterns } from './services/aiDetector.js';
import { rewriteHuman } from './services/rewrite.js';
import { suggestFormat } from './services/format.js';
import { getPostingStrategy } from './services/posting.js';

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));

// Initialize database
await initializeDatabase();

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Main analysis endpoint
app.post('/api/analyze', async (req, res) => {
  try {
    const { content, mode = 'default' } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: 'Content is required' });
    }

    // Run all analysis in parallel
    const [
      contentAnalysis,
      hookAnalysis,
      retentionData,
      viralScore,
      aiPatterns,
      rewriteVersion,
      formatSuggestion,
      postingPlan
    ] = await Promise.all([
      analyzeContent(content),
      generateHooks(content),
      getRetentionBreakdown(content),
      calculateViralPotential(content),
      detectAIPatterns(content),
      rewriteHuman(content),
      suggestFormat(content),
      getPostingStrategy(content)
    ]);

    const result = {
      contentAnalysis,
      hookAnalysis,
      retentionData,
      viralScore,
      aiPatterns,
      rewriteVersion,
      formatSuggestion,
      postingPlan,
      mode,
      timestamp: new Date().toISOString()
    };

    res.json(result);
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ error: 'Analysis failed' });
  }
});

// Save analysis to history
app.post('/api/save-analysis', async (req, res) => {
  try {
    const { content, analysis, title } = req.body;
    // TODO: Save to SQLite
    res.json({ id: Date.now(), saved: true });
  } catch (error) {
    res.status(500).json({ error: 'Save failed' });
  }
});

// Get analysis history
app.get('/api/history', async (req, res) => {
  try {
    // TODO: Fetch from SQLite
    res.json({ analyses: [] });
  } catch (error) {
    res.status(500).json({ error: 'Fetch failed' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`RetentionOS Pro listening on port ${PORT}`);
});