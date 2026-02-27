const axios = require('axios');

class LLMService {
  constructor() {
    this.openaiKey = process.env.OPENAI_API_KEY;
    this.anthropicKey = process.env.ANTHROPIC_API_KEY;
  }

  // Rewrite content using GPT-4
  async rewriteWithGPT(content, style = 'human', tone = 'conversational') {
    if (!this.openaiKey) {
      return this.fallbackRewrite(content, style);
    }

    try {
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-4-turbo-preview',
          messages: [
            {
              role: 'system',
              content: `You are a Web3 content strategist who rewrites content to be more human, authentic, and engaging. Style: ${style}. Tone: ${tone}. Keep the same message but make it sound like a real human wrote it - not AI. Use specific examples, natural rhythm, mix short and long sentences. Avoid corporate tone, buzzwords, and clichés.`
            },
            {
              role: 'user',
              content: `Rewrite this content to be more human and authentic:\n\n${content}`
            }
          ],
          temperature: 0.7,
          max_tokens: 1000
        },
        {
          headers: {
            'Authorization': `Bearer ${this.openaiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data.choices[0].message.content;
    } catch (error) {
      console.error('GPT API error:', error.message);
      return this.fallbackRewrite(content, style);
    }
  }

  // Rewrite content using Claude
  async rewriteWithClaude(content, style = 'human', tone = 'conversational') {
    if (!this.anthropicKey) {
      return this.fallbackRewrite(content, style);
    }

    try {
      const response = await axios.post(
        'https://api.anthropic.com/v1/messages',
        {
          model: 'claude-3-opus-20240229',
          max_tokens: 1000,
          messages: [
            {
              role: 'user',
              content: `You are a Web3 content strategist. Rewrite this content to be more human, authentic, and engaging. Style: ${style}. Tone: ${tone}. Keep the same message but make it sound real - not AI. Use specific examples, natural rhythm, mix short and long sentences. Avoid corporate tone and buzzwords.\n\nContent:\n${content}`
            }
          ]
        },
        {
          headers: {
            'x-api-key': this.anthropicKey,
            'anthropic-version': '2023-06-01',
            'content-type': 'application/json'
          }
        }
      );

      return response.data.content[0].text;
    } catch (error) {
      console.error('Claude API error:', error.message);
      return this.fallbackRewrite(content, style);
    }
  }

  // Fallback rewrite without LLM
  fallbackRewrite(content, style = 'human') {
    const lines = content.split('\n').filter(l => l.trim());
    
    // Basic human rewriting patterns
    const replacements = [
      { from: /in today's world/gi, to: '' },
      { from: /as you may know/gi, to: '' },
      { from: /furthermore/gi, to: 'plus' },
      { from: /utilize/gi, to: 'use' },
      { from: /leverage/gi, to: 'use' },
      { from: /synergize/gi, to: 'work together' },
      { from: /best practices/gi, to: 'what actually works' },
      { from: /very important/gi, to: 'important' },
      { from: /quite interesting/gi, to: 'interesting' },
      { from: /somewhat/gi, to: '' },
      { from: /in conclusion/gi, to: 'so here\'s the thing' },
    ];

    let rewritten = content;
    replacements.forEach(({ from, to }) => {
      rewritten = rewritten.replace(from, to);
    });

    // Add more specificity if style is 'human'
    if (style === 'human' && lines.length > 0) {
      rewritten = `${lines[0]}\n\nHere's what I've learned:\n\n${rewritten}`;
    }

    return rewritten;
  }

  // Generate hook suggestions
  async generateHooks(content, intent, audience, llmProvider = 'gpt') {
    if (llmProvider === 'gpt' && this.openaiKey) {
      return this.generateHooksGPT(content, intent, audience);
    } else if (llmProvider === 'claude' && this.anthropicKey) {
      return this.generateHooksClaude(content, intent, audience);
    }
    return this.fallbackHooks(intent, audience);
  }

  async generateHooksGPT(content, intent, audience) {
    try {
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-4-turbo-preview',
          messages: [
            {
              role: 'system',
              content: `You are a Web3 content strategist. Generate 3 compelling hooks for ${audience} about "${intent}". Each hook should: 1) Create curiosity gap, 2) Be specific (reference actual content), 3) Feel authentic (not AI). Return ONLY the 3 hooks, one per line, numbered.`
            },
            {
              role: 'user',
              content: `Content: ${content.slice(0, 500)}`
            }
          ],
          temperature: 0.8,
          max_tokens: 300
        },
        {
          headers: {
            'Authorization': `Bearer ${this.openaiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const hooksText = response.data.choices[0].message.content;
      return hooksText.split('\n').filter(h => h.trim()).slice(0, 3);
    } catch (error) {
      return this.fallbackHooks(intent, audience);
    }
  }

  async generateHooksClaude(content, intent, audience) {
    try {
      const response = await axios.post(
        'https://api.anthropic.com/v1/messages',
        {
          model: 'claude-3-opus-20240229',
          max_tokens: 300,
          messages: [
            {
              role: 'user',
              content: `Generate 3 compelling hooks for ${audience} about "${intent}". Each hook should create curiosity, be specific, and feel authentic. Return ONLY the 3 hooks, one per line, numbered.\n\nContent: ${content.slice(0, 500)}`
            }
          ]
        },
        {
          headers: {
            'x-api-key': this.anthropicKey,
            'anthropic-version': '2023-06-01',
            'content-type': 'application/json'
          }
        }
      );

      const hooksText = response.data.content[0].text;
      return hooksText.split('\n').filter(h => h.trim()).slice(0, 3);
    } catch (error) {
      return this.fallbackHooks(intent, audience);
    }
  }

  fallbackHooks(intent, audience) {
    const templates = [
      `Most ${audience.toLowerCase()} miss this about ${intent.toLowerCase()}.`,
      `I found the real reason why ${intent.toLowerCase()} matters.`,
      `Here's what changed my mind about ${intent.toLowerCase()}.`
    ];
    return templates;
  }

  // Generate format suggestion
  async generateFormatSuggestion(content, contentType) {
    const length = content.length;
    const wordCount = content.split(/\s+/).length;

    if (wordCount < 50) return { format: 'tweet', reason: 'Content is concise and self-contained' };
    if (wordCount < 200) return { format: 'short_post', reason: 'Length suits a single focused post' };
    if (wordCount < 500) return { format: 'thread', reason: 'Content has multiple concepts worth expanding' };
    if (wordCount < 1500) return { format: 'article', reason: 'Depth and detail suggests long-form content' };
    return { format: 'newsletter', reason: 'Comprehensive content deserves email distribution' };
  }

  // Generate posting strategy
  async generatePostingStrategy(contentType, audience, intent) {
    const strategies = {
      tweet: {
        timing: '9 AM UTC (peak crypto activity)',
        hashtags: ['#Web3', '#Crypto', '#Builder'],
        followUp: 'Reply to own tweet with thread expansion',
        quoteTweet: 'Quote tweet from major account in niche'
      },
      thread: {
        timing: '8 AM UTC - allows all time zones to engage',
        hashtags: ['#Web3', '#Thread', `#${audience.split(' ')[0]}`],
        followUp: 'Retweet own thread 6-12 hours later',
        quoteTweet: 'Lead with strongest thread take'
      },
      article: {
        timing: '10 AM UTC - gives time for promotion',
        hashtags: ['#Web3', '#Learning', '#Crypto'],
        followUp: 'Create thread summary of article',
        quoteTweet: 'Share key stat/insight from article'
      }
    };

    return strategies[contentType] || strategies.thread;
  }
}

module.exports = new LLMService();