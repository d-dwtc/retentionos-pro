# RetentionOS Pro - Setup Guide

## Project Overview

RetentionOS Pro is a content intelligence engine for Web3 creators. It analyzes content to improve retention, detect weak hooks, identify AI writing patterns, provide human rewrites, suggest optimal formats, and deliver posting strategies.

**Tech Stack:**
- Backend: Node.js + Express + SQLite
- Frontend: React + Vite + Tailwind CSS

## Project Structure

```
/workspace/
├── backend/
│   ├── server.js                 # Main Express server
│   ├── db/
│   │   └── database.js          # SQLite initialization & queries
│   └── services/
│       ├── analyzer.js          # Content type/intent detection
│       ├── hooks.js             # Hook scoring & generation
│       ├── retention.js         # Retention breakdown analysis
│       ├── viral.js             # Viral potential calculation
│       ├── aiDetector.js        # AI pattern detection
│       ├── rewrite.js           # Human rewrite engine
│       ├── format.js            # Format suggestion engine
│       └── posting.js           # Posting strategy & timing
│
├── frontend/
│   ├── index.html               # HTML entry point
│   ├── src/
│   │   ├── main.jsx            # React entry point
│   │   ├── App.jsx             # Main app component
│   │   ├── index.css           # Global styles
│   │   └── components/
│   │       ├── Header.jsx      # Top navigation & mode selector
│   │       ├── ContentInput.jsx # Left panel - content paste
│   │       ├── AnalysisPanel.jsx # Right panel - tab navigation
│   │       ├── TabContent.jsx   # Tab content renderer
│   │       └── ScoresBadges.jsx # Score display badges
│   ├── vite.config.js          # Vite configuration
│   ├── tailwind.config.js      # Tailwind configuration
│   ├── postcss.config.js       # PostCSS configuration
│   ├── .env                    # Environment variables
│   └── package.json            # Frontend dependencies
│
├── package.json                # Root package.json
└── .gitignore                  # Git ignore rules
```

## Installation & Running

### Prerequisites
- Node.js 16+ installed

### Backend Setup

1. Navigate to the project root:
   ```bash
   cd /workspace
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. The backend will start listening on `http://0.0.0.0:3000` and automatically:
   - Initialize SQLite database (`database.db`)
   - Create required tables
   - Load all analysis services

### Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. The frontend will be available at `http://localhost:5173`
   - Vite dev server configured for HMR
   - API calls proxied to `http://localhost:3000`

## API Endpoints

### POST /api/analyze
Main analysis endpoint. Accepts content and returns complete analysis.

**Request:**
```json
{
  "content": "Your content here",
  "mode": "default" // or: creator, builder, trader, research
}
```

**Response:**
```json
{
  "contentAnalysis": { ... },
  "hookAnalysis": { ... },
  "retentionData": { ... },
  "viralScore": { ... },
  "aiPatterns": { ... },
  "rewriteVersion": { ... },
  "formatSuggestion": { ... },
  "postingPlan": { ... },
  "mode": "default",
  "timestamp": "2024-02-27T14:40:00.000Z"
}
```

### POST /api/save-analysis
Save analysis to history (SQLite).

### GET /api/history
Retrieve saved analyses.

## Feature Breakdown

### 1. Content Analyzer
Detects content type, intent, audience, tone, domain, and complexity based on actual text patterns.

### 2. Hook Scoring Engine
Scores 1-10 using: curiosity gap, emotional tension, value clarity, specificity, authority signal. Generates 3 improved hooks.

### 3. Retention Breakdown
Analyzes each sentence for clarity, energy, information density, story flow, and credibility. Marks weak sentences.

### 4. Viral Probability Model
Estimates viral potential (Low/Medium/High) using: novelty, relatability, timing, authority, emotional pull, shareability.

### 5. AI Pattern Detector
Detects buzzword stacking, over-formal tone, predictable phrasing, vagueness, LinkedIn-style fluff. Explains which parts sound AI-generated.

### 6. Human Rewrite Engine
Rewrites content with:
- Conversational tone
- Specific examples
- Natural rhythm (mixed sentence lengths)
- Active verbs
- Web3-native language

### 7. Format Decision Engine
Suggests optimal format:
- Tweet (under 50 words)
- Long Post (50-150 words)
- Thread (80-800 words, multiple ideas)
- Article (800+ words)
- Carousel (structured list)

### 8. Posting Strategy
Provides:
- Optimal posting window (timezone + time range)
- Hashtag strategy (2-3 relevant tags)
- Quote tweet strategy
- Follow-up post ideas
- Engagement tactics

## Scoring System

Every content receives scores:
- **Hook Score** (1-10): How well the opening grabs attention
- **Clarity Score** (1-10): How easy to understand
- **Retention Score** (1-10): Overall ability to keep readers engaged
- **Viral Score** (1-10): Estimated viral potential
- **Human Score** (1-10): Authenticity (10 - AI detection score)

## UI Features

### Left Panel: Content Input
- Paste content box
- Character & word count
- Analyze button

### Right Panel: Analysis Tabs
1. **Analysis** - Content type, intent, domain, tone, audience
2. **Hook Fix** - Current hook score + 3 improved versions
3. **Rewrite** - Human-written version with techniques explained
4. **Viral** - Potential level, factors breakdown, reasoning
5. **Posting** - Optimal window, hashtags, format, follow-up ideas

### Top Features
- Mode selector (Creator, Builder, Trader, Research, Default)
- Theme toggle (Dark/Light)
- Copy button for optimized content

## Content Type Detection

Based on word count, sentence structure, and content patterns:

- **Tweet**: <50 words, single idea
- **Long Post**: 50-150 words, one detailed point
- **Thread**: 80-800 words, multiple related ideas
- **Article**: 800+ words, deep exploration
- **Carousel**: Structured list format

## Intent Detection

- Educational: How-to, guides, learning
- Market-focused: Trading, price, analysis
- Builder-focused: Building, development, shipping
- Opinion: Takes, analysis, contrarian views
- Informational: News, updates
- Request: Help, collaboration, feedback

## Domain Detection

- DeFi: Liquidity, swaps, yields, protocols
- NFT: Minting, collections, royalties
- Trading: Positions, leverage, liquidation
- Infra: Scaling, rollups, consensus, validators
- AI: Agents, models, training, inference
- Governance: DAOs, voting, proposals
- Security: Audits, exploits, vulnerabilities
- Payments: Stablecoins, settlements, transactions

## Audience Inference

Based on content type, domain, and tone:
- Traders
- Developers
- Creators
- Founders
- Learners
- Infra enthusiasts
- Builders

## Database Schema

### analyses table
```sql
CREATE TABLE analyses (
  id INTEGER PRIMARY KEY,
  content TEXT NOT NULL,
  analysis JSON NOT NULL,
  title TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

### preferences table
```sql
CREATE TABLE preferences (
  id INTEGER PRIMARY KEY,
  mode TEXT DEFAULT 'default',
  theme TEXT DEFAULT 'dark',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

## Environment Variables

**Frontend (.env):**
```
VITE_API_URL=http://localhost:3000
```

**Backend:**
- PORT: 3000 (hardcoded)
- DB_PATH: /backend/database.db (relative to execution)

## Production Considerations

- Add authentication/user tracking
- Implement rate limiting
- Add request validation & sanitization
- Use environment variables for API URL
- Add error logging & monitoring
- Implement caching for repeated analyses
- Add image upload for carousel generation
- Integrate with actual LLM for better rewrites
- Add A/B testing for suggested strategies
- Implement analytics for posting performance

## Customization

### Add New Detection Patterns

Edit respective service files (e.g., `backend/services/analyzer.js`):
```javascript
// In analyzeContent() function
const domains = {
  custom: /your-pattern-here/
}
```

### Adjust Scoring Weights

Modify scoring functions in service files:
```javascript
score += 2; // Increase or decrease weights
```

### Customize UI Theme

Edit `frontend/tailwind.config.js` and component classes to change colors.

## Troubleshooting

**API not responding:**
- Ensure backend started with `node backend/server.js`
- Check port 3000 is not in use
- Verify VITE_API_URL in frontend .env

**Database errors:**
- Delete `/backend/database.db` to reset
- Ensure write permissions in /backend directory

**Vite hot reload not working:**
- Check frontend/.env has correct VITE_API_URL
- Verify no port conflicts (5173 for frontend, 3000 for backend)

## Performance Notes

- All analysis runs in parallel (Promise.all)
- No external API calls (all local processing)
- SQLite for lightweight persistence
- Optimized regex patterns for fast detection
- Sentence-by-sentence analysis for detailed feedback

## Future Enhancements

- Real-time AI rewrite suggestions as you type
- Historical performance tracking for posted content
- Integration with Twitter API for actual posting
- Multi-language support
- Image/video analysis for carousels
- Sentiment analysis
- Readability scoring (Flesch-Kincaid)
- Demographics targeting
- CTA optimization engine
- Competitor content analysis