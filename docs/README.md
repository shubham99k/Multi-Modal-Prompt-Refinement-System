# Multi-Modal Prompt Refinement System

## Overview

This system converts messy, multi-modal inputs (text, images, PDFs, DOCX documents) into clean, structured JSON prompts suitable for downstream AI usage. The system uses manual rule-based extraction to identify core intent, functional requirements, technical constraints, and expected outputs.

**Important**: This project is NOT about building an AI model. It's about building a system that structures unstructured input using manual logic, with optional AI assistance only for language cleanup.

**Web Application**: This project includes a modern web interface for easy interaction. Simply start the server and access it through your web browser - no command-line tools required!

## Features

- **Modern Web Interface**: User-friendly web UI with drag-and-drop file uploads, real-time results, and JSON export
- **Multi-Modal Input Support**: Accepts plain text, images, PDFs, and DOCX files
- **Manual Rule-Based Extraction**: Uses keyword matching, heuristics, and regex patterns (NO AI for core logic)
- **Structured Output**: Consistent JSON template with intent, requirements, constraints, and confidence scores
- **Input Validation**: Rejects irrelevant inputs (jokes, poems, spam) early in the pipeline
- **Optional AI Refinement**: Language cleanup only (wording improvement, never structure changes)
- **RESTful API**: Programmatic access available for integration with other systems

## Quick Start

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- A modern web browser (Chrome, Firefox, Edge, Safari)

### Installation

1. Clone or download this project
2. Install dependencies:
   ```bash
   npm install
   ```

3. (Optional) Configure AI refinement:
   - Copy `.env.example` to `.env`
   - Set `ENABLE_AI_REFINEMENT=true` if you want optional language refinement
   - Add your `OPENAI_API_KEY` if using AI refinement

### Running the Application

```bash
npm start
```

The server will start on port 3000 (or the port specified in `PORT` environment variable).

### Accessing the Web Interface

Once the server is running, open your web browser and navigate to:

```
http://localhost:3000
```

You'll see a modern, user-friendly web interface where you can:
- **Enter Text**: Type or paste your prompt directly in the text area
- **Upload Files**: Upload files (PDF, DOCX, or images) by clicking the upload area or dragging and dropping
- **View Results**: See refined prompts displayed in a structured, easy-to-read format with:
  - Intent
  - Functional Requirements
  - Technical Constraints
  - Expected Output
  - Missing Information
  - Confidence Score (with visual indicator)
  - Input Summary
- **Copy JSON**: Copy the structured output to your clipboard with one click
- **View Raw JSON**: Expand a section to see the raw JSON output for programmatic use

### Health Check

You can verify the server is running by visiting:

```
http://localhost:3000/health
```

Or using curl:
```bash
curl http://localhost:3000/health
```

## Web Interface Usage

The web interface provides an intuitive way to refine prompts:

1. **Enter Text**: Type or paste your prompt in the text input area
2. **Upload Files** (Optional): Click the upload area or drag and drop files (PDF, DOCX, or images)
3. **Submit**: Click the "Refine Prompt" button
4. **View Results**: The refined prompt will be displayed with:
   - Intent
   - Functional Requirements
   - Technical Constraints
   - Expected Output
   - Missing Information
   - Confidence Score
   - Input Summary
5. **Copy JSON**: Click the "Copy JSON" button to copy the structured output to your clipboard

## API Usage (Programmatic Access)

### Endpoint: `POST /api/refine`

Refines a prompt from text and/or file inputs.

#### Request Format

- **Content-Type**: `multipart/form-data`
- **Parameters**:
  - `text` (optional): Plain text input
  - `files` (optional): One or more files (images, PDFs, DOCX)

#### Example: Text Only

```bash
curl -X POST http://localhost:3000/api/refine \
  -F "text=I need to create a user authentication system. It should support email login and password reset."
```

#### Example: With File Upload

```bash
curl -X POST http://localhost:3000/api/refine \
  -F "text=Build a REST API" \
  -F "files=@requirements.pdf"
```

#### Response Format

Success response (200):
```json
{
  "intent": "Create a user authentication system",
  "functional_requirements": [
    "It should support email login",
    "password reset"
  ],
  "technical_constraints": [],
  "expected_output": "",
  "missing_information": [],
  "confidence_score": 0.7,
  "input_summary": {
    "input_types": ["text"],
    "sources_used": ["direct_input"]
  }
}
```

Error response (400):
```json
{
  "error": "Irrelevant or invalid input. This system only processes product or system design prompts."
}
```

## Project Structure

```
Project/
├── src/
│   ├── app.js                          # Express application setup
│   ├── routes/refine.route.js          # API route definition
│   ├── controllers/refine.controller.js # Request orchestration
│   ├── services/
│   │   ├── inputTypeDetector.service.js # Input type detection
│   │   ├── fileParser.service.js       # Content extraction
│   │   ├── extractor.service.js        # Information extraction (manual rules)
│   │   ├── promptBuilder.service.js    # JSON template mapping
│   │   └── aiRefiner.service.js        # Optional AI language refinement
│   ├── validators/prompt.schema.js     # Output validation
│   ├── utils/relevanceChecker.js       # Input relevance validation
│   └── samples/exampleOutputs.json     # Example outputs
├── public/
│   ├── index.html                      # Web interface HTML
│   ├── styles.css                      # Web interface styles
│   └── app.js                          # Web interface JavaScript
├── docs/
│   ├── README.md                       # This file
│   ├── ARCHITECTURE.md                 # System architecture
│   ├── PROMPT_TEMPLATE.md              # JSON template documentation
│   ├── THOUGHT_PROCESS.md              # Design decisions and rationale
│   ├── ASSUMPTIONS.md                  # Assumptions and limitations
│   └── SAMPLES.md                      # Example inputs and outputs
└── package.json
```

## Key Design Principles

1. **Manual Logic First**: All intent detection and extraction uses keyword matching, heuristics, and regex - NO AI
2. **AI is Secondary**: Optional AI only improves wording, never decides structure or detects intent
3. **Explicit Missing Information**: All ambiguous or missing information is explicitly listed
4. **Clear Documentation**: Every major decision is commented in code and explained in documentation

## Documentation

For detailed information, see:

- [ARCHITECTURE.md](./ARCHITECTURE.md) - System architecture and data flow
- [PROMPT_TEMPLATE.md](./PROMPT_TEMPLATE.md) - JSON template structure and fields
- [THOUGHT_PROCESS.md](./THOUGHT_PROCESS.md) - Design decisions and rationale
- [ASSUMPTIONS.md](./ASSUMPTIONS.md) - Assumptions, limitations, and boundaries
- [SAMPLES.md](./SAMPLES.md) - Example inputs and outputs

## License

ISC

