import React from 'react';

export default function MetricCard({ label, value, icon: Icon, trend }) {
  return (
    <article className="cc-metric-card" aria-label={label}>
      <div className="cc-metric-head">
        <span className="cc-metric-label">{label}</span>
        {Icon ? <Icon size={16} /> : null}
      </div>
      <div className="cc-metric-value">{value}</div>
      {trend ? <div className="cc-metric-trend">{trend}</div> : <div className="cc-metric-trend cc-metric-trend-muted">Stable</div>}
    </article>
  );
}
