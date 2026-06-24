import { describe, expect, it } from "vitest";
import { createInitialStation } from "@/lib/station/createInitialStation";
import { transitionMood } from "@/lib/station/transitionMood";

describe("transitionMood", () => {
  it("turns rainy sad work into rainy but uplifting celebration after offer feedback", () => {
    const station = createInitialStation({
      location: "Shanghai",
      weather: "rainy",
      mood: "sad",
      scene: "work",
      now: new Date("2026-06-15T09:30:00")
    });

    const next = transitionMood(
      station,
      "I just got an offer! Make it happier but keep the rainy vibe."
    );

    expect(next.weather).toBe("rainy");
    expect(next.currentMood).toBe("happy");
    expect(next.scene).toBe("celebration");
    expect(next.energy).toBeGreaterThan(station.energy);
    expect(next.vibe).toMatch(/雨|轻快|开心/);
    expect(next.lastUserFeedback).toContain("offer");
  });

  it("parses mixed English intent without making rainy happy feedback too loud", () => {
    const station = createInitialStation({
      location: "Shanghai",
      weather: "rainy",
      mood: "sad",
      scene: "work",
      now: new Date("2026-06-15T22:30:00")
    });

    const next = transitionMood(
      station,
      "keep the rainy vibe, but make it happier and not too loud"
    );

    expect(next.weather).toBe("rainy");
    expect(next.currentMood).toBe("happy");
    expect(next.scene).toBe("celebration");
    expect(next.energy).toBeLessThanOrEqual(0.58);
    expect(next.tempo).toBe("medium");
    expect(next.vibe).toMatch(/雨|轻快|开心/);
    expect(next.vibe).toMatch(/不要太吵|不吵/);
    expect(next.transitionReason?.event).toBe("good news");
    expect(next.transitionReason?.constraint).toBe("not too loud");
    expect(next.transitionReason?.summary).toMatch(/情绪|开心|不要太吵/);
    expect(next.transitionReason?.preservedContext).toContain("rainy");
    expect(next.transitionReason?.preservedContext).toContain("Shanghai");
  });

  it("supports Chinese offer feedback with soft energy constraints", () => {
    const station = createInitialStation({
      location: "Shanghai",
      weather: "rainy",
      mood: "sad",
      scene: "work",
      now: new Date("2026-06-15T22:30:00")
    });

    const next = transitionMood(
      station,
      "我刚刚收到 offer 了，想听开心一点但不要太吵的歌，保留下雨感"
    );

    expect(next.currentMood).toBe("happy");
    expect(next.scene).toBe("celebration");
    expect(next.energy).toBeLessThanOrEqual(0.58);
    expect(next.tempo).toBe("medium");
    expect(next.vibe).toMatch(/雨|轻快|开心/);
    expect(next.vibe).toMatch(/不要太吵|不吵/);
    expect(next.transitionReason?.event).toBe("offer");
    expect(next.transitionReason?.constraint).toBe("not too loud");
    expect(next.transitionReason?.summary).toMatch(/offer|开心|不要太吵/);
  });

  it("can combine Chinese focus and deadline keywords while preserving weather context", () => {
    const station = createInitialStation({
      location: "Shanghai",
      weather: "rainy",
      mood: "sad",
      scene: "work",
      now: new Date("2026-06-15T22:30:00")
    });

    const next = transitionMood(station, "我需要专注学习，赶 ddl，但保留下雨感");

    expect(next.currentMood).toBe("focused");
    expect(next.scene).toBe("study");
    expect(next.energy).toBe(0.5);
    expect(next.tempo).toBe("medium");
    expect(next.transitionReason?.event).toBe("deadline");
    expect(next.transitionReason?.scene).toBe("study");
    expect(next.transitionReason?.preservedContext).toEqual(
      expect.arrayContaining(["rainy", "Shanghai", "night"])
    );
  });
});
