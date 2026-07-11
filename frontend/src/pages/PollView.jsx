import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { io } from "socket.io-client";
import api, { API_URL } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import ResultsChart from "../components/ResultsChart";

export default function PollView() {
  const { id } = useParams();
  const { user } = useAuth();
  const [poll, setPoll] = useState(null);
  const [error, setError] = useState("");
  const [voting, setVoting] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);

  useEffect(() => {
    const fetchPoll = async () => {
      try {
        const { data } = await api.get(`/polls/${id}`);
        setPoll(data);
        if (user && data.voters?.includes(user._id)) setHasVoted(true);
      } catch (err) {
        setError("Poll not found");
      }
    };
    fetchPoll();

    // Real-time updates via Socket.io
    const socket = io(API_URL);
    socket.emit("joinPoll", id);
    socket.on("pollUpdated", (updatedPoll) => {
      if (updatedPoll._id === id) setPoll(updatedPoll);
    });

    return () => {
      socket.emit("leavePoll", id);
      socket.disconnect();
    };
  }, [id, user]);

  const handleVote = async (optionIndex) => {
    if (!user) {
      setError("Please login to vote");
      return;
    }
    setVoting(true);
    setError("");
    try {
      const { data } = await api.post(`/polls/${id}/vote`, { optionIndex });
      setPoll(data);
      setHasVoted(true);
    } catch (err) {
      setError(err.response?.data?.message || "Could not vote");
    } finally {
      setVoting(false);
    }
  };

  if (error && !poll) return <p className="text-center mt-16 text-red-500">{error}</p>;
  if (!poll) return <p className="text-center mt-16 text-gray-500">Loading...</p>;

  const totalVotes = poll.options.reduce((sum, o) => sum + o.votes, 0);

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h1 className="text-xl font-bold text-gray-800 mb-1">{poll.question}</h1>
        <p className="text-sm text-gray-500 mb-5">
          {totalVotes} votes · by {poll.createdBy?.name || "Unknown"}
          {!poll.isActive && <span className="ml-2 text-gray-400">(Closed)</span>}
        </p>

        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

        {!hasVoted && poll.isActive ? (
          <div className="space-y-2 mb-6">
            {poll.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => handleVote(i)}
                disabled={voting}
                className="w-full text-left border border-gray-300 hover:border-pulse-500 hover:bg-pulse-50 rounded-lg px-4 py-3 transition disabled:opacity-50"
              >
                {opt.text}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 mb-4">
            {hasVoted ? "✓ You've voted — here are the live results:" : "This poll is closed."}
          </p>
        )}

        <ResultsChart options={poll.options} />
      </div>
    </div>
  );
}
