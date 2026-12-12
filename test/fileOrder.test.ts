import { expect, it } from "vitest";
import config from "../vitest.config";

it("runs test files one after another, because build.test rebuilds dist while other files read it", () => {
  expect(config.test?.fileParallelism).toBe(false);
});
