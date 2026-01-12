// Detects input type from text and files
function detectInputType(text, files) {
  if (files && files.length > 0) {
    const fileTypes = files.map(file => detectFileType(file));
    const uniqueTypes = [...new Set(fileTypes)];
    
    if (uniqueTypes.length > 1) {
      return {
        type: 'mixed',
        files: files,
        fileTypes: fileTypes
      };
    } else if (text && text.trim().length > 0) {
      return {
        type: 'mixed',
        files: files,
        fileTypes: fileTypes,
        hasText: true
      };
    } else {
      return {
        type: uniqueTypes[0],
        files: files,
        fileTypes: fileTypes
      };
    }
  }
  
  if (text && text.trim().length > 0) {
    return {
      type: 'text',
      files: [],
      fileTypes: []
    };
  }
  
  return {
    type: 'none',
    files: [],
    fileTypes: []
  };
}

// Detects file type from MIME type or extension
function detectFileType(file) {
  const mimeType = file.mimetype;
  const originalName = file.originalname || '';
  const extension = originalName.split('.').pop()?.toLowerCase();
  
  if (mimeType) {
    if (mimeType.startsWith('image/')) {
      return 'image';
    }
    
    if (mimeType === 'application/pdf') {
      return 'pdf';
    }
    
    if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      return 'docx';
    }
  }
  
  // Fallback to extension if MIME type missing
  if (extension) {
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'];
    if (imageExtensions.includes(extension)) {
      return 'image';
    }
    
    if (extension === 'pdf') {
      return 'pdf';
    }
    
    if (extension === 'docx') {
      return 'docx';
    }
  }
  
  return 'unknown';
}

module.exports = {
  detectInputType,
  detectFileType
};
