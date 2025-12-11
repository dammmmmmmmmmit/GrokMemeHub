import { useEffect, useState } from "react";
import API from "../api";
import MemeCard from "../components/MemeCard";

export default function Home() {
  const [memes, setMemes] = useState([]);

  useEffect(() => {
    API.get("/memes").then(res => setMemes(res.data));
  }, []);

  return (
    <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
      {memes.map(m => (
        <MemeCard key={m.id} meme={m} onReact={() => alert("Reaction clicked")} />
      ))}
    </div>
  );
}
