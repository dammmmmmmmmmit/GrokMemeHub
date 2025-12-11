import { useState } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";

export default function Upload() {
  const nav = useNavigate();
  const [form, setForm] = useState({
    title: "",
    caption: "",
    category: "AI",
  });
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) return setError("Please select an image.");
    if (form.caption.length > 140)
      return setError("Caption must be less than 140 characters.");

    const data = new FormData();
    data.append("title", form.title);
    data.append("caption", form.caption);
    data.append("category", form.category);
    data.append("image", file);

    try {
      await API.post("/memes", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      nav("/");
    } catch (err) {
      console.error(err);
      setError("Upload failed. Try again.");
    }
  };

  return (
    <div className="max-w-lg mx-auto p-6">
      <h1 className="text-2xl mb-6 font-bold">Upload Meme</h1>

      {error && <p className="text-red-400 mb-3">{error}</p>}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          className="p-2 rounded bg-gray-800"
          placeholder="Title"
          required
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />

        <textarea
          className="p-2 rounded bg-gray-800"
          placeholder="Caption (max 140 chars)"
          maxLength={140}
          required
          onChange={(e) => setForm({ ...form, caption: e.target.value })}
        />

        <select
          className="p-2 rounded bg-gray-800"
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        >
          <option>AI</option>
          <option>Grok</option>
          <option>xAI</option>
          <option>Futuristic</option>
        </select>

        <input
          type="file"
          accept="image/*"
          required
          onChange={(e) => setFile(e.target.files[0])}
          className="text-gray-200"
        />

        <button
          type="submit"
          className="px-4 py-2 bg-purple-600 rounded hover:bg-purple-700"
        >
          Upload Meme
        </button>
      </form>
    </div>
  );
}
