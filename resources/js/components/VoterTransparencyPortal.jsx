import React, { useEffect, useState } from 'react';
import api from '../api';
import Alert from './Alert';
import AppShell from './AppShell';

export default function VoterTransparencyPortal() {
  const [organizations, setOrganizations] = useState([]);
  const [selectedOrg, setSelectedOrg] = useState('');
  const [elections, setElections] = useState([]);
  const [selectedElection, setSelectedElection] = useState('');
  const [electionDetails, setElectionDetails] = useState(null);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);

  useEffect(() => {
    // Fetch organizations
    api.get('/organizations')
      .then(({ data }) => setOrganizations(data))
      .catch(() => setErr('Failed to load organizations'));
  }, []);

  useEffect(() => {
    if (!selectedOrg) return;
    setElections([]); setElectionDetails(null);
    api.get(`/elections?organization_id=${selectedOrg}`)
      .then(({ data }) => setElections(data))
      .catch(() => setErr('Failed to load elections'));
  }, [selectedOrg]);

  useEffect(() => {
    if (!selectedElection) return;
    setElectionDetails(null);
    api.get(`/elections/${selectedElection}`)
      .then(({ data }) => setElectionDetails(data))
      .catch(() => setErr('Failed to load election details'));
  }, [selectedElection]);

  return (
    <AppShell
      title="Election Transparency Portal"
      subtitle="View real-time election status, candidates, turnout, and results for your organization."
      className="openx-transparency-page"
    >
      {msg && <Alert type="success" message={msg} />}
      {err && <Alert type="error" message={err} />}
      <div className="form card max-w-xl mx-auto">
        <label htmlFor="orgSelect">Select Organization</label>
        <select
          id="orgSelect"
          value={selectedOrg}
          onChange={e => setSelectedOrg(e.target.value)}
          title="Choose your organization to view its elections."
        >
          <option value="">-- Select --</option>
          {organizations.map(org => (
            <option key={org.id} value={org.id}>{org.name}</option>
          ))}
        </select>

        {elections.length > 0 && (
          <>
            <label htmlFor="electionSelect">Select Election</label>
            <select
              id="electionSelect"
              value={selectedElection}
              onChange={e => setSelectedElection(e.target.value)}
              title="Choose an election to view its details."
            >
              <option value="">-- Select --</option>
              {elections.map(e => (
                <option key={e.id} value={e.id}>{e.title} ({e.status})</option>
              ))}
            </select>
          </>
        )}

        {electionDetails && (
          <div className="mt-6">
            <h3 className="text-xl font-semibold mb-2">{electionDetails.title}</h3>
            <p className="muted mb-2">{electionDetails.description}</p>
            <div className="mb-2 text-sm text-gray-600">Status: <strong>{electionDetails.status}</strong></div>
            <div className="mb-2 text-sm text-gray-600">Start: {electionDetails.start_time}</div>
            <div className="mb-2 text-sm text-gray-600">End: {electionDetails.end_time}</div>
            <div className="mb-4">
              <strong>Candidates:</strong>
              <ul className="list-disc ml-6">
                {electionDetails.candidates?.length ? electionDetails.candidates.map(c => (
                  <li key={c.id}>{c.name} {c.party ? `(${c.party})` : ''}</li>
                )) : <li>No candidates listed.</li>}
              </ul>
            </div>
            <div className="mb-4">
              <strong>Turnout:</strong> {electionDetails.turnout ?? 'N/A'}
            </div>
            {electionDetails.status === 'closed' && (
              <div className="mb-4">
                <strong>Results:</strong>
                <ul className="list-disc ml-6">
                  {electionDetails.results?.length ? electionDetails.results.map(r => (
                    <li key={r.candidate_id}>{r.candidate_name}: {r.votes} votes</li>
                  )) : <li>Results not available.</li>}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
