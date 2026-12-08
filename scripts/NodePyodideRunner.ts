import { Worker } from "node:worker_threads";
import { executePython } from "../src/runner/python";
import type { CaseResult, CodeRunner } from "../src/runner/types";
// The validator uses a separate thread so even an infinite loop is bounded.
export class NodePyodideRunner implements CodeRunner {
  private worker?: Worker;
  private async ready() {
    if (this.worker) return this.worker;
    const worker = new Worker(
      new URL("./node-pyodide.worker.mjs", import.meta.url),
      { workerData: { harness: executePython } },
    );
    this.worker = worker;
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        void worker.terminate();
        this.worker = undefined;
        reject(new Error("Pyodide load timed out"));
      }, 60000);
      worker.once("message", () => {
        clearTimeout(timer);
        resolve();
      });
      worker.once("error", (error) => {
        clearTimeout(timer);
        this.worker = undefined;
        reject(error);
      });
    });
    return worker;
  }
  async run(req: Parameters<CodeRunner["run"]>[0]) {
    const results: CaseResult[] = [];
    for (const args of req.cases) {
      const worker = await this.ready();
      results.push(
        await new Promise<CaseResult>((resolve) => {
          const finish = (result: CaseResult) => {
            clearTimeout(timer);
            worker.off("message", onMessage);
            worker.off("error", onError);
            resolve(result);
          };
          const onMessage = (result: CaseResult) => finish(result);
          const onError = (error: Error) => {
            this.worker = undefined;
            void worker.terminate();
            finish({ ok: false, error: error.message });
          };
          const timer = setTimeout(() => {
            this.worker = undefined;
            void worker.terminate();
            finish({ ok: false, timedOut: true, error: "Case timed out" });
          }, req.timeoutMs);
          worker.once("message", onMessage);
          worker.once("error", onError);
          worker.postMessage({
            code: req.code,
            entrypoint: req.entrypoint,
            args,
          });
        }),
      );
    }
    return { results };
  }
  async dispose() {
    const worker = this.worker;
    this.worker = undefined;
    if (worker) await worker.terminate();
  }
}
