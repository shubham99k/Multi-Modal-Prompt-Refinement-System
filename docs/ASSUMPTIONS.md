# Assumptions and Boundaries

## OCR Limitations

### Current Implementation

**Status**: Image text extraction is currently a **placeholder**. The system returns a message indicating that the image was received, but does not perform actual OCR.

**Why**: OCR (Optical Character Recognition) is:
- **Best-effort only**: Accuracy varies greatly based on image quality, text clarity, language, and formatting
- **Not perfect**: Even the best OCR systems make mistakes, especially with:
  - Handwritten text
  - Poor image quality
  - Complex layouts
  - Non-standard fonts
  - Multiple languages

**Design Decision**: Rather than implementing imperfect OCR that might mislead users, the system:
- Returns a placeholder message for images
- Documents OCR as best-effort
- Prefers user-provided text descriptions when available

### Future OCR Integration

If OCR is added in the future:
- It should be clearly documented as **best-effort**
- Users should be warned that OCR accuracy is not guaranteed
- The system should prefer user-provided text descriptions over OCR results
- OCR failures should not break the pipeline (graceful degradation)


## AI Usage Boundaries

### What AI Does

AI (when enabled) **ONLY**:
- Improves wording in text fields (intent, expected_output, requirement descriptions)
- Fixes grammar and typos
- Makes text clearer while preserving meaning

### What AI Does NOT Do

AI **NEVER**:
- Detects intent (that's manual logic)
- Extracts requirements (that's manual logic)
- Extracts constraints (that's manual logic)
- Identifies missing information (that's manual logic)
- Changes the structure of the JSON
- Adds or removes requirements
- Modifies the confidence_score
- Modifies the input_summary
- Decides what information is relevant

### Why These Boundaries?

**Clear Separation**: Manual logic handles structure and extraction (reliable, transparent). AI only handles wording (optional, isolated).

**Reliability**: Core functionality works without AI. AI failures don't break the system.

**Transparency**: Users know exactly what AI does (wording only) and what it doesn't do (structure).

**Control**: Can disable AI without affecting core features.

### AI Configuration

AI refinement is:
- **Optional**: Disabled by default
- **Configurable**: Set `ENABLE_AI_REFINEMENT=true` in `.env` to enable
- **Isolated**: In separate service (`aiRefiner.service.js`)
- **Fail-safe**: If AI fails, original prompt is returned

## Scope Decisions

### What's Included

1. **Multi-modal input support**: Text, PDFs, DOCX, images (with limitations)
2. **Manual rule-based extraction**: Intent, requirements, constraints, expected output, missing info
3. **Input validation**: Relevance checking, structure validation
4. **Structured output**: Consistent JSON template
5. **Optional AI refinement**: Language cleanup only

### What's Excluded (and Why)

1. **Perfect OCR**: Excluded because OCR is best-effort and not reliable enough for core functionality
2. **AI for extraction**: Excluded because manual logic is more transparent and reliable
3. **Complex NLP**: Excluded because simple patterns are sufficient and more transparent
4. **Machine learning models**: Excluded because explicit rules are more debuggable
5. **Real-time processing**: Not optimized for real-time (acceptable latency for this use case)
6. **Multi-language support**: Currently English-focused (can be extended)
7. **Format preservation**: PDF/DOCX formatting is ignored (text extraction only)

### Why These Exclusions?

**Clarity over Completeness**: For an test qualification, demonstrating clear thinking and design decisions is more valuable than implementing every possible feature.

**Transparency over Sophistication**: Simple, explicit rules are more valuable than complex but opaque solutions.

**Reliability over Features**: Core functionality that works reliably is more valuable than many features that are unreliable.

## Assumptions About Input Formats

### Text Input

**Assumed**:
- Plain text (UTF-8 encoding)
- English language (primary)
- Reasonable length (not extremely long documents)
- Product/system design prompts (not general conversation)

**Not Assumed**:
- Perfect grammar
- Complete information
- Structured format
- Technical terminology

### PDF Input

**Assumed**:
- Text-based PDFs (not scanned images)
- Readable text (not corrupted)
- Reasonable file size (< 10MB)

**Not Assumed**:
- Specific PDF structure
- Formatting preservation
- Embedded images with text
- Complex layouts

**Limitations**:
- Scanned PDFs (images) won't extract text well
- Complex layouts might extract text in wrong order
- Some PDFs might be unreadable

### DOCX Input

**Assumed**:
- Standard DOCX format (not .doc)
- Readable text content
- Reasonable file size (< 10MB)

**Not Assumed**:
- Formatting preservation
- Embedded images with text
- Complex tables

**Limitations**:
- Formatting is ignored (text only)
- Complex structures might not extract perfectly
- Some DOCX files might be unreadable

### Image Input

**Assumed**:
- Standard image formats (JPEG, PNG, GIF, WebP)
- Reasonable file size (< 10MB)
- Clear, readable text (if OCR is used)

**Not Assumed**:
- Perfect image quality
- Standard fonts
- Single language
- Simple layouts

**Limitations**:
- OCR is best-effort (not perfect)
- Handwritten text won't work well
- Complex layouts might fail
- Currently returns placeholder (OCR not implemented)

## Limitations

### Language Support

**Current**: English-focused patterns and keywords.

**Limitation**: Non-English inputs might not extract well.

**Future**: Could be extended with language-specific patterns.

### Input Length

**Current**: No hard limit, but very long inputs might process slowly.

**Limitation**: Extremely long documents (> 100 pages) might have performance issues.

**Future**: Could add length limits or chunking.

### Extraction Accuracy

**Current**: Pattern-based extraction might miss edge cases.

**Limitation**: 
- Might extract non-requirements that contain keywords
- Might miss requirements expressed in unusual ways
- Might not catch all forms of ambiguity

**Future**: Could refine patterns based on real-world examples.

### Confidence Score

**Current**: Simple heuristics-based calculation.

**Limitation**: Might not perfectly reflect extraction quality in all cases.

**Future**: Could refine based on user feedback.

## Edge Cases Handled

### Empty Input

**Handled**: Returns error if no text and no files provided.

### Empty Files

**Handled**: Returns error if files are provided but no text can be extracted.

### Unreadable Files

**Handled**: Gracefully handles PDF/DOCX parsing errors, continues with other files.

### Irrelevant Input

**Handled**: Rejects jokes, poems, spam early with clear error message.

### Missing Intent

**Handled**: Returns error if intent cannot be detected (minimum structure requirement).

### No Requirements/Constraints

**Handled**: Returns empty arrays (valid, just means none detected).

### Ambiguous Information

**Handled**: Explicitly lists in `missing_information` array.

### AI Failure

**Handled**: Falls back to original prompt if AI refinement fails.

## Security Considerations

### File Uploads

**Assumption**: Files are processed in memory (not saved to disk).

**Limitation**: Large files consume memory.

**Future**: Could add disk-based processing for large files.

### Input Validation

**Current**: Basic file type validation via MIME types.

**Limitation**: MIME types can be spoofed.

**Future**: Could add more robust file validation.

### Error Messages

**Current**: Error messages don't expose internal details in production.

**Assumption**: Development vs production environment detection.

## Performance Assumptions

### Processing Time

**Assumed**: 
- Text extraction: < 1 second
- Information extraction: < 1 second
- Total: < 2-3 seconds for typical inputs

**Limitation**: Very large files or complex documents might take longer.

### Concurrent Requests

**Assumed**: Moderate load (not optimized for high concurrency).

**Limitation**: No rate limiting or queuing implemented.

**Future**: Could add rate limiting and request queuing.

## Conclusion

These assumptions and boundaries are:
- **Explicit**: Clearly documented
- **Reasonable**: Based on use case and requirements
- **Transparent**: Users know what to expect
- **Extensible**: Can be refined based on feedback

The system prioritizes clarity and reliability over completeness, making it suitable for evaluation and demonstration while being honest about limitations.

