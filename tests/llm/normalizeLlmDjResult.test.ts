import { describe, expect, it } from "vitest";
import { normalizeLlmDjResult } from "@/lib/llm/schema";
import { createInitialStation } from "@/lib/station/createInitialStation";

const station = createInitialStation({
  location: "Shanghai",
  weather: "rainy",
  mood: "sad",
  scene: "work",
  now: new Date("2026-06-16T13:00:00+08:00")
});

describe("normalizeLlmDjResult", () => {
  it("fills missing fields with safe defaults", () => {
    const result = normalizeLlmDjResult({}, station);

    expect(result.stationName).toContain("电台");
    expect(result.currentMood).toBe("sad");
    expect(result.scene).toBe("work");
    expect(result.tempo).toBe("slow");
    expect(result.aiReply).toContain("收到");
    expect(result.keptContext).toEqual(["rainy", "Shanghai", "afternoon"]);
  });

  it("clamps energy to the 0-100 range", () => {
    expect(normalizeLlmDjResult({ energy: 140 }, station).energy).toBe(100);
    expect(normalizeLlmDjResult({ energy: -20 }, station).energy).toBe(0);
  });

  it("falls back to 4 atmosphere lines when missing or too short", () => {
    const missing = normalizeLlmDjResult({ currentMood: "happy" }, station);
    const short = normalizeLlmDjResult({ atmosphereLines: ["一行"] }, station);

    expect(missing.atmosphereLines).toHaveLength(4);
    expect(short.atmosphereLines).toHaveLength(4);
  });

  it("normalizes unsupported mood and tempo values", () => {
    const result = normalizeLlmDjResult(
      {
        currentMood: "wild",
        tempo: "blast",
        scene: "unknown"
      },
      station
    );

    expect(result.currentMood).toBe("sad");
    expect(result.tempo).toBe("slow");
    expect(result.scene).toBe("work");
  });
});
