# Architecture Documentation

## System Flow (Step-by-Step)

The system follows a strict 8-step sequential flow. Each step is designed with clear separation of concerns and explicit responsibilities.

### Step 1: Input Type Detection

**Service**: `inputTypeDetector.service.js`

**Purpose**: Identify what type of input we're dealing with before processing.

**Process**:
- Checks if text input is provided
- Checks if files are uploaded
- Identifies file types (image, PDF, DOCX) from MIME types
- Returns input type: `text`, `image`, `pdf`, `docx`, `mixed`, or `none`

**Design Decision**: Explicit type detection ensures we use the correct parser for each input type. This separation makes the system more maintainable and allows for easy extension to new file types.

**Why This Matters**: Different input types require different extraction strategies. Knowing the type upfront allows us to route to the appropriate parser without guessing.

### Step 2: Content Extraction

**Service**: `fileParser.service.js`

**Purpose**: Extract raw text content from all input sources, normalizing everything into plain text.

**Process**:
- For text input: Clean and normalize (remove extra whitespace, normalize line breaks)
- For PDFs: Use `pdf-parse` library to extract text
- For DOCX: Use `mammoth` library to extract text

**Design Decision**: All inputs are converted to plain text first, creating a normalized pipeline. This simplifies downstream processing since all extraction logic works on the same data format.

**Why Separation of Concerns Matters**: By separating content extraction from information extraction, we can:
- Test extraction logic independently
- Swap out parsers without affecting extraction rules
- Handle extraction errors gracefully without breaking the entire pipeline
- Add new file type support without modifying extraction logic

### Step 3: Relevance Check (Early Rejection)

**Service**: `relevanceChecker.js`

**Purpose**: Validate that input is relevant for prompt refinement before expensive processing.

**Process**:
- Checks for joke patterns (keyword matching)
- Checks for poem patterns (structure detection)
- Checks for absence of product/system intent (no action verbs, technical terms)
- Checks for spam/random text (entropy analysis)

**Design Decision**: Rejection happens early to avoid wasting computational resources on irrelevant content. Uses only manual pattern matching.

**Why This Matters**: Processing irrelevant content (jokes, poems) would produce meaningless output. Early rejection provides fast feedback and saves resources.

### Step 4: Information Extraction (Manual Rules)

**Service**: `extractor.service.js`

**Purpose**: Extract structured information from raw text using ONLY manual logic.

**Process**:
- **Intent Detection**: Keyword matching for action verbs, question patterns, imperative verbs
- **Requirements Extraction**: Pattern matching for numbered lists, requirement keywords
- **Constraints Extraction**: Pattern matching for constraint keywords, numbers with units
- **Expected Output**: Pattern matching for format hints, output descriptions
- **Missing Information**: Pattern matching for ambiguity markers, incomplete patterns

**Design Decision**: Uses ONLY regex patterns, keyword lists, and sentence structure analysis. NO AI for this core logic. Every pattern is commented with rationale.

**Why Separation of Concerns Matters**: 
- Manual logic is transparent and debuggable
- Patterns can be refined based on real-world examples
- No dependency on external AI services for core functionality
- Extraction rules are explicit and documented

### Step 5: Prompt Template Mapping

**Service**: `promptBuilder.service.js`

**Purpose**: Map extracted information into the standardized JSON template structure.

**Process**:
- Maps extracted data to template fields (intent, functional_requirements, etc.)
- Calculates confidence score based on completeness (manual heuristics)
- Builds input_summary with metadata about sources

**Design Decision**: Confidence score uses manual heuristics only. Missing information is ALWAYS explicitly listed, never assumed.

**Why This Matters**: Consistent output structure enables downstream systems to reliably parse results. Confidence scores help users understand extraction quality.

### Step 6: Validation

**Service**: `prompt.schema.js`

**Purpose**: Validate that the generated prompt meets minimum structure requirements.

**Process**:
- Validates all required fields are present
- Validates field types (string, array, number, object)
- Validates intent is not empty (minimum structure)
- Ensures missing_information is always present (even if empty array)

**Design Decision**: Joi schema ensures type safety and structure consistency. Validation happens after mapping to catch any structural issues.

**Why This Matters**: Validation ensures we never return malformed JSON. It acts as a safety net for the extraction and mapping logic.

### Step 7: (Optional) AI Language Refinement

**Service**: `aiRefiner.service.js`

**Purpose**: Improve wording in the final JSON, if AI is enabled.

**Process**:
- Only refines text fields (intent, expected_output, requirement descriptions)
- NEVER changes structure, adds/removes requirements, or modifies arrays
- NEVER changes confidence_score or input_summary
- Returns same structure with improved wording

**Design Decision**: Explicitly isolated from core logic. Only called if enabled via config. All AI calls have warnings about structure preservation.

**Why Separation of Concerns Matters**:
- Core functionality works without AI
- AI failures don't break the system
- Clear boundary between manual logic (structure) and AI (wording)
- Easy to disable AI without affecting core features

### Step 8: Final Structured JSON Output

**Controller**: `refine.controller.js`

**Purpose**: Return the validated, refined prompt to the user.

**Process**:
- Returns JSON response with complete prompt structure
- Or returns error response if validation fails or input is rejected

## Architecture Diagram

```mermaid
flowchart TD
    A[User Input<br/>Text/Files] --> B[Input Type Detection]
    B --> C[Content Extraction<br/>PDF/DOCX/Image/Text]
    C --> D[Relevance Check<br/>Early Rejection]
    D -->|Relevant| E[Information Extraction<br/>Manual Rules Only]
    D -->|Irrelevant| Z[Error Response]
    E --> F[Prompt Template Mapping]
    F --> G[Validation<br/>Joi Schema]
    G -->|Valid| H{AI Enabled?}
    G -->|Invalid| Z
    H -->|Yes| I[AI Language Refinement<br/>Wording Only]
    H -->|No| J[Final JSON Output]
    I --> K[Re-validate Structure]
    K -->|Valid| J
    K -->|Invalid| L[Use Original<br/>Ignore AI Changes]
    L --> J
```

## Data Flow

1. **Input** → Raw text and/or files from user
2. **Type Detection** → Identifies input types (text, pdf, docx, image, mixed)
3. **Content Extraction** → Normalized plain text string
4. **Relevance Check** → Boolean: relevant or not
5. **Information Extraction** → Structured object with intent, requirements, constraints, etc.
6. **Template Mapping** → JSON template with all fields populated
7. **Validation** → Validated JSON (or error)
8. **AI Refinement** (optional) → Improved wording (same structure)
9. **Output** → Final JSON response

## Service Responsibilities

### inputTypeDetector.service.js
- **Responsibility**: Detect input type
- **Input**: Text string, file array
- **Output**: Input type classification
- **Dependencies**: None

### fileParser.service.js
- **Responsibility**: Extract text from various sources
- **Input**: Input type, text, files
- **Output**: Normalized text string, sources metadata
- **Dependencies**: pdf-parse, mammoth

### relevanceChecker.js
- **Responsibility**: Validate input relevance
- **Input**: Text string
- **Output**: Relevance boolean and reason
- **Dependencies**: None

### extractor.service.js
- **Responsibility**: Extract structured information
- **Input**: Text string
- **Output**: Intent, requirements, constraints, expected output, missing info
- **Dependencies**: None (pure manual logic)

### promptBuilder.service.js
- **Responsibility**: Map to JSON template
- **Input**: Extracted data, input summary
- **Output**: Complete JSON template
- **Dependencies**: None

### prompt.schema.js
- **Responsibility**: Validate output structure
- **Input**: JSON object
- **Output**: Validation result
- **Dependencies**: joi

### aiRefiner.service.js
- **Responsibility**: Improve wording (optional)
- **Input**: Complete JSON template
- **Output**: Same structure with improved wording
- **Dependencies**: openai (optional)

### refine.controller.js
- **Responsibility**: Orchestrate the 8-step flow
- **Input**: HTTP request (text, files)
- **Output**: HTTP response (JSON or error)
- **Dependencies**: All services above

## Design Decisions Rationale

### Why Sequential Flow?

The 8-step flow is strictly sequential because:
- Each step depends on the output of the previous step
- Sequential processing makes debugging easier (can trace through each step)
- Error handling is clearer (know exactly which step failed)
- Makes the system predictable and testable

### Why Manual Logic First?

Manual logic is used for core extraction because:
- **Transparency**: Rules are explicit and debuggable
- **Reliability**: No dependency on external AI services
- **Control**: Can refine patterns based on real examples
- **Speed**: No API calls for core functionality
- **Cost**: No API costs for extraction

### Why Separate Services?

Each service has a single responsibility:
- **Testability**: Can test each service independently
- **Maintainability**: Changes to one service don't affect others
- **Reusability**: Services can be used in different contexts
- **Clarity**: Clear boundaries make the system easier to understand

### Why Early Rejection?

Relevance check happens before expensive processing:
- **Efficiency**: Don't waste resources on irrelevant content
- **User Experience**: Fast feedback for invalid inputs
- **Resource Management**: Saves CPU and memory

### Why Optional AI?

AI is optional and isolated because:
- **Core Functionality**: System works without AI
- **Flexibility**: Can enable/disable based on needs
- **Cost Control**: Don't pay for AI if not needed
- **Reliability**: AI failures don't break core features
- **Clear Boundaries**: Manual logic handles structure, AI only handles wording

## Error Handling Strategy

Errors are handled at multiple levels:

1. **Input Validation**: Reject invalid inputs early (no files, wrong types)
2. **Relevance Check**: Reject irrelevant content (jokes, poems)
3. **Extraction Errors**: Handle gracefully (empty PDFs, unreadable files)
4. **Validation Errors**: Catch structural issues before returning
5. **AI Errors**: Fall back to original prompt if AI fails
6. **Global Error Handler**: Catch-all for unexpected errors

Each error level provides meaningful messages to help users understand what went wrong.

