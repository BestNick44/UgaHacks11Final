import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

async function tryGenerateWithKey(apiKey: string, prompt: string) {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  const result = await model.generateContent(prompt);
  const response = await result.response;
  return response.text();
}

function isSkippableError(error: any): boolean {
  return error.message?.includes("429") || error.status === 429 ||
    error.message?.includes("Resource has been exhausted") ||
    error.message?.includes("quota") ||
    error.message?.includes("API_KEY_INVALID") ||
    error.message?.includes("API key not valid") ||
    error.message?.includes("400");
}

export async function POST(req: Request) {
  try {
    const keysRaw = process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY;
    if (!keysRaw) {
      return NextResponse.json(
        { error: "API Key missing. Check .env.local" },
        { status: 500 }
      );
    }

    const apiKeys = keysRaw.split(",").map(k => k.trim()).filter(Boolean);

    const { term, category } = await req.json();

    const prompt = `You are explaining technical terms using creative analogies.

Task: Explain "${term}" in terms of "${category}".

Format your response EXACTLY as follows:
1. First line: "Definition: [provide a standard definition in 2 sentences maximum]"
2. Blank line
3. Next line: "${term} in terms of ${category}:"
4. Then provide a paragraph explanation using ${category} analogies.

RULES:
- Total response must be under 75 words
- Definition: 2 sentences maximum
- Use remaining words for the analogy explanation
- Only use what's needed to convey the message clearly
- NO markdown formatting (no **, __, ==, or special characters)
- Use only plain text with letters, numbers, basic punctuation
- Keep it concise and clear`;

    // Try each API key until one works
    let lastError: any = null;
    for (const key of apiKeys) {
      try {
        const text = await tryGenerateWithKey(key, prompt);
        return NextResponse.json({ success: true, explanation: text });
      } catch (error: any) {
        lastError = error;
        if (isSkippableError(error)) {
          console.log("Key rate limited, trying next key...");
          continue;
        }
        throw error;
      }
    }

    // All keys exhausted
    return NextResponse.json(
      { error: "All API keys are rate limited. Please wait a minute and try again." },
      { status: 429 }
    );

  } catch (error: any) {
    console.error("Backend Error:", error);

    if (isSkippableError(error)) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please wait a minute and try again." },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}