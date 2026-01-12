// Optional AI language refinement - only improves wording, never changes structure
async function refineLanguage(structuredPrompt) {
  const aiEnabled = process.env.ENABLE_AI_REFINEMENT === 'true';
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (!aiEnabled || !apiKey) {
    return structuredPrompt;
  }
  
  try {
    const refined = {
      intent: await refineText(structuredPrompt.intent),
      functional_requirements: await refineArray(structuredPrompt.functional_requirements),
      technical_constraints: await refineArray(structuredPrompt.technical_constraints),
      expected_output: await refineText(structuredPrompt.expected_output),
      missing_information: structuredPrompt.missing_information,
      confidence_score: structuredPrompt.confidence_score,
      input_summary: structuredPrompt.input_summary
    };
    
    return refined;
  } catch (error) {
    console.error('AI refinement error:', error.message);
    return structuredPrompt;
  }
}

// Refines a single text string using OpenAI
async function refineText(text) {
  if (!text || text.trim().length === 0 || text.length < 20) {
    return text;
  }
  
  try {
    const OpenAI = require('openai');
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a language refinement assistant. Your ONLY job is to improve the wording and clarity of text. You must NOT change the meaning, add information, or remove information. Only improve grammar, fix typos, and make the text clearer while preserving the exact meaning.'
        },
        {
          role: 'user',
          content: `Improve the wording of this text while keeping the exact same meaning: "${text}"`
        }
      ],
      temperature: 0.3,
      max_tokens: 200
    });
    
    const refined = response.choices[0]?.message?.content?.trim() || text;
    
    // If refined text is too different, use original
    if (refined.length < text.length * 0.5 || refined.length > text.length * 2) {
      return text;
    }
    
    return refined;
  } catch (error) {
    console.error('Text refinement error:', error.message);
    return text;
  }
}

// Refines an array of text strings
async function refineArray(texts) {
  if (!texts || !Array.isArray(texts) || texts.length === 0) {
    return texts;
  }
  
  const refined = await Promise.all(
    texts.map(text => refineText(text))
  );
  
  return refined;
}

module.exports = {
  refineLanguage
};
