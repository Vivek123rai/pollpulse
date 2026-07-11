import React, { useEffect, useState } from "react";
import api from "../api/axios";
import PollCard from "../components/PollCard";

export default function Dashboard() {
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPolls = async () => {
      try {
        const { data } = await api.get("/polls");
        setPolls(data);
      } catch (err) {
        setError("Could not load polls. Is the backend running?");
      } finally {
        setLoading(false);
      }
    };
    fetchPolls();
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Live Polls</h1>
        <p className="text-gray-500 text-sm">Vote and watch results update in real time.</p>
      </div>

      {loading && <p className="text-gray-500">Loading polls...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {!loading && !error && polls.length === 0 && (
        <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
          <p className="text-gray-500">No polls yet. Be the first to create one!</p>
        </div>
      )}

      <div className="space-y-3">
        {polls.map((poll) => (
          <PollCard key={poll._id} poll={poll} />
        ))}
      </div>
    </div>
  );
}
