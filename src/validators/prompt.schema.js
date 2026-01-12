// Joi schema for validating prompt structure
const Joi = require('joi');

const promptSchema = Joi.object({
  intent: Joi.string()
    .required()
    .min(1)
    .messages({
      'string.empty': 'Intent cannot be empty',
      'any.required': 'Intent is required'
    }),
  
  functional_requirements: Joi.array()
    .items(Joi.string())
    .required()
    .min(0)
    .messages({
      'array.base': 'Functional requirements must be an array',
      'any.required': 'Functional requirements are required'
    }),
  
  technical_constraints: Joi.array()
    .items(Joi.string())
    .required()
    .min(0)
    .messages({
      'array.base': 'Technical constraints must be an array',
      'any.required': 'Technical constraints are required'
    }),
  
  expected_output: Joi.string()
    .required()
    .allow('')
    .messages({
      'string.base': 'Expected output must be a string',
      'any.required': 'Expected output is required'
    }),
  
  missing_information: Joi.array()
    .items(Joi.string())
    .required()
    .min(0)
    .messages({
      'array.base': 'Missing information must be an array',
      'any.required': 'Missing information is required (can be empty array)'
    }),
  
  confidence_score: Joi.number()
    .required()
    .min(0)
    .max(1)
    .messages({
      'number.base': 'Confidence score must be a number',
      'number.min': 'Confidence score must be at least 0',
      'number.max': 'Confidence score must be at most 1',
      'any.required': 'Confidence score is required'
    }),
  
  input_summary: Joi.object({
    input_types: Joi.array()
      .items(Joi.string())
      .required()
      .min(0)
      .messages({
        'array.base': 'Input types must be an array',
        'any.required': 'Input types are required'
      }),
    
    sources_used: Joi.array()
      .items(Joi.string())
      .required()
      .min(0)
      .messages({
        'array.base': 'Sources used must be an array',
        'any.required': 'Sources used are required'
      })
  })
    .required()
    .messages({
      'object.base': 'Input summary must be an object',
      'any.required': 'Input summary is required'
    })
});

// Validates prompt against schema
function validatePrompt(prompt) {
  const { error, value } = promptSchema.validate(prompt, {
    abortEarly: false,
    stripUnknown: false
  });
  
  if (error) {
    const errorMessages = error.details.map(detail => detail.message).join('; ');
    return {
      valid: false,
      error: `Validation failed: ${errorMessages}`,
      details: error.details
    };
  }
  
  return {
    valid: true,
    value: value
  };
}

// Quick check if intent exists (minimum structure)
function hasMinimumStructure(prompt) {
  return prompt && 
         prompt.intent && 
         typeof prompt.intent === 'string' && 
         prompt.intent.trim().length > 0;
}

module.exports = {
  promptSchema,
  validatePrompt,
  hasMinimumStructure
};
