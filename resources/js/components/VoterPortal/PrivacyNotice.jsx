import React from "react";

export default function PrivacyNotice() {
  return (
    <div className="bg-white rounded shadow p-6 w-full max-w-2xl mx-auto mt-8">
      <h2 className="text-2xl font-bold text-blue-800 mb-2">Privacy Notice</h2>
      <p className="text-gray-700 mb-4">Your privacy is our priority. We collect only the information necessary to verify your eligibility and ensure the integrity of the election. All data is encrypted and never shared with unauthorized parties.</p>
      <ul className="list-disc list-inside text-gray-700">
        <li>Minimal data collection</li>
        <li>End-to-end encryption</li>
        <li>Strict access controls</li>
        <li>Right to request data deletion</li>
      </ul>
    </div>
  );
}
