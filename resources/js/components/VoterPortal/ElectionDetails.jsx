import React from "react";

export default function ElectionDetails() {
  // Placeholder for election details
  return (
    <div className="bg-white rounded shadow p-6 w-full max-w-2xl mx-auto mt-8">
      <h2 className="text-2xl font-bold text-blue-800 mb-2">Presidential Election 2026</h2>
      <div className="text-gray-700 mb-4">March 25, 2026 | 8:00 AM - 6:00 PM</div>
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-1">Candidates</h3>
        <ul className="list-disc list-inside text-gray-800">
          <li>Jane Doe (Party A)</li>
          <li>John Smith (Party B)</li>
        </ul>
      </div>
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-1">Rules & Guidelines</h3>
        <ul className="list-disc list-inside text-gray-700">
          <li>One vote per eligible voter.</li>
          <li>Voting is confidential and secure.</li>
          <li>Results will be published after polls close.</li>
        </ul>
      </div>
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-1">FAQs</h3>
        <ul className="list-disc list-inside text-gray-700">
          <li>How do I vote? Follow the on-screen instructions after logging in.</li>
          <li>Can I change my vote? No, votes are final once submitted.</li>
        </ul>
      </div>
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-1">Audit Log</h3>
        <div className="text-xs text-gray-500">(AuditLogView component will appear here)</div>
      </div>
    </div>
  );
}
