// Main controller for prompt refinement
const inputTypeDetector = require('../services/inputTypeDetector.service');
const fileParser = require('../services/fileParser.service');
const relevanceChecker = require('../utils/relevanceChecker');
const extractor = require('../services/extractor.service');
const promptBuilder = require('../services/promptBuilder.service');
const promptValidator = require('../validators/prompt.schema');
const aiRefiner = require('../services/aiRefiner.service');

async function refinePrompt(req, res) {
  try {
    const text = req.body.text || '';
    const files = req.files?.files || [];
    
    if (!text.trim() && files.length === 0) {
      return res.status(400).json({
        error: 'Invalid input',
        message: 'At least one of the following must be provided: text input or file uploads.'
      });
    }
    
    // Detect input type
    const inputType = inputTypeDetector.detectInputType(text, files);
    
    if (inputType.type === 'none') {
      return res.status(400).json({
        error: 'Invalid input',
        message: 'No valid input detected. Please provide text or files.'
      });
    }
    
    // Extract text from all sources
    const extractionResult = await fileParser.extractText({
      type: inputType.type,
      text: text,
      files: files
    });
    
    const extractedText = extractionResult.text;
    const sources = extractionResult.sources;
    const extractionErrors = extractionResult.errors;
    
    if (!extractedText || extractedText.trim().length === 0) {
      return res.status(400).json({
        error: 'Content extraction failed',
        message: 'Could not extract any text content from the provided input.',
        details: extractionErrors
      });
    }
    
    // Check if input is relevant (reject jokes, poems, spam early)
    const relevanceResult = relevanceChecker.isRelevant(extractedText);
    
    if (!relevanceResult.relevant) {
      const errorResponse = relevanceChecker.getRejectionError();
      if (relevanceResult.reason) {
        errorResponse.reason = relevanceResult.reason;
      }
      return res.status(400).json(errorResponse);
    }
    
    // Extract structured information using pattern matching
    const extractedData = extractor.extractInformation(extractedText);
    
    // Map to JSON template structure
    const inputTypes = [inputType.type, ...(inputType.fileTypes || [])].filter(Boolean);
    const sourcesUsed = sources.map(s => s.source || s.type).filter(Boolean);
    
    const prompt = promptBuilder.mapToTemplate(extractedData, {
      inputTypes: inputTypes,
      sourcesUsed: sourcesUsed
    });
    
    // Validate structure
    const validationResult = promptValidator.validatePrompt(prompt);
    
    if (!validationResult.valid) {
      return res.status(500).json({
        error: 'Validation failed',
        message: 'The generated prompt structure is invalid.',
        details: validationResult.error
      });
    }
    
    if (!promptValidator.hasMinimumStructure(prompt)) {
      return res.status(400).json({
        error: 'Invalid prompt',
        message: 'Could not detect a clear intent from the input. Please provide a more specific product or system design prompt.'
      });
    }
    
    // Optional AI language refinement
    let finalPrompt = validationResult.value;
    
    const aiEnabled = process.env.ENABLE_AI_REFINEMENT === 'true';
    if (aiEnabled) {
      try {
        finalPrompt = await aiRefiner.refineLanguage(finalPrompt);
        
        // Re-validate to make sure AI didn't break structure
        const revalidation = promptValidator.validatePrompt(finalPrompt);
        if (!revalidation.valid) {
          console.warn('AI refinement broke structure, using original prompt');
          finalPrompt = validationResult.value;
        } else {
          finalPrompt = revalidation.value;
        }
      } catch (aiError) {
        console.error('AI refinement error:', aiError.message);
        finalPrompt = validationResult.value;
      }
    }
    
    res.json(finalPrompt);
    
  } catch (error) {
    console.error('Refine controller error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'An unexpected error occurred while processing your request.',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

module.exports = {
  refinePrompt
};

