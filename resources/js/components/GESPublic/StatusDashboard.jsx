import React from "react";

export default function StatusDashboard() {
  // Placeholder for live stats, accreditation, and election list
  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-blue-200 p-6 flex flex-col items-center">
      <header className="max-w-2xl w-full flex flex-col items-center mb-8">
        <h1 className="text-3xl font-bold text-blue-900 mb-2">National Election Status Dashboard</h1>
        <p className="text-lg text-gray-700 text-center mb-4">Live monitoring of registered voters, accreditation, turnout, and election progress. Built for transparency and trust in government elections.</p>
      </header>
      <section className="w-full max-w-3xl bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-blue-800 mb-4">Live Accreditation & Turnout</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-900">10,000,000</div>
            <div className="text-xs text-gray-500">Registered Voters</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-700">6,500,000</div>
            <div className="text-xs text-gray-500">Accredited Voters</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-indigo-700">4,200,000</div>
            <div className="text-xs text-gray-500">Votes Cast</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-yellow-700">42%</div>
            <div className="text-xs text-gray-500">Turnout</div>
          </div>
        </div>
      </section>
      <section className="w-full max-w-3xl bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-blue-800 mb-4">Active & Upcoming Elections</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-blue-50">
                <th className="px-4 py-2 text-left">Title</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-left">Start</th>
                <th className="px-4 py-2 text-left">End</th>
                <th className="px-4 py-2 text-left">Region</th>
                <th className="px-4 py-2 text-left">Turnout</th>
                <th className="px-4 py-2 text-left">Details</th>
              </tr>
            </thead>
            <tbody>
              {/* Example row, replace with dynamic data */}
              <tr>
                <td className="px-4 py-2 font-medium">Presidential Election</td>
                <td className="px-4 py-2">Open</td>
                <td className="px-4 py-2">2026-03-25</td>
                <td className="px-4 py-2">2026-03-26</td>
                <td className="px-4 py-2">National</td>
                <td className="px-4 py-2">42%</td>
                <td className="px-4 py-2"><a href="/ges/election/1" className="text-blue-700 underline">View</a></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      <footer className="text-xs text-gray-500 mt-8">&copy; {new Date().getFullYear()} Government Election System. All rights reserved.</footer>
    </div>
  );
}
