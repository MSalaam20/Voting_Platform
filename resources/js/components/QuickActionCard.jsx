import React from 'react';

export default function QuickActionCard({ title, description, icon: Icon, disabled = false, lockReason, onClick }) {
  return (
    <button
      type="button"
      className={`cc-quick-card ${disabled ? 'is-locked' : ''}`}
      disabled={disabled}
      title={disabled ? (lockReason || 'Unavailable until prerequisites are complete.') : title}
      onClick={onClick}
    >
      <div className="cc-quick-head">
        {Icon ? <Icon size={18} /> : null}
        <strong>{title}</strong>
      </div>
      <p>{description}</p>
      <span className="cc-quick-state">{disabled ? 'Locked' : 'Open'}</span>
    </button>
  );
}
