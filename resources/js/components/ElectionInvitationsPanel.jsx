import React, { useEffect, useState } from 'react';
import api from '../api';
import Alert from './Alert';

export default function ElectionInvitationsPanel({ electionId }) {
  const [rows, setRows] = useState([]);
  const [sendResults, setSendResults] = useState([]);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const [expiresMinutes, setExpiresMinutes] = useState(30);

  const load = async () => {
    if (!electionId) return;
    try {
      const { data } = await api.get(`/admin/elections/${electionId}/invitations`);
      setRows(data || []);
      setErr(null);
    } catch (error) {
      setErr(error.response?.data?.error || 'Failed to load invitations');
    }
  };

  useEffect(() => {
    load();
  }, [electionId]);

  const sendAll = async () => {
    setBusy(true);
    setErr(null);
    setMsg(null);
    try {
      const { data } = await api.post(`/admin/elections/${electionId}/invitations/send`, {
        channels: ['email', 'sms'],
        expires_minutes: Number(expiresMinutes) || 30,
      });
      setSendResults(Array.isArray(data.results) ? data.results : []);
      setMsg(`Invitations sent: ${data.sent}`);
      await load();
    } catch (error) {
      setErr(error.response?.data?.error || 'Failed to send invitations');
    } finally {
      setBusy(false);
    }
  };

  const resendOne = async (voterId) => {
    setBusy(true);
    setErr(null);
    setMsg(null);
    try {
      await api.post(`/admin/elections/${electionId}/invitations/send`, {
        voter_id: voterId,
        channels: ['email', 'sms'],
        expires_minutes: Number(expiresMinutes) || 30,
      });
      setSendResults([]);
      setMsg('Invitation resent');
      await load();
    } catch (error) {
      setErr(error.response?.data?.error || 'Failed to resend invitation');
    } finally {
      setBusy(false);
    }
  };

  const revokeOne = async (voterId) => {
    setBusy(true);
    setErr(null);
    setMsg(null);
    try {
      await api.post(`/admin/elections/${electionId}/invitations/${voterId}/revoke`);
      setMsg('Invitation revoked');
      await load();
    } catch (error) {
      setErr(error.response?.data?.error || 'Failed to revoke invitation');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card" style={{ marginTop: '20px' }}>
      <h3>Invitation Management</h3>
      <p className="muted">Generate unique voting links, send invitations, and manage status per voter.</p>
      {msg && <Alert type="success" message={msg} />}
      {err && <Alert type="error" message={err} />}

      <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
        <input
          type="number"
          min="5"
          max="10080"
          value={expiresMinutes}
          onChange={(e) => setExpiresMinutes(e.target.value)}
          style={{ width: '180px' }}
          aria-label="Invitation expiry minutes"
        />
        <button type="button" onClick={sendAll} disabled={busy}>Send Invitations to Eligible Voters</button>
        <button type="button" onClick={load} disabled={busy}>Refresh</button>
      </div>

      {sendResults.length > 0 && (
        <div className="elections-table" style={{ marginBottom: '14px' }}>
          <table>
            <thead>
              <tr>
                <th>Voter</th>
                <th>Vote Link</th>
                <th>Verification Code</th>
                <th>Expires</th>
              </tr>
            </thead>
            <tbody>
              {sendResults.map((r) => (
                <tr key={`${r.voter_id}-${r.expires_at}`}>
                  <td>{r.name || `Voter #${r.voter_id}`}</td>
                  <td><a href={r.invite_url} target="_blank" rel="noreferrer">Open Link</a></td>
                  <td>{r.verification_code || '-'}</td>
                  <td>{r.expires_at || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="list scroll" style={{ maxHeight: '320px', overflow: 'auto' }}>
        {rows.map((row) => (
          <div key={row.voter_id} className="list-item" style={{ alignItems: 'flex-start' }}>
            <div>
              <strong>{row.name || `Voter #${row.voter_id}`}</strong>
              <div className="muted">{row.email || 'No email'} | {row.phone || 'No phone'}</div>
              <div className="muted">
                eligible: {row.eligible ? 'yes' : 'no'} | accredited: {row.accredited ? 'yes' : 'no'} | voted: {row.has_voted ? 'yes' : 'no'}
              </div>
              <div className="muted">
                sent: {row.invitation?.sent_at || '-'} | last used: {row.invitation?.last_used_at || '-'} | revoked: {row.invitation?.revoked_at || '-'}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', marginLeft: '10px' }}>
              <button type="button" onClick={() => resendOne(row.voter_id)} disabled={busy || !row.eligible}>Resend</button>
              <button type="button" onClick={() => revokeOne(row.voter_id)} disabled={busy}>Revoke</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
