import React from 'react';

export default function ElectionReadinessPanel({ readiness }) {
  if (!readiness) {
    return <p className="muted">Select an election to view readiness checklist and progress.</p>;
  }

  const checks = [
    ['Candidates added', readiness.checklist?.has_candidates],
    ['Voters assigned', readiness.checklist?.has_assigned_voters],
    ['Eligible voters available', readiness.checklist?.has_eligible_voters],
    ['Accredited voters available', readiness.checklist?.has_accredited_voters],
    ['Verification links sent', readiness.checklist?.verification_links_sent],
    ['Verification links threshold met', readiness.checklist?.links_sent_threshold_met],
    ['Invitations sent', readiness.checklist?.invitations_sent],
  ];

  return (
    <div className="card">
      <h3>Election Readiness Checklist</h3>
      <p className="muted">Progress tracker: uploaded, links sent, verified, accredited, and voted counts in one view.</p>
      <div className="statgrid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', marginBottom: '12px' }}>
        <div className="stat">
          <div className="stat-label">Uploaded</div>
          <div className="stat-value">{readiness.counts?.uploaded ?? 0}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Candidates</div>
          <div className="stat-value">{readiness.counts?.candidates ?? 0}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Assigned</div>
          <div className="stat-value">{readiness.counts?.assigned ?? 0}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Eligible</div>
          <div className="stat-value">{readiness.counts?.eligible ?? 0}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Accredited</div>
          <div className="stat-value">{readiness.counts?.accredited ?? 0}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Verified</div>
          <div className="stat-value">{readiness.counts?.verified ?? 0}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Verification Links Sent</div>
          <div className="stat-value">{readiness.counts?.verification_links_sent ?? 0}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Links Threshold</div>
          <div className="stat-value">{readiness.counts?.links_threshold_target ?? 0}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Invitations Sent</div>
          <div className="stat-value">{readiness.counts?.invitations_sent ?? 0}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Voted</div>
          <div className="stat-value">{readiness.counts?.voted ?? 0}</div>
        </div>
      </div>

      <div className="list" style={{ marginBottom: '12px' }}>
        {checks.map(([label, ok]) => (
          <div key={label} className={`check-item ${ok ? 'ok' : 'warn'}`}>
            <span>{label}</span>
            <strong>{ok ? 'PASS' : 'PENDING'}</strong>
          </div>
        ))}
      </div>

      <div className={`readiness-summary ${readiness.ready_to_open ? 'ok' : 'warn'}`}>
        {readiness.ready_to_open
          ? 'Election is ready to open.'
          : 'Election is not ready to open yet. Complete pending checklist items.'}
      </div>
    </div>
  );
}
