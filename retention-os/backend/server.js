require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');
const analysisEngine = require('./analysisEngine');
const llmService = require('./llmService');
const { authMiddleware } = require('./middleware');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Auth Routes
app.post('/auth/register', (req, res) => {
  const { email, password, username } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);

  db.run(
    'INSERT INTO users (email, password, username) VALUES (?, ?, ?)',
    [email, hashedPassword, username || email.split('@')[0]],
    function(err) {
      if (err) {
        return res.status(400).json({ error: 'User already exists' });
      }

      const token = jwt.sign({ id: this.lastID }, process.env.JWT_SECRET || 'dev-secret');
      res.json({ token, user: { id: this.lastID, email, username } });
    }
  );
});

app.post('/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
    if (err || !user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const passwordMatch = bcrypt.compareSync(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'dev-secret');
    res.json({ token, user: { id: user.id, email: user.email, username: user.username } });
  });
});

// Analysis Routes
app.post('/api/analyze', authMiddleware, (req, res) => {
  const { content } = req.body;
  const userId = req.userId;

  if (!content || content.trim().length === 0) {
    return res.status(400).json({ error: 'Content required' });
  }

  try {
    const analysis = analysisEngine.analyzeContent(content);

    // Save to database
    db.run(
      `INSERT INTO analyses (
        user_id, original_content, content_type, intent, audience, tone,
        hook_score, clarity_score, retention_score, viral_score, authenticity_score,
        hook_explanation, weak_points, ai_patterns
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        content,
        analysis.contentType,
        analysis.intent,
        JSON.stringify(analysis.audiences),
        analysis.tone,
        analysis.scores.hook,
        analysis.scores.clarity,
        analysis.scores.retention,
        analysis.scores.viral,
        analysis.scores.authenticity,
        JSON.stringify(analysis.weakPoints),
        JSON.stringify(analysis.aiPatterns)
      ],
      function(err) {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ error: 'Failed to save analysis' });
        }

        res.json({
          id: this.lastID,
          ...analysis
        });
      }
    );
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ error: 'Analysis failed' });
  }
});

// Get specific analysis
app.get('/api/analyze/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const userId = req.userId;

  db.get(
    'SELECT * FROM analyses WHERE id = ? AND user_id = ?',
    [id, userId],
    (err, analysis) => {
      if (err || !analysis) {
        return res.status(404).json({ error: 'Analysis not found' });
      }

      analysis.audiences = JSON.parse(analysis.audience);
      analysis.weakPoints = JSON.parse(analysis.weak_points);
      analysis.aiPatterns = JSON.parse(analysis.ai_patterns);

      res.json(analysis);
    }
  );
});

// Get user's analysis history
app.get('/api/analyses', authMiddleware, (req, res) => {
  const userId = req.userId;

  db.all(
    'SELECT * FROM analyses WHERE user_id = ? ORDER BY created_at DESC LIMIT 20',
    [userId],
    (err, analyses) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to fetch analyses' });
      }

      res.json(analyses);
    }
  );
});

// Generate hooks
app.post('/api/hooks', authMiddleware, (req, res) => {
  const { content, intent, audience, analysisId } = req.body;

  if (!content) {
    return res.status(400).json({ error: 'Content required' });
  }

  llmService.generateHooks(content, intent || 'Web3', audience || 'Builders')
    .then(hooks => {
      if (analysisId) {
        hooks.forEach(hook => {
          db.run(
            'INSERT INTO rewrites (analysis_id, rewrite_type, original_text, rewritten_text) VALUES (?, ?, ?, ?)',
            [analysisId, 'hook', content, hook],
            (err) => {
              if (err) console.error('Failed to save hook:', err);
            }
          );
        });
      }

      res.json({ hooks });
    })
    .catch(error => {
      console.error('Hook generation error:', error);
      res.status(500).json({ error: 'Failed to generate hooks' });
    });
});

// Rewrite content
app.post('/api/rewrite', authMiddleware, (req, res) => {
  const { content, style = 'human', tone = 'conversational', analysisId } = req.body;
  const llmProvider = process.env.OPENAI_API_KEY ? 'gpt' : 'claude';

  if (!content) {
    return res.status(400).json({ error: 'Content required' });
  }

  const rewriteFunction = llmProvider === 'gpt' 
    ? llmService.rewriteWithGPT(content, style, tone)
    : llmService.rewriteWithClaude(content, style, tone);

  rewriteFunction
    .then(rewritten => {
      if (analysisId) {
        db.run(
          'INSERT INTO rewrites (analysis_id, rewrite_type, original_text, rewritten_text) VALUES (?, ?, ?, ?)',
          [analysisId, 'human_rewrite', content, rewritten],
          (err) => {
            if (err) console.error('Failed to save rewrite:', err);
          }
        );
      }

      res.json({ rewritten });
    })
    .catch(error => {
      console.error('Rewrite error:', error);
      res.status(500).json({ error: 'Failed to rewrite content' });
    });
});

// Format suggestion
app.post('/api/format', authMiddleware, (req, res) => {
  const { content, contentType } = req.body;

  if (!content) {
    return res.status(400).json({ error: 'Content required' });
  }

  llmService.generateFormatSuggestion(content, contentType)
    .then(suggestion => {
      res.json(suggestion);
    })
    .catch(error => {
      console.error('Format error:', error);
      res.status(500).json({ error: 'Failed to generate format suggestion' });
    });
});

// Posting strategy
app.post('/api/posting-strategy', authMiddleware, (req, res) => {
  const { contentType, audience, intent } = req.body;

  if (!contentType) {
    return res.status(400).json({ error: 'Content type required' });
  }

  llmService.generatePostingStrategy(contentType, audience || 'Builders', intent || 'General')
    .then(strategy => {
      res.json(strategy);
    })
    .catch(error => {
      console.error('Strategy error:', error);
      res.status(500).json({ error: 'Failed to generate strategy' });
    });
});

// Update analysis with generated content
app.put('/api/analyze/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const userId = req.userId;
  const { optimized_version, posting_strategy, format_suggestion } = req.body;

  db.run(
    `UPDATE analyses 
     SET optimized_version = COALESCE(?, optimized_version),
         posting_strategy = COALESCE(?, posting_strategy),
         format_suggestion = COALESCE(?, format_suggestion)
     WHERE id = ? AND user_id = ?`,
    [optimized_version, posting_strategy, format_suggestion, id, userId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to update analysis' });
      }

      res.json({ message: 'Analysis updated' });
    }
  );
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`RetentionOS Pro backend running on port ${PORT}`);
});