import API from "../api";
import { useState } from "react";

export default function MemeCard({ meme }) {
  const [count, setCount] = useState(meme.reactions_count || 0);

  const react = async (type) => {
    try {
      await API.post(`/memes/${meme.id}/reactions`, {
        reaction_type: type,
      });
      setCount(count + 1);
    } catch (err) {
      console.error(err);
    }
  };

  const removeReaction = async () => {
    try {
      await API.delete(`/memes/${meme.id}/reactions`);
      setCount(count - 1);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-gray-800 p-4 rounded-lg shadow-lg">
      <img
  src={
    meme.image_url.startsWith("http")
      ? meme.image_url
      : `http://localhost:5000${meme.image_url}`
  }
  className="rounded mb-3"
/>

      <h2 className="text-xl font-bold">{meme.title}</h2>

      <p className="text-gray-300">{meme.caption}</p>
      <p className="text-purple-400 text-sm">{meme.category}</p>

      <div className="flex gap-3 mt-4 flex-wrap">
        <button
          className="px-3 py-1 bg-yellow-600 rounded"
          onClick={() => react("laugh")}
        >
          😂 Laugh
        </button>

        <button
          className="px-3 py-1 bg-blue-600 rounded"
          onClick={() => react("robot")}
        >
          🤖 Robot
        </button>

        <button
          className="px-3 py-1 bg-green-600 rounded"
          onClick={() => react("think")}
        >
          🤔 Think
        </button>

        <button
          className="px-3 py-1 bg-red-600 rounded"
          onClick={removeReaction}
        >
          ❌ Remove
        </button>
      </div>

      <p className="mt-3 text-gray-400">Reactions: {count}</p>
    </div>
  );
}
