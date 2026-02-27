# RetentionOS Pro - API Documentation

Base URL: `http://localhost:3000`

## Authentication

All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

## Auth Endpoints

### Register User
**POST** `/auth/register`

Request:
```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "username": "displayname"
}
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "displayname"
  }
}
```

### Login User
**POST** `/auth/login`

Request:
```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "displayname"
  }
}
```

## Analysis Endpoints

### Analyze Content
**POST** `/api/analyze`
*Requires authentication*

Request:
```json
{
  "content": "I just discovered something amazing about Bitcoin that will blow your mind..."
}
```

Response:
```json
{
  "id": 1,
  "contentType": "tweet",
  "intent": "Educational",
  "audiences": ["Traders", "Builders"],
  "tone": "Enthusiastic",
  "scores": {
    "hook": 7,
    "clarity": 6,
    "retention": 8,
    "viral": 7,
    "authenticity": 6
  },
  "weakPoints": [
    {
      "sentence": "something amazing",
      "issue": "Vague language - lacks specificity",
      "suggestion": "Replace with concrete metrics or facts"
    }
  ],
  "aiPatterns": [
    {
      "pattern": "in today's world",
      "reason": "Generic temporal reference",
      "match": "in today's world"
    }
  ]
}
```

### Get Specific Analysis
**GET** `/api/analyze/:id`
*Requires authentication*

Response:
```json
{
  "id": 1,
  "original_content": "...",
  "content_type": "tweet",
  "intent": "Educational",
  "audiences": ["Traders"],
  "tone": "Urgent",
  "hook_score": 7,
  "clarity_score": 6,
  "retention_score": 8,
  "viral_score": 7,
  "authenticity_score": 6,
  "weak_points": [...],
  "ai_patterns": [...],
  "optimized_version": "...",
  "posting_strategy": {...},
  "created_at": "2024-01-15T10:30:00Z"
}
```

### Get User's Analyses
**GET** `/api/analyses`
*Requires authentication*

Query Parameters:
- `limit`: Number of results (default: 20)
- `offset`: Pagination offset (default: 0)

Response:
```json
[
  {
    "id": 5,
    "original_content": "...",
    "content_type": "thread",
    "intent": "Announcement",
    "hook_score": 8,
    "created_at": "2024-01-15T10:30:00Z"
  },
  ...
]
```

### Update Analysis
**PUT** `/api/analyze/:id`
*Requires authentication*

Request:
```json
{
  "optimized_version": "Updated content here...",
  "posting_strategy": { ... },
  "format_suggestion": { ... }
}
```

Response:
```json
{
  "message": "Analysis updated"
}
```

## Hook Generation

### Generate Improved Hooks
**POST** `/api/hooks`
*Requires authentication*

Request:
```json
{
  "content": "Original content here...",
  "intent": "Educational",
  "audience": "Traders",
  "analysisId": 1
}
```

Response:
```json
{
  "hooks": [
    "Most traders miss this critical Bitcoin fact that changes everything.",
    "I spent 6 months researching this about crypto. Here's what shocked me.",
    "Everyone's talking about Bitcoin price, but this is what really matters."
  ]
}
```

## Rewriting

### Generate Human Rewrite
**POST** `/api/rewrite`
*Requires authentication*

Request:
```json
{
  "content": "In conclusion, it is imperative that one understands the paradigm shift...",
  "style": "human",
  "tone": "conversational",
  "analysisId": 1
}
```

Response:
```json
{
  "rewritten": "So here's the thing - you need to understand why this matters... I discovered it changes everything about how we look at crypto..."
}
```

## Format Suggestion

### Get Format Recommendation
**POST** `/api/format`
*Requires authentication*

Request:
```json
{
  "content": "Full content here...",
  "contentType": "thread"
}
```

Response:
```json
{
  "format": "thread",
  "reason": "Content has multiple concepts worth expanding into a full thread"
}
```

Possible formats:
- `tweet` - Single tweet (280 chars)
- `short_post` - Short post (under 200 words)
- `thread` - Twitter thread (best for educational content)
- `article` - Long-form article
- `newsletter` - Email newsletter format

## Posting Strategy

### Generate Posting Strategy
**POST** `/api/posting-strategy`
*Requires authentication*

Request:
```json
{
  "contentType": "thread",
  "audience": "Builders",
  "intent": "Educational"
}
```

Response:
```json
{
  "timing": "8 AM UTC - allows all time zones to engage",
  "hashtags": ["#Web3", "#Thread", "#Builder"],
  "followUp": "Retweet own thread 6-12 hours later",
  "quoteTweet": "Lead with strongest thread take"
}
```

## Error Responses

### 400 Bad Request
```json
{
  "error": "Content required"
}
```

### 401 Unauthorized
```json
{
  "error": "No token provided"
}
```
or
```json
{
  "error": "Invalid token"
}
```

### 404 Not Found
```json
{
  "error": "Analysis not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Analysis failed"
}
```

## Score Explanations

### Hook Score (1-10)
Measures how compelling and attention-grabbing the opening is:
- 9-10: Exceptional hook, strong curiosity gap
- 7-8: Good hook, engaging opening
- 5-6: Average hook, could be improved
- 3-4: Weak hook, needs significant improvement
- 1-2: Poor hook, no curiosity generated

### Clarity Score (1-10)
Measures how clear and understandable the message is:
- 9-10: Crystal clear, concise language
- 7-8: Clear with minor improvements
- 5-6: Moderately clear, some complexity
- 3-4: Unclear, needs simplification
- 1-2: Very confusing, major revision needed

### Retention Score (1-10)
Measures whether readers will stay engaged through the content:
- 9-10: Highly engaging, keeps reader interested
- 7-8: Good flow, maintains interest
- 5-6: Average, some engagement loss
- 3-4: Loses reader attention
- 1-2: Readers abandon quickly

### Viral Potential (1-10)
Measures likelihood of content being shared:
- 9-10: High viral potential
- 7-8: Good shareability
- 5-6: Moderate shareability
- 3-4: Low shareability
- 1-2: Very unlikely to be shared

### Authenticity Score (1-10)
Measures how human vs. AI-generated the content sounds:
- 9-10: Clearly human-written, authentic voice
- 7-8: Mostly human, minimal AI markers
- 5-6: Mixed signals, could be either
- 3-4: Many AI markers detected
- 1-2: Sounds clearly AI-generated

## Rate Limiting

Currently no rate limiting, but recommended for production:
- 100 requests per minute per user
- 1000 requests per hour per user
- 10MB max content size

## Webhooks (Future)

Future endpoint for webhook notifications when analysis completes:
```
POST /webhooks/subscribe
```

## SDK (Future)

Planned SDK support:
- JavaScript/TypeScript SDK
- Python SDK
- Rust SDK

## Changelog

### v1.0.0 (Current)
- Initial release
- Basic analysis engine
- Hook generation
- Human rewrite
- Format suggestion
- Posting strategy
- User authentication
- SQLite database