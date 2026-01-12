// Extracts structured information from text using pattern matching
function extractInformation(text) {
  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    return {
      intent: '',
      requirements: [],
      constraints: [],
      expectedOutput: '',
      missingInfo: []
    };
  }
  
  return {
    intent: extractIntent(text),
    requirements: extractRequirements(text),
    constraints: extractConstraints(text),
    expectedOutput: extractExpectedOutput(text),
    missingInfo: identifyMissingInfo(text)
  };
}

// Finds the main intent/objective from the text
function extractIntent(text) {
  const normalizedText = text.toLowerCase();
  
  const intentKeywords = [
    'create', 'build', 'develop', 'design', 'implement', 'make',
    'generate', 'analyze', 'process', 'handle', 'manage', 'construct'
  ];
  
  // Check for imperative patterns like "I need to create..." or "Build a..."
  const imperativePattern = /^(?:i\s+(?:need|want|would\s+like)\s+to\s+)?(create|build|develop|design|implement|make|generate|analyze|process|handle|manage|construct)\s+[^.!?]*/i;
  const imperativeMatch = text.match(imperativePattern);
  
  if (imperativeMatch) {
    const context = imperativeMatch[0].substring(0, 100).trim();
    return capitalizeFirst(context);
  }
  
  // Check for question patterns
  const questionPatterns = [
    /how\s+to\s+([^.?]+)/i,
    /what\s+is\s+(?:a|an|the)?\s*([^.?]+)/i,
    /can\s+you\s+([^.?]+)/i,
    /i\s+need\s+([^.?]+)/i
  ];
  
  for (const pattern of questionPatterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return capitalizeFirst(match[1].trim());
    }
  }
  
  // Look for sentences with intent keywords
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  
  for (const sentence of sentences) {
    const lowerSentence = sentence.toLowerCase();
    for (const keyword of intentKeywords) {
      if (lowerSentence.includes(keyword)) {
        return capitalizeFirst(sentence.trim().substring(0, 100));
      }
    }
  }
  
  // Fallback to first sentence
  const firstSentence = sentences[0]?.trim().substring(0, 100) || '';
  return capitalizeFirst(firstSentence);
}

// Extracts functional requirements from text
function extractRequirements(text) {
  const requirements = [];
  
  // Find numbered/bulleted lists
  const numberedListPattern = /^\s*(?:\d+[.)]\s*|[-*•]\s*)(.+)$/gm;
  const numberedMatches = text.matchAll(numberedListPattern);
  
  for (const match of numberedMatches) {
    if (match[1] && match[1].trim().length > 5) {
      requirements.push(match[1].trim());
    }
  }
  
  // Find sentences with requirement keywords
  const requirementKeywords = [
    'should', 'must', 'needs to', 'required', 'requirement', 'feature',
    'needs', 'needs to', 'has to', 'ought to'
  ];
  
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 10);
  
  for (const sentence of sentences) {
    const lowerSentence = sentence.toLowerCase();
    for (const keyword of requirementKeywords) {
      if (lowerSentence.includes(keyword)) {
        const requirement = sentence.trim();
        if (!requirements.includes(requirement) && requirement.length > 10) {
          requirements.push(requirement);
        }
        break;
      }
    }
  }
  
  // Find "The system should/must" patterns
  const systemRequirementPattern = /(?:the\s+system|it|application|software)\s+(should|must|needs\s+to|has\s+to)\s+([^.!?]+)/gi;
  const systemMatches = text.matchAll(systemRequirementPattern);
  
  for (const match of systemMatches) {
    if (match[2] && match[2].trim().length > 5) {
      const requirement = `The system ${match[1]} ${match[2].trim()}`;
      if (!requirements.includes(requirement)) {
        requirements.push(requirement);
      }
    }
  }
  
  return [...new Set(requirements)].slice(0, 20);
}

// Extracts technical constraints
function extractConstraints(text) {
  const constraints = [];
  
  const constraintKeywords = [
    'limit', 'constraint', 'maximum', 'minimum', 'max', 'min',
    'performance', 'size', 'format', 'must be', 'cannot exceed',
    'should not exceed', 'at most', 'at least', 'no more than',
    'no less than', 'restriction', 'boundary'
  ];
  
  // Find numbers with units (e.g., "100MB", "5 seconds")
  const numberWithUnitPattern = /\b(\d+(?:\.\d+)?)\s*(mb|gb|kb|bytes?|seconds?|minutes?|hours?|ms|milliseconds?|users?|requests?|items?|files?)\b/gi;
  const numberMatches = text.matchAll(numberWithUnitPattern);
  
  for (const match of numberMatches) {
    const sentences = text.split(/[.!?]+/);
    for (const sentence of sentences) {
      if (sentence.includes(match[0])) {
        const constraintSentence = sentence.trim();
        if (constraintSentence.length > 10 && !constraints.includes(constraintSentence)) {
          constraints.push(constraintSentence);
        }
        break;
      }
    }
  }
  
  // Find sentences with constraint keywords
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 10);
  
  for (const sentence of sentences) {
    const lowerSentence = sentence.toLowerCase();
    for (const keyword of constraintKeywords) {
      if (lowerSentence.includes(keyword)) {
        const constraint = sentence.trim();
        if (!constraints.includes(constraint) && constraint.length > 10) {
          constraints.push(constraint);
        }
        break;
      }
    }
  }
  
  return [...new Set(constraints)].slice(0, 15);
}

// Detects expected output format
function extractExpectedOutput(text) {
  const normalizedText = text.toLowerCase();
  
  const formatKeywords = [
    'json', 'csv', 'pdf', 'xml', 'html', 'text', 'format',
    'output format', 'file format', 'data format'
  ];
  
  for (const format of formatKeywords) {
    if (normalizedText.includes(format)) {
      const sentences = text.split(/[.!?]+/);
      for (const sentence of sentences) {
        if (sentence.toLowerCase().includes(format)) {
          return sentence.trim().substring(0, 200);
        }
      }
    }
  }
  
  // Check for "output should be" patterns
  const outputPatterns = [
    /output\s+should\s+be\s+([^.!?]+)/i,
    /expected\s+output\s+is\s+([^.!?]+)/i,
    /should\s+return\s+([^.!?]+)/i,
    /must\s+return\s+([^.!?]+)/i
  ];
  
  for (const pattern of outputPatterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim().substring(0, 200);
    }
  }
  
  // Check for example mentions
  if (normalizedText.includes('example') || normalizedText.includes('sample')) {
    const sentences = text.split(/[.!?]+/);
    for (const sentence of sentences) {
      if (sentence.toLowerCase().includes('example') || 
          sentence.toLowerCase().includes('sample')) {
        return sentence.trim().substring(0, 200);
      }
    }
  }
  
  return '';
}

// Identifies missing or ambiguous information
function identifyMissingInfo(text) {
  const missingInfo = [];
  const normalizedText = text.toLowerCase();
  
  const ambiguityMarkers = [
    'maybe', 'possibly', 'not sure', 'uncertain', 'unclear',
    'tbd', 'to be determined', 'unknown', 'unspecified',
    'not specified', 'not defined', 'to be decided'
  ];
  
  for (const marker of ambiguityMarkers) {
    if (normalizedText.includes(marker)) {
      const sentences = text.split(/[.!?]+/);
      for (const sentence of sentences) {
        if (sentence.toLowerCase().includes(marker)) {
          missingInfo.push(`Ambiguous: ${sentence.trim()}`);
          break;
        }
      }
    }
  }
  
  // Find incomplete patterns
  const incompletePatterns = [
    /tbd/gi,
    /to\s+be\s+determined/gi,
    /to\s+be\s+decided/gi,
    /\?/g
  ];
  
  for (const pattern of incompletePatterns) {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      const start = Math.max(0, match.index - 50);
      const end = Math.min(text.length, match.index + 50);
      const context = text.substring(start, end).trim();
      if (context.length > 10 && !missingInfo.some(m => m.includes(context))) {
        missingInfo.push(`Incomplete: ${context}`);
      }
    }
  }
  
  // Detect unanswered questions
  const questionPattern = /(?:what|which|how|when|where|who)\s+[^.?]+\?/gi;
  const questions = text.matchAll(questionPattern);
  
  for (const question of questions) {
    const questionText = question[0];
    const questionIndex = text.indexOf(questionText);
    const textAfterQuestion = text.substring(questionIndex + questionText.length);
    
    if (textAfterQuestion.length < 50 || 
        !textAfterQuestion.match(/answer|solution|should|must|will/i)) {
      missingInfo.push(`Unanswered question: ${questionText.trim()}`);
    }
  }
  
  return [...new Set(missingInfo)].slice(0, 10);
}

function capitalizeFirst(str) {
  if (!str || str.length === 0) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

module.exports = {
  extractInformation,
  extractIntent,
  extractRequirements,
  extractConstraints,
  extractExpectedOutput,
  identifyMissingInfo
};
