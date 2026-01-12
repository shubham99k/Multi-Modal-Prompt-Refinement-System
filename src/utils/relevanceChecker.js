// Checks if input is relevant for prompt refinement (rejects jokes, poems, spam)
function isRelevant(text) {
  if (!text || typeof text !== 'string') {
    return {
      relevant: false,
      reason: 'Empty or invalid input'
    };
  }
  
  const normalizedText = text.toLowerCase().trim();
  
  if (normalizedText.length < 10) {
    return {
      relevant: false,
      reason: 'Input is too short or meaningless'
    };
  }
  
  if (!/[a-zA-Z]/.test(normalizedText)) {
    return {
      relevant: false,
      reason: 'Input contains no meaningful text'
    };
  }
  
  // Check for joke patterns
  const jokePatterns = [
    'knock knock',
    'why did',
    'why do',
    'what do you call',
    'walks into a bar',
    'joke',
    'pun',
    'funny',
    'haha',
    'lol'
  ];
  
  const hasJokePattern = jokePatterns.some(pattern => 
    normalizedText.includes(pattern)
  );
  
  if (hasJokePattern) {
    return {
      relevant: false,
      reason: 'Input appears to be a joke or humorous content'
    };
  }
  
  // Check for poem patterns
  const lines = normalizedText.split('\n').filter(line => line.trim().length > 0);
  
  if (lines.length > 3) {
    const avgLineLength = lines.reduce((sum, line) => sum + line.length, 0) / lines.length;
    const shortLines = lines.filter(line => line.length < avgLineLength * 1.5).length;
    
    if (shortLines / lines.length > 0.7 && avgLineLength < 50) {
      const poemKeywords = ['verse', 'stanza', 'rhyme', 'poem', 'poetry'];
      const hasPoemKeywords = poemKeywords.some(keyword => 
        normalizedText.includes(keyword)
      );
      
      if (hasPoemKeywords || (shortLines / lines.length > 0.8)) {
        return {
          relevant: false,
          reason: 'Input appears to be a poem or verse'
        };
      }
    }
  }
  
  // Check for product/system intent keywords
  const intentKeywords = [
    'create', 'build', 'develop', 'design', 'implement', 'make', 'generate',
    'analyze', 'process', 'handle', 'manage', 'system', 'application',
    'api', 'database', 'server', 'client', 'function', 'feature', 'module',
    'component', 'service', 'endpoint', 'interface', 'algorithm',
    'requirement', 'need', 'should', 'must', 'require', 'specification',
    'constraint', 'limit', 'performance', 'output', 'input', 'format',
    'authentication', 'login', 'password', 'user', 'auth'
  ];
  
  const hasIntentKeywords = intentKeywords.some(keyword => 
    normalizedText.includes(keyword)
  );
  
  if (!hasIntentKeywords) {
    const questionPatterns = [
      'how to', 'how can', 'how do', 'what is', 'what should',
      'can you', 'i need', 'i want', 'help me', 'want to', 'would like'
    ];
    
    const hasQuestionPattern = questionPatterns.some(pattern => 
      normalizedText.includes(pattern)
    );
    
    if (!hasQuestionPattern) {
      return {
        relevant: false,
        reason: 'No product or system design intent detected'
      };
    }
  }
  
  // Check for spam patterns (low entropy)
  const uniqueChars = new Set(normalizedText.replace(/\s/g, '')).size;
  const totalChars = normalizedText.replace(/\s/g, '').length;
  const entropy = totalChars > 0 ? uniqueChars / totalChars : 0;
  
  const shouldCheckEntropy = !hasIntentKeywords && totalChars > 100;
  if (shouldCheckEntropy && entropy < 0.2) {
    return {
      relevant: false,
      reason: 'Input appears to be spam or random text'
    };
  }
  
  // Check for excessive punctuation
  const punctuationCount = (normalizedText.match(/[!?]{2,}/g) || []).length;
  if (punctuationCount > 3) {
    return {
      relevant: false,
      reason: 'Input contains excessive punctuation, likely not a design prompt'
    };
  }
  
  return {
    relevant: true
  };
}

// Returns standard rejection error format
function getRejectionError() {
  return {
    error: 'Irrelevant or invalid input. This system only processes product or system design prompts.'
  };
}

module.exports = {
  isRelevant,
  getRejectionError
};
