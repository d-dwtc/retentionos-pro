# RetentionOS Pro

Content intelligence platform for Web3 creators. Analyze, optimize, and maximize retention of your content with AI-powered insights.

## Features

- 🎯 Smart Content Analyzer - Detect type, intent, audience, tone, complexity
- 🎣 Hook Scoring Engine - Score and improve your opening hooks
- 📊 Retention Breakdown - Identify weak points in your content
- 🚀 Viral Probability Model - Estimate viral potential
- ✨ Human Rewrite Engine - Transform AI-sounding content into authentic human writing
- 🤖 AI Pattern Detector - Catch buzzwords, over-formal tone, predictable phrasing
- 📅 Posting Strategy - Get timing, hashtags, and follow-up suggestions
- 👤 User Accounts - Save analysis history and reuse insights

## Tech Stack

### Backend
- Node.js + Express
- SQLite Database
- JWT Authentication
- LLM Integration (GPT-4, Claude)

### Frontend
- Next.js 14 + React 19
- TypeScript
- Tailwind CSS
- Zustand (State Management)

## Quick Start

### Backend Setup

```bash
cd backend
cp .env.example .env
# Add your API keys to .env
npm install
npm run dev
```

The backend will run on `http://localhost:3000`

### Frontend Setup

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

The frontend will run on `http://localhost:3000` (Next.js handles different port if needed)

## Environment Variables

### Backend (.env)
```
PORT=3000
NODE_ENV=development
JWT_SECRET=your-secret-key-change-this
OPENAI_API_KEY=your-openai-key (optional)
ANTHROPIC_API_KEY=your-anthropic-key (optional)
DATABASE_PATH=./data/retention.db
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user

### Analysis
- `POST /api/analyze` - Analyze content (requires auth)
- `GET /api/analyze/:id` - Get specific analysis (requires auth)
- `GET /api/analyses` - Get user's analysis history (requires auth)
- `POST /api/hooks` - Generate improved hooks (requires auth)
- `POST /api/rewrite` - Generate human rewrite (requires auth)
- `POST /api/format` - Get format suggestion (requires auth)
- `POST /api/posting-strategy` - Get posting strategy (requires auth)
- `PUT /api/analyze/:id` - Update analysis (requires auth)

## How It Works

1. **User Registration/Login** - Create account with email and password
2. **Content Paste** - Paste Web3 content (tweet, thread, article, etc.)
3. **Analysis** - System analyzes:
   - Content type (tweet, thread, article, etc.)
   - Intent (educational, announcement, opinion, etc.)
   - Target audiences (builders, traders, creators, devs, founders, infra nerds)
   - Tone and complexity
   - Hook effectiveness (1-10 score)
   - Clarity (1-10 score)
   - Retention potential (1-10 score)
   - Viral potential (1-10 score)
   - Authenticity (1-10 score)
   - Weak points in the content
   - AI writing patterns detected

4. **Optimization Tabs**:
   - **Analysis** - View scores and detected issues
   - **Hook Fix** - Generate 3 improved hooks
   - **Human Rewrite** - Convert to authentic human-sounding content
   - **Viral Strategy** - Get viral probability assessment
   - **Posting Plan** - Best timing, hashtags, follow-up strategy

5. **Copy & Share** - Copy optimized content and post directly

## Scoring System

Every analysis produces 5 scores:

- **Hook Score** - How compelling is your opening?
- **Clarity** - How clear is your message?
- **Retention** - Will readers keep reading?
- **Viral Potential** - Shareability and reach potential
- **Authenticity** - How human does it sound?

Each score is 1-10 with specific reasoning based on your actual content.

## Building for Production

Backend:
```bash
cd backend
npm run build
npm start
```

Frontend:
```bash
cd frontend
npm run build
npm start
```

## Database

SQLite database automatically created at `backend/data/retention.db` with tables:
- `users` - User accounts
- `analyses` - Content analyses
- `rewrites` - Generated rewrites and hooks

## Notes

- Content analysis works without LLM keys (uses built-in patterns)
- With GPT-4 or Claude keys, get better hook suggestions and rewrites
- All user data is encrypted with bcryptjs
- JWT tokens expire - implement refresh logic in production