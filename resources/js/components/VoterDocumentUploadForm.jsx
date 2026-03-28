import React, { useEffect, useState } from 'react';
import api from '../api';
import Alert from './Alert';

export default function VoterDocumentUploadForm({ orgId, mode = 'all', onUploaded }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [stagedVoters, setStagedVoters] = useState([]);
  const [voters, setVoters] = useState([]);
  const [docType, setDocType] = useState('id_card');
  const [busy, setBusy] = useState(false);
  const [lastVerificationUrl, setLastVerificationUrl] = useState('');
  const [deliveryNote, setDeliveryNote] = useState('');
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const showIntake = mode === 'all' || mode === 'intake';
  const showVerification = mode === 'all' || mode === 'verification';

  const apiErrorMessage = (error, fallback) => {
    const data = error?.response?.data;
    if (data?.error) return data.error;
    if (data?.message) return data.message;
    if (data?.errors && typeof data.errors === 'object') {
      const first = Object.values(data.errors).flat()[0];
      if (first) return String(first);
    }
    return fallback;
  };

  const loadVoters = async () => {
    if (!orgId) {
      setVoters([]);
      return;
    }
    try {
      const { data } = await api.get('/voters');
      const rows = Array.isArray(data) ? data.filter((row) => Number(row.organization_id) === Number(orgId)) : [];
      setVoters(rows);
    } catch (error) {
      setErr(apiErrorMessage(error, 'Failed to load uploaded voters'));
    }
  };

  useEffect(() => {
    loadVoters();
  }, [orgId]);

  const addStagedVoter = (e) => {
    e.preventDefault();
    setMsg(null);
    setErr(null);

    if (!orgId) {
      setErr('Select an organization first.');
      return;
    }

    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (!name || !normalizedEmail) {
      setErr('Name and email are required.');
      return;
    }

    const duplicate = stagedVoters.some((v) => String(v.email).toLowerCase() === normalizedEmail);
    if (duplicate) {
      setErr('This email is already in the upload queue.');
      return;
    }

    setStagedVoters((prev) => [...prev, {
      name: String(name).trim(),
      email: normalizedEmail,
      phone: String(phone || '').trim() || null,
    }]);
    setName('');
    setEmail('');
    setPhone('');
  };

  const removeStagedVoter = (index) => {
    setStagedVoters((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadStagedVoters = async () => {
    if (!orgId) {
      setErr('Select an organization first.');
      return;
    }
    if (!stagedVoters.length) {
      setErr('Add at least one voter before upload.');
      return;
    }

    setBusy(true);
    setErr(null);
    setMsg(null);
    try {
      const { data } = await api.post('/voters/import', {
        organization_id: orgId,
        voters: stagedVoters,
      });
      setMsg(`Uploaded ${data.imported || stagedVoters.length} voters successfully.`);
      setStagedVoters([]);
      await loadVoters();
      if (typeof onUploaded === 'function') {
        await onUploaded();
      }
    } catch (error) {
      setErr(apiErrorMessage(error, 'Failed to upload voter data'));
    } finally {
      setBusy(false);
    }
  };

  const sendVerificationLink = async (voter, forceResend = false) => {
    setMsg(null); setErr(null); setLastVerificationUrl(''); setDeliveryNote('');
    setBusy(true);
    try {
      const { data } = await api.post('/verification-links/voter', {
        voter_id: voter.id,
        doc_type: docType,
        force_resend: forceResend,
      });
      setMsg(data.message || 'Verification link sent');
      if (data?.verification_url) {
        setLastVerificationUrl(data.verification_url);
      }
      if (data?.delivery_note) {
        setDeliveryNote(data.delivery_note);
      }
      await loadVoters();
    } catch (error) {
      setErr(apiErrorMessage(error, 'Failed to send verification link'));
    } finally {
      setBusy(false);
    }
  };

  const resendVerificationLink = async (voter) => {
    const ok = window.confirm(`Resend verification link to ${voter.email}?`);
    if (!ok) return;
    await sendVerificationLink(voter, true);
  };

  return (
    <div className="card">
      <h3>{showIntake && !showVerification ? 'Upload Voters' : showVerification && !showIntake ? 'Voter Verification Links' : 'Voter Intake and Verification'}</h3>
      <p className="muted">
        {showIntake && !showVerification
          ? 'Add all eligible voter details and upload them in one batch.'
          : showVerification && !showIntake
            ? 'Use the uploaded voters section below to send or resend verification links.'
            : 'Add all eligible voter details, upload them in one batch, then send one-click verification links from the voter list.'}
      </p>
      {msg && <Alert type="success" message={msg} />}
      {err && <Alert type="error" message={err} />}
      {deliveryNote && <Alert type="success" message={deliveryNote} />}
      {lastVerificationUrl && (
        <div className="muted" style={{ marginBottom: '12px' }}>
          Last generated verification link: <a href={lastVerificationUrl} target="_blank" rel="noreferrer">Open link</a>
        </div>
      )}

      {showIntake && (
        <form onSubmit={addStagedVoter} className="form" style={{ marginBottom: '14px' }}>
          <label>Full Name</label>
          <input value={name} onChange={e => setName(e.target.value)} required title="Voter's full legal name." />
          <label>Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required title="Voter's email address for communication and verification." />
          <label>Phone (optional)</label>
          <input value={phone} onChange={e => setPhone(e.target.value)} title="Voter's phone number (optional, for SMS or contact)." />
          <button type="submit" disabled={!orgId}>Add To Upload Queue</button>
          {!orgId && <div className="muted">Select an organization first.</div>}
        </form>
      )}

      {showIntake && stagedVoters.length > 0 && (
        <div className="elections-table" style={{ marginBottom: '14px' }}>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {stagedVoters.map((row, index) => (
                <tr key={`${row.email}-${index}`}>
                  <td>{row.name}</td>
                  <td>{row.email}</td>
                  <td>{row.phone || '-'}</td>
                  <td>
                    <button type="button" onClick={() => removeStagedVoter(index)} style={{ backgroundColor: '#ef4444' }}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ marginTop: '8px' }}>
            <button type="button" onClick={uploadStagedVoters} disabled={busy || !orgId}>Upload All Voter Data</button>
          </div>
        </div>
      )}

      {showVerification && (
        <>
          <label>Verification Document Type</label>
          <input value={docType} onChange={e => setDocType(e.target.value)} required />

          <h4 style={{ marginTop: '14px' }}>Uploaded Voters</h4>
          <div className="elections-table">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Verification Link</th>
                </tr>
              </thead>
              <tbody>
                {voters.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="muted">No uploaded voters for selected organization yet.</td>
                  </tr>
                ) : voters.map((voter) => {
                  const linkSent = Boolean(voter.verification_link_sent_at);
                  return (
                    <tr key={voter.id}>
                      <td>{voter.name}</td>
                      <td>{voter.email}</td>
                      <td>{voter.phone || '-'}</td>
                      <td>{voter.eligible ? 'Eligible' : 'Not eligible'}</td>
                      <td>
                        {linkSent ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span className="muted">Sent ({new Date(voter.verification_link_sent_at).toLocaleString()})</span>
                            <button type="button" disabled={busy} onClick={() => resendVerificationLink(voter)}>
                              Resend
                            </button>
                          </div>
                        ) : (
                          <button type="button" disabled={busy} onClick={() => sendVerificationLink(voter)}>
                            Send Verification Link
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
