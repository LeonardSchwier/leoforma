import axe from "axe-core";
import { expect, vi } from "vitest";

export async function expectNoAxeViolations(root: Element): Promise<void> {
  vi.useRealTimers();
  const results = await axe.run(root, {
    rules: { "color-contrast": { enabled: false } },
  });
  const summary = results.violations.map(
    (violation) =>
      `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`,
  );
  expect(summary).toEqual([]);
}
