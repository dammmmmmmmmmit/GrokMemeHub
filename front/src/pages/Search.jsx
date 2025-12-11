import { useState } from "react";
import API from "../api";
import MemeCard from "../components/MemeCard";

export default function Search() {
  const [query, setQuery] = useState("");
  const [memes, setMemes] = useState([]);

  const searchMemes = async (e) => {
    e.preventDefault();

    try {
      // 1️⃣ Fetch your backend memes
      const localRes = await API.get(`/memes?q=${query}`);

      // 2️⃣ Generate external image memes from Unsplash Source API
      const externalMemes = Array.from({ length: 12 }).map((_, i) => ({
        id: `unsplash-${i}-${query}`,
        title: `Unsplash Meme ${i + 1}`,
        caption: "External Image",
        category: "Internet",
        image_url: `https://source.unsplash.com/600x600/?${query},funny,meme`,
        reactions_count: 0,
        external: true,
      }));

      // 3️⃣ Combine both lists
      const combined = [...localRes.data, ...externalMemes];

      setMemes(combined);
    } catch (err) {
      console.error("Search error:", err);
    }
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <form onSubmit={searchMemes} className="flex flex-col gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="p-2 rounded bg-white text-black"
          placeholder="Search memes..."
        />

        <button
          type="submit"
          className="bg-purple-600 px-4 py-2 rounded w-32 text-center"
        >
          Search
        </button>
      </form>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        {memes.map((meme) => (
          <MemeCard key={meme.id} meme={meme} />
        ))}
      </div>
    </div>
  );
}
