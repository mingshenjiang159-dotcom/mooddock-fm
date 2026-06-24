import { describe, expect, it } from "vitest";
import { demoTracks } from "@/lib/music/demoTracks";

describe("demoTracks atmosphere lines", () => {
  it("provides Chinese-first atmosphere lines for lyric panel display", () => {
    expect(demoTracks.length).toBeGreaterThan(0);

    for (const track of demoTracks) {
      expect(track.atmosphereLines?.length).toBeGreaterThanOrEqual(4);
      expect(track.atmosphereLines?.join("")).toMatch(/[\u4e00-\u9fff]/);
    }
  });
});
