# Samples and Examples

This document provides 5 examples demonstrating different input scenarios and their corresponding outputs. Each example shows the input, complete output JSON, and a brief explanation.

## Example 1: Text Only Input

### Input

**Type**: Plain text

**Content**:
```
I need to create a user authentication system. The system should support email and password login, two-factor authentication, and password reset functionality. It must handle at least 10,000 concurrent users. The API should return JSON responses. Performance should be under 200ms response time.
```

### Output

```json
{
  "intent": "Create a user authentication system",
  "functional_requirements": [
    "The system should support email and password login",
    "two-factor authentication",
    "password reset functionality",
    "It must handle at least 10,000 concurrent users"
  ],
  "technical_constraints": [
    "It must handle at least 10,000 concurrent users",
    "Performance should be under 200ms response time"
  ],
  "expected_output": "The API should return JSON responses",
  "missing_information": [],
  "confidence_score": 0.9,
  "input_summary": {
    "input_types": ["text"],
    "sources_used": ["direct_input"]
  }
}
```

### Explanation

This is a clear, well-structured input with:
- **Intent**: Clearly stated ("create a user authentication system")
- **Requirements**: Multiple requirements with "should" and "must" keywords
- **Constraints**: Performance and scale constraints with specific numbers
- **Expected Output**: Format specified (JSON)
- **No Missing Info**: Complete information provided
- **High Confidence**: 0.9 because all fields are present and detailed

## Example 2: Image + Text (Mixed Input)

### Input

**Type**: Mixed (text + image file)

**Text Content**:
```
Build a REST API for a todo application
```

**Files**: 
- `requirements.png` (image file with additional requirements)

### Output

```json
{
  "intent": "Build a REST API for a todo application",
  "functional_requirements": [
    "Users can create todos",
    "Users can update todos",
    "Users can delete todos",
    "Users can mark todos as complete",
    "Users can list all todos"
  ],
  "technical_constraints": [
    "Must use RESTful principles",
    "Response time must be under 100ms"
  ],
  "expected_output": "JSON format with todo objects",
  "missing_information": [
    "Image file requirements.png - Text extraction from images is best-effort and may not be complete. Please provide a text description if available."
  ],
  "confidence_score": 0.75,
  "input_summary": {
    "input_types": ["mixed", "image"],
    "sources_used": ["direct_input", "requirements.png"]
  }
}
```

### Explanation

This example shows:
- **Mixed Input**: Both text and image file provided
- **Intent from Text**: Extracted from the text input
- **Requirements**: Extracted from text (image OCR is best-effort, so requirements might come from text or image description)
- **Missing Info**: Notes that image text extraction is best-effort
- **Input Summary**: Shows both "mixed" type and "image" type, with both sources listed
- **Moderate Confidence**: 0.75 because image content is uncertain

## Example 3: PDF Input

### Input

**Type**: PDF file

**File**: `specification.pdf` containing:
```
Microservices Architecture Specification

Requirements:
1. Service discovery mechanism
2. API gateway for routing
3. Centralized logging
4. Health check endpoints

Constraints:
- Each service must be independently deployable
- Maximum service response time: 500ms
- Must support horizontal scaling

Expected Output: Deployment configuration and API documentation
```

### Output

```json
{
  "intent": "Implement a microservices architecture",
  "functional_requirements": [
    "Service discovery mechanism",
    "API gateway for routing",
    "Centralized logging",
    "Health check endpoints"
  ],
  "technical_constraints": [
    "Each service must be independently deployable",
    "Maximum service response time: 500ms",
    "Must support horizontal scaling"
  ],
  "expected_output": "Deployment configuration and API documentation",
  "missing_information": [],
  "confidence_score": 0.88,
  "input_summary": {
    "input_types": ["pdf"],
    "sources_used": ["specification.pdf"]
  }
}
```

### Explanation

This example demonstrates:
- **PDF Extraction**: Text successfully extracted from PDF
- **Structured Input**: PDF contained well-structured content (numbered lists, clear sections)
- **Complete Extraction**: All requirements, constraints, and expected output extracted
- **High Confidence**: 0.88 because all fields present and well-structured
- **Source Tracking**: Input summary shows PDF was the source

## Example 4: Mixed Input (Text + PDF + DOCX)

### Input

**Type**: Mixed (text + multiple files)

**Text Content**:
```
I want to develop a mobile app for task management. The app should sync across devices.
```

**Files**:
- `requirements.pdf` (contains detailed feature list)
- `constraints.docx` (contains technical limitations)

### Output

```json
{
  "intent": "Develop a mobile app for task management",
  "functional_requirements": [
    "The app should sync across devices",
    "Users can create tasks",
    "Users can set task priorities",
    "Users can organize tasks into projects",
    "Push notifications for task reminders"
  ],
  "technical_constraints": [
    "Must work offline",
    "Maximum app size: 50MB",
    "Battery usage must be optimized",
    "Must support iOS and Android"
  ],
  "expected_output": "Mobile application with cross-platform support",
  "missing_information": [],
  "confidence_score": 0.85,
  "input_summary": {
    "input_types": ["mixed", "pdf", "docx"],
    "sources_used": ["direct_input", "requirements.pdf", "constraints.docx"]
  }
}
```

### Explanation

This example shows:
- **Multiple Sources**: Text input combined with PDF and DOCX files
- **Combined Extraction**: Information extracted from all sources and combined
- **Complete Picture**: Requirements from PDF, constraints from DOCX, intent from text
- **Input Summary**: Shows all input types and all sources used
- **High Confidence**: 0.85 because information is complete from multiple sources

## Example 5: Invalid Input (Rejection)

### Input

**Type**: Plain text

**Content**:
```
Why did the chicken cross the road? To get to the other side! Haha, that's a classic joke. What do you call a bear with no teeth? A gummy bear!
```

### Output

```json
{
  "error": "Irrelevant or invalid input. This system only processes product or system design prompts."
}
```

### Explanation

This example demonstrates:
- **Rejection**: Input is clearly a joke, not a product/system design prompt
- **Early Rejection**: System rejects before expensive processing
- **Clear Error**: Standard error format as specified
- **No Processing**: No extraction attempted on irrelevant content

### Alternative Invalid Input: No Product Intent

**Input**:
```
The weather is nice today. I like sunny days. Flowers are blooming in the garden. It's a beautiful spring day.
```

**Output**:
```json
{
  "error": "Irrelevant or invalid input. This system only processes product or system design prompts."
}
```

**Explanation**: No product/system intent detected (no action verbs, technical terms, or requirement keywords).

## Example 6: Input with Missing Information

### Input

**Type**: Plain text

**Content**:
```
I want to develop a mobile app. It should have user profiles. The performance needs to be good. Output format is TBD. Maybe we can use React Native? Not sure about the database yet.
```

### Output

```json
{
  "intent": "Develop a mobile app",
  "functional_requirements": [
    "It should have user profiles"
  ],
  "technical_constraints": [
    "The performance needs to be good"
  ],
  "expected_output": "",
  "missing_information": [
    "Incomplete: Output format is TBD",
    "Ambiguous: Maybe we can use React Native?",
    "Ambiguous: Not sure about the database yet"
  ],
  "confidence_score": 0.5,
  "input_summary": {
    "input_types": ["text"],
    "sources_used": ["direct_input"]
  }
}
```

### Explanation

This example shows:
- **Intent Detected**: Clear intent ("develop a mobile app")
- **Some Requirements**: Basic requirement extracted
- **Vague Constraints**: "Good performance" is vague but extracted
- **Missing Info Explicitly Listed**: All ambiguities are listed:
  - TBD output format
  - Uncertain technology choice (React Native)
  - Uncertain database choice
- **Low Confidence**: 0.5 because of missing/ambiguous information
- **Transparency**: User can see exactly what's unclear

## Summary of Examples

| Example | Input Type | Intent | Requirements | Constraints | Missing Info | Confidence |
|---------|-----------|--------|--------------|-------------|-------------|------------|
| 1. Text Only | Text | ✓ Clear | ✓ Multiple | ✓ Specific | None | 0.9 (High) |
| 2. Image + Text | Mixed | ✓ Clear | ✓ Multiple | ✓ Some | Image OCR | 0.75 (Moderate) |
| 3. PDF | PDF | ✓ Clear | ✓ Multiple | ✓ Specific | None | 0.88 (High) |
| 4. Mixed Files | Mixed | ✓ Clear | ✓ Multiple | ✓ Specific | None | 0.85 (High) |
| 5. Invalid (Joke) | Text | ✗ Rejected | - | - | - | - |
| 6. Missing Info | Text | ✓ Clear | ✓ Some | ✗ Vague | ✓ Multiple | 0.5 (Low) |

## Key Observations

1. **Clear Inputs**: Well-structured inputs produce high confidence scores (0.85-0.9)
2. **Missing Information**: Always explicitly listed, never assumed
3. **Rejection**: Irrelevant inputs are rejected early with clear error messages
4. **Multi-Modal**: System handles text, PDFs, DOCX, and images (with limitations)
5. **Transparency**: Input summary shows exactly what sources were used
6. **Confidence Scores**: Reflect completeness and clarity of input

These examples demonstrate the system's ability to handle various input scenarios while maintaining transparency about what it extracts and what's missing.

