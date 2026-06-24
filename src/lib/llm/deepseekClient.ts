import { readFile } from "node:fs/promises";
import path from "node:path";
import { parseLlmJson } from "@/lib/llm/parseLlmJson";
import { buildMoodDockUserPrompt, moodDockSystemPrompt } from "@/lib/llm/prompts";
import type { DeepSeekDjRequest, DeepSeekDjResult } from "@/lib/llm/schema";

interface LoadDeepSeekApiKeyOptions {
  cwd?: string;
  env?: NodeJS.ProcessEnv;
}

interface CallDeepSeekOptions extends LoadDeepSeekApiKeyOptions {
  fetcher?: typeof fetch;
}

interface DeepSeekChatResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

export async function loadDeepSeekApiKey(
  options: LoadDeepSeekApiKeyOptions = {}
): Promise<string | null> {
  const env = options.env ?? process.env;
  const envKey = env.DEEPSEEK_API_KEY?.trim();

  if (envKey) return envKey;

  try {
    const cwd = options.cwd ?? process.cwd();
    const fileKey = await readApiTxtKey(path.join(cwd, "api.txt"));
    if (fileKey) return fileKey;

    return readApiTxtKey(path.join(cwd, "..", "api.txt"));
  } catch {
    return null;
  }
}

async function readApiTxtKey(filePath: string): Promise<string | null> {
  try {
    const content = await readFile(filePath, "utf8");
    const line = content
      .split(/\r?\n/)
      .map((item) => item.trim())
      .find((item) => item.startsWith("deepseek_api="));

    return line?.split("=").slice(1).join("=").trim() || null;
  } catch {
    return null;
  }
}

export async function callDeepSeekDj(
  input: DeepSeekDjRequest,
  options: CallDeepSeekOptions = {}
): Promise<DeepSeekDjResult> {
  const apiKey = await loadDeepSeekApiKey(options);
  if (!apiKey) {
    throw new Error("DeepSeek API key is not configured");
  }

  const fetcher = options.fetcher ?? fetch;
  const model = options.env?.DEEPSEEK_MODEL ?? process.env.DEEPSEEK_MODEL ?? "deepseek-v4-pro";
  const response = await fetcher("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: moodDockSystemPrompt },
        { role: "user", content: buildMoodDockUserPrompt(input) }
      ],
      stream: false,
      reasoning_effort: "high",
      thinking: { type: "enabled" },
      response_format: { type: "json_object" }
    })
  });

  if (!response.ok) {
    throw new Error(`DeepSeek API request failed with status ${response.status}`);
  }

  const data = (await response.json()) as DeepSeekChatResponse;
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("DeepSeek API returned an empty message");
  }

  return parseLlmJson<DeepSeekDjResult>(content);
}
