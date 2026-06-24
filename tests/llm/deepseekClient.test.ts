import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadDeepSeekApiKey } from "@/lib/llm/deepseekClient";

describe("loadDeepSeekApiKey", () => {
  it("parses deepseek_api from api.txt", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "mooddock-api-"));

    try {
      await writeFile(path.join(dir, "api.txt"), "deepseek_api=test-key-123\n", "utf8");

      await expect(
        loadDeepSeekApiKey({ cwd: dir, env: { DEEPSEEK_API_KEY: "" } })
      ).resolves.toBe("test-key-123");
    } finally {
      await rm(dir, { force: true, recursive: true });
    }
  });

  it("falls back to parent api.txt when project root api.txt is absent", async () => {
    const parentDir = await mkdtemp(path.join(tmpdir(), "mooddock-api-parent-"));
    const projectDir = path.join(parentDir, "mooddock-fm");

    try {
      await writeFile(path.join(parentDir, "api.txt"), "deepseek_api=parent-key-456\n", "utf8");
      await mkdir(projectDir);

      await expect(
        loadDeepSeekApiKey({ cwd: projectDir, env: { DEEPSEEK_API_KEY: "" } })
      ).resolves.toBe("parent-key-456");
    } finally {
      await rm(parentDir, { force: true, recursive: true });
    }
  });
});
