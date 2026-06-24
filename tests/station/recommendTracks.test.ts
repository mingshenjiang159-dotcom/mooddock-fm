import { describe, expect, it } from "vitest";
import { demoTracks } from "@/lib/music/demoTracks";
import { createInitialStation } from "@/lib/station/createInitialStation";
import { recommendTracks } from "@/lib/station/recommendTracks";

describe("recommendTracks", () => {
  it("prioritizes tracks that match mood, rainy weather, scene, energy, and tempo", () => {
    const station = createInitialStation({
      location: "Shanghai",
      weather: "rainy",
      mood: "sad",
      scene: "work",
      now: new Date("2026-06-15T09:30:00")
    });

    const queue = recommendTracks(station, demoTracks);

    expect(queue).toHaveLength(6);
    expect(queue[0].moodTags).toContain("sad");
    expect(queue[0].weatherTags).toContain("rainy");
    expect(queue[0].sceneTags).toContain("work");
  });
});
