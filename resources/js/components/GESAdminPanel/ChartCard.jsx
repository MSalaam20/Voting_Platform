import React from "react";

export default function ChartCard({ title, children }) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 w-full border border-blue-50">
      <div className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">{title}</div>
      {children}
    </div>
  );
}
