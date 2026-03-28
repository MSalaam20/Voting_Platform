import React from "react";

export default function ElectionList() {
  // Placeholder for election data
  return (
    <div className="flex flex-col gap-2">
      <div className="bg-blue-50 border border-blue-200 rounded p-3">
        <div className="font-semibold text-blue-800">Presidential Election 2026</div>
        <div className="text-xs text-gray-600">Status: Ongoing | Eligible</div>
        <button className="mt-2 bg-blue-700 text-white px-3 py-1 rounded hover:bg-blue-800 transition">View Details</button>
      </div>
      <div className="bg-gray-50 border border-gray-200 rounded p-3">
        <div className="font-semibold text-gray-800">Local Council Election</div>
        <div className="text-xs text-gray-600">Status: Upcoming | Not Eligible</div>
        <button className="mt-2 bg-gray-400 text-white px-3 py-1 rounded cursor-not-allowed" disabled>Not Eligible</button>
      </div>
    </div>
  );
}
