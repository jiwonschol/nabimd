/**
 * Tells the worker a run of five started or finished, so it can add one to
 * that day's total (`worker/usage.ts`). Sends only the event name: no id,
 * progress or text. Fire and forget: a lost count never reaches the learner.
 */
export type ReportedUsage = "run_start" | "run_complete"

export function reportUsage(event: ReportedUsage) {
  try {
    void fetch(`${import.meta.env.BASE_URL}api/event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ event }),
      // The finish is reported as the summary opens; keepalive lets the
      // request outlive a learner who closes the tab right then.
      keepalive: true,
    }).catch(() => {})
  } catch {
    // No fetch (old browser, test environment): nothing to count.
  }
}
