import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { schedule } from "../src/components/scheduler";

describe("schedule", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("runs the callback once after the delay", () => {
    const callback = vi.fn();
    schedule(callback, 100);
    vi.advanceTimersByTime(99);
    expect(callback).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(callback).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1000);
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("does not run the callback once cancelled, and cancelling twice is harmless", () => {
    const callback = vi.fn();
    const cancel = schedule(callback, 100);
    cancel();
    cancel();
    vi.advanceTimersByTime(1000);
    expect(callback).not.toHaveBeenCalled();
  });

  it("cancelling after the run does nothing", () => {
    const callback = vi.fn();
    const cancel = schedule(callback, 10);
    vi.advanceTimersByTime(10);
    expect(() => cancel()).not.toThrow();
    expect(callback).toHaveBeenCalledTimes(1);
  });
});
