// All backend calls live here, so components never deal with URLs directly.
export async function checkHealth() {
  // Give up after 5 seconds instead of waiting forever.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch("/api/health", { signal: controller.signal });

    // 503 is a valid health report: the API is up but a dependency is down.
    // Any other non-2xx status means something is wrong with the API itself.
    if (!response.ok && response.status !== 503) {
      throw new Error(`Backend responded with status ${response.status}`);
    }

    // A healthy API answers with JSON. HTML here usually means the Vite proxy isn't forwarding /api.
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      throw new Error("Backend did not return JSON (is the Vite proxy configured?)");
    }

    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}