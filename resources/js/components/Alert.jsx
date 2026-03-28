import React from 'react';

export default function Alert({ type = 'info', message }) {
  if (!message) return null;

  return (
    <div className={`alert alert-${type}`} role="status" aria-live="polite">
      <span className="alert-label">{type.toUpperCase()}:</span> {message}
    </div>
  );
}
