// Extracts text from various file types
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

async function extractText(input) {
  const { type, text, files } = input;
  let extractedText = '';
  const sources = [];
  const errors = [];
  
  if (type === 'text' && text) {
    const cleanedText = parseText(text);
    extractedText = cleanedText;
    sources.push({ type: 'text', source: 'direct_input' });
  }
  
  if (files && files.length > 0) {
    for (const file of files) {
      try {
        const fileType = detectFileType(file);
        let fileText = '';
        
        switch (fileType) {
          case 'pdf':
            fileText = await parsePDF(file.buffer);
            sources.push({ type: 'pdf', source: file.originalname });
            break;
            
          case 'docx':
            fileText = await parseDOCX(file.buffer);
            sources.push({ type: 'docx', source: file.originalname });
            break;
            
          case 'image':
            fileText = await parseImage(file.buffer, file.originalname);
            sources.push({ type: 'image', source: file.originalname });
            break;
            
          default:
            errors.push(`Unknown file type for ${file.originalname}`);
            continue;
        }
        
        if (fileText) {
          extractedText += (extractedText ? '\n\n' : '') + fileText;
        }
      } catch (error) {
        errors.push(`Error processing ${file.originalname}: ${error.message}`);
      }
    }
  }
  
  if (type === 'mixed' && text && text.trim().length > 0) {
    const cleanedText = parseText(text);
    extractedText = cleanedText + (extractedText ? '\n\n' : '') + extractedText;
    sources.push({ type: 'text', source: 'direct_input' });
  }
  
  return {
    text: extractedText.trim(),
    sources: sources,
    errors: errors
  };
}

function detectFileType(file) {
  const mimeType = file.mimetype;
  
  if (mimeType.startsWith('image/')) {
    return 'image';
  }
  if (mimeType === 'application/pdf') {
    return 'pdf';
  }
  if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    return 'docx';
  }
  
  return 'unknown';
}

// Cleans and normalizes plain text
function parseText(input) {
  if (!input || typeof input !== 'string') {
    return '';
  }
  
  let cleaned = input.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  cleaned = cleaned.replace(/[ \t]+/g, ' ');
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n');
  cleaned = cleaned.trim();
  
  return cleaned;
}

// Extracts text from PDF
async function parsePDF(buffer) {
  try {
    const data = await pdfParse(buffer);
    
    if (!data || !data.text) {
      return '';
    }
    
    return parseText(data.text);
  } catch (error) {
    console.error('PDF parsing error:', error.message);
    return '';
  }
}

// Extracts text from DOCX
async function parseDOCX(buffer) {
  try {
    const result = await mammoth.extractRawText({ buffer: buffer });
    
    if (!result || !result.value) {
      return '';
    }
    
    return parseText(result.value);
  } catch (error) {
    console.error('DOCX parsing error:', error.message);
    return '';
  }
}

// Placeholder for image OCR - returns message indicating image was received
async function parseImage(buffer, filename) {
  return `[Image file: ${filename} - Text extraction from images is best-effort and may not be complete. Please provide a text description if available.]`;
}

module.exports = {
  extractText,
  parseText,
  parsePDF,
  parseDOCX,
  parseImage,
  detectFileType
};
