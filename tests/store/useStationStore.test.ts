import { afterEach, describe, expect, it, vi } from "vitest";
import { useStationStore } from "@/store/useStationStore";
import { createInitialStation } from "@/lib/station/createInitialStation";
import { demoTracks } from "@/lib/music/demoTracks";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useStationStore dock mode", () => {
  it("defaults to compact mode and can expand or collapse", () => {
    useStationStore.setState({ dockMode: "compact" });

    expect(useStationStore.getState().dockMode).toBe("compact");

    useStationStore.getState().expandDock();
    expect(useStationStore.getState().dockMode).toBe("expanded");

    useStationStore.getState().collapseDock();
    expect(useStationStore.getState().dockMode).toBe("compact");
  });
});

describe("useStationStore chat tuning", () => {
  it("updates chat log after a DJ API transition", async () => {
    const station = createInitialStation({
      location: "Shanghai",
      weather: "rainy",
      mood: "sad",
      scene: "work",
      now: new Date("2026-06-16T13:00:00+08:00")
    });
    const currentTrack = demoTracks[0];

    useStationStore.setState({
      station,
      queue: [currentTrack],
      currentTrack,
      chatLog: [],
      isTuning: false,
      aiMode: "local"
    });

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          provider: "deepseek",
          stationState: {
            ...station,
            currentMood: "happy",
            stationName: "雨中庆祝电台",
            vibe: "雨天但轻快，不要太吵"
          },
          queue: [currentTrack],
          currentTrack,
          djMessage: "上海的雨还在，但你的心情变亮了。",
          aiReply: "收到，我会保留下雨感，把能量稍微调亮。"
        })
      }))
    );

    await useStationStore.getState().sendFeedback("我刚刚收到 offer 了，开心一点但不要太吵");

    const state = useStationStore.getState();
    expect(state.aiMode).toBe("deepseek");
    expect(state.station.currentMood).toBe("happy");
    expect(state.chatLog).toEqual([
      { role: "user", message: "我刚刚收到 offer 了，开心一点但不要太吵" },
      { role: "dj", message: "收到，我会保留下雨感，把能量稍微调亮。" }
    ]);
    expect(state.isTuning).toBe(false);
  });

  it("falls back locally when the DJ API request fails", async () => {
    const station = createInitialStation({
      location: "Shanghai",
      weather: "rainy",
      mood: "sad",
      scene: "work",
      now: new Date("2026-06-16T13:00:00+08:00")
    });
    const currentTrack = demoTracks[0];

    useStationStore.setState({
      station,
      queue: [currentTrack],
      currentTrack,
      chatLog: [],
      isTuning: false,
      aiMode: "deepseek"
    });
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, status: 500 })));

    await useStationStore.getState().sendFeedback("我刚刚收到 offer 了，开心一点但不要太吵");

    const state = useStationStore.getState();
    expect(state.aiMode).toBe("local");
    expect(state.station.currentMood).toBe("happy");
    expect(state.chatLog.at(-1)?.message).toContain("本地规则");
    expect(state.isTuning).toBe(false);
  });
});
