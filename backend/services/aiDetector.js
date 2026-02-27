export async function detectAIPatterns(content) {
  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);

  const patterns = {
    buzzwordStacking: detectBuzzwords(content),
    overFormalTone: detectOverFormal(content),
    predictablePhrasing: detectPredictable(content),
    lackOfSpecificity: detectVagueness(content),
    linkedinFluff: detectLinkedinStyle(content)
  };

  const detections = sentences.map(sentence => {
    const trimmed = sentence.trim();
    return {
      text: trimmed,
      patterns: findPatternsInSentence(trimmed),
      aiScore: calculateAISentenceScore(trimmed)
    };
  }).filter(d => d.patterns.length > 0);

  const overallAIScore = Math.round(
    (patterns.buzzwordStacking.score +
      patterns.overFormalTone.score +
      patterns.predictablePhrasing.score +
      patterns.lackOfSpecificity.score +
      patterns.linkedinFluff.score) / 5 * 10
  ) / 10;

  return {
    overallAIScore,
    humanScore: Math.round((10 - overallAIScore) * 10) / 10,
    patterns,
    sentenceDetections: detections.slice(0, 5),
    assessment: generateAIAssessment(overallAIScore),
    correctionSuggestions: generateCorrections(patterns, content)
  };
}

function detectBuzzwords(content) {
  const buzzwords = [
    /(?:synergy|leverage|paradigm|ecosystem|stakeholder|utilize|facilitate|implement|strategic|innovative|cutting-edge|game-changing|next-generation|scalable|robust|seamless)/gi
  ];

  let matches = 0;
  for (const regex of buzzwords) {
    const found = content.match(regex) || [];
    matches += found.length;
  }

  const score = Math.min(10, matches * 1.5);
  const explanation = matches > 0
    ? `Found ${matches} buzzwords. Examples: ${content.match(/leverage|synergy|paradigm|ecosystem|stakeholder/i)?.[0] || 'generic terms'}.`
    : 'No obvious buzzword stacking.';

  return {
    score,
    count: matches,
    explanation
  };
}

function detectOverFormal(content) {
  const formalPatterns = [
    /(?:furthermore|moreover|therefore|accordingly|thus|however|nevertheless|nonetheless|consequently)/gi,
    /(?:endeavor|facilitate|utilize|implement|elucidate|ascertain|procure|endeavor)/gi,
    /(?:\bthe\s+(?:aforementioned|aforementioned|present|current)\b)/gi
  ];

  let score = 0;
  let matches = [];

  for (const pattern of formalPatterns) {
    const found = content.match(pattern) || [];
    matches.push(...found);
    score += found.length * 2;
  }

  // Check for overly complex sentence structure
  const sentences = content.split(/[.!?]+/);
  const avgLength = sentences.reduce((sum, s) => sum + s.split(/\s+/).length, 0) / sentences.length;
  if (avgLength > 30) score += 2;

  score = Math.min(10, score);
  const explanation = score > 3
    ? `Overly formal tone. Words like "${matches[0] || 'formal term'}" feel robotic.`
    : 'Conversational tone. Not excessively formal.';

  return {
    score,
    explanation
  };
}

function detectPredictable(content) {
  const predictablePhrasings = [
    /\b(?:in conclusion|at the end of the day|at the end of it all|to sum it up|in summary|the bottom line is|the reality is)\b/gi,
    /\b(?:it is important to note|it should be noted|it is worth noting|it goes without saying)\b/gi,
    /\b(?:in today's world|in this day and age|nowadays|in the current landscape)\b/gi,
    /\b(?:as we all know|as everyone knows|needless to say)\b/gi,
    /\b(?:on the one hand|on the other hand|that being said|with that being said)\b/gi
  ];

  let matches = [];
  for (const pattern of predictablePhrasings) {
    const found = content.match(pattern) || [];
    matches.push(...found);
  }

  const score = Math.min(10, matches.length * 2.5);
  const explanation = matches.length > 0
    ? `Predictable phrasing detected: "${matches[0]}". Feels templated.`
    : 'Original phrasing. Not following templates.';

  return {
    score,
    count: matches.length,
    explanation
  };
}

function detectVagueness(content) {
  const vaguePatterns = [
    /\b(?:things|stuff|something|anything|everything|basically|essentially|obviously|clearly|literally)\b/gi,
    /\b(?:it is|there is|there are)\b.*\b(?:very|quite|really|so|very much|somewhat)\b/gi,
    /\b(?:sort of|kind of|a bit|a little|in a way|in some sense)\b/gi
  ];

  let matches = [];
  for (const pattern of vaguePatterns) {
    const found = content.match(pattern) || [];
    matches.push(...found);
  }

  const score = Math.min(10, matches.length * 1.5);
  const explanation = matches.length > 0
    ? `Vague language detected (${matches.length} instances). Use concrete terms.`
    : 'Specific and concrete language used.';

  return {
    score,
    count: matches.length,
    explanation
  };
}

function detectLinkedinStyle(content) {
  const linkedinPatterns = [
    /\b(?:honored|excited|thrilled|humbled)\b/gi,
    /\b(?:journey|grateful|blessed|privilege)\b/gi,
    /\b(?:learnings|takeaway|thought leadership|solutions)\b/gi,
    /\b(?:pivot|disruption|transformation|paradigm shift)\b/gi,
    /\b(?:🙏|grateful|blessed|thank you all)\b/gi,
    /\b(?:everyone|please|do not forget)\b/gi
  ];

  let matches = [];
  for (const pattern of linkedinPatterns) {
    const found = content.match(pattern) || [];
    matches.push(...found);
  }

  const score = Math.min(10, matches.length * 2);
  const explanation = matches.length > 0
    ? `LinkedIn-style language detected: "${matches[0]}". Feels corporate.`
    : 'Authentic voice. Not corporate-speak.';

  return {
    score,
    count: matches.length,
    explanation
  };
}

function findPatternsInSentence(sentence) {
  const patterns = [];

  if (/\b(?:synergy|leverage|paradigm|ecosystem)\b/i.test(sentence)) {
    patterns.push('buzzword');
  }
  if (/\b(?:therefore|moreover|furthermore)\b/i.test(sentence)) {
    patterns.push('formal');
  }
  if (/\b(?:in conclusion|at the end of the day|in summary)\b/i.test(sentence)) {
    patterns.push('predictable');
  }
  if (/\b(?:something|basically|really|very|quite)\b/i.test(sentence)) {
    patterns.push('vague');
  }
  if (/\b(?:honored|grateful|journey|learnings)\b/i.test(sentence)) {
    patterns.push('linkedin');
  }

  return patterns;
}

function calculateAISentenceScore(sentence) {
  let score = 0;

  if (/\b(?:synergy|leverage|paradigm|ecosystem|stakeholder)\b/i.test(sentence)) score += 2;
  if (/\b(?:therefore|moreover|furthermore|accordingly)\b/i.test(sentence)) score += 1.5;
  if (/\b(?:something|basically|really|very|quite|sort of)\b/i.test(sentence)) score += 1;
  if (/\b(?:in conclusion|in summary|at the end of the day)\b/i.test(sentence)) score += 2.5;
  if (/\b(?:honored|grateful|journey|learnings|thought leadership)\b/i.test(sentence)) score += 2;

  // Sentence structure
  const words = sentence.split(/\s+/).length;
  if (words > 30) score += 1;

  return Math.min(10, score);
}

function generateAIAssessment(score) {
  if (score >= 8) {
    return 'Strong AI writing signals. Feels robotic, formulaic, corporate. Rewrite for authenticity.';
  } else if (score >= 6) {
    return 'Moderate AI patterns. Some buzzwords and formal tone. Make more conversational.';
  } else if (score >= 4) {
    return 'Slight AI influence. Generally natural but a few patterns. Minor tweaks needed.';
  } else {
    return 'Authentic human voice. Not AI-generated. Good authenticity signals.';
  }
}

function generateCorrections(patterns, content) {
  const suggestions = [];

  if (patterns.buzzwordStacking.score > 5) {
    suggestions.push({
      issue: 'Buzzword stacking',
      example: 'Replace "leverage synergy" with specific action (e.g., "use together")',
      rewrite: 'Use concrete verbs instead: build, create, discover, unlock'
    });
  }

  if (patterns.overFormalTone.score > 5) {
    suggestions.push({
      issue: 'Overly formal tone',
      example: 'Replace "furthermore" with "also" or just start new thought',
      rewrite: 'Write like you\'re explaining to a peer, not a textbook'
    });
  }

  if (patterns.predictablePhrasing.score > 5) {
    suggestions.push({
      issue: 'Predictable phrasing',
      example: 'Skip "in conclusion" - just state final thought directly',
      rewrite: 'Own conclusion: "Here\'s what matters most..."'
    });
  }

  if (patterns.lackOfSpecificity.score > 5) {
    suggestions.push({
      issue: 'Lack of specificity',
      example: 'Replace "basically, things are good" with actual details',
      rewrite: 'Add numbers, names, dates, specific outcomes'
    });
  }

  if (patterns.linkedinFluff.score > 5) {
    suggestions.push({
      issue: 'LinkedIn corporate tone',
      example: 'Remove "grateful for this journey" - sounds like cliché',
      rewrite: 'Be direct: "I learned X because Y happened"'
    });
  }

  return suggestions.slice(0, 3);
}