import React from "react";
import { Users, UserCheck, Key, CheckCircle, BarChart2, FileText, UploadCloud, Menu } from "lucide-react";

const navSections = [
  {
    label: "VOTER MANAGEMENT",
    items: [
      { key: "registry", icon: <Users size={18} />, label: "Voter Registry", active: true },
      { key: "accreditation", icon: <UserCheck size={18} />, label: "Accreditation" },
    ],
  },
  {
    label: "VOTING OPERATIONS",
    items: [
      { key: "authorization", icon: <Key size={18} />, label: "Voting Authorization" },
      { key: "execution", icon: <CheckCircle size={18} />, label: "Voting Execution" },
    ],
  },
  {
    label: "MONITORING & RESULTS",
    items: [
      { key: "monitoring", icon: <BarChart2 size={18} />, label: "Monitoring Dashboard", active: true },
      { key: "verification", icon: <FileText size={18} />, label: "Result Verification" },
      { key: "publication", icon: <UploadCloud size={18} />, label: "Publication Control" },
    ],
  },
];

export default function Sidebar() {
  return (
    <div className="flex flex-col h-full bg-[#0f172a] text-white w-full">
      <div className="flex items-center gap-3 px-8 py-7 border-b border-blue-950 mb-2">
        <Menu size={24} className="text-blue-200" />
        <span className="font-black text-xl tracking-tight text-white">GES Authority Panel</span>
      </div>
      <nav className="flex-1 overflow-y-auto px-4 py-6">
        {navSections.map((section) => (
          <div key={section.label} className="mb-8">
            <div className="text-[11px] text-blue-200 font-bold mb-3 tracking-widest pl-2 uppercase">{section.label}</div>
            {section.items.map((item) => (
              <button
                key={item.key}
                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg mb-1 font-semibold transition-all text-left
                  ${item.active
                    ? "bg-blue-900/90 text-white border-l-4 border-blue-400 shadow-sm"
                    : "hover:bg-blue-950/70 text-blue-100"}
                `}
                style={item.active ? { boxShadow: "0 2px 12px 0 rgba(0,0,0,0.04)" } : {}}
              >
                {item.icon}
                <span className="text-[15px]">{item.label}</span>
              </button>
            ))}
          </div>
        ))}
      </nav>
      <div className="mt-auto pb-8 px-8">
        <span className="text-xs text-blue-200 font-semibold">&copy; {new Date().getFullYear()} Government Election System</span>
      </div>
    </div>
  );
}
