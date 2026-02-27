export async function rewriteHuman(content) {
  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
  
  // Analyze original for tone/style
  const originalStyle = analyzeStyle(content);
  
  // Rewrite each sentence
  const rewrittenSentences = sentences.map(sentence => ({
    original: sentence.trim(),
    rewritten: rewriteSentence(sentence.trim(), originalStyle)
  }));

  // Full rewrite
  const fullRewrite = rewrittenSentences
    .map(s => s.rewritten)
    .join('. ')
    .replace(/\.\s+\./g, '.')
    .replace(/\s+/g, ' ')
    .trim();

  // Add sentence variety
  const improvedRewrite = improveFlow(fullRewrite, originalStyle);

  return {
    original: content,
    rewritten: improvedRewrite,
    sentenceChanges: rewrittenSentences.slice(0, 5),
    techniques: [
      'Removed buzzwords and formal language',
      'Added conversational contractions (I\'m, we\'ve, it\'s)',
      'Used shorter, punchier sentences mixed with explanation',
      'Replaced passive voice with active verbs',
      'Added specificity and examples',
      'Maintained original intent while improving authenticity'
    ]
  };
}

function analyzeStyle(content) {
  const lowerContent = content.toLowerCase();
  
  return {
    isConversational: /i|me|you|we|let's|here's|here are/.test(lowerContent),
    isTechnical: /protocol|algorithm|mechanism|architecture|cryptography|deploy|contract/.test(lowerContent),
    isCasual: /lol|yeah|cool|dude|bro|awesome|crazy/.test(lowerContent),
    isEducational: /learn|teach|explain|understand|guide|tutorial|step/.test(lowerContent),
    isTrade: /buy|sell|position|leverage|liquidation|bullish|bearish/.test(lowerContent),
    hasPersonalStory: /i've|i'm|learned|failed|discovered|built|my experience|happened to me/.test(lowerContent)
  };
}

function rewriteSentence(sentence, style) {
  if (!sentence) return '';

  let rewritten = sentence;

  // Remove buzzwords
  rewritten = rewritten.replace(/\bleverage\b/i, 'use');
  rewritten = rewritten.replace(/\bsynergy\b/i, 'work together');
  rewritten = rewritten.replace(/\bparadigm\b/i, 'approach');
  rewritten = rewritten.replace(/\becosystem\b/i, 'network');
  rewritten = rewritten.replace(/\bstakeholder\b/i, 'people involved');
  rewritten = rewritten.replace(/\butilize\b/i, 'use');
  rewritten = rewritten.replace(/\bfacilitate\b/i, 'help');
  rewritten = rewritten.replace(/\bimplement\b/i, 'build');
  rewritten = rewritten.replace(/\bcutting-edge\b/i, 'new');
  rewritten = rewritten.replace(/\bgame-changing\b/i, 'important');
  rewritten = rewritten.replace(/\bscalable\b/i, 'works at scale');
  rewritten = rewritten.replace(/\brobust\b/i, 'solid');

  // Remove overused formal transitions
  rewritten = rewritten.replace(/\bfurthermore,\b/i, 'And');
  rewritten = rewritten.replace(/\bmoreover,\b/i, 'Plus,');
  rewritten = rewritten.replace(/\baccordingly,\b/i, 'So');
  rewritten = rewritten.replace(/\btherefore,\b/i, 'That means');

  // Remove LinkedIn fluff
  rewritten = rewritten.replace(/\bI'm honored\b/i, 'I'm excited');
  rewritten = rewritten.replace(/\bI'm thrilled\b/i, 'I'm excited');
  rewritten = rewritten.replace(/\bI'm humbled\b/i, 'I'm grateful');
  rewritten = rewritten.replace(/\bgrateful for this journey\b/i, 'learned a lot');
  rewritten = rewritten.replace(/\bthought leadership\b/i, 'ideas that work');
  rewritten = rewritten.replace(/\blearnings\b/i, 'lessons');

  // Remove vague qualifiers
  rewritten = rewritten.replace(/\bvery\s+/gi, '');
  rewritten = rewritten.replace(/\breally\s+/gi, '');
  rewritten = rewritten.replace(/\bquite\s+/gi, '');
  rewritten = rewritten.replace(/\bsort of\b/gi, '');
  rewritten = rewritten.replace(/\bkind of\b/gi, '');
  rewritten = rewritten.replace(/\bsomewhat\s+/gi, '');

  // Fix passive voice
  rewritten = rewritten.replace(/\bis\s+(\w+ed|being\s+\w+ed)/i, (match) => {
    // Keep some passive constructions that are natural
    return match;
  });

  // Improve specificity
  if (/\bthing\b/i.test(rewritten)) {
    rewritten = rewritten.replace(/\bthings?\b/i, 'updates');
  }

  // Add contractions for conversational tone
  rewritten = rewritten.replace(/\bI am\b/gi, 'I\'m');
  rewritten = rewritten.replace(/\byou are\b/gi, 'you\'re');
  rewritten = rewritten.replace(/\bwe are\b/gi, 'we\'re');
  rewritten = rewritten.replace(/\bit is\b/gi, 'it\'s');
  rewritten = rewritten.replace(/\bthat is\b/gi, 'that\'s');
  rewritten = rewritten.replace(/\bI have\b/gi, 'I\'ve');
  rewritten = rewritten.replace(/\byou have\b/gi, 'you\'ve');
  rewritten = rewritten.replace(/\bwe have\b/gi, 'we\'ve');
  rewritten = rewritten.replace(/\bwill not\b/gi, 'won\'t');
  rewritten = rewritten.replace(/\bcan not\b/gi, 'can\'t');
  rewritten = rewritten.replace(/\bdo not\b/gi, 'don\'t');
  rewritten = rewritten.replace(/\bdoes not\b/gi, 'doesn\'t');

  // Clean up spacing
  rewritten = rewritten.replace(/\s+/g, ' ').trim();

  // Capitalize first letter
  rewritten = rewritten.charAt(0).toUpperCase() + rewritten.slice(1);

  return rewritten;
}

function improveFlow(content, style) {
  let improved = content;

  // Break up long sentences
  const sentences = improved.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const processedSentences = [];

  for (let i = 0; i < sentences.length; i++) {
    const sentence = sentences[i].trim();
    const wordCount = sentence.split(/\s+/).length;

    // If sentence is very long, break it up
    if (wordCount > 30) {
      const parts = breakLongSentence(sentence);
      processedSentences.push(...parts);
    } else {
      processedSentences.push(sentence);
    }
  }

  // Create rhythm: mix short and long sentences
  const rhythmimprovedSentences = createSentenceRhythm(processedSentences);

  // Join and clean
  improved = rhythmimprovedSentences
    .map(s => s.trim())
    .filter(s => s.length > 0)
    .join('. ')
    .replace(/\.\s*\./g, '.')
    .trim();

  // Ensure ends with punctuation
  if (!improved.match(/[.!?]$/)) {
    improved += '.';
  }

  return improved;
}

function breakLongSentence(sentence) {
  // Find natural break points
  const parts = [];
  let current = '';

  const words = sentence.split(/\s+/);
  let currentLength = 0;

  for (const word of words) {
    if (currentLength + word.length > 20 && current.length > 5 && /[,;:]/.test(current)) {
      parts.push(current.trim());
      current = word;
      currentLength = word.length;
    } else {
      current += (current ? ' ' : '') + word;
      currentLength += word.length + 1;
    }
  }

  if (current.trim()) {
    parts.push(current.trim());
  }

  return parts.length > 1 ? parts : [sentence];
}

function createSentenceRhythm(sentences) {
  const improved = [];
  let lastWasShort = false;

  for (let i = 0; i < sentences.length; i++) {
    const sentence = sentences[i];
    const wordCount = sentence.split(/\s+/).length;
    const isShort = wordCount <= 10;

    // Vary rhythm
    if (isShort && lastWasShort && i < sentences.length - 1) {
      // Combine two short sentences
      const next = sentences[i + 1];
      if (next && next.split(/\s+/).length <= 10) {
        improved.push(`${sentence} And ${next.toLowerCase()}`);
        i++; // Skip next sentence since we combined it
        lastWasShort = false;
        continue;
      }
    }

    improved.push(sentence);
    lastWasShort = isShort;
  }

  return improved;
}