import React, { useEffect, useState } from 'react';

export default function PublicTransparency({ electionId }) {
  const [summary, setSummary] = useState(null);
  const [results, setResults] = useState(null);
  const [electionMeta, setElectionMeta] = useState(null);
  const [err, setErr] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [summaryRes, resultsRes, statusRes] = await Promise.all([
          fetch(`/api/votes/summary/${electionId}`),
          fetch(`/api/elections/${electionId}/results`),
          fetch('/api/elections/status'),
        ]);

        if (!summaryRes.ok) throw new Error('Failed to load summary');
        if (!resultsRes.ok) throw new Error('Failed to load results');
        if (!statusRes.ok) throw new Error('Failed to load election metadata');

        const [summaryJson, resultsJson, statusJson] = await Promise.all([
          summaryRes.json(),
          resultsRes.json(),
          statusRes.json(),
        ]);

        if (!active) return;

        const election = (statusJson || []).find((row) => Number(row.id) === Number(electionId)) || null;

        setSummary(summaryJson);
        setResults(resultsJson);
        setElectionMeta(election);
        setErr(null);
      } catch (e) {
        if (active) setErr(e.message);
      }
    };
    load();
    const id = setInterval(load, 5000);
    return () => { active = false; clearInterval(id); };
  }, [electionId]);

  if (err) {
    return (
      <div className="hero-card">
        <h3 style={{ marginTop: 0, marginBottom: '10px' }}>Election Transparency Dashboard</h3>
        <div className="statgrid">
          <div className="stat"><div className="stat-label">Population</div><div className="stat-value">0</div></div>
          <div className="stat"><div className="stat-label">Registered</div><div className="stat-value">0</div></div>
          <div className="stat"><div className="stat-label">Accredited</div><div className="stat-value">0</div></div>
          <div className="stat"><div className="stat-label">Votes Cast</div><div className="stat-value">0</div></div>
          <div className="stat"><div className="stat-label">Remaining</div><div className="stat-value">0</div></div>
          <div className="stat"><div className="stat-label">Turnout</div><div className="stat-value">0%</div></div>
        </div>
        <p className="muted" style={{ marginTop: '10px', marginBottom: 0 }}>
          No public election data is available yet.
        </p>
      </div>
    );
  }
  if (!summary || !results) return <p className="muted">Loading transparency data...</p>;

  // Check if there's any actual data
  const hasData = summary.population > 0 || summary.registered > 0 || summary.accredited > 0 || summary.votes_cast > 0;
  
  const turnout = summary.turnout || 0;
  const candidateRows = Array.isArray(results?.candidates) ? results.candidates : [];
  const hasFinalResults = candidateRows.length > 0 && candidateRows.some((row) => typeof row.votes === 'number');

  return (
    <div className="hero-card">
      {electionMeta && (
        <div style={{ marginBottom: '14px' }}>
          <h3 style={{ margin: '0 0 4px' }}>{electionMeta.title}</h3>
          <p className="muted" style={{ margin: 0 }}>
            Status: {electionMeta.status} | Public visibility: {electionMeta.public_visibility || electionMeta.election_mode || 'private'}
          </p>
        </div>
      )}

      <div className="statgrid">
        <div className="stat">
          <div className="stat-label">Population</div>
          <div className="stat-value">{summary.population}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Registered</div>
          <div className="stat-value">{summary.registered}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Accredited</div>
          <div className="stat-value">{summary.accredited}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Votes Cast</div>
          <div className="stat-value">{summary.votes_cast}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Remaining</div>
          <div className="stat-value">{summary.remaining}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Turnout</div>
          <div className="stat-value">{turnout}%</div>
        </div>
      </div>
      <div className="meter">
        <div className="meter-label">Turnout {turnout}%</div>
        <div className="meter-bar"><span style={{ width: `${turnout}%` }}></span></div>
      </div>

      <div style={{ marginTop: '16px' }}>
        <h4 style={{ margin: '0 0 8px' }}>Final Vote Results</h4>
        {!hasData && (
          <p className="muted">No election activity yet. All public metrics remain at 0 until election operations begin.</p>
        )}
        {hasFinalResults ? (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #ddd' }}>
                <th style={{ textAlign: 'left', padding: '8px' }}>Candidate</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Votes</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Percentage</th>
              </tr>
            </thead>
            <tbody>
              {candidateRows.map((row) => (
                <tr key={row.candidate_id || row.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '8px' }}>{row.name}</td>
                  <td style={{ padding: '8px' }}>{row.votes}</td>
                  <td style={{ padding: '8px' }}>{row.percentage ?? 0}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="muted">Final candidate totals are published automatically after the election is closed.</p>
        )}
        <p className="muted" style={{ marginTop: '8px' }}>
          Transparency is published without exposing voter identity, preserving ballot secrecy.
        </p>
      </div>
    </div>
  );
}
