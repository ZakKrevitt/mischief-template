import { mapWithConcurrency, type VideoJob } from "../src/mischief.ts";

/** Probe artifacts are shareable: only retain non-credential job fields. */
export function publicJob(job?: VideoJob) {
  if (!job) return null;
  return { id: job.id, status: job.status, status_detail: job.status_detail,
    progress: job.progress, usage: job.usage, expires_at: job.expires_at };
}

export async function runProbeCases<T, R>(cases: T[], run: (item: T) => Promise<R>): Promise<R[]> {
  const results = await mapWithConcurrency(cases, 3, run);
  return results.map((result) => {
    if (result.status === "rejected") throw result.reason;
    return result.value;
  });
}
