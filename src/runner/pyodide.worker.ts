import { loadPyodide } from "pyodide";
import { executePython } from "./python";
const runtime = loadPyodide({
  indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/",
  stdout: () => {},
  stderr: () => {},
});
runtime
  .then(() => self.postMessage({ type: "ready" }))
  .catch((error) =>
    self.postMessage({ type: "fatal", error: String(error).slice(0, 1000) }),
  );
self.onmessage = async (
  event: MessageEvent<{ code: string; entrypoint: string; args: unknown[] }>,
) => {
  try {
    const py = await runtime;
    py.globals.set("_source", event.data.code);
    py.globals.set("_entry", event.data.entrypoint);
    py.globals.set("_args", JSON.stringify(event.data.args));
    const result = JSON.parse(py.runPython(executePython) as string) as unknown;
    self.postMessage({ type: "result", result });
  } catch (error) {
    self.postMessage({
      type: "result",
      result: { ok: false, error: String(error).slice(0, 1000) },
    });
  }
};
