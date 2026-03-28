import React from "react";
import { Users, UserCheck, BarChart2, PercentCircle } from "lucide-react";
import StatCard from "./StatCard";
export default function MonitoringDashboard() {
  const stats = [
    {
      label: "Registered Voters",
      value: "10,000,000",
      sublabel: "1.3116 billion",
      icon: <Users size={22} strokeWidth={2.2} />,
    },
    {
      label: "Accredited Voters",
      value: "6,500,000",
      sublabel: "1.302 votols",
      icon: <UserCheck size={22} strokeWidth={2.2} />,
    },
    {
      label: "Votes Cast",
      value: "4,200,000",
      sublabel: "2,900 times",
      icon: <BarChart2 size={22} strokeWidth={2.2} />,
    },
    {
      label: "Turnout",
      value: "42%",
      sublabel: "Turnout",
      icon: <PercentCircle size={22} strokeWidth={2.2} />,
    },
  ];
  const election = {
    name: "Presidential Election 2026",
    status: "ACTIVE",
    start: "2026-03-25",
    end: "2026-03-26",
  };
  const currentStep = 3; // Voting Ongoing

  return (
    <div className="w-full flex flex-col gap-8">
      {/* Stat Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((s, i) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>
      {/* ...existing code for chart, status, timeline... */}
    </div>
  );
}
