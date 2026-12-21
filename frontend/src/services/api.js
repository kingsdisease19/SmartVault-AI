// All backend calls live here, so components never deal with URLs directly.

// Reads a JSON body, with a clear error if the server sent something else.
async function parseJson(response) {
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error("Backend did not return JSON (is the Vite proxy configured?)");
  }
  return response.json();
}

export async function checkHealth() {
  // Give up after 5 seconds instead of waiting forever.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch("/api/health", { signal: controller.signal });

    // 503 is a valid health report: the API is up but a dependency is down.
    if (!response.ok && response.status !== 503) {
      throw new Error(`Backend responded with status ${response.status}`);
    }

    return await parseJson(response);
  } finally {
    clearTimeout(timer);
  }
}

export async function getDocuments() {
  const response = await fetch("/api/documents");

  if (!response.ok) {
    throw new Error(`Could not load documents (status ${response.status})`);
  }

  return parseJson(response);
}
