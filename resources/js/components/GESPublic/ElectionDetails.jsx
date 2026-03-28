import React from "react";

export default function ElectionDetails() {
  // Placeholder for election details, accreditation, and results
  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-blue-200 p-6 flex flex-col items-center">
      <div className="w-full max-w-2xl bg-white rounded-lg shadow p-6 mt-8">
        <h2 className="text-2xl font-bold text-blue-900 mb-2">Presidential Election</h2>
        <div className="text-gray-700 mb-4">March 25, 2026 | National</div>
        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-1">Accreditation Progress</h3>
          <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
            <div className="bg-green-500 h-4 rounded-full" style={{ width: '65%' }}></div>
          </div>
          <div className="text-xs text-gray-600">6,500,000 accredited out of 10,000,000 registered</div>
        </div>
        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-1">Votes Cast</h3>
          <div className="text-2xl font-bold text-indigo-700">4,200,000</div>
        </div>
        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-1">Turnout</h3>
          <div className="text-2xl font-bold text-yellow-700">42%</div>
        </div>
        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-1">Timeline</h3>
          <ul className="list-disc list-inside text-gray-700">
            <li>Registration: Jan 1 - Feb 28, 2026</li>
            <li>Accreditation: Mar 1 - Mar 24, 2026</li>
            <li>Voting: Mar 25 - Mar 26, 2026</li>
            <li>Results: Mar 27, 2026</li>
          </ul>
        </div>
        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-1">Results (if published)</h3>
          <div className="bg-gray-50 rounded p-3">
            <div className="font-medium">Results will be published here after verification and official release.</div>
          </div>
        </div>
        <div className="mb-4">
          <a href="/ges/transparency/1" className="text-blue-700 underline">View Transparency & Reports</a>
        </div>
      </div>
    </div>
  );
}
