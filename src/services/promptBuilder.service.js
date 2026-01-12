// Maps extracted data to JSON template structure
function mapToTemplate(extractedData, inputSummary) {
  const {
    intent,
    requirements,
    constraints,
    expectedOutput,
    missingInfo
  } = extractedData;
  
  const confidenceScore = calculateConfidenceScore(extractedData);
  const inputTypes = inputSummary.inputTypes || [];
  const sourcesUsed = inputSummary.sourcesUsed || [];
  
  return {
    intent: intent || '',
    functional_requirements: requirements || [],
    technical_constraints: constraints || [],
    expected_output: expectedOutput || '',
    missing_information: missingInfo || [],
    confidence_score: confidenceScore,
    input_summary: {
      input_types: inputTypes,
      sources_used: sourcesUsed
    }
  };
}

// Calculates confidence score based on completeness
function calculateConfidenceScore(extractedData) {
  let score = 0.0;
  
  const {
    intent,
    requirements,
    constraints,
    expectedOutput,
    missingInfo
  } = extractedData;
  
  // Intent is most important (30%)
  if (intent && intent.trim().length > 10) {
    score += 0.3;
  } else if (intent && intent.trim().length > 0) {
    score += 0.15;
  }
  
  // Requirements (20%)
  if (requirements && requirements.length > 0) {
    score += 0.2;
  }
  
  // Constraints (20%)
  if (constraints && constraints.length > 0) {
    score += 0.2;
  }
  
  // Expected output (20%)
  if (expectedOutput && expectedOutput.trim().length > 0) {
    score += 0.2;
  }
  
  // No missing info (10%)
  if (!missingInfo || missingInfo.length === 0) {
    score += 0.1;
  }
  
  // Bonus for detailed requirements
  if (requirements && requirements.length > 0) {
    const avgLength = requirements.reduce((sum, req) => sum + req.length, 0) / requirements.length;
    if (avgLength > 30) {
      score += 0.1;
    }
  }
  
  return Math.min(1.0, Math.max(0.0, score));
}

module.exports = {
  mapToTemplate,
  calculateConfidenceScore
};
