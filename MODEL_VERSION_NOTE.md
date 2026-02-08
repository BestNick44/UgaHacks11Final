# Model Version Information

## Current Setup

**Model:** gemini-1.5-flash
**Reason:** Lower usage rate to conserve API quota during development

**API Key:** AIzaSyB9Iu8FDuZJ0yqJSuY8r0q4rSPUD9uqD3U
**File:** `.env.local`

---

## For Demo/Video

When ready for the demo or video recording, switch to the better model:

### Step 1: Update route.ts
**File:** `app/api/generate/route.ts`
**Line:** 26

Change:
```typescript
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
```

To:
```typescript
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
```

### Step 2: Restart the dev server
```bash
npm run dev
```

---

## Model Comparison

| Feature | gemini-1.5-flash | gemini-2.5-flash |
|---------|------------------|------------------|
| **Speed** | Fast | Very Fast |
| **Quality** | Good | Excellent |
| **Cost** | Lower | Higher |
| **Use Case** | Development | Demo/Production |

---

**Current Status:** Using 1.5-flash for development ✅
**For Demo:** Switch to 2.5-flash 🎥
