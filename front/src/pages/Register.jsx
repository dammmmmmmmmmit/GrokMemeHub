import { useState } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const nav = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await API.post("/auth/register", form);
    nav("/login");
  };

  return (
    <form onSubmit={handleSubmit} className="p-10 max-w-md mx-auto">
      <h1 className="text-2xl mb-4">Register</h1>

      <input className="w-full mb-3 p-2" placeholder="Username"
        onChange={(e) => setForm({ ...form, username: e.target.value })} />

      <input className="w-full mb-3 p-2" placeholder="Email"
        onChange={(e) => setForm({ ...form, email: e.target.value })} />

      <input className="w-full mb-3 p-2" placeholder="Password" type="password"
        onChange={(e) => setForm({ ...form, password: e.target.value })} />

      <button className="bg-purple-600 px-4 py-2 rounded">Register</button>
    </form>
  );
}
