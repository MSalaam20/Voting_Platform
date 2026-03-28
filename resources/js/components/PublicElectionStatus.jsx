import React, { useEffect, useState } from 'react';

export default function PublicElectionStatus() {
  const [elections, setElections] = useState([]);
  const [err, setErr] = useState(null);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState(null);
  const pageSize = 8;

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/elections/status');
        if (!res.ok) throw new Error('Failed to load elections');
        const json = await res.json();
        setElections(json);
      } catch (e) {
        setErr(e.message);
      }
    };
    load();
  }, []);

  if (err) return <p className="muted">{err}</p>;

  const filtered = elections.filter(e => {
    if (filter === 'all') return true;
    return e.status === filter;
  }).filter(e => {
    if (!query) return true;
    return e.title.toLowerCase().includes(query.toLowerCase());
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);

  const counts = elections.reduce((acc, e) => {
    acc.total += 1;
    acc[e.status] = (acc[e.status] || 0) + 1;
    return acc;
  }, { total: 0 });

  return (
    <div>
      <div className="statgrid" style={{ marginBottom: '16px' }}>
        <div className="stat">
          <div className="stat-label">Total Elections</div>
          <div className="stat-value">{counts.total}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Open</div>
          <div className="stat-value">{counts.open || 0}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Scheduled</div>
          <div className="stat-value">{counts.scheduled || 0}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Closed</div>
          <div className="stat-value">{counts.closed || 0}</div>
        </div>
      </div>

      {!elections.length && (
        <div className="card" style={{ marginBottom: '16px' }}>
          <p className="muted" style={{ margin: 0 }}>
            No public elections are active yet. All status metrics remain at 0 until elections are created and opened.
          </p>
        </div>
      )}

      <div className="tabbar">
        {['all','open','scheduled','closed','draft','archived'].map(s => (
          <button key={s} className={`tab ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
            {s.toUpperCase()}
          </button>
        ))}
      </div>
      <div className="form" style={{ marginBottom: '10px' }}>
        <label>Search Elections</label>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title" />
      </div>
      <div className="list">
        {pageItems.map(e => (
          <div key={e.id} className="list-item">
            <div>
              <strong>{e.title}</strong>
              <div className="muted">
                {new Date(e.start_time).toLocaleString()} - {new Date(e.end_time).toLocaleString()}
              </div>
              {e.organization_name && <div className="muted">Organization: {e.organization_name}</div>}
              <div className="inline-metrics">
                <span className={`live ${e.status === 'open' ? 'on' : ''}`}>
                  {e.status === 'open' ? 'LIVE' : 'OFFLINE'}
                </span>
                <span className="muted">
                  Turnout {e.accredited ? Math.round((e.votes_cast / e.accredited) * 100) : 0}%
                </span>
                <div className="tiny-meter">
                  <span style={{ width: `${e.accredited ? Math.round((e.votes_cast / e.accredited) * 100) : 0}%` }}></span>
                </div>
              </div>
              {expandedId === e.id && (
                <div className="detail">
                  <div><span className="muted">Position:</span> {e.position || 'N/A'}</div>
                  <div><span className="muted">Method:</span> {e.voting_method || 'N/A'}</div>
                  <div><span className="muted">Voter Cap:</span> {e.voter_cap || 'N/A'}</div>
                  <div><span className="muted">Organization:</span> {e.organization_name || e.organization_id}</div>
                  <div><span className="muted">Accredited:</span> {e.accredited}</div>
                  <div><span className="muted">Votes Cast:</span> {e.votes_cast}</div>
                  <div><span className="muted">Remaining:</span> {Math.max(0, (e.accredited || 0) - (e.votes_cast || 0))}</div>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <button className="btn-ghost" onClick={() => setExpandedId(expandedId === e.id ? null : e.id)}>
                {expandedId === e.id ? 'Hide Details' : 'View Details'}
              </button>
              <a className="btn-ghost" href={`/transparency/${e.id}`}>Transparency</a>
              {(String(e.election_mode || '').toLowerCase() === 'public' || String(e.public_visibility || '').toLowerCase() === 'public') && (
                <a className="btn-ghost" href={`/app/register/${e.id}`}>Register</a>
              )}
              {e.status === 'closed' && (
                <a className="btn-ghost" href={`/results/${e.id}`}>Results</a>
              )}
              <div className="badge">{e.status}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="pagination">
        <button className="btn-ghost" onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}>Prev</button>
        <span className="muted">Page {page} of {totalPages}</span>
        <button className="btn-ghost" onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages}>Next</button>
      </div>
    </div>
  );
}
