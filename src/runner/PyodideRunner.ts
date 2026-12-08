import type {
  CaseResult,
  CodeRunner,
  RunRequest,
  RunResult,
  RunnerStatus,
} from "./types";
export class PyodideRunner implements CodeRunner {
  private worker?: Worker;
  private ready?: Promise<void>;
  private pending?: {
    resolve: (r: CaseResult) => void;
    timer: ReturnType<typeof setTimeout>;
  };
  private busy = false;
  private disposed = false;
  private cancelLoading?: () => void;
  constructor(private status: (status: RunnerStatus) => void = () => {}) {}
  private reset() {
    this.worker?.terminate();
    this.worker = undefined;
    this.ready = undefined;
  }
  private init(): Promise<void> {
    if (this.ready) return this.ready;
    this.status("loading");
    const worker = new Worker(new URL("./pyodide.worker.ts", import.meta.url), {
      type: "module",
    });
    this.worker = worker;
    this.ready = new Promise<void>((resolve, reject) => {
      const timer = setTimeout(
        () =>
          fail("Python download timed out. Check your connection and retry."),
        60000,
      );
      const fail = (message: string) => {
        clearTimeout(timer);
        if (this.pending) {
          clearTimeout(this.pending.timer);
          this.pending.resolve({ ok: false, error: message });
          this.pending = undefined;
        }
        this.reset();
        this.status("error");
        reject(new Error(message));
      };
      this.cancelLoading = () => {
        clearTimeout(timer);
        reject(new Error("Run cancelled"));
      };
      worker.onerror = () => fail("Python worker failed. Please retry.");
      worker.onmessage = (event: MessageEvent) => {
        if (event.data.type === "ready") {
          clearTimeout(timer);
          this.cancelLoading = undefined;
          this.status("ready");
          resolve();
        }
        if (event.data.type === "fatal") fail(event.data.error);
        if (event.data.type === "result" && this.pending) {
          clearTimeout(this.pending.timer);
          const { resolve: done } = this.pending;
          this.pending = undefined;
          done(event.data.result as CaseResult);
        }
      };
    });
    return this.ready;
  }
  async run(req: RunRequest): Promise<RunResult> {
    if (this.disposed) throw new Error("Runner disposed");
    if (this.busy) throw new Error("A run is already in progress");
    this.busy = true;
    const results: CaseResult[] = [];
    try {
      for (const args of req.cases) {
        if (this.disposed) throw new Error("Run cancelled");
        await this.init();
        if (this.disposed) throw new Error("Run cancelled");
        this.status("running");
        results.push(
          await new Promise<CaseResult>((resolve) => {
            this.pending = {
              resolve,
              timer: setTimeout(
                () => {
                  this.pending = undefined;
                  this.reset();
                  this.status("idle");
                  resolve({
                    ok: false,
                    error: "Execution exceeded the per-case time limit",
                    timedOut: true,
                  });
                },
                req.timeoutMs > 0 ? req.timeoutMs : 2000,
              ),
            };
            this.worker!.postMessage({
              code: req.code,
              entrypoint: req.entrypoint,
              args,
            });
          }),
        );
      }
      this.status(this.worker ? "ready" : "idle");
      return { results };
    } finally {
      this.busy = false;
    }
  }
  dispose() {
    this.disposed = true;
    this.cancelLoading?.();
    this.cancelLoading = undefined;
    if (this.pending) {
      clearTimeout(this.pending.timer);
      this.pending.resolve({ ok: false, error: "Run cancelled" });
      this.pending = undefined;
    }
    this.reset();
  }
}
