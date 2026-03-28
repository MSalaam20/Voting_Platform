import React from 'react';

export default function AppShell({ title, subtitle, children, actions, className = '', cardClassName = '' }) {
  return (
    <div className={`page ${className}`.trim()}>
      <div className={`card ${cardClassName}`.trim()}>
        <div className="app-header">
          <div>
            <div className="kicker">Voting Transparency Platform</div>
            <h2 className="title">{title}</h2>
            {subtitle && <div className="subtitle">{subtitle}</div>}
          </div>
          {actions && <div className="actions">{actions}</div>}
        </div>
        <div className="app-body">{children}</div>
      </div>
    </div>
  );
}
