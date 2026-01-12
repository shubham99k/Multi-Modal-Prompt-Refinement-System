# Quick Start Guide

## How to Run This Project

### Step 1: Install Dependencies

First, make sure you have Node.js installed (v14 or higher). Then install all required dependencies:

```bash
npm install
```

This will install:
- `express` - Web framework
- `multer` - File upload handling
- `pdf-parse` - PDF text extraction
- `mammoth` - DOCX text extraction
- `joi` - Validation
- `openai` (optional) - Only needed if you enable AI refinement

### Step 2: Configure Environment (Optional)

If you want to enable optional AI language refinement:

1. Copy the example environment file:
   ```bash
   copy .env.example .env
   ```
   (On Linux/Mac: `cp .env.example .env`)

2. Edit `.env` and set:
   ```
   ENABLE_AI_REFINEMENT=true
   OPENAI_API_KEY=your_api_key_here
   ```

**Note**: AI refinement is optional. The system works perfectly without it - it only improves wording, never changes structure.

### Step 3: Start the Server

```bash
npm start
```

You should see:
```
Multi-Modal Prompt Refinement System running on port 3000
Health check: http://localhost:3000/health
Refine endpoint: http://localhost:3000/api/refine
```

### Step 4: Access the Web Interface

Open your web browser and navigate to:

```
http://localhost:3000
```

You'll see a modern, user-friendly web interface where you can:
- Enter text prompts directly
- Upload files (PDF, DOCX, or images) by clicking or dragging and dropping
- View refined prompts in a structured format
- Copy JSON output to clipboard
- See confidence scores and input summaries

### Step 5: Test the Server

**Using the Web Interface:**
1. Enter some text like: "I need to create a user authentication system. It should support email login and password reset."
2. Click "Refine Prompt"
3. View the structured output

**Using the Health Endpoint:**

Open in browser: http://localhost:3000/health

Or test via command line:

**Windows PowerShell:**
```powershell
Invoke-WebRequest -Uri http://localhost:3000/health -Method GET | Select-Object -ExpandProperty Content
```

**Linux/Mac/Windows Git Bash:**
```bash
curl http://localhost:3000/health
```

You should see:
```json
{
  "status": "ok",
  "message": "Multi-Modal Prompt Refinement System is running"
}
```

## Using the Web Interface

The web interface is the easiest way to use this system:

1. **Enter Text**: Type or paste your prompt in the text input area
2. **Upload Files** (Optional): 
   - Click the upload area to browse for files
   - Or drag and drop files directly onto the upload area
   - Supported formats: PDF, DOCX, Images (PNG, JPG, GIF, WEBP)
   - Maximum 5 files, 10MB per file
3. **Submit**: Click the "Refine Prompt" button
4. **View Results**: The refined prompt will be displayed with:
   -  Intent
   -  Functional Requirements
   -  Technical Constraints
   -  Expected Output
   -  Missing Information
   -  Confidence Score
   -  Input Summary
5. **Copy JSON**: Click the "Copy JSON" button to copy the structured output to your clipboard

## Testing the API (Advanced Usage)

### Example 1: Text Only Input

**Windows PowerShell:**
```powershell
$body = @{
    text = "I need to create a user authentication system. The system should support email and password login, two-factor authentication, and password reset functionality."
} | ConvertTo-Json

Invoke-WebRequest -Uri http://localhost:3000/api/refine -Method POST -Body $body -ContentType "application/json"
```

**Linux/Mac/Windows Git Bash:**
```bash
curl -X POST http://localhost:3000/api/refine \
  -F "text=I need to create a user authentication system. The system should support email and password login, two-factor authentication, and password reset functionality."
```

### Example 2: With File Upload

**Windows PowerShell:**
```powershell
$form = @{
    text = "Build a REST API for a todo application"
    files = Get-Item "path/to/your/file.pdf"
}

Invoke-WebRequest -Uri http://localhost:3000/api/refine -Method POST -Form $form
```

**Linux/Mac/Windows Git Bash:**
```bash
curl -X POST http://localhost:3000/api/refine \
  -F "text=Build a REST API for a todo application" \
  -F "files=@/path/to/your/file.pdf"
```

### Example 3: Multiple Files

```bash
curl -X POST http://localhost:3000/api/refine \
  -F "text=Develop a mobile app" \
  -F "files=@requirements.pdf" \
  -F "files=@constraints.docx"
```

## Expected Response

A successful response will look like:

```json
{
  "intent": "Create a user authentication system",
  "functional_requirements": [
    "The system should support email and password login",
    "two-factor authentication",
    "password reset functionality"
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

## Troubleshooting

### Port Already in Use

If port 3000 is already in use, you can change it by setting the `PORT` environment variable:

**Windows PowerShell:**
```powershell
$env:PORT=3001
npm start
```

**Linux/Mac:**
```bash
PORT=3001 npm start
```

Or create a `.env` file and add:
```
PORT=3001
```

### Dependencies Not Installed

If you get errors about missing modules:

```bash
npm install
```

### AI Refinement Not Working

If you want to use AI refinement but it's not working:

1. Check that `.env` file exists with `ENABLE_AI_REFINEMENT=true`
2. Verify your `OPENAI_API_KEY` is set correctly
3. Make sure `openai` package is installed: `npm install openai`

**Note**: AI refinement is optional. The system works without it.

## Project Structure

```
Project/
├── src/
│   ├── app.js                    # Main application
│   ├── routes/                   # API routes
│   ├── controllers/              # Request handlers
│   ├── services/                 # Business logic
│   ├── validators/               # Validation schemas
│   ├── utils/                    # Utility functions
│   └── samples/                  # Example outputs
├── public/
│   ├── index.html                # Web interface HTML
│   ├── styles.css                # Web interface styles
│   └── app.js                    # Web interface JavaScript
├── docs/                         # Documentation
├── package.json                  # Dependencies
├── .env.example                  # Environment template
└── .gitignore                    # Git ignore rules
```

## Available Endpoints

- `GET /` - Web interface (main entry point)
- `GET /health` - Health check endpoint
- `POST /api/refine` - Main API endpoint (accepts text and/or files)
- `GET /api/info` - API information endpoint

## Next Steps

- **Start using the web interface** at http://localhost:3000
- Read [docs/README.md](docs/README.md) for detailed documentation
- Check [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for system architecture
- See [docs/SAMPLES.md](docs/SAMPLES.md) for more examples
- Review [docs/THOUGHT_PROCESS.md](docs/THOUGHT_PROCESS.md) for design decisions

## Tips

- The web interface is the recommended way to use this system
- You can upload multiple files at once (up to 5 files)
- Drag and drop makes file uploads quick and easy
- The "Copy JSON" button makes it easy to use the output in other tools
- All results include a "View Raw JSON" section for programmatic access

