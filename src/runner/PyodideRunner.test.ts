import { it, expect, vi, afterEach } from "vitest";
import { PyodideRunner } from "./PyodideRunner";
class FakeWorker {
  static instances: FakeWorker[] = [];
  onmessage?: (e: { data: unknown }) => void;
  onerror?: () => void;
  terminated = false;
  constructor() {
    FakeWorker.instances.push(this);
    queueMicrotask(() => this.onmessage?.({ data: { type: "ready" } }));
  }
  postMessage(data: { code: string }) {
    if (data.code !== "loop")
      queueMicrotask(() =>
        this.onmessage?.({
          data: { type: "result", result: { ok: true, output: 3 } },
        }),
      );
  }
  terminate() {
    this.terminated = true;
  }
}
afterEach(() => {
  vi.unstubAllGlobals();
  FakeWorker.instances = [];
});
it("reuses the worker for normal cases", async () => {
  vi.stubGlobal("Worker", FakeWorker);
  const r = new PyodideRunner();
  expect(
    (
      await r.run({
        code: "ok",
        entrypoint: "solve",
        cases: [[], []],
        timeoutMs: 100,
      })
    ).results,
  ).toHaveLength(2);
  expect(FakeWorker.instances).toHaveLength(1);
  r.dispose();
});
it("terminates a timed-out worker and recreates it for the next case", async () => {
  vi.stubGlobal("Worker", FakeWorker);
  const r = new PyodideRunner();
  const result = await r.run({
    code: "loop",
    entrypoint: "solve",
    cases: [[], []],
    timeoutMs: 5,
  });
  expect(result.results.every((x) => x.timedOut)).toBe(true);
  expect(FakeWorker.instances).toHaveLength(2);
  expect(FakeWorker.instances.every((w) => w.terminated)).toBe(true);
  r.dispose();
});
it("reports load errors and allows retry", async () => {
  vi.stubGlobal("Worker", FakeWorker);
  const r = new PyodideRunner();
  const promise = r.run({
    code: "ok",
    entrypoint: "solve",
    cases: [[]],
    timeoutMs: 10,
  });
  FakeWorker.instances[0].onerror?.();
  await expect(promise).rejects.toThrow("worker failed");
  expect(
    (
      await r.run({
        code: "ok",
        entrypoint: "solve",
        cases: [[]],
        timeoutMs: 10,
      })
    ).results[0].ok,
  ).toBe(true);
  r.dispose();
});

it("does not recreate workers after leaving a running puzzle", async () => {
  vi.stubGlobal("Worker", FakeWorker);
  const runner = new PyodideRunner();
  const running = runner.run({
    code: "loop",
    entrypoint: "solve",
    cases: [[], []],
    timeoutMs: 1000,
  });
  const cancelled = expect(running).rejects.toThrow("Run cancelled");
  await new Promise((resolve) => setTimeout(resolve, 0));
  runner.dispose();
  await cancelled;
  expect(FakeWorker.instances).toHaveLength(1);
  expect(FakeWorker.instances[0].terminated).toBe(true);
});
