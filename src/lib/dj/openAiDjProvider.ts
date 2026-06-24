import type { DjTextProvider } from "@/lib/dj/types";

export const openAiDjProvider: DjTextProvider = {
  async generateOpening() {
    throw new Error("OpenAI DJ provider is a V0 extension point and is not enabled by default.");
  },
  async generateTransition() {
    throw new Error("OpenAI DJ provider is a V0 extension point and is not enabled by default.");
  }
};
