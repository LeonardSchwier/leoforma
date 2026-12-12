import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

it("runs test files one after another, because build.test rebuilds dist while other files read it", () => {
  const config = readFileSync(join(__dirname, "../vitest.config.ts"), "utf8");
  expect(config).toContain("fileParallelism: false");
});
