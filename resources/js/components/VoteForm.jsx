import React, { useEffect, useState } from 'react';
import api from '../api';
import Alert from './Alert';

export default function VoteForm({ electionId }) {
  const [candidates, setCandidates] = useState([]);
  const [candidateId, setCandidateId] = useState(null);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setCooldownSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get(`/candidates/election/${electionId}`);
        setCandidates(data);
      } catch {
        setErr('Failed to load candidates');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [electionId]);

  const submit = async (e) => {
    e.preventDefault();
    setErr(null); setMsg(null);
    setConfirming(true);
  };

  const confirmAndSubmit = async () => {
    if (cooldownSeconds > 0) {
      setErr(`Please wait ${cooldownSeconds}s before retrying.`);
      return;
    }
    setErr(null); setMsg(null);
    try {
      await api.post('/votes', { election_id: Number(electionId), candidate_id: Number(candidateId) });
      setSubmitted(true);
      setMsg('Vote submitted successfully');
      localStorage.removeItem('token');
    } catch (error) {
      const status = error?.response?.status;
      if (status === 429) {
        const retryAfterHeader = Number(error?.response?.headers?.['retry-after'] || 0);
        const retryAfterBody = Number(error?.response?.data?.retry_after_seconds || 0);
        const retryAfter = Math.max(retryAfterHeader, retryAfterBody, 1);
        setCooldownSeconds(retryAfter);
        setErr(`Too many attempts. Please wait ${retryAfter}s before trying again.`);
      } else {
        setErr(error.response?.data?.error || 'Vote failed');
      }
      setConfirming(false);
    }
  };

  if (loading) return <p>Loading candidates...</p>;
  if (submitted) return <Alert type="success" message={msg || 'Vote recorded'} />;

  const selectedCandidate = candidates.find(c => Number(c.id) === Number(candidateId));

  if (confirming && selectedCandidate) {
    return (
      <div className="card">
        {err && <Alert type="error" message={err} />}
        {cooldownSeconds > 0 && <Alert type="info" message={`Retry available in ${cooldownSeconds}s`} />}
        <h3>Step 4: Confirm Your Vote</h3>
        <p>You selected: <strong>{selectedCandidate.name}</strong></p>
        <p className="muted">After confirmation, your vote is recorded and your voting link/session is closed.</p>
        <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
          <button type="button" onClick={confirmAndSubmit} disabled={cooldownSeconds > 0}>Confirm and Submit</button>
          <button type="button" onClick={() => setConfirming(false)}>Go Back</button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="form">
      {err && <Alert type="error" message={err} />}
      {msg && <Alert type="success" message={msg} />}
      {cooldownSeconds > 0 && <Alert type="info" message={`Vote submission cooldown: ${cooldownSeconds}s`} />}
      <label htmlFor="candidate">Choose candidate</label>
      <select id="candidate" value={candidateId || ''} onChange={e => setCandidateId(e.target.value)} required>
        <option value="" disabled>Select</option>
        {candidates.map(c => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>
      <button type="submit" disabled={!candidateId || cooldownSeconds > 0}>Cast Vote</button>
    </form>
  );
}
