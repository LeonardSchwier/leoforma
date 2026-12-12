import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { schedule } from "../src/components/scheduler";

describe("schedule", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("runs the callback after the delay", () => {
    const callback = vi.fn();
    schedule(callback, 100);
    vi.advanceTimersByTime(99);
    expect(callback).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("does not run the callback after cancel, and cancel twice is safe", () => {
    const callback = vi.fn();
    const cancel = schedule(callback, 100);
    cancel();
    cancel();
    vi.advanceTimersByTime(500);
    expect(callback).not.toHaveBeenCalled();
  });
});
