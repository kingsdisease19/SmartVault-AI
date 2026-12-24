// All backend calls live here, so components never deal with URLs directly.

// Reads a JSON body, with a clear error if the server sent something else.
async function parseJson(response) {
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error("Backend did not return JSON (is the Vite proxy configured?)");
  }
  return response.json();
}

// The backend sends errors as {"error": "..."}. Show that message if present.
async function readErrorMessage(response, fallback) {
  try {
    const body = await response.json();
    if (body.error) return body.error;
  } catch {
    // The body wasn't JSON; use the fallback below.
  }
  return `${fallback} (status ${response.status})`;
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

export async function getCategories() {
  const response = await fetch("/api/categories");
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, "Could not load categories"));
  }
  return parseJson(response);
}

export async function uploadDocument({ file, name, categoryId }) {
  // FormData builds a multipart/form-data body, which is what multer expects.
  const formData = new FormData();
  formData.append("file", file);
  if (name.trim()) formData.append("name", name.trim());
  if (categoryId) formData.append("categoryId", categoryId);

  // Do NOT set a Content-Type header yourself: the browser adds it,
  // including the boundary string that separates the parts.
  const response = await fetch("/api/documents", { method: "POST", body: formData });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response, "Upload failed"));
  }
  return parseJson(response);
}
