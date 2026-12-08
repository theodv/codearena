export type CaseResult = {
  ok: boolean;
  output?: unknown;
  error?: string;
  timedOut?: boolean;
};
export type RunResult = { results: CaseResult[] };
export type RunRequest = {
  code: string;
  entrypoint: string;
  cases: unknown[][];
  timeoutMs: number;
};
export interface CodeRunner {
  run(req: RunRequest): Promise<RunResult>;
}
export type RunnerStatus = "idle" | "loading" | "ready" | "running" | "error";
