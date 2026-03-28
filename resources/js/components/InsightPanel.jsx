import React from 'react';
import { AlertTriangle, CheckCircle2, ShieldCheck, Activity, UserCheck, Vote, Link2 } from 'lucide-react';

export default function InsightPanel({ readiness, operationalAlerts, liveTracker, selectedElectionRecord }) {
  const healthReady = Boolean(readiness?.ready_to_open);
  const missing = [];

  if (!readiness?.counts?.candidates) missing.push('No candidates configured');
  if (!readiness?.counts?.assigned) missing.push('No voters assigned');
  if (!readiness?.counts?.invitations_sent) missing.push('Invitations not sent');
  if (!readiness?.checklist?.links_sent_threshold_met) missing.push('Verification links below threshold');

  const electionStatus = String(selectedElectionRecord?.status || 'draft').toLowerCase();

  return (
    <aside className="cc-insight" aria-label="Contextual intelligence panel">
      <section className="cc-insight-card">
        <h4>Election Health Status</h4>
        <div className={`cc-health ${healthReady ? 'ok' : 'warn'}`}>
          {healthReady ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
          <strong>{healthReady ? 'Ready to Open' : 'Not Ready'}</strong>
        </div>
        {missing.length > 0 && (
          <ul className="cc-inline-list">
            {missing.slice(0, 4).map((item) => <li key={item}>{item}</li>)}
          </ul>
        )}
      </section>

      <section className="cc-insight-card">
        <h4>Alerts</h4>
        {operationalAlerts.length === 0 ? (
          <p className="muted">No active alerts.</p>
        ) : (
          <ul className="cc-inline-list">
            {operationalAlerts.slice(0, 4).map((item, idx) => <li key={`${item}-${idx}`}>{item}</li>)}
          </ul>
        )}
      </section>

      <section className="cc-insight-card">
        <h4>Participation Snapshot</h4>
        <div className="cc-mini-stats">
          <div><UserCheck size={14} /><span>Registered</span><strong>{liveTracker?.registered ?? 0}</strong></div>
          <div><Vote size={14} /><span>Votes Cast</span><strong>{liveTracker?.votesCast ?? 0}</strong></div>
          <div><Activity size={14} /><span>Turnout</span><strong>{liveTracker?.turnout ?? 0}%</strong></div>
          <div><AlertTriangle size={14} /><span>Remaining</span><strong>{liveTracker?.remaining ?? 0}</strong></div>
        </div>
      </section>

      <section className="cc-insight-card">
        <h4>System Status</h4>
        <div className="cc-system-list">
          <div><ShieldCheck size={14} /><span>Token system</span><strong>Active</strong></div>
          <div><Link2 size={14} /><span>Verification links</span><strong>{readiness?.checklist?.links_sent_threshold_met ? 'Enabled' : 'Pending'}</strong></div>
          <div><Activity size={14} /><span>Audit logging</span><strong>Active</strong></div>
          <div><CheckCircle2 size={14} /><span>Election status</span><strong>{electionStatus}</strong></div>
        </div>
      </section>
    </aside>
  );
}
