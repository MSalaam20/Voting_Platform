import React from "react";

export default function VotingFlow() {
  // Placeholder for voting steps
  return (
    <div className="bg-white rounded shadow p-6 w-full max-w-2xl mx-auto mt-8">
      <h2 className="text-2xl font-bold text-blue-800 mb-4">Cast Your Vote</h2>
      <ol className="list-decimal list-inside text-gray-700 mb-4">
        <li>Read instructions and confirm your eligibility.</li>
        <li>Select your preferred candidate.</li>
        <li>Review your selection.</li>
        <li>Submit your vote securely.</li>
        <li>Receive confirmation and ballot tracking info.</li>
      </ol>
      <div className="bg-blue-50 border border-blue-200 rounded p-4 mt-4">
        <div className="font-semibold text-blue-800 mb-2">Security & Transparency</div>
        <ul className="list-disc list-inside text-gray-700">
          <li>Your vote is confidential and encrypted.</li>
          <li>All actions are logged for audit and transparency.</li>
          <li>You can track your ballot status after voting.</li>
        </ul>
      </div>
    </div>
  );
}
