// All backend calls live here, so components never deal with URLs directly.
export async function checkHealth() {
  // Give up after 5 seconds instead of waiting forever.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch("/api/health", { signal: controller.signal });

    if (!response.ok) {
      throw new Error(`Backend responded with status ${response.status}`);
    }

    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}