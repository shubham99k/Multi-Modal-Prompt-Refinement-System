# Prompt Template Documentation

## Overview

All refined outputs MUST follow this exact JSON format. This document explains why each field exists, what it represents, and how it's populated.

## JSON Template Structure

```json
{
  "intent": "",
  "functional_requirements": [],
  "technical_constraints": [],
  "expected_output": "",
  "missing_information": [],
  "confidence_score": 0.0,
  "input_summary": {
    "input_types": [],
    "sources_used": []
  }
}
```

## Field Descriptions

### `intent` (string, required)

**Why This Field Exists**: The core intent is the most important piece of information - it tells us what the user wants to build or accomplish. Without a clear intent, we can't structure the rest of the prompt meaningfully.

**What It Represents**: A concise description of what the user wants to create, build, or accomplish. This is extracted from action verbs, question patterns, or imperative statements in the input.

**How It's Populated**:
- Keyword matching for action verbs: "create", "build", "develop", "design", "implement"
- Question patterns: "how to", "what is", "can you", "I need"
- Imperative verb detection via regex
- First sentence containing intent keywords

**Required vs Optional**: **Required** - must not be empty. If intent cannot be detected, the prompt is considered invalid.

**Example**:
```json
"intent": "Create a user authentication system"
```

### `functional_requirements` (array of strings, required)

**Why This Field Exists**: Functional requirements specify what the system should do - the features and behaviors expected. This is critical for understanding the scope and functionality of the desired system.

**What It Represents**: A list of features, behaviors, or capabilities that the system must have. Each requirement is a separate string in the array.

**How It's Populated**:
- Numbered/bulleted lists detection (regex for "1.", "-", "*", etc.)
- Keyword matching: "should", "must", "needs to", "required", "requirement", "feature"
- Sentences containing requirement indicators
- "The system should/must" patterns

**Required vs Optional**: **Required** - must be present, but can be empty array `[]` if no requirements are detected.

**Example**:
```json
"functional_requirements": [
  "The system should support email and password login",
  "Users must be able to reset their passwords",
  "Two-factor authentication should be available"
]
```

### `technical_constraints` (array of strings, required)

**Why This Field Exists**: Technical constraints define limitations, performance requirements, and technical boundaries. These are crucial for understanding what the system cannot do or must adhere to.

**What It Represents**: A list of technical limitations, performance requirements, size constraints, or format specifications.

**How It's Populated**:
- Keyword matching: "limit", "constraint", "maximum", "minimum", "performance", "size", "format"
- Numbers with units: "100MB", "5 seconds", "max 10"
- Sentences containing constraint keywords

**Required vs Optional**: **Required** - must be present, but can be empty array `[]` if no constraints are detected.

**Example**:
```json
"technical_constraints": [
  "Response time must be under 200ms",
  "Must handle at least 10,000 concurrent users",
  "Maximum file size: 10MB"
]
```

### `expected_output` (string, required)

**Why This Field Exists**: Understanding what output format or type is expected helps structure the response appropriately. This field captures format hints and output expectations.

**What It Represents**: Description of the expected output format, type, or structure. Can be empty if not specified.

**How It's Populated**:
- Format hints: "JSON", "CSV", "PDF", "format"
- "Output should be" patterns
- Example mentions: "example", "sample", "output should be"

**Required vs Optional**: **Required** - must be present, but can be empty string `""` if not specified.

**Example**:
```json
"expected_output": "JSON format with user authentication tokens"
```

### `missing_information` (array of strings, required)

**Why This Field Exists**: This is critical for transparency. Instead of silently assuming missing information, we explicitly list what's ambiguous or incomplete. This helps users understand what needs clarification.

**What It Represents**: A list of ambiguous, incomplete, or missing pieces of information detected in the input.

**How It's Populated**:
- Ambiguity markers: "maybe", "possibly", "not sure", "?", "TBD", "to be determined"
- Incomplete patterns: questions without answers, placeholder text
- Missing context: vague references, undefined terms

**Required vs Optional**: **Required** - must ALWAYS be present, even if empty array `[]`. This ensures we never silently assume missing information.

**Example**:
```json
"missing_information": [
  "Ambiguous: Output format is TBD",
  "Unanswered question: Which database should be used?"
]
```

### `confidence_score` (number, required)

**Why This Field Exists**: Provides a quantitative measure of how complete and confident the extraction is. Helps users understand the quality of the refined prompt.

**What It Represents**: A score between 0.0 and 1.0 indicating extraction completeness and confidence.

**How It's Calculated** (manual heuristics):
- Presence of intent: +0.3
- Presence of functional_requirements: +0.2
- Presence of technical_constraints: +0.2
- Presence of expected_output: +0.2
- Absence of missing_information: +0.1
- Specificity bonus: +0.1 if requirements are detailed (average length > 30 chars)

**Required vs Optional**: **Required** - must be a number between 0 and 1.

**Example**:
```json
"confidence_score": 0.85
```

### `input_summary` (object, required)

**Why This Field Exists**: Provides metadata about what inputs were processed. This is useful for debugging, auditing, and understanding the source of the extracted information.

**What It Represents**: Metadata about the input sources used to generate the prompt.

**Required vs Optional**: **Required** - must be an object with the nested fields below.

#### `input_summary.input_types` (array of strings, required)

**Why This Field Exists**: Tracks what types of inputs were processed (text, pdf, docx, image, mixed).

**Example**:
```json
"input_types": ["text", "pdf"]
```

#### `input_summary.sources_used` (array of strings, required)

**Why This Field Exists**: Tracks the actual source files or input identifiers used.

**Example**:
```json
"sources_used": ["direct_input", "requirements.pdf"]
```

## Complete Example

```json
{
  "intent": "Create a user authentication system",
  "functional_requirements": [
    "The system should support email and password login",
    "Users must be able to reset their passwords",
    "Two-factor authentication should be available"
  ],
  "technical_constraints": [
    "Response time must be under 200ms",
    "Must handle at least 10,000 concurrent users"
  ],
  "expected_output": "JSON format with authentication tokens",
  "missing_information": [],
  "confidence_score": 0.9,
  "input_summary": {
    "input_types": ["text"],
    "sources_used": ["direct_input"]
  }
}
```

## Validation Rules

All fields are validated using Joi schema:

- `intent`: string, required, min length 1
- `functional_requirements`: array of strings, required, min 0 items
- `technical_constraints`: array of strings, required, min 0 items
- `expected_output`: string, required (can be empty string)
- `missing_information`: array of strings, required, min 0 items (MUST be present)
- `confidence_score`: number, required, min 0, max 1
- `input_summary`: object, required
  - `input_types`: array of strings, required, min 0 items
  - `sources_used`: array of strings, required, min 0 items

## Design Rationale

### Why Snake Case?

Field names use snake_case (`functional_requirements` instead of `functionalRequirements`) because:
- Consistency with common API conventions
- Better readability for multi-word fields
- Matches the specified requirements exactly

### Why Arrays for Requirements/Constraints?

Using arrays allows:
- Multiple requirements/constraints to be listed separately
- Easy iteration and processing downstream
- Clear separation of individual items
- Empty arrays indicate "none detected" rather than "not specified"

### Why Always Include missing_information?

The `missing_information` field is ALWAYS present (even if empty) because:
- **Transparency**: Makes it explicit that we checked for missing info
- **Consistency**: Same structure every time
- **Clarity**: Empty array means "nothing missing", not "didn't check"
- **Prevents Assumptions**: Forces explicit handling of ambiguity

### Why Confidence Score?

The confidence score provides:
- **Quality Indicator**: Users know how complete the extraction is
- **Decision Making**: Helps determine if input needs clarification
- **Transparency**: Shows what factors contributed to the score
- **Comparability**: Can compare confidence across different inputs

## Field Priority

Fields are prioritized by importance:

1. **intent** (highest) - Without intent, the prompt is invalid
2. **functional_requirements** - Core functionality specification
3. **technical_constraints** - Important limitations
4. **expected_output** - Output format specification
5. **missing_information** - Transparency about gaps
6. **confidence_score** - Quality indicator
7. **input_summary** - Metadata

This priority is reflected in the confidence score calculation, where intent contributes the most (0.3 out of 1.0).

