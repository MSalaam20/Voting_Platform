import React from "react";

export default function TransparencyInfo() {
  return (
    <div className="bg-white rounded shadow p-6 w-full max-w-2xl mx-auto mt-8">
      <h2 className="text-2xl font-bold text-blue-800 mb-2">Transparency & Audit</h2>
      <p className="text-gray-700 mb-4">Our platform is committed to full transparency. All election processes are logged and can be audited by authorized parties. Voters can view anonymized audit logs and system status at any time.</p>
      <ul className="list-disc list-inside text-gray-700">
        <li>Public audit logs available for each election</li>
        <li>System uptime and incident reporting</li>
        <li>Independent third-party audits</li>
      </ul>
    </div>
  );
}
