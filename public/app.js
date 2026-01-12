// DOM Elements
const form = document.getElementById('refineForm');
const textInput = document.getElementById('textInput');
const fileInput = document.getElementById('fileInput');
const fileUploadArea = document.getElementById('fileUploadArea');
const fileList = document.getElementById('fileList');
const submitBtn = document.getElementById('submitBtn');
const spinner = document.getElementById('spinner');
const resultContainer = document.getElementById('resultContainer');
const resultContent = document.getElementById('resultContent');
const errorContainer = document.getElementById('errorContainer');
const errorMessage = document.getElementById('errorMessage');
const copyBtn = document.getElementById('copyBtn');

// State
let selectedFiles = [];
let currentResult = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
    // Form submission
    form.addEventListener('submit', handleSubmit);

    // File input change
    fileInput.addEventListener('change', handleFileSelect);

    // Drag and drop
    fileUploadArea.addEventListener('click', () => fileInput.click());
    fileUploadArea.addEventListener('dragover', handleDragOver);
    fileUploadArea.addEventListener('dragleave', handleDragLeave);
    fileUploadArea.addEventListener('drop', handleDrop);

    // Copy button
    copyBtn.addEventListener('click', handleCopy);
}

// File Handling
function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    addFiles(files);
}

function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    fileUploadArea.classList.add('drag-over');
}

function handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    fileUploadArea.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    fileUploadArea.classList.remove('drag-over');
    
    const files = Array.from(e.dataTransfer.files).filter(file => {
        const validTypes = [
            'application/pdf',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'image/jpeg',
            'image/jpg',
            'image/png',
            'image/gif',
            'image/webp'
        ];
        return validTypes.includes(file.type);
    });
    
    addFiles(files);
}

function addFiles(files) {
    // Limit to 5 files total
    const remainingSlots = 5 - selectedFiles.length;
    const filesToAdd = files.slice(0, remainingSlots);
    
    filesToAdd.forEach(file => {
        // Check file size (10MB limit)
        if (file.size > 10 * 1024 * 1024) {
            showError(`File "${file.name}" exceeds 10MB size limit`);
            return;
        }
        
        selectedFiles.push(file);
    });
    
    updateFileList();
    updateFileInput();
}

function removeFile(index) {
    selectedFiles.splice(index, 1);
    updateFileList();
    updateFileInput();
}

function updateFileList() {
    fileList.innerHTML = '';
    
    if (selectedFiles.length === 0) {
        return;
    }
    
    selectedFiles.forEach((file, index) => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        
        const fileSize = formatFileSize(file.size);
        const fileName = file.name.length > 40 ? file.name.substring(0, 40) + '...' : file.name;
        
        const fileInfo = document.createElement('div');
        fileInfo.className = 'file-info';
        fileInfo.innerHTML = `
            <span class="file-name">${escapeHtml(fileName)}</span>
            <span class="file-size">${fileSize}</span>
        `;
        
        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'remove-file';
        removeBtn.textContent = 'Remove';
        removeBtn.addEventListener('click', () => removeFile(index));
        
        fileItem.appendChild(fileInfo);
        fileItem.appendChild(removeBtn);
        fileList.appendChild(fileItem);
    });
    
    // Hide placeholder if files are selected
    if (selectedFiles.length > 0) {
        fileUploadArea.querySelector('.upload-placeholder').style.display = 'none';
    } else {
        fileUploadArea.querySelector('.upload-placeholder').style.display = 'flex';
    }
}

function updateFileInput() {
    // Create a new DataTransfer object to update files
    const dataTransfer = new DataTransfer();
    selectedFiles.forEach(file => dataTransfer.items.add(file));
    fileInput.files = dataTransfer.files;
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Form Submission
async function handleSubmit(e) {
    e.preventDefault();
    
    // Validate input
    const text = textInput.value.trim();
    if (!text && selectedFiles.length === 0) {
        showError('Please provide either text input or upload at least one file.');
        return;
    }
    
    // Hide previous results/errors
    hideResult();
    hideError();
    
    // Show loading state
    setLoading(true);
    
    try {
        // Prepare form data
        const formData = new FormData();
        if (text) {
            formData.append('text', text);
        }
        selectedFiles.forEach(file => {
            formData.append('files', file);
        });
        
        console.log('Sending request:', {
            hasText: !!text,
            textLength: text.length,
            filesCount: selectedFiles.length,
            fileNames: selectedFiles.map(f => f.name)
        });
        
        // Make API request
        const response = await fetch('/api/refine', {
            method: 'POST',
            body: formData
        });
        
        console.log('Response status:', response.status, response.statusText);
        
        // Check if response is JSON
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            const textResponse = await response.text();
            console.error('Non-JSON response:', textResponse);
            throw new Error(`Server returned non-JSON response: ${textResponse.substring(0, 200)}`);
        }
        
        const data = await response.json();
        console.log('Response data:', data);
        
        if (!response.ok) {
            const errorMsg = data.message || data.error || `Server error: ${response.status} ${response.statusText}`;
            console.error('API error:', errorMsg, data);
            throw new Error(errorMsg);
        }
        
        // Display result
        currentResult = data;
        displayResult(data);
        
    } catch (error) {
        console.error('Error in handleSubmit:', error);
        showError(error.message || 'An unexpected error occurred. Please check the browser console for details.');
    } finally {
        setLoading(false);
    }
}

// Result Display
function displayResult(data) {
    if (data.error) {
        showError(data.error);
        return;
    }
    
    let html = '';
    
    // Intent
    if (data.intent) {
        html += `
            <div class="result-section">
                <div class="result-label">🎯 Intent</div>
                <div class="result-value">${escapeHtml(data.intent)}</div>
            </div>
        `;
    }
    
    // Functional Requirements
    if (data.functional_requirements && data.functional_requirements.length > 0) {
        html += `
            <div class="result-section">
                <div class="result-label">✅ Functional Requirements</div>
                <ul class="result-list">
                    ${data.functional_requirements.map(req => `<li>${escapeHtml(req)}</li>`).join('')}
                </ul>
            </div>
        `;
    }
    
    // Technical Constraints
    if (data.technical_constraints && data.technical_constraints.length > 0) {
        html += `
            <div class="result-section">
                <div class="result-label">⚙️ Technical Constraints</div>
                <ul class="result-list">
                    ${data.technical_constraints.map(constraint => `<li>${escapeHtml(constraint)}</li>`).join('')}
                </ul>
            </div>
        `;
    }
    
    // Expected Output
    if (data.expected_output) {
        html += `
            <div class="result-section">
                <div class="result-label">📤 Expected Output</div>
                <div class="result-value">${escapeHtml(data.expected_output)}</div>
            </div>
        `;
    }
    
    // Missing Information
    if (data.missing_information && data.missing_information.length > 0) {
        html += `
            <div class="result-section">
                <div class="result-label">⚠️ Missing Information</div>
                <ul class="result-list">
                    ${data.missing_information.map(info => `<li>${escapeHtml(info)}</li>`).join('')}
                </ul>
            </div>
        `;
    }
    
    // Confidence Score
    if (data.confidence_score !== undefined) {
        const score = (data.confidence_score * 100).toFixed(1);
        html += `
            <div class="result-section">
                <div class="result-label">📊 Confidence Score</div>
                <div class="confidence-score">
                    <span>${score}%</span>
                    <div class="confidence-bar">
                        <div class="confidence-fill" style="width: ${score}%"></div>
                    </div>
                </div>
            </div>
        `;
    }
    
    // Input Summary
    if (data.input_summary) {
        const inputTypes = data.input_summary.input_types || [];
        const sourcesUsed = data.input_summary.sources_used || [];
        
        html += `
            <div class="result-section">
                <div class="result-label">📋 Input Summary</div>
                <div class="input-summary">
                    ${inputTypes.map(type => `<span class="summary-badge">${escapeHtml(type)}</span>`).join('')}
                    ${sourcesUsed.map(source => `<span class="summary-badge">${escapeHtml(source)}</span>`).join('')}
                </div>
            </div>
        `;
    }
    
    // JSON View Toggle
    html += `
        <div class="result-section">
            <details>
                <summary style="cursor: pointer; font-weight: 600; color: var(--text-primary); margin-bottom: 12px;">
                    🔍 View Raw JSON
                </summary>
                <pre class="json-display">${JSON.stringify(data, null, 2)}</pre>
            </details>
        </div>
    `;
    
    resultContent.innerHTML = html;
    resultContainer.classList.remove('hidden');
    
    // Scroll to result
    resultContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Error Display
function showError(message) {
    errorMessage.textContent = message;
    errorContainer.classList.remove('hidden');
    errorContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideError() {
    errorContainer.classList.add('hidden');
}

function hideResult() {
    resultContainer.classList.add('hidden');
}

// Loading State
function setLoading(loading) {
    if (loading) {
        submitBtn.disabled = true;
        submitBtn.classList.add('loading');
    } else {
        submitBtn.disabled = false;
        submitBtn.classList.remove('loading');
    }
}

// Copy to Clipboard
async function handleCopy() {
    if (!currentResult) return;
    
    try {
        const jsonString = JSON.stringify(currentResult, null, 2);
        await navigator.clipboard.writeText(jsonString);
        
        // Visual feedback
        const originalText = copyBtn.innerHTML;
        copyBtn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg> Copied!';
        copyBtn.classList.add('copied');
        
        setTimeout(() => {
            copyBtn.innerHTML = originalText;
            copyBtn.classList.remove('copied');
        }, 2000);
    } catch (error) {
        console.error('Failed to copy:', error);
        alert('Failed to copy to clipboard. Please select and copy manually.');
    }
}

// Utility Functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

