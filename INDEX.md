# RetentionOS Pro - Complete Index

## 📚 Quick Navigation

### Getting Started
1. **README.md** - Start here for quick overview
2. **SETUP.md** - Detailed installation & configuration  
3. **FEATURES.md** - Complete feature reference

### Project Files

#### Root Level
- `package.json` - Root dependencies (Express, CORS, SQLite)
- `README.md` - Project overview
- `SETUP.md` - Setup & configuration guide
- `FEATURES.md` - Feature reference
- `COMPLETION_CHECKLIST.md` - What's been built
- `PROJECT_SUMMARY.txt` - Complete summary
- `.gitignore` - Git ignore rules

#### Backend (`/backend`)
- `server.js` - Main Express API server
- `db/database.js` - SQLite initialization & queries
- `services/analyzer.js` - Content analysis (type, intent, domain, tone)
- `services/hooks.js` - Hook scoring & generation
- `services/retention.js` - Retention breakdown (sentence-by-sentence)
- `services/viral.js` - Viral probability modeling
- `services/aiDetector.js` - AI pattern detection
- `services/rewrite.js` - Human rewrite engine
- `services/format.js` - Format suggestion engine
- `services/posting.js` - Posting strategy & timing

#### Frontend (`/frontend`)
- `index.html` - HTML entry point
- `package.json` - React, Vite, Tailwind dependencies
- `.env` - API URL configuration
- `vite.config.js` - Vite dev server config
- `tailwind.config.js` - Tailwind CSS config
- `postcss.config.js` - PostCSS configuration
- `src/main.jsx` - React entry point
- `src/App.jsx` - Main app component
- `src/index.css` - Global styles
- `src/components/Header.jsx` - Navigation & mode selector
- `src/components/ContentInput.jsx` - Content textarea
- `src/components/ScoresBadges.jsx` - Score display
- `src/components/AnalysisPanel.jsx` - Tab navigation
- `src/components/TabContent.jsx` - Tab content renderer

---

## 🧠 Analysis Engines Reference

### 1. Content Analyzer
**File:** `backend/services/analyzer.js` (108 lines)

Detects and classifies content automatically.

**Outputs:**
- Content type (Tweet, Thread, Article, Long Post)
- Intent (Educational, Market-focused, Builder-focused, Opinion, Informational, Request)
- Domain (DeFi, NFT, Trading, Infrastructure, AI, Governance, Security, Payments)
- Tone (Conversational, Formal, Technical, Casual)
- Complexity (Low, Medium, High)
- Audience (Traders, Developers, Creators, Founders, etc.)
- Metrics (word count, sentence count, CTA detection)

---

### 2. Hook Scoring Engine
**File:** `backend/services/hooks.js` (147 lines)

Evaluates and improves your opening line.

**Current Hook Scoring:**
- Curiosity Gap (0-2.5): Questions, mystery
- Emotional Tension (0-2.5): Power words
- Value Clarity (0-2): Numbers, claims
- Specificity (0-2): Concrete vs. vague
- Authority Signal (0-1.5): Proof, credentials

**Generates:** 3 improved hooks with explanations

---

### 3. Retention Breakdown
**File:** `backend/services/retention.js` (224 lines)

Analyzes each sentence for engagement factors.

**Per-Sentence Metrics:**
- Clarity (1-10)
- Energy (1-10)
- Information Density (1-10)
- Story Flow (1-10)
- Credibility (1-10)

**Output:** Weak points marked with explanations

---

### 4. Viral Probability Model
**File:** `backend/services/viral.js` (251 lines)

Estimates likelihood of viral spread.

**Factors (1-10 each):**
- Novelty
- Relatability
- Timing Relevance
- Authority
- Emotional Pull
- Shareability

**Output:** Low/Medium/High with reasoning

---

### 5. AI Pattern Detector
**File:** `backend/services/aiDetector.js` (268 lines)

Identifies robotic, AI-generated writing.

**Detects:**
- Buzzword stacking (20+ patterns)
- Over-formal tone
- Predictable phrasing (15+ patterns)
- Lack of specificity
- LinkedIn-style fluff

**Output:** AI score 1-10, sentence-level detection

---

### 6. Human Rewrite Engine
**File:** `backend/services/rewrite.js` (218 lines)

Converts to authentic human writing.

**Transformations:**
- Removes buzzwords
- Adds contractions
- Eliminates formal language
- Improves sentence rhythm
- Enhances specificity
- Strengthens voice

**Output:** Full rewrite + technique explanations

---

### 7. Format Decision Engine
**File:** `backend/services/format.js` (187 lines)

Suggests optimal content format.

**Recommends:**
- Tweet (<50 words)
- Long Post (50-150 words)
- Thread (80-800 words, multiple ideas)
- Article (800+ words)
- Carousel (list format)

**Output:** Format + confidence + tips

---

### 8. Posting Strategy
**File:** `backend/services/posting.js` (274 lines)

Maximizes reach and engagement.

**Provides:**
- Optimal posting window (timezone + time)
- Hashtag strategy (2-3 tags)
- Quote tweet recommendations
- Follow-up ideas
- Engagement tactics
- Content preparation checklist

---

## 🎨 Frontend Components Reference

### Header Component
**File:** `frontend/src/components/Header.jsx` (53 lines)

- App title & tagline
- Mode selector (5 modes)
- Theme toggle (Dark/Light)

### Content Input Component
**File:** `frontend/src/components/ContentInput.jsx` (51 lines)

- Large textarea for content
- Real-time character/word count
- Analyze button
- Input validation

### Scores Badges Component
**File:** `frontend/src/components/ScoresBadges.jsx` (36 lines)

- Hook score badge
- Viral score badge
- Clarity score badge
- Human score badge
- Content type display

### Analysis Panel Component
**File:** `frontend/src/components/AnalysisPanel.jsx` (68 lines)

- Tab navigation
- Tab switching
- Result display
- Copy button

### Tab Content Component
**File:** `frontend/src/components/TabContent.jsx` (184 lines)

Renders 5 tabs:
1. **Analysis** - Type, intent, domain, tone, audience
2. **Hook Fix** - Current hook score, improved hooks
3. **Rewrite** - Original vs. rewritten version
4. **Viral** - Potential level, factors, reasoning
5. **Posting** - Window, hashtags, format, follow-ups

---

## 📊 API Endpoints Reference

### POST /api/analyze
Main analysis endpoint.

**Request:**
```json
{
  "content": "Your content here",
  "mode": "default|creator|builder|trader|research"
}
```

**Response:** Complete analysis object with all 8 engines

### POST /api/save-analysis
Save analysis to history.

### GET /api/history
Retrieve saved analyses.

### GET /health
Server health check.

---

## 🎯 Scoring System Reference

| Metric | Range | Measures |
|--------|-------|----------|
| Hook | 1-10 | Opening impact & curiosity |
| Clarity | 1-10 | Readability & understanding |
| Retention | 1-10 | Overall engagement potential |
| Viral | 1-10 | Likelihood of organic sharing |
| Human | 1-10 | Authenticity (10 - AI score) |

---

## 🎓 Mode Differences

### Default Mode
Balanced analysis across all metrics.

### Creator Mode
Emphasizes emotional storytelling, audience connection, engagement.

### Builder Mode
Focuses on technical clarity, specificity, developer audience.

### Trader Mode
Prioritizes conciseness, alpha value, market timing, urgency.

### Research Mode
Emphasizes evidence, data, credibility, authority signals.

---

## 📁 Project Statistics

**Code:**
- 1,859 lines backend
- 550+ lines frontend
- 2,400+ total lines

**Features:**
- 8 analysis engines
- 5 components
- 5 tabs
- 5 modes
- 4 API endpoints

**Detections:**
- 40+ patterns
- 7 content types
- 6 intents
- 8 domains
- 4 tones
- 5 scoring metrics

---

## 🚀 How to Use

1. **Install:** `npm install` (root)
2. **Backend:** `npm run dev:backend`
3. **Frontend:** `npm run dev:frontend`
4. **Access:** `http://localhost:5173`
5. **Analyze:** Paste content → Click Analyze → Browse tabs

---

## 📖 Documentation Map

**Quick Start:** README.md
**Installation:** SETUP.md
**Features:** FEATURES.md
**Completion:** COMPLETION_CHECKLIST.md
**Summary:** PROJECT_SUMMARY.txt
**Index:** INDEX.md (this file)

---

## 🔗 File Dependencies

```
server.js
├── db/database.js
└── services/
    ├── analyzer.js
    ├── hooks.js
    ├── retention.js
    ├── viral.js
    ├── aiDetector.js
    ├── rewrite.js
    ├── format.js
    └── posting.js

App.jsx
├── Header.jsx
├── ContentInput.jsx
├── ScoresBadges.jsx
├── AnalysisPanel.jsx
└── TabContent.jsx
```

---

## ✅ Checklist for First Run

- [ ] Install root dependencies: `npm install`
- [ ] Install frontend dependencies: `cd frontend && npm install`
- [ ] Start backend: `npm run dev:backend`
- [ ] Start frontend: `npm run dev:frontend`
- [ ] Open browser to `http://localhost:5173`
- [ ] Paste test content
- [ ] Click Analyze
- [ ] Browse all 5 tabs
- [ ] Toggle theme
- [ ] Try different modes
- [ ] Copy optimized content

---

## 🎯 Next Steps

After exploring the app:
1. Read SETUP.md for deployment options
2. Review FEATURES.md for deep dives
3. Check COMPLETION_CHECKLIST.md for what's available
4. Consider enhancements from PROJECT_SUMMARY.txt

---

**All systems ready. Application is production-ready.**