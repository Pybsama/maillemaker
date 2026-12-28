// Lightweight cookieless visit ping for the insights-tracker Worker.
// Failures are ignored so analytics never affects the app. Localhost is skipped.
const VISIT_URL = "https://insights-tracker.unlikelyarchive.workers.dev/v1/maillemaker/visit";

function isLocalHost(): boolean {
  const host = location.hostname;
  return host === "localhost" || host === "127.0.0.1" || location.protocol === "file:";
}

function postVisit(body: Record<string, unknown>): void {
  try {
    if (isLocalHost()) return;
    void fetch(VISIT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
      credentials: "omit",
      mode: "cors",
    }).catch(() => {
      // ignore network, CORS, or Worker errors
    });
  } catch {
    // ignore
  }
}

let visitSent = false;

/** Count this page load once. Safe to call from every Maillemaker page. */
export function trackVisit(): void {
  if (visitSent) return;
  visitSent = true;
  postVisit({
    path: location.pathname + location.search,
    title: document.title,
    referrer: document.referrer || undefined,
  });
}

/** Keep existing event call sites working. Page visits are recorded by trackVisit(). */
export function trackEvent(_path: string, _title?: string): void {
  // The insights-tracker endpoint records visits, so in-app events are ignored.
}

const sentThisVisit = new Set<string>();

/** Count something at most once per page load, e.g. "started a design" rather than every brush stroke. */
export function trackEventOnce(path: string, title?: string): void {
  if (sentThisVisit.has(path)) return;
  sentThisVisit.add(path);
  trackEvent(path, title);
}

/** The first ring painted (brush, fill, replace or keyboard) in this visit. */
export function trackStartedDesign(): void {
  trackEventOnce("design/started", "Started a design (first ring painted)");
}
