import React, { useEffect, useState } from 'react';
import api from '../api';
import Alert from './Alert';
import AppShell from './AppShell';

export default function VoterAccessPortal() {
  const [organizations, setOrganizations] = useState([]);
  const [selectedOrg, setSelectedOrg] = useState('');
  const [elections, setElections] = useState([]);
  const [selectedElection, setSelectedElection] = useState('');
  const [electionDetails, setElectionDetails] = useState(null);
  const [email, setEmail] = useState('');
  const [inviteStatus, setInviteStatus] = useState(null);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const [checking, setChecking] = useState(false);
  const [resendMsg, setResendMsg] = useState(null);

  useEffect(() => {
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

  const checkInvitation = async (e) => {
    e.preventDefault();
    setChecking(true); setInviteStatus(null); setMsg(null); setErr(null);
    try {
      const { data } = await api.post('/voters/check-invitation', {
        organization_id: selectedOrg,
        election_id: selectedElection,
        email: email.trim(),
      });
      setInviteStatus(data.status);
      setMsg(data.message || 'Invitation status checked.');
    } catch (error) {
      setErr(error.response?.data?.error || 'No invitation found for this email.');
    } finally {
      setChecking(false);
    }
  };

  const resendInvitation = async () => {
    setResendMsg(null); setErr(null);
    try {
      await api.post('/voters/resend-invitation', {
        organization_id: selectedOrg,
        election_id: selectedElection,
        email: email.trim(),
      });
      setResendMsg('Invitation link resent! Please check your email.');
    } catch (error) {
      setErr(error.response?.data?.error || 'Failed to resend invitation.');
    }
  };

  return (
    <AppShell
      title="Official Voter Access Portal"
      subtitle="Check your invitation status and view election transparency."
      className="openx-transparency-page"
    >
      {msg && <Alert type="success" message={msg} />}
      {err && <Alert type="error" message={err} />}
      <div className="form card max-w-xl mx-auto">
        <h3 className="text-xl font-semibold mb-2">Welcome to the Official Voter Access Portal</h3>
        <p className="muted mb-4">Select your organization and election, then check your invitation status or view election details.</p>
        <label htmlFor="orgSelect">Select Organization</label>
        <select
          id="orgSelect"
          value={selectedOrg}
          onChange={e => { setSelectedOrg(e.target.value); setSelectedElection(''); setInviteStatus(null); setMsg(null); setErr(null); }}
          title="Choose your organization to view its elections."
        >
          <option value="">-- Select --</option>
          {organizations.map(org => (
            <option key={org.id} value={org.id}>{org.name}</option>
          ))}
        </select>

        {selectedOrg && (
          <>
            <label htmlFor="electionSelect">Select Election</label>
            <select
              id="electionSelect"
              value={selectedElection}
              onChange={e => { setSelectedElection(e.target.value); setInviteStatus(null); setMsg(null); setErr(null); }}
              title="Choose an election to view its details."
            >
              <option value="">-- Select --</option>
              {elections.length > 0 ? (
                elections.map(e => (
                  <option key={e.id} value={e.id}>{e.title} ({e.status})</option>
                ))
              ) : (
                <option value="" disabled>No elections available for this organization.</option>
              )}
            </select>
            {elections.length === 0 && (
              <div className="muted mt-2">No elections are currently available for the selected organization. Please check back later or contact your election official.</div>
            )}
          </>
        )}

        {selectedElection && (
          <form onSubmit={checkInvitation} className="mt-4">
            <label htmlFor="voterEmail">Enter your email to check invitation</label>
            <input
              id="voterEmail"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              title="Enter the email address you used for registration or were invited with."
            />
            <button type="submit" disabled={checking || !email}>Check My Access</button>
          </form>
        )}

        {inviteStatus && (
          <div className="mt-2">
            {inviteStatus === 'invited' ? (
              <>
                <div className="alert alert-success">You are eligible! Please check your email for your secure voting link.</div>
                <button type="button" onClick={resendInvitation}>Resend Invitation Link</button>
                {resendMsg && <div className="alert alert-info mt-2">{resendMsg}</div>}
              </>
            ) : (
              <div className="alert alert-error">No invitation found for this email. Please contact your election official.</div>
            )}
          </div>
        )}

        {electionDetails && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-2">Election Transparency</h3>
            <div className="mb-2 text-sm text-gray-600">Title: <strong>{electionDetails.title}</strong></div>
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
        <div className="mt-6 text-xs text-gray-500">
          <strong>Privacy Notice:</strong> Your information is only used to verify eligibility. No data is shared.
        </div>
      </div>
    </AppShell>
  );
}
