export async function getPostingStrategy(content) {
  const analysis = analyzeContentType(content);

  const postingWindow = recommendPostingWindow(analysis);
  const hashtagStrategy = generateHashtagStrategy(analysis);
  const quoteStrategy = generateQuoteStrategy(analysis);
  const followUp = suggestFollowUp(analysis);

  return {
    postingWindow,
    hashtagStrategy,
    quoteStrategy,
    followUp,
    contentPrep: generateContentPrep(analysis),
    engagement: generateEngagementStrategy(analysis)
  };
}

function analyzeContentType(content) {
  const lowerContent = content.toLowerCase();

  return {
    isTechnical: /protocol|algorithm|architecture|contract|evm|code|deploy|build/i.test(lowerContent),
    isMarket: /price|bullish|bearish|trade|position|leverage|buy|sell|pump/i.test(lowerContent),
    isOpinion: /think|believe|opinion|hot take|controversial|unpopular|wrong|actually/i.test(lowerContent),
    isEducational: /learn|guide|explain|tutorial|step|how to|everyone should know/i.test(lowerContent),
    isNews: /breaking|just|announced|launch|new|release|today|latest/i.test(lowerContent),
    isMotivational: /can|will|possible|achieve|opportunity|potential|mindset|believe|possible/i.test(lowerContent),
    isDataDriven: /\d+%|\$\d+|research|study|data|analysis|found|shows|proves/i.test(lowerContent),
    hasCTA: /click|read|join|follow|subscribe|check|visit|try|sign up|learn more/i.test(lowerContent),
    wordCount: content.split(/\s+/).length
  };
}

function recommendPostingWindow(analysis) {
  let optimalWindow = {
    timezone: 'UTC',
    timeRange: '9 AM - 5 PM',
    reasoning: 'Standard business hours for global Web3 audience.'
  };

  if (analysis.isMarket) {
    optimalWindow = {
      timezone: 'UTC',
      timeRange: '8 AM - 12 PM',
      reasoning: 'Market trading hours. Post when trading is active (Asia open to Europe open).',
      secondBest: '2 PM - 6 PM UTC (US market open)'
    };
  }

  if (analysis.isNews) {
    optimalWindow = {
      timezone: 'UTC',
      timeRange: 'ASAP',
      reasoning: 'Breaking news requires immediate posting. Speed matters more than time.',
      note: 'Post immediately, then reshare during peak hours'
    };
  }

  if (analysis.isEducational) {
    optimalWindow = {
      timezone: 'UTC',
      timeRange: '10 AM - 2 PM',
      reasoning: 'Learners are engaged mid-day. Educational content performs well when people have time to read.'
    };
  }

  if (analysis.isOpinion) {
    optimalWindow = {
      timezone: 'UTC',
      timeRange: '5 PM - 11 PM',
      reasoning: 'Controversial takes perform well in evenings when people are unwinding and more willing to engage.'
    };
  }

  optimalWindow.dayOfWeek = analysis.isNews ? 'Any day (breaking news)' : 'Tuesday-Thursday (avoid Friday-Sunday)';

  return optimalWindow;
}

function generateHashtagStrategy(analysis) {
  const hashtags = [];
  const strategy = [];

  // Core Web3 hashtags
  hashtags.push('#Web3', '#Crypto', '#Blockchain');

  if (analysis.isTechnical) {
    hashtags.push('#DevFeed', '#BuildTogether', '#OnChain');
    strategy.push('Use dev-focused hashtags: #BuildInPublic, #DeveloperTools, #SmartContracts');
  }

  if (analysis.isMarket) {
    hashtags.push('#Trading', '#Markets', '#DeFi');
    strategy.push('Use trader hashtags: #AlphaHunt, #TradingIdeas, #MarketAnalysis (sparingly)');
  }

  if (analysis.isEducational) {
    hashtags.push('#Learning', '#Explainer', '#Crypto101');
    strategy.push('Use learner hashtags: #CryptoBasics, #EducatorsWanted');
  }

  if (analysis.isOpinion) {
    strategy.push('Skip hashtags or use sparingly - controversial takes don\'t need them.');
  }

  // Domain-specific hashtags
  if (analysis.isTechnical && content.toLowerCase().includes('defi')) {
    hashtags.push('#DeFi', '#Onchain');
  }

  if (content.toLowerCase().includes('nft')) {
    hashtags.push('#NFT', '#Web3Community');
  }

  if (content.toLowerCase().includes('governance') || content.toLowerCase().includes('dao')) {
    hashtags.push('#DAO', '#Governance');
  }

  strategy.push('Limit to 2-3 hashtags max (more looks spammy)');
  strategy.push('Use hashtags that have actual discussion, not inflated follower counts');
  strategy.push('Avoid outdated hashtags like #HODL, #ToTheMoon');

  return {
    recommended: hashtags.filter((h, i, a) => a.indexOf(h) === i).slice(0, 4),
    strategy,
    placement: 'End of post or first reply (looks less pushy)'
  };
}

function generateQuoteStrategy(analysis) {
  const strategies = [];

  if (analysis.isOpinion) {
    strategies.push({
      type: 'Quote a respected person disagreeing',
      example: 'Quote someone famous saying the opposite view, then respond with your take'
    });
  }

  if (analysis.isNews) {
    strategies.push({
      type: 'Quote official announcement',
      example: 'Quote the original source, add your analysis or hot take'
    });
  }

  if (analysis.isEducational) {
    strategies.push({
      type: 'Quote a common misconception',
      example: 'Quote what people usually think, then explain why it\'s incomplete'
    });
  }

  if (analysis.isDataDriven) {
    strategies.push({
      type: 'Quote data that contradicts narrative',
      example: 'Share a stat others are missing, quote a report they haven\'t read'
    });
  }

  strategies.push({
    type: 'Quote yourself from past',
    reason: 'Show how your thinking evolved'
  });

  return {
    strategies,
    note: 'Quote tweeting is powerful for controversial or contrarian takes. Adds credibility and invites discussion.'
  };
}

function suggestFollowUp(analysis) {
  const followUps = [];

  if (analysis.hasCTA) {
    followUps.push({
      timing: '2-4 hours after initial post',
      type: 'Engagement check-in',
      example: 'Reply to top comments with your perspective. Engage with 20-30 replies.'
    });
  }

  if (analysis.isNews) {
    followUps.push({
      timing: '6-12 hours later',
      type: 'Update thread',
      example: 'Post follow-up with new information or deeper analysis as situation develops'
    });
  }

  if (analysis.isOpinion) {
    followUps.push({
      timing: '24 hours later',
      type: 'Retweet own post',
      example: 'Retweet for different timezone, add slight variation to hook'
    });
  }

  if (analysis.isEducational) {
    followUps.push({
      timing: '3-7 days later',
      type: 'Deeper dive post',
      example: 'Post longer form version or case study applying the lesson'
    });
  }

  if (analysis.isMarket) {
    followUps.push({
      timing: 'Next day',
      type: 'Market update',
      example: 'Post how your thesis played out or what changed overnight'
    });
  }

  return {
    suggestions: followUps,
    generalRule: 'Consistency > single perfect post. Post 3-5x per week minimum to build audience.'
  };
}

function generateContentPrep(analysis) {
  const prep = [];

  if (analysis.wordCount > 280) {
    prep.push('Add line breaks between ideas for readability');
    prep.push('Consider thread format - breaks content into digestible pieces');
  }

  if (analysis.isDataDriven) {
    prep.push('Prepare source links to data (use bit.ly or custom shortener)');
    prep.push('Consider adding visualization or screenshot of chart');
  }

  if (analysis.isOpinion) {
    prep.push('Prepare for disagreement - have your evidence ready');
    prep.push('Consider tagging relevant voices who might engage');
  }

  if (analysis.isTechnical) {
    prep.push('Prepare code examples or GitHub link if applicable');
    prep.push('Make sure technical details are accurate');
  }

  return prep;
}

function generateEngagementStrategy(analysis) {
  const tactics = [];

  if (analysis.isOpinion) {
    tactics.push('Pin controversial takes for 24-48 hours');
    tactics.push('Respond to disagreement with questions, not defensiveness');
  }

  if (analysis.isNews) {
    tactics.push('Monitor replies in real-time');
    tactics.push('Add analysis to hot replies to drive engagement');
  }

  if (analysis.isEducational) {
    tactics.push('Encourage questions in replies');
    tactics.push('Create follow-up explaining common questions');
  }

  tactics.push('Like and reply to top quality replies first 1-2 hours');
  tactics.push('Don\'t chase engagement - let content breathe');
  tactics.push('Avoid arguing with trolls');

  return {
    tactics,
    principle: 'First 2 hours are critical. Engagement algorithm rewards fast, quality interaction.'
  };
}