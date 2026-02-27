export async function analyzeContent(content) {
  const trimmed = content.trim();
  const words = trimmed.split(/\s+/).length;
  const sentences = trimmed.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
  const avgSentenceLength = Math.round(words / sentences);

  // Detect content type
  let contentType = 'unknown';
  let intent = 'unknown';
  let domain = 'general';

  const lowerContent = trimmed.toLowerCase();

  // Content type detection
  if (words < 50 || (words < 280 && !lowerContent.includes('thread'))) {
    contentType = 'tweet';
  } else if (lowerContent.includes('thread') || words > 280 && words < 1000) {
    contentType = 'thread';
  } else if (words >= 1000) {
    contentType = 'article';
  }

  // Intent detection
  if (lowerContent.match(/how|guide|tutorial|step|learn/)) {
    intent = 'educational';
  } else if (lowerContent.match(/buy|sell|trade|price|bullish|bearish/)) {
    intent = 'market-focused';
  } else if (lowerContent.match(/build|develop|code|launch|product/)) {
    intent = 'builder-focused';
  } else if (lowerContent.match(/think|believe|opinion|take|hot/)) {
    intent = 'opinion';
  } else if (lowerContent.match(/please|help|need|looking|support/)) {
    intent = 'request';
  } else {
    intent = 'informational';
  }

  // Domain detection (Web3 specific)
  const domains = {
    defi: /defi|liquidity|swap|yield|apy|tvl|pool|uniswap|curve|aave/,
    nft: /nft|mint|opensea|collection|royalties|pfp|generative/,
    trading: /trade|position|leverage|futures|perpetual|liquidation|shorts/,
    infra: /layer|scaling|rollup|l2|sharding|consensus|node|validator/,
    ai: /ai|agent|llm|gpt|model|neural|training|inference|transformer/,
    governance: /dao|vote|governance|proposal|snapshot|delegation/,
    security: /audit|exploit|hack|vulnerability|security|bug|contract|safe/,
    payment: /payment|settlement|stablecoin|cbdc|transaction|rails/
  };

  for (const [key, regex] of Object.entries(domains)) {
    if (regex.test(lowerContent)) {
      domain = key;
      break;
    }
  }

  // Tone detection
  const toneIndicators = {
    formal: /moreover|therefore|furthermore|endeavor|utilize|implement/,
    conversational: /hey|like|basically|honestly|lol|right|yeah/,
    technical: /algorithm|protocol|mechanism|parameters|architecture|cryptography/,
    casual: /dude|bro|man|cool|awesome|crazy|epic|insane/
  };

  let tone = 'neutral';
  for (const [key, regex] of Object.entries(toneIndicators)) {
    if (regex.test(lowerContent)) {
      tone = key;
      break;
    }
  }

  // Complexity detection
  let complexity = 'low';
  if (avgSentenceLength > 25) complexity = 'high';
  else if (avgSentenceLength > 15) complexity = 'medium';

  // Detect calls to action
  const hasCtaMatch = /click|read|join|subscribe|follow|check|learn more|sign up|try|get/i.test(trimmed);

  return {
    contentType,
    intent,
    domain,
    tone,
    complexity,
    wordCount: words,
    sentenceCount: sentences,
    avgSentenceLength,
    hasCTA: hasCtaMatch,
    length: trimmed.length,
    audience: inferAudience(intent, domain, tone)
  };
}

function inferAudience(intent, domain, tone) {
  const audiences = [];

  if (domain === 'trading' || intent === 'market-focused') audiences.push('traders');
  if (domain === 'infra' || intent === 'builder-focused') audiences.push('developers');
  if (intent === 'educational') audiences.push('learners');
  if (domain === 'governance' || intent === 'opinion') audiences.push('founders');
  if (tone === 'casual' || tone === 'conversational') audiences.push('creators');
  if (domain === 'infra') audiences.push('infra-nerds');
  if (domain === 'ai' || domain === 'defi') audiences.push('builders');

  return audiences.length > 0 ? audiences : ['general'];
}