export function parseLlmJson<T>(content: string): T {
  const trimmed = content.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fenced?.[1]?.trim() ?? extractJsonObject(trimmed);

  try {
    return JSON.parse(candidate) as T;
  } catch (error) {
    throw new Error(
      `Failed to parse LLM JSON: ${error instanceof Error ? error.message : "unknown error"}`
    );
  }
}

function extractJsonObject(content: string): string {
  const firstBrace = content.indexOf("{");
  const lastBrace = content.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    return content;
  }

  return content.slice(firstBrace, lastBrace + 1);
}
