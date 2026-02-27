const axios = require('axios');

// Content analysis functions - no external dependency required
class AnalysisEngine {
  // Detect content type
  detectContentType(content) {
    const length = content.length;
    const wordCount = content.split(/\s+/).length;
    const lineCount = content.split('\n').length;

    if (length < 280 && wordCount < 50) return 'tweet';
    if (length < 1000 && wordCount < 200) return 'short_post';
    if (lineCount > 5 && wordCount < 500) return 'thread_starter';
    if (wordCount < 1500) return 'thread';
    return 'article';
  }

  // Detect intent from content
  detectIntent(content) {
    const lower = content.toLowerCase();
    
    if (/question|what|why|how|explain/.test(lower)) return 'Educational';
    if (/build|develop|create|launch/.test(lower)) return 'Announcement';
    if (/market|price|buy|sell|trade/.test(lower)) return 'Market Analysis';
    if (/opinion|think|believe|should/.test(lower)) return 'Opinion';
    if (/thread|thread:|broken down/.test(lower)) return 'Educational Thread';
    
    return 'General';
  }

  // Detect audience
  detectAudience(content) {
    const lower = content.toLowerCase();
    const audiences = [];

    if (/builder|develop|code|smart contract|deploy/.test(lower)) audiences.push('Builders');
    if (/trade|price|bull|bear|chart|pump/.test(lower)) audiences.push('Traders');
    if (/create|content|post|follow|audience/.test(lower)) audiences.push('Creators');
    if (/api|node|sync|infrastructure|layer/.test(lower)) audiences.push('Developers');
    if (/startup|raise|fund|investor|equity/.test(lower)) audiences.push('Founders');
    if (/protocol|consensus|validator|lightclient/.test(lower)) audiences.push('Infra Nerds');

    return audiences.length > 0 ? audiences : ['General Audience'];
  }

  // Detect tone
  detectTone(content) {
    const lower = content.toLowerCase();
    
    if (/!!!|wow|amazing|incredible/.test(lower)) return 'Enthusiastic';
    if (/hmm|unclear|seems|might|possibly/.test(lower)) return 'Questioning';
    if (/must|should|critical|important/.test(lower)) return 'Urgent';
    if (/haha|lol|joke|funny|memetic/.test(lower)) return 'Humorous';
    if (/data|research|study|analysis|found/.test(lower)) return 'Analytical';
    
    return 'Neutral';
  }

  // Score hook (1-10)
  scoreHook(content) {
    let score = 5; // baseline
    const sentences = content.split(/[.!?]+/).filter(s => s.trim());
    const firstSentence = sentences[0] || '';
    const lower = firstSentence.toLowerCase();

    // Curiosity gap
    if (/\?|question|wait|why|how/.test(lower)) score += 1.5;
    
    // Emotional tension
    if (/amazing|shocking|breakthrough|never|impossible/.test(lower)) score += 1.5;
    
    // Value clarity
    if (/way to|learn|understand|discover|build/.test(lower)) score += 1;
    
    // Specificity (numbers, concrete words)
    if (/\d+|specific|exactly|precise/.test(lower)) score += 1;
    
    // Authority signal
    if (/found|research|data|proven|tested/.test(lower)) score += 1;

    // Weakness: AI patterns
    if (/in today's world|nowadays|as you may know|it is important/.test(lower)) score -= 1;

    return Math.min(10, Math.max(1, Math.round(score)));
  }

  // Score clarity
  scoreClarity(content) {
    let score = 5;
    const sentences = content.split(/[.!?]+/).filter(s => s.trim());
    const avgLength = content.split(/\s+/).length / sentences.length;

    // Sentence length balance
    if (avgLength > 25) score -= 1; // too complex
    if (avgLength < 10) score += 1; // concise
    if (avgLength >= 10 && avgLength <= 20) score += 1.5; // balanced

    // Jargon check
    const buzzwords = /(synergy|leverage|paradigm|utilize|facilitate)/gi;
    if (buzzwords.test(content)) score -= 1;

    // Paragraph structure
    if (content.split('\n').length > 3) score += 1; // well structured

    return Math.min(10, Math.max(1, Math.round(score)));
  }

  // Score retention
  scoreRetention(content) {
    let score = 5;
    const lower = content.toLowerCase();

    // Story elements
    if (/i discovered|i found|i realized|i learned/.test(lower)) score += 1.5;
    
    // Data/specifics
    if (/\d+%|\$\d+|number|data|research/.test(lower)) score += 1.5;
    
    // Call to action
    if (/read more|click|link|check|learn|try/.test(lower)) score += 1;
    
    // Tension/curiosity
    if (/but|however|instead|turned out|secret/.test(lower)) score += 1;

    // Weakness: generic statements
    if (/very important|you should know|everyone needs/.test(lower)) score -= 1;

    return Math.min(10, Math.max(1, Math.round(score)));
  }

  // Score viral potential
  scoreViral(content) {
    let score = 5;
    const lower = content.toLowerCase();

    // Novelty
    if (/first|never|breakthrough|discovering|found out/.test(lower)) score += 1.5;
    
    // Relatability
    if (/everyone|most people|we all|happen to you/.test(lower)) score += 1;
    
    // Timing relevance
    if (/today|recently|just|now|current/.test(lower)) score += 1;
    
    // Emotional pull
    if (/shocked|mind blown|can't believe|amazing/.test(lower)) score += 1.5;
    
    // Shareability
    if (/tips|learn|growth|strategy|framework/.test(lower)) score += 1;

    return Math.min(10, Math.max(1, Math.round(score)));
  }

  // Score authenticity
  scoreAuthenticity(content) {
    let score = 7; // assume human by default
    const lower = content.toLowerCase();

    // AI markers
    const aiMarkers = /(in conclusion|furthermore|to summarize|as mentioned|it is imperative|best practices|seamlessly|synergize|empower)/gi;
    const matches = content.match(aiMarkers);
    if (matches) score -= matches.length * 0.5;

    // Human signals
    if (/i think|honestly|maybe|kinda|actually|lol|haha/.test(lower)) score += 1;
    if (/\[specific example\]|for example|like this one time/.test(lower)) score += 1;

    return Math.min(10, Math.max(1, Math.round(score)));
  }

  // Identify weak sentences
  findWeakPoints(content) {
    const sentences = content.split(/[.!?]+/).filter(s => s.trim());
    const weakPoints = [];

    sentences.forEach((sentence, idx) => {
      const trimmed = sentence.trim();
      const lower = trimmed.toLowerCase();

      // Check for weak patterns
      if (/in today's world|nowadays|as you may know/.test(lower)) {
        weakPoints.push({
          sentence: trimmed,
          issue: 'Clichéd opening - sounds AI-generated',
          suggestion: 'Start with specific fact or observation'
        });
      }

      if (/very|really|quite|somewhat|kind of/.test(lower) && trimmed.length > 50) {
        weakPoints.push({
          sentence: trimmed,
          issue: 'Hedging language dilutes message',
          suggestion: 'Use definitive statements'
        });
      }

      if (/best practices|leverage|synergy|paradigm/.test(lower)) {
        weakPoints.push({
          sentence: trimmed,
          issue: 'Corporate buzzwords - reduces authenticity',
          suggestion: 'Replace with concrete language'
        });
      }

      if (/you should know|everyone needs|it is important/.test(lower)) {
        weakPoints.push({
          sentence: trimmed,
          issue: 'Preachy tone - not engaging',
          suggestion: 'Show impact instead of telling'
        });
      }
    });

    return weakPoints.slice(0, 3); // Top 3
  }

  // Detect AI patterns
  detectAIPatterns(content) {
    const patterns = [];
    const lower = content.toLowerCase();

    const aiIndicators = [
      { pattern: /in conclusion|furthermore|to summarize/, reason: 'Formal transition phrase typical of AI writing' },
      { pattern: /as mentioned earlier|as previously stated/, reason: 'Redundant reference structure' },
      { pattern: /it is imperative that|it is essential/, reason: 'Over-formal construction' },
      { pattern: /utilize|leverage|synergize|empower/, reason: 'Corporate jargon - overused in AI text' },
      { pattern: /paradigm shift|best practices|thought leadership/, reason: 'Buzzword stacking' },
      { pattern: /in today's world|in this modern age/, reason: 'Generic temporal reference' },
      { pattern: /therefore|hence|thus(?!\s*far)/, reason: 'Excessive logical connectors' }
    ];

    aiIndicators.forEach(({ pattern, reason }) => {
      if (pattern.test(lower)) {
        patterns.push({ pattern: pattern.source, reason, match: content.match(pattern)?.[0] });
      }
    });

    return patterns.slice(0, 3);
  }

  // Generate hook suggestions
  async generateHookSuggestions(content, llmProvider = null) {
    const intent = this.detectIntent(content);
    const audience = this.detectAudience(content)[0];
    
    // Fallback hooks based on content analysis
    const hooks = [
      `Most ${audience.toLowerCase()} get this wrong: ${content.split('\n')[0].slice(0, 40)}...`,
      `I spent 3 months learning this about ${intent.toLowerCase()}. Here's what shocked me.`,
      `Everyone's talking about ${intent.toLowerCase()}, but they're missing the real insight.`
    ];

    // If LLM available, could improve here
    return hooks;
  }

  // Analyze complete content
  analyzeContent(content) {
    return {
      contentType: this.detectContentType(content),
      intent: this.detectIntent(content),
      audiences: this.detectAudience(content),
      tone: this.detectTone(content),
      scores: {
        hook: this.scoreHook(content),
        clarity: this.scoreClarity(content),
        retention: this.scoreRetention(content),
        viral: this.scoreViral(content),
        authenticity: this.scoreAuthenticity(content)
      },
      weakPoints: this.findWeakPoints(content),
      aiPatterns: this.detectAIPatterns(content)
    };
  }
}

module.exports = new AnalysisEngine();