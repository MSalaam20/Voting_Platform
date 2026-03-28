import React from "react";

export default function BallotStatus() {
  // Placeholder for ballot status
  return (
    <div className="flex flex-col gap-2">
      <div className="bg-green-50 border border-green-200 rounded p-3">
        <div className="font-semibold text-green-800">Your ballot for Presidential Election 2026 has been received and counted.</div>
        <div className="text-xs text-gray-600">Timestamp: 2026-03-22 10:45 AM</div>
      </div>
      <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
        <div className="font-semibold text-yellow-800">No ballot submitted for Local Council Election.</div>
      </div>
    </div>
  );
}
