import React, { useState } from 'react';
import api from '../api';
import Alert from './Alert';

export default function VoterImportForm({ orgId }) {
  const [json, setJson] = useState('[\n  {"name":"Jane Doe","email":"jane@example.com","password":"Pass123!"}\n]');
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setMsg(null); setErr(null);
    try {
      const voters = JSON.parse(json);
      const { data } = await api.post('/voters/import', { organization_id: orgId, voters });
      setMsg(`Imported ${data.imported} voters`);
    } catch (error) {
      if (error instanceof SyntaxError) {
        setErr('Invalid JSON');
      } else {
        setErr(error.response?.data?.error || 'Import failed');
      }
    }
  };

  return (
    <form onSubmit={submit} className="form card">
      <h3>Bulk Import Voters (JSON)</h3>
      <p className="muted">Paste a JSON array of voter records to create many voters at once. Each voter needs at least name, email, and password.</p>
      {msg && <Alert type="success" message={msg} />}
      {err && <Alert type="error" message={err} />}
      <textarea rows="8" value={json} onChange={e => setJson(e.target.value)} />
      <button type="submit" disabled={!orgId}>Import</button>
      {!orgId && <div className="muted">Select an organization first.</div>}
    </form>
  );
}
