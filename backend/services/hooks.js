export async function generateHooks(content) {
  const trimmed = content.trim();
  const words = trimmed.split(/\s+/).length;
  const sentences = trimmed.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const firstSentence = sentences[0]?.trim() || '';

  // Score existing hook
  const hookScore = scoreHook(firstSentence, trimmed);

  // Extract key concepts
  const keyPhrases = extractKeyPhrases(trimmed);
  const mainTopic = keyPhrases[0] || 'topic';
  const secondaryTopic = keyPhrases[1] || 'insight';

  // Generate 3 improved hooks
  const improvedHooks = [
    generateHookVariant1(mainTopic, secondaryTopic, trimmed),
    generateHookVariant2(mainTopic, secondaryTopic, trimmed),
    generateHookVariant3(mainTopic, secondaryTopic, trimmed)
  ];

  return {
    currentHook: firstSentence,
    score: hookScore.score,
    scoreExplanation: hookScore.explanation,
    breakdown: hookScore.breakdown,
    improvedHooks: improvedHooks.map((hook, idx) => ({
      hook,
      reason: getHookReason(idx, mainTopic, secondaryTopic)
    }))
  };
}

function scoreHook(hook, fullContent) {
  if (!hook) return { score: 0, explanation: 'No hook detected', breakdown: {} };

  const lowerHook = hook.toLowerCase();
  let score = 0;
  const breakdown = {
    curiosityGap: 0,
    emotionalTension: 0,
    valueClarity: 0,
    specificity: 0,
    authoritySignal: 0
  };

  // Curiosity gap (questions, uncertainty words)
  if (/\?|what|why|how|when|where|which/.test(lowerHook)) {
    score += 2;
    breakdown.curiosityGap = 2;
  } else if (/discover|reveal|secret|hidden|untold/.test(lowerHook)) {
    score += 2.5;
    breakdown.curiosityGap = 2.5;
  }

  // Emotional tension (power words)
  if (/shocking|surprising|controversial|bold|breakthrough|game-changing|insane/.test(lowerHook)) {
    score += 2.5;
    breakdown.emotionalTension = 2.5;
  } else if (/important|critical|urgent|massive|huge/.test(lowerHook)) {
    score += 1.5;
    breakdown.emotionalTension = 1.5;
  }

  // Value clarity (numbers, specific claims)
  if (/\d+%|x|increase|decrease|improve|boost|growth/.test(lowerHook)) {
    score += 2;
    breakdown.valueClarity = 2;
  } else if (/benefit|advantage|solution|opportunity/.test(lowerHook)) {
    score += 1;
    breakdown.valueClarity = 1;
  }

  // Specificity (concrete terms, not vague)
  const words = hook.split(/\s+/);
  if (words.length > 4 && words.length < 20) {
    score += 1.5;
    breakdown.specificity = 1.5;
  }
  if (!/just|very|really|so|quite|thing|stuff|something|anything/.test(lowerHook)) {
    score += 0.5;
    breakdown.specificity += 0.5;
  }

  // Authority signal (numbers, credentials, proof)
  if (/\$|usd|btc|eth|year|research|study|data|found|proved/.test(lowerHook)) {
    score += 1.5;
    breakdown.authoritySignal = 1.5;
  }

  const finalScore = Math.min(10, Math.round(score * 10) / 10);
  let explanation = '';

  if (finalScore >= 8) {
    explanation = `Strong hook. "` + hook.slice(0, 50) + `..." triggers curiosity with ${breakdown.emotionalTension > 0 ? 'emotional language' : 'specific framing'}.`;
  } else if (finalScore >= 6) {
    explanation = `Decent hook. Could improve with more specificity or a clearer value proposition.`;
  } else if (finalScore >= 4) {
    explanation = `Weak hook. "` + hook.slice(0, 50) + `..." lacks curiosity gap, specificity, or emotional pull.`;
  } else {
    explanation = `Very weak hook. Too vague or generic. Needs concrete detail or emotional trigger.`;
  }

  return {
    score: finalScore,
    explanation,
    breakdown
  };
}

function extractKeyPhrases(content) {
  const words = content.toLowerCase().split(/\s+/);
  const filtered = words.filter(w => w.length > 5 && !isCommonWord(w)).slice(0, 5);
  return filtered;
}

function isCommonWord(word) {
  const common = ['about', 'which', 'there', 'their', 'would', 'could', 'should', 'what', 'that', 'with', 'from', 'have', 'just', 'more', 'been'];
  return common.includes(word.toLowerCase());
}

function generateHookVariant1(main, secondary, content) {
  // Pattern: Question + specificity
  if (main.includes('build') || main.includes('code')) {
    return `Ever wonder why most ${secondary} strategies fail? Here's what actually works.`;
  }
  return `What if ${main} was actually ${secondary}? Most people miss this.`;
}

function generateHookVariant2(main, secondary, content) {
  // Pattern: Contrarian take
  return `Everyone thinks ${main} is ${secondary}. They're wrong.`;
}

function generateHookVariant3(main, secondary, content) {
  // Pattern: Direct statement with curiosity
  return `The ${main} nobody talks about? ${secondary}. And it changes everything.`;
}

function getHookReason(idx, main, secondary) {
  const reasons = [
    'Uses question format to trigger curiosity gap while staying specific.',
    'Leverages contrarian positioning to stand out in crowded feeds.',
    'Combines specificity with surprise to grab attention without clickbait.'
  ];
  return reasons[idx] || reasons[0];
}