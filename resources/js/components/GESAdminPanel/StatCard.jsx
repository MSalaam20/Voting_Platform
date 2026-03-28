import React from "react";
import { BarChart2, Users, UserCheck, PercentCircle } from "lucide-react";

export default function StatCard({ icon, label, value, sublabel, accent }) {
  return (
    <div className="flex flex-col justify-between bg-white rounded-2xl shadow-md px-7 py-6 min-w-55 min-h-30 border border-blue-50 transition hover:shadow-lg">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">{label}</span>
        <span className="text-blue-400">{icon}</span>
      </div>
      <div className="text-2xl font-extrabold text-blue-900 mb-0.5">{value}</div>
      {description && <div className="text-xs text-gray-400 font-medium">{description}</div>}
      {sublabel && <div className="text-xs text-gray-400 font-medium">{sublabel}</div>}
    </div>
  );
}
