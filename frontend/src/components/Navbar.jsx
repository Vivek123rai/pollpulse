import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">📊</span>
          <span className="text-xl font-bold text-pulse-700">PollPulse</span>
        </Link>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link
                to="/create"
                className="text-sm font-medium text-pulse-600 hover:text-pulse-700"
              >
                + New Poll
              </Link>
              <span className="text-sm text-gray-500 hidden sm:inline">Hi, {user.name}</span>
              <button
                onClick={handleLogout}
                className="text-sm font-medium bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-pulse-600">
                Login
              </Link>
              <Link
                to="/register"
                className="text-sm font-medium bg-pulse-600 hover:bg-pulse-700 text-white px-3 py-1.5 rounded-lg transition"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
