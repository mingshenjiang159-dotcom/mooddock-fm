import { describe, expect, it } from "vitest";
import { parseLlmJson } from "@/lib/llm/parseLlmJson";

describe("parseLlmJson", () => {
  it("parses plain JSON", () => {
    expect(parseLlmJson<{ ok: boolean }>('{"ok":true}')).toEqual({ ok: true });
  });

  it("parses JSON wrapped in a markdown fence", () => {
    expect(parseLlmJson<{ stationName: string }>("```json\n{\"stationName\":\"雨中庆祝电台\"}\n```")).toEqual({
      stationName: "雨中庆祝电台"
    });
  });
});
