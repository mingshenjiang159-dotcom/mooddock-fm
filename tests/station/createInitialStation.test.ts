import { describe, expect, it } from "vitest";
import { createInitialStation } from "@/lib/station/createInitialStation";

describe("createInitialStation", () => {
  it("creates a calm rainy work station for the signature demo setup", () => {
    const station = createInitialStation({
      location: "Shanghai",
      weather: "rainy",
      mood: "sad",
      scene: "work",
      now: new Date("2026-06-15T09:30:00")
    });

    expect(station.location).toBe("Shanghai");
    expect(station.weather).toBe("rainy");
    expect(station.baseMood).toBe("sad");
    expect(station.currentMood).toBe("sad");
    expect(station.scene).toBe("work");
    expect(station.timeOfDay).toBe("morning");
    expect(station.stationName).toMatch(/雨|轻柔/);
    expect(station.vibe).toMatch(/雨|低落|轻柔/);
  });
});
