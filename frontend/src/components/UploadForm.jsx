import { useEffect, useRef, useState } from "react";
import { getCategories, uploadDocument } from "../services/api.js";

// These checks are a convenience so people get instant feedback.
// The server repeats them, because only the server can be trusted.
const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [".pdf", ".docx", ".txt"];

export default function UploadForm({ onUploaded }) {
  const [file, setFile] = useState(null);
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [categories, setCategories] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(null); // { type: "success" | "error", text }
  const fileInputRef = useRef(null);

  // Load the dropdown options once. If this fails the form still works,
  // documents just go in as uncategorised.
  useEffect(() => {
    let cancelled = false;
    getCategories()
      .then((data) => {
        if (!cancelled) setCategories(data.categories);
      })
      .catch(() => {
        if (!cancelled) setCategories([]);
      });
    // Cleanup: if the component disappears before the answer arrives, ignore it.
    return () => {
      cancelled = true;
    };
  }, []);

  function handleFileChange(event) {
    const chosen = event.target.files[0];
    setMessage(null);

    if (!chosen) {
      setFile(null);
      return;
    }

    const lowerName = chosen.name.toLowerCase();
    if (!ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))) {
      setMessage({ type: "error", text: "Unsupported file type. Allowed: PDF, DOCX, TXT." });
      event.target.value = "";
      setFile(null);
      return;
    }
    if (chosen.size > MAX_BYTES) {
      setMessage({ type: "error", text: "File is too large. Maximum size is 10 MB." });
      event.target.value = "";
      setFile(null);
      return;
    }

    setFile(chosen);
  }

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser's default full-page form submit
    if (!file) {
      setMessage({ type: "error", text: "Choose a file first." });
      return;
    }

    setUploading(true);
    setMessage(null);
    try {
      const data = await uploadDocument({ file, name, categoryId });
      setMessage({ type: "success", text: `"${data.document.name}" uploaded.` });
      setFile(null);
      setName("");
      setCategoryId("");
      fileInputRef.current.value = "";
      onUploaded(); // tell the dashboard to reload the document list
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setUploading(false);
    }
  }

  return (
    <section className="card">
      <h2>Upload a document</h2>

      <form className="upload-form" onSubmit={handleSubmit}>
        <label className="field">
          <span>File (PDF, DOCX or TXT, up to 10 MB)</span>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={handleFileChange}
            disabled={uploading}
          />
        </label>

        <label className="field">
          <span>Name (optional)</span>
          <input
            type="text"
            value={name}
            maxLength={200}
            placeholder="Defaults to the file name"
            onChange={(event) => setName(event.target.value)}
            disabled={uploading}
          />
        </label>

        <label className="field">
          <span>Category (optional)</span>
          <select
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            disabled={uploading}
          >
            <option value="">Uncategorised</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <button className="btn-primary" type="submit" disabled={uploading || !file}>
          {uploading ? "Uploading…" : "Upload"}
        </button>
      </form>

      {message && (
        <p className={message.type === "error" ? "form-message error" : "form-message success"}>
          {message.text}
        </p>
      )}
    </section>
  );
}