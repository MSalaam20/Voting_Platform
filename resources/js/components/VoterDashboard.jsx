import React, { useEffect, useState } from 'react';
import api from '../api';
import VoteForm from './VoteForm';
import Alert from './Alert';
import AppShell from './AppShell';

export default function VoterDashboard() {
  const [elections, setElections] = useState([]);
  const [selected, setSelected] = useState(null);
  const [err, setErr] = useState(null);
  const [entryContext, setEntryContext] = useState('workspace');

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/elections');
        setElections(data);

        const params = new URLSearchParams(window.location.search);
        const entry = params.get('entry');
        const preselected = params.get('election_id');
        const normalizedEntry = entry === 'ballot' || entry === 'workspace' ? entry : 'workspace';
        if (entry !== normalizedEntry) {
          params.set('entry', normalizedEntry);
          const next = `${window.location.pathname}?${params.toString()}`;
          window.history.replaceState({}, '', next);
        }
        setEntryContext(normalizedEntry);
        if (preselected && data.some((e) => Number(e.id) === Number(preselected))) {
          setSelected(Number(preselected));
        }
      } catch {
        setErr('Failed to load elections');
      }
    };
    load();
  }, []);

  return (
    <AppShell
      title="Voter Dashboard"
      subtitle={entryContext === 'ballot'
        ? 'Ballot flow: select the target election and complete a one-time secure vote.'
        : 'Workspace flow: review eligible elections and proceed to secure ballot casting.'}
    >
      {err && <Alert type="error" message={err} />}
      <div className="list">
        {elections.map(e => (
          <div key={e.id} className={`list-item ${selected === e.id ? 'active' : ''}`} onClick={() => setSelected(e.id)}>
            <div>
              <strong>{e.title}</strong>
              <div className="muted">{new Date(e.start_time).toLocaleString()} - {new Date(e.end_time).toLocaleString()}</div>
            </div>
            <div className="badge">{e.status}</div>
          </div>
        ))}
      </div>
      {selected && (
        <div style={{ marginTop: 16 }}>
          <h3>Cast your vote</h3>
          <VoteForm electionId={selected} />
        </div>
      )}
    </AppShell>
  );
}
