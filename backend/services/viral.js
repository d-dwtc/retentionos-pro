export async function calculateViralPotential(content) {
  const trimmed = content.trim();
  const lowerContent = trimmed.toLowerCase();

  const factors = {
    novelty: calculateNovelty(trimmed, lowerContent),
    relatability: calculateRelatability(lowerContent),
    timingRelevance: calculateTimingRelevance(lowerContent),
    authority: calculateAuthority(trimmed, lowerContent),
    emotionalPull: calculateEmotionalPull(lowerContent),
    shareability: calculateShareability(trimmed, lowerContent)
  };

  const scores = Object.values(factors).map(f => f.score);
  const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;

  let potentialLevel = 'Low';
  if (avgScore >= 7) potentialLevel = 'High';
  else if (avgScore >= 5) potentialLevel = 'Medium';

  const reasoning = generateViralReasoning(factors, potentialLevel);

  return {
    score: Math.round(avgScore * 10) / 10,
    level: potentialLevel,
    factors,
    reasoning,
    shareability: factors.shareability.score
  };
}

function calculateNovelty(content, lowerContent) {
  let score = 5;
  let reason = 'Standard take.';

  // Contrarian angle
  if (/everyone|most|people think|conventional|wrong|misconception|actually|surprising|rethink/i.test(lowerContent)) {
    score += 2.5;
    reason = 'Contrarian angle detected.';
  }

  // Novel combination
  if (/first|new|never|only|unique|breakthrough|revolutionary/i.test(lowerContent)) {
    score += 2;
    reason = 'Claims novelty.';
  }

  // Overused topics (lower novelty)
  const overused = /bullish|bearish|gm|gn|hodl|diamond hands|ngmi|ser|anon|degen|shill/i;
  if (overused.test(lowerContent)) {
    score -= 1.5;
    reason = 'Uses common Web3 clichés.';
  }

  return {
    score: Math.max(1, Math.min(10, score)),
    reason
  };
}

function calculateRelatability(lowerContent) {
  let score = 5;
  let reason = 'Generic audience appeal.';

  // Personal story
  if (/i|me|my|learned|failed|built|discovered|made mistake|here's what happened/i.test(lowerContent)) {
    score += 2;
    reason = 'Personal story increases relatability.';
  }

  // Problem-solution format
  if (/problem|solution|lost|found|stuck|helped|realized/i.test(lowerContent)) {
    score += 1.5;
    reason = 'Relatable problem-solution format.';
  }

  // Too technical/niche
  const tooNiche = /(?:solidity|evm|merkle|zk-snark|raydium|gmx|lido)/i;
  if (tooNiche.test(lowerContent)) {
    score -= 1;
    reason = 'Too niche for mass relatability.';
  }

  return {
    score: Math.max(1, Math.min(10, score)),
    reason
  };
}

function calculateTimingRelevance(lowerContent) {
  let score = 5;
  let reason = 'Timeless topic.';

  // Current events
  if (/today|just|breaking|just now|recently|this week|latest|just announced/i.test(lowerContent)) {
    score += 2.5;
    reason = 'References recent/breaking news.';
  }

  // Seasonal or market-dependent
  if (/bull run|bear market|cycle|halving|fed|inflation|rates|election/i.test(lowerContent)) {
    score += 1.5;
    reason = 'Tied to current market cycle.';
  }

  // Evergreen content (slight bonus)
  if (/principle|lesson|fundamental|always|true|forever/i.test(lowerContent)) {
    score += 0.5;
    reason = 'Evergreen principle.';
  }

  return {
    score: Math.max(1, Math.min(10, score)),
    reason
  };
}

function calculateAuthority(content, lowerContent) {
  let score = 5;
  let reason = 'No authority signals.';

  // Credentials/proof
  if (/research|study|data|analysis|year experience|founded|built|shipped|deployed/i.test(lowerContent)) {
    score += 2;
    reason = 'Shows concrete credentials.';
  }

  // Numbers/results
  if (/\d+%|million|thousand|users|revenue|\$|btc|eth|gained|earned/i.test(lowerContent)) {
    score += 1.5;
    reason = 'Includes quantifiable results.';
  }

  // Known expertise area
  if (/expert|specialist|leader|founder|ceo|research.*team/i.test(lowerContent)) {
    score += 1;
    reason = 'Claims expertise.';
  }

  // Weak authority signals
  if (/not financial advice|not a financial advisor|dyor|not investment advice/i.test(lowerContent)) {
    score -= 1.5;
    reason = 'Disclaimers undermine authority.';
  }

  return {
    score: Math.max(1, Math.min(10, score)),
    reason
  };
}

function calculateEmotionalPull(lowerContent) {
  let score = 5;
  let reason = 'Neutral tone.';

  // Strong emotions
  const strongEmotions = /fear|greed|fomo|hope|rage|shocking|devastating|incredible|unbelievable/i;
  if (strongEmotions.test(lowerContent)) {
    score += 2.5;
    reason = 'Strong emotional triggers.';
  }

  // Curiosity/mystery
  if (/why|how|secret|hidden|revealed|discover|untold|wait for it/i.test(lowerContent)) {
    score += 2;
    reason = 'Generates curiosity.';
  }

  // Urgency
  if (/urgent|asap|limited time|before it's too late|act now|don't miss/i.test(lowerContent)) {
    score += 1.5;
    reason = 'Sense of urgency.';
  }

  // Bland/corporate tone (negative)
  if (/consider|believe|important|significant|facilitate|leverage|paradigm/i.test(lowerContent)) {
    score -= 1;
    reason = 'Corporate tone dampens emotion.';
  }

  return {
    score: Math.max(1, Math.min(10, score)),
    reason
  };
}

function calculateShareability(content, lowerContent) {
  let score = 5;
  let reason = 'Moderate shareability.';

  // Questions (easy to engage with)
  if (content.includes('?')) {
    score += 1.5;
    reason = 'Question format invites responses.';
  }

  // Lists/structured (easy to retweet)
  if (/^[-•]|^\d+\.|^\d+\)/m.test(content) && content.split('\n').length > 3) {
    score += 1.5;
    reason = 'Easy-to-share list format.';
  }

  // Controversial/disagreeable (more shares, but watch reputation)
  if (/hate|bad|wrong|stupid|useless|scam|ponzi/i.test(lowerContent)) {
    score += 1;
    reason = 'Controversial takes get engagement.';
  }

  // Too long (harder to share)
  const words = content.split(/\s+/).length;
  if (words > 500) {
    score -= 1;
    reason = 'Long content is harder to share.';
  }

  // No clear takeaway
  if (!/conclusion|key takeaway|remember|main point|learn/i.test(lowerContent)) {
    score -= 0.5;
    reason = 'Missing clear takeaway.';
  }

  return {
    score: Math.max(1, Math.min(10, score)),
    reason
  };
}

function generateViralReasoning(factors, level) {
  const strengths = Object.entries(factors)
    .filter(([_, f]) => f.score >= 7)
    .map(([name, f]) => f.reason);

  const weaknesses = Object.entries(factors)
    .filter(([_, f]) => f.score < 5)
    .map(([name, f]) => f.reason);

  let reasoning = '';

  if (level === 'High') {
    reasoning = `This has strong viral potential. ${strengths[0] || 'High engagement factors detected.'} `;
    if (weaknesses.length > 0) {
      reasoning += `But watch: ${weaknesses[0]}.`;
    }
  } else if (level === 'Medium') {
    reasoning = `Moderate viral potential. ${strengths[0] || 'Some good factors.'} However: ${weaknesses[0] || 'Several limiting factors.'}.`;
  } else {
    reasoning = `Low viral ceiling. ${weaknesses[0] || 'Missing key viral ingredients.'} ${strengths.length > 0 ? `Some strength: ${strengths[0]}.` : ''}`;
  }

  return reasoning;
}