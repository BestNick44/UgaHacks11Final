# AI API Documentation

## Endpoint
`POST /api/generate`

## Purpose
Explains a technical term using analogies from a user-specified category.

## Request Format
```json
{
  "term": "string",     // The term to explain (e.g., "recursion", "API")
  "category": "string"  // The category to use for the analogy (e.g., "baseball", "cooking")
}
```

## Response Format
```json
{
  "success": true,
  "term": "recursion",
  "category": "baseball",
  "explanation": "Definition: A programming technique where...\n\nIn baseball terms: Think of recursion like a relay..."
}
```

## Error Response
```json
{
  "error": "Error message",
  "details": "Additional error details"
}
```

## AI Behavior
- **Format**:
  1. Line 1: Standard definition of the term
  2. Blank line
  3. Explanation using the category analogy (max 50 words)
- **Tone**: Simple, clear language
- **Model**: Google Gemini Pro

## Example Usage

### JavaScript/TypeScript
```typescript
const response = await fetch('/api/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    term: 'recursion',
    category: 'cooking'
  })
});

const data = await response.json();
console.log(data.explanation);
```

## Environment Variables Required
- `GEMINI_API_KEY`: Your Google Gemini API key (stored in `.env.local`)
