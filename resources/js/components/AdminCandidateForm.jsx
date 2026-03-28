import React, { useState } from 'react';
import api from '../api';
import Alert from './Alert';

export default function AdminCandidateForm({ orgId, electionId, onCreated }) {
  const [name, setName] = useState('');
  const [party, setParty] = useState('');
  const [position, setPosition] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [manifesto, setManifesto] = useState('');
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);

  const uploadPhoto = async () => {
    if (!photoFile) return null;
    const form = new FormData();
    form.append('photo', photoFile);
    const { data } = await api.post('/uploads/candidate-photo', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.url;
  };

  const submit = async (e) => {
    e.preventDefault();
    setMsg(null); setErr(null);
    try {
      let uploadedUrl = photoUrl;
      if (photoFile) uploadedUrl = await uploadPhoto();
      const { data } = await api.post('/candidates', {
        election_id: electionId,
        name,
        party,
        position,
        photo_url: uploadedUrl,
        manifesto,
      });
      setMsg('Candidate created');
      setName(''); setParty(''); setPosition(''); setPhotoUrl(''); setManifesto(''); setPhotoFile(null);
      onCreated?.(data);
    } catch (error) {
      setErr(error.response?.data?.error || 'Create failed');
    }
  };

  return (
    <form onSubmit={submit} className="form card">
      <h3>Add Candidate</h3>
      {msg && <Alert type="success" message={msg} />}
      {err && <Alert type="error" message={err} />}
      <label>Name</label>
      <input value={name} onChange={e => setName(e.target.value)} required title="Full name of the candidate." />
      <label>Party</label>
      <input value={party} onChange={e => setParty(e.target.value)} title="Political party or group (optional)." />
      <label>Position</label>
      <input value={position} onChange={e => setPosition(e.target.value)} title="Position the candidate is contesting for (e.g., President)." />
      <label>Photo URL</label>
      <input value={photoUrl} onChange={e => setPhotoUrl(e.target.value)} title="URL to the candidate's photo (optional)." />
      <label>Or Upload Photo</label>
      <input type="file" accept="image/*" onChange={e => setPhotoFile(e.target.files?.[0] || null)} title="Upload a photo of the candidate (optional)." />
      <label>Manifesto</label>
      <textarea value={manifesto} onChange={e => setManifesto(e.target.value)} rows="3" title="Short manifesto or campaign message (optional)." />
      <button type="submit" disabled={!electionId}>Create</button>
      {!electionId && <div className="muted">Select an election first.</div>}
    </form>
  );
}
