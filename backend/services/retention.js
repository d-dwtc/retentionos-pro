export async function getRetentionBreakdown(content) {
  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
  
  const breakdown = sentences.map((sentence, idx) => {
    const trimmed = sentence.trim();
    if (!trimmed) return null;

    const analysis = {
      index: idx,
      text: trimmed.substring(0, 100) + (trimmed.length > 100 ? '...' : ''),
      fullText: trimmed,
      scores: {
        clarity: calculateClarity(trimmed),
        energy: calculateEnergy(trimmed),
        informationDensity: calculateInfoDensity(trimmed),
        storyFlow: calculateStoryFlow(trimmed, idx, sentences.length),
        credibility: calculateCredibility(trimmed)
      }
    };

    // Calculate overall weakness
    const avgScore = (analysis.scores.clarity + analysis.scores.energy + 
                      analysis.scores.informationDensity + analysis.scores.storyFlow + 
                      analysis.scores.credibility) / 5;
    
    analysis.isWeak = avgScore < 5;
    analysis.overallScore = Math.round(avgScore * 10) / 10;
    analysis.weakAreas = Object.entries(analysis.scores)
      .filter(([_, score]) => score < 5)
      .map(([key, _]) => key);

    return analysis;
  }).filter(Boolean);

  // Generate explanations for weak sentences
  const weakSentences = breakdown.filter(s => s.isWeak).slice(0, 3);
  const explanations = weakSentences.map(sent => ({
    text: sent.fullText,
    reason: generateWeaknesExplanation(sent),
    suggestion: generateSuggestion(sent)
  }));

  const overallClarity = Math.round(breakdown.reduce((sum, s) => sum + s.scores.clarity, 0) / breakdown.length * 10) / 10;
  const overallEnergy = Math.round(breakdown.reduce((sum, s) => sum + s.scores.energy, 0) / breakdown.length * 10) / 10;
  const overallDensity = Math.round(breakdown.reduce((sum, s) => sum + s.scores.informationDensity, 0) / breakdown.length * 10) / 10;
  const overallFlow = Math.round(breakdown.reduce((sum, s) => sum + s.scores.storyFlow, 0) / breakdown.length * 10) / 10;
  const overallCredibility = Math.round(breakdown.reduce((sum, s) => sum + s.scores.credibility, 0) / breakdown.length * 10) / 10;

  return {
    sentenceBreakdown: breakdown,
    weakPoints: explanations,
    overallScores: {
      clarity: overallClarity,
      energy: overallEnergy,
      informationDensity: overallDensity,
      storyFlow: overallFlow,
      credibility: overallCredibility
    },
    retentionScore: Math.round((overallClarity + overallEnergy + overallDensity + overallFlow + overallCredibility) / 5 * 10) / 10
  };
}

function calculateClarity(sentence) {
  let score = 5;
  
  // Long sentences hurt clarity
  const words = sentence.split(/\s+/).length;
  if (words > 25) score -= 2;
  if (words > 35) score -= 2;
  
  // Complex words
  const complexWords = sentence.match(/\b\w{10,}\b/g) || [];
  score -= Math.min(2, complexWords.length * 0.5);
  
  // Vague language
  if (/something|anything|somehow|just|very|really|quite|sort of|kind of/i.test(sentence)) {
    score -= 1.5;
  }
  
  // Clear structure
  if (/^(The|A|This|That|These|Those|We|You|I|It)/.test(sentence)) {
    score += 1;
  }
  
  return Math.max(1, Math.min(10, score));
}

function calculateEnergy(sentence) {
  let score = 5;
  
  // Power words
  const powerWords = /breakthrough|revolutionary|game-changing|shocking|unbelievable|massive|incredible|genius|bold|daring|groundbreaking/i;
  if (powerWords.test(sentence)) score += 2;
  
  // Action verbs
  const actionVerbs = /launch|build|create|discover|expose|unlock|crack|destroy|dominate|eliminate/i;
  if (actionVerbs.test(sentence)) score += 1.5;
  
  // Negative energy
  if (/boring|dull|typical|usual|normal|standard|basic|simple|just/i.test(sentence)) {
    score -= 1;
  }
  
  // Exclamation marks
  if (sentence.endsWith('!')) score += 1;
  
  // Questions
  if (sentence.endsWith('?')) score += 0.5;
  
  return Math.max(1, Math.min(10, score));
}

function calculateInfoDensity(sentence) {
  let score = 5;
  
  // Specific numbers/data
  const hasNumbers = /\d+%?|\$\d+|x\d+|btc|eth|usd/i.test(sentence);
  if (hasNumbers) score += 2;
  
  // Specific claims
  if (/because|reason|result|impact|effect|shows|proves|demonstrates/i.test(sentence)) {
    score += 1;
  }
  
  // Filler words
  const fillerWords = sentence.match(/\b(just|very|really|quite|sort of|kind of|basically|basically)\b/gi) || [];
  score -= fillerWords.length * 0.5;
  
  // Length (too short = low density, too long = dispersed)
  const wordCount = sentence.split(/\s+/).length;
  if (wordCount < 5) score -= 2;
  if (wordCount > 30) score -= 1;
  
  return Math.max(1, Math.min(10, score));
}

function calculateStoryFlow(sentence, idx, total) {
  let score = 5;
  
  // Transition words
  if (/but|however|therefore|meanwhile|so|because|thus|hence|finally|next/i.test(sentence)) {
    score += 1.5;
  }
  
  // Opening sentence (should be strong)
  if (idx === 0) {
    if (/but|and|or|so/.test(sentence.charAt(0))) score -= 1;
    if (/^(The|This)/.test(sentence)) score += 0.5;
  }
  
  // Closing sentence
  if (idx === total - 1) {
    if (/conclusion|finally|ultimately|remember|take away/i.test(sentence)) {
      score += 1;
    }
  }
  
  // Repetition kills flow
  if (/\b(\w+)\b.*\b\1\b/i.test(sentence)) score -= 0.5;
  
  return Math.max(1, Math.min(10, score));
}

function calculateCredibility(sentence) {
  let score = 5;
  
  // Evidence/data
  if (/study|research|data|analysis|report|found|proved|showed|research shows/i.test(sentence)) {
    score += 2;
  }
  
  // Personal experience
  if (/i've|we've|i'm|we've|learned|discovered|built|created/i.test(sentence)) {
    score += 1;
  }
  
  // Authority words
  if (/expert|founder|researcher|scientist|leader|pioneer|architect/i.test(sentence)) {
    score += 1.5;
  }
  
  // Vague claims hurt credibility
  if (/everyone|nobody|always|never|obviously|clearly/i.test(sentence)) {
    score -= 1;
  }
  
  // False authority
  if (/trust me|i'm not lying|believe me/.test(sentence)) {
    score -= 2;
  }
  
  return Math.max(1, Math.min(10, score));
}

function generateWeaknesExplanation(sentence) {
  const weakAreas = sentence.weakAreas;
  
  if (weakAreas.includes('clarity')) {
    return `Lacks clarity. "${sentence.fullText.substring(0, 40)}..." is hard to follow.`;
  }
  if (weakAreas.includes('energy')) {
    return `Low energy. Passive tone. Consider stronger verbs.`;
  }
  if (weakAreas.includes('informationDensity')) {
    return `Thin information. Too vague or filler words.`;
  }
  if (weakAreas.includes('credibility')) {
    return `No proof. Missing data, evidence, or authority.`;
  }
  return `Weak overall. Multiple issues: ${weakAreas.join(', ')}`;
}

function generateSuggestion(sentence) {
  if (sentence.scores.clarity < 5) {
    return 'Shorten sentences. One idea per sentence.';
  }
  if (sentence.scores.energy < 5) {
    return 'Use stronger verbs. Replace passive voice.';
  }
  if (sentence.scores.credibility < 5) {
    return 'Add specific data, numbers, or proof.';
  }
  return 'Rewrite for impact and clarity.';
}