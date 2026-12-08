import { parentPort, workerData } from "node:worker_threads";
import { loadPyodide } from "pyodide";
import { createRequire } from "node:module";
import { dirname } from "node:path";
const require = createRequire(import.meta.url);
const py = await loadPyodide({
  indexURL: dirname(require.resolve("pyodide/package.json")),
});
parentPort.postMessage({ ready: true });
parentPort.on("message", ({ code, entrypoint, args }) => {
  try {
    py.globals.set("_source", code);
    py.globals.set("_entry", entrypoint);
    py.globals.set("_args", JSON.stringify(args));
    parentPort.postMessage(JSON.parse(py.runPython(workerData.harness)));
  } catch (error) {
    parentPort.postMessage({ ok: false, error: String(error).slice(0, 1000) });
  }
});
