import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/dj/route";
import { createInitialStation } from "@/lib/station/createInitialStation";

const originalCwd = process.cwd();
const originalKey = process.env.DEEPSEEK_API_KEY;

describe("/api/dj", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    process.chdir(originalCwd);
    if (originalKey === undefined) {
      delete process.env.DEEPSEEK_API_KEY;
    } else {
      process.env.DEEPSEEK_API_KEY = originalKey;
    }
  });

  it("falls back when no DeepSeek key is configured", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "mooddock-route-"));

    try {
      process.chdir(dir);
      delete process.env.DEEPSEEK_API_KEY;
      vi.spyOn(console, "error").mockImplementation(() => undefined);

      const stationState = createInitialStation({
        location: "Shanghai",
        weather: "rainy",
        mood: "sad",
        scene: "work",
        now: new Date("2026-06-16T13:00:00+08:00")
      });
      const response = await POST(
        new Request("http://localhost/api/dj", {
          method: "POST",
          body: JSON.stringify({
            userMessage: "我刚刚收到 offer 了，开心一点但不要太吵",
            stationState
          })
        })
      );
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.provider).toBe("local");
      expect(data.stationState.currentMood).toBe("happy");
      expect(data.aiReply).toContain("本地规则");
    } finally {
      await rm(dir, { force: true, recursive: true });
    }
  });
});
