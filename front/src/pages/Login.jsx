import { useState, useContext } from "react";
import API from "../api";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useContext(AuthContext);
  const nav = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await API.post("/auth/login", { email, password });
    login(res.data);
    nav("/");
  };

  return (
    <form onSubmit={handleSubmit} className="p-10 max-w-md mx-auto">
      <h1 className="text-2xl mb-4">Login</h1>

      <input className="w-full mb-3 p-2" placeholder="Email"
        onChange={(e) => setEmail(e.target.value)} />

      <input className="w-full mb-3 p-2" placeholder="Password" type="password"
        onChange={(e) => setPassword(e.target.value)} />

      <button className="bg-purple-600 px-4 py-2 rounded">Login</button>
    </form>
  );
}
