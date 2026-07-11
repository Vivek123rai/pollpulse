import React from "react";
import { Link } from "react-router-dom";

export default function PollCard({ poll }) {
  const totalVotes = poll.options.reduce((sum, o) => sum + o.votes, 0);

  return (
    <Link
      to={`/poll/${poll._id}`}
      className="block bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md hover:border-pulse-300 transition"
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <h3 className="font-semibold text-gray-800 text-lg">{poll.question}</h3>
        {!poll.isActive && (
          <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full whitespace-nowrap">
            Closed
          </span>
        )}
      </div>
      <p className="text-sm text-gray-500">
        {poll.options.length} options · {totalVotes} votes · by {poll.createdBy?.name || "Unknown"}
      </p>
    </Link>
  );
}
