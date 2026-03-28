import React from "react";
import { Bell } from "lucide-react";

export default function Header() {
  return (
    <div className="flex items-center justify-between w-full">
      <h1 className="text-3xl font-bold text-blue-900 tracking-tight">Monitoring Dashboard</h1>
      <div className="flex items-center gap-6">
        <button className="relative hover:bg-blue-50 rounded-full p-2 transition">
          <Bell size={26} className="text-blue-700" />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-blue-100 shadow-sm">
          <span className="font-bold text-blue-900 text-base">Admin</span>
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-blue-400"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
        </div>
        <span className="inline-flex items-center gap-2 text-xs text-green-700 font-bold bg-green-50 px-4 py-1.5 rounded-full border border-green-200">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> LIVE
        </span>
      </div>
    </div>
  );
}
