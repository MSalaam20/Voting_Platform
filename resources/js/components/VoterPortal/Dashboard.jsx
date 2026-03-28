import React from "react";

export default function Dashboard() {
  return (
    <div className="min-h-screen flex flex-col items-center bg-linear-to-br from-blue-50 to-white p-4">
      <header className="w-full max-w-2xl flex flex-col items-center mb-8">
        <img src="/logo.png" alt="Project Logo" className="h-12 mb-2" />
        <h2 className="text-2xl font-bold text-blue-800 mb-2">Voter Dashboard</h2>
        <p className="text-gray-700 text-center mb-4">Welcome! Here you can view your eligible elections, track your ballot, and access support.</p>
      </header>
      <main className="w-full max-w-2xl flex flex-col gap-6">
        <section className="bg-white rounded shadow p-4">
          <h3 className="text-lg font-semibold mb-2">Your Elections</h3>
          <div className="text-gray-600">(ElectionList component will appear here)</div>
        </section>
        <section className="bg-white rounded shadow p-4">
          <h3 className="text-lg font-semibold mb-2">Ballot Status</h3>
          <div className="text-gray-600">(BallotStatus component will appear here)</div>
        </section>
        <section className="bg-white rounded shadow p-4">
          <h3 className="text-lg font-semibold mb-2">Need Help?</h3>
          <div className="text-gray-600">(HelpCenter component will appear here)</div>
        </section>
      </main>
    </div>
  );
}
