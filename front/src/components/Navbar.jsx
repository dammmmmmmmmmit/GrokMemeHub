import { Link } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);

  return (
    <nav className="bg-gray-800 px-4 py-3 flex justify-between">
      <Link to="/" className="text-xl font-bold text-purple-400">
        GrokMemeHub
      </Link>

      <div className="flex gap-4 items-center">
        <Link to="/">Home</Link>
        <Link to="/search">Search</Link>

        {user && <Link to="/upload">Upload</Link>}

        {user ? (
          <>
            <Link to="/mymemes">My Memes</Link>
            <button className="text-red-400" onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="text-purple-400">
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
