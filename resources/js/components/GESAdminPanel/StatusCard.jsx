import React from "react";

export default function StatusCard({ name, status, start, end }) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 w-full border border-blue-50">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Election</span>
        <span className={`inline-block px-3 py-1 rounded-full border text-xs font-bold tracking-wide ${status === 'ACTIVE' ? 'bg-green-100 text-green-700 border-green-400' : 'bg-gray-100 text-gray-600 border-gray-300'}`}>{status}</span>
      </div>
      <div className="text-lg font-bold text-blue-900 mb-1">{name}</div>
      <div className="flex items-center gap-2 text-xs text-blue-500 mb-1">
        <span>Start: {start}</span>
      </div>
      <div className="flex items-center gap-2 text-xs text-blue-500">
        <span>End: {end}</span>
      </div>
    </div>
  );
}
