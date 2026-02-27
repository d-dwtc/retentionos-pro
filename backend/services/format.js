export async function suggestFormat(content) {
  const words = content.split(/\s+/).length;
  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
  const lowerContent = content.toLowerCase();

  // Analyze content complexity and structure
  const analysis = {
    wordCount: words,
    sentenceCount: sentences,
    avgSentenceLength: Math.round(words / sentences),
    isQuestion: content.includes('?'),
    isList: /^[-•*]\s|^\d+\.\s/m.test(content),
    hasNarrative: /story|learned|failed|built|discovered|happened|realized/i.test(lowerContent),
    hasData: /\d+%|$\d+|million|thousand|research|study|data|analysis/i.test(lowerContent),
    hasMultipleSections: (content.match(/\n\n/g) || []).length > 2
  };

  const recommendation = determineFormat(analysis, content);

  return {
    recommendedFormat: recommendation.format,
    confidence: recommendation.confidence,
    reasoning: recommendation.reasoning,
    formatting: recommendation.formatting,
    characterEstimate: recommendation.characterEstimate,
    alternatives: recommendation.alternatives,
    tips: recommendation.tips
  };
}

function determineFormat(analysis, content) {
  const { wordCount, sentenceCount, avgSentenceLength, isQuestion, isList, hasNarrative, hasData, hasMultipleSections } = analysis;

  // Short tweet (under 50 words, one clear idea)
  if (wordCount < 50 && sentenceCount <= 2) {
    return {
      format: 'Tweet',
      confidence: 95,
      characterEstimate: wordCount * 5,
      reasoning: 'Content is concise, single idea, perfect for tweet format. Clear message in minimal space.',
      formatting: {
        style: 'Direct statement or question',
        structure: 'Hook + context or claim + evidence',
        tone: 'Conversational, punchy'
      },
      alternatives: [
        { format: 'Quote tweet', when: 'If responding to something specific' },
        { format: 'Part of thread', when: 'If expanding on a larger point' }
      ],
      tips: [
        'Start with hook to grab attention',
        'Use line breaks for readability',
        'Include call-to-action if appropriate',
        'Add relevant emoji if it fits tone'
      ]
    };
  }

  // Thread (150-800 words, multiple related ideas)
  if (wordCount >= 80 && wordCount <= 800 && (isList || hasMultipleSections || sentenceCount > 5)) {
    return {
      format: 'Thread',
      confidence: 90,
      characterEstimate: wordCount * 5,
      reasoning: `Content has ${sentenceCount} sentences with multiple ideas. Thread format allows proper expansion while keeping audience engaged through structure.`,
      formatting: {
        style: 'Progressive revelation',
        structure: 'Hook (1-2 sentences) → Build tension → Explain points → Conclusion/CTA',
        tone: 'Narrative or educational'
      },
      alternatives: [
        { format: 'Long article', when: 'If points need deeper explanation' },
        { format: 'Single tweet', when: 'If condensing to core message only' }
      ],
      tips: [
        'First tweet is everything - make it a question or bold statement',
        'Number tweets (1/n, 2/n) for clarity',
        'Each tweet should work independently',
        'Build anticipation with "..." or "here's why"',
        'End with clear takeaway or CTA',
        'Reply to own first tweet to keep thread together'
      ]
    };
  }

  // Article (800+ words, deep exploration)
  if (wordCount > 800) {
    return {
      format: 'Article',
      confidence: 85,
      characterEstimate: wordCount * 5,
      reasoning: `${wordCount} words gives room for deep exploration. Article format allows proper argumentation, examples, and nuance that long-form deserves.`,
      formatting: {
        style: 'Narrative essay or explainer',
        structure: 'Title → Hook → Problem → Solution/Insights → Real examples → Conclusion',
        tone: 'Authoritative but accessible'
      },
      alternatives: [
        { format: 'Thread series', when: 'If breaking into digestible chunks for Twitter' },
        { format: 'Newsletter', when: 'If building subscriber list' }
      ],
      tips: [
        'Use subheadings to break up sections',
        'Lead with most important insight',
        'Include specific data or case studies',
        'Write for scanners - short paragraphs',
        'Add visual elements (if possible)',
        'Include TL;DR at top or bottom'
      ]
    };
  }

  // Carousel (structured list with insights)
  if (isList && wordCount < 500 && wordCount > 50) {
    return {
      format: 'Carousel',
      confidence: 80,
      characterEstimate: wordCount * 5,
      reasoning: 'List format with points is perfect for carousel slides. Each slide can be a visual + text combination.',
      formatting: {
        style: 'List with visuals',
        structure: 'Title slide → Point slides (4-8) → Conclusion/CTA slide',
        tone: 'Direct, punchy, actionable'
      },
      alternatives: [
        { format: 'Thread', when: 'If preferring text-only format' },
        { format: 'Single post', when: 'If condensing to 3-4 key points only' }
      ],
      tips: [
        'Each slide: one clear visual + 1 sentence headline + 1 supporting fact',
        'Use consistent design system',
        'Number slides (1/6, 2/6, etc.)',
        'Make first slide compelling with question or bold statement',
        'End with clear takeaway',
        'Make readable at small size'
      ]
    };
  }

  // Long post (280+ characters, one cohesive idea)
  if (wordCount >= 50 && wordCount < 150 && !isList) {
    return {
      format: 'Long Post',
      confidence: 85,
      characterEstimate: wordCount * 5,
      reasoning: 'Enough substance for detail but too short for thread. Use extended post format with line breaks for readability.',
      formatting: {
        style: 'Detailed statement',
        structure: 'Hook → Explanation → Proof/Examples → CTA',
        tone: 'Direct, informative'
      },
      alternatives: [
        { format: 'Tweet + image', when: 'If adding visual would strengthen message' },
        { format: 'Thread', when: 'If dividing into related points' }
      ],
      tips: [
        'Use line breaks (spaces) to improve readability',
        'Start with clear statement',
        'Back up with specific example',
        'End with reflection or CTA',
        'Include data point if possible'
      ]
    };
  }

  // Default: Standard tweet
  return {
    format: 'Tweet',
    confidence: 70,
    characterEstimate: wordCount * 5,
    reasoning: 'Content is clear and focused. Works well as a single post.',
    formatting: {
      style: 'Standalone statement',
      structure: 'Statement + context or question + answer',
      tone: 'Conversational'
    },
    alternatives: [
      { format: 'Thread', when: 'If adding supporting points' }
    ],
    tips: [
      'Optimize first line for attention',
      'Keep main message in first sentence',
      'Use white space for emphasis',
      'End with reason to engage'
    ]
  };
}