
import React, { useEffect, useState } from 'react';
import api from '../api';
import Alert from './Alert';

export default function AdminElectionForm({ orgId, orgName, onCreated }) {
  const [organizationName, setOrganizationName] = useState(orgName || '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [position, setPosition] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  // Always private for this admin section, but show the select as disabled
  const [electionMode] = useState('private');
  const [adminContactEmail, setAdminContactEmail] = useState('');
  const [method, setMethod] = useState('');
  const [voterCap, setVoterCap] = useState('');
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);

  useEffect(() => {
    setOrganizationName(orgName || '');
  }, [orgName]);

  const submit = async (e) => {
    e.preventDefault();
    setMsg(null); setErr(null);
    try {
      const payload = {
        organization_id: orgId,
        organization_name: organizationName,
        title,
        description,
        position,
        start_time: start,
        end_time: end,
        election_mode: electionMode,
        admin_contact_email: adminContactEmail,
        voting_method: method || null,
        voter_cap: voterCap ? Number(voterCap) : null,
        status: 'draft',
      };
      const { data } = await api.post('/elections', payload);
      setMsg('Election created');
      setTitle(''); setDescription(''); setPosition(''); setStart(''); setEnd(''); setElectionMode('private'); setMethod(''); setVoterCap('');
      onCreated?.(data);
    } catch (error) {
      setErr(error.response?.data?.error || 'Create failed');
    }
  };

  return (
    <form onSubmit={submit} className="form card max-w-lg mx-auto">
      <h3 className="text-2xl font-semibold text-center text-gray-900 mb-4 tracking-tight">Create Election</h3>
      {msg && <Alert type="success" message={msg} />}
      {err && <Alert type="error" message={err} />}
      <label htmlFor="orgName">Organization Name</label>
      <input
        id="orgName"
        value={organizationName}
        onChange={e => setOrganizationName(e.target.value)}
        required
        disabled={!orgId}
        readOnly={!!orgId}
        placeholder="Auto-filled after selecting an organization"
        title="The name of the organization running this election. Auto-filled from your selection."
      />
      <label htmlFor="title">Title</label>
      <input
        id="title"
        value={title}
        onChange={e => setTitle(e.target.value)}
        required
        title="The official title of the election (e.g., '2026 Board Election')."
      />
      <label htmlFor="description">Election Description</label>
      <textarea
        id="description"
        value={description}
        onChange={e => setDescription(e.target.value)}
        required
        rows={3}
        title="A brief description of the election's purpose, rules, or any important details."
      />
      <label htmlFor="position">Position</label>
      <input
        id="position"
        value={position}
        onChange={e => setPosition(e.target.value)}
        title="The position or office being contested (e.g., 'President', 'Secretary')."
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="start">Start Time</label>
          <input
            id="start"
            type="datetime-local"
            value={start}
            onChange={e => setStart(e.target.value)}
            required
            title="The date and time when voting will begin."
          />
        </div>
        <div>
          <label htmlFor="end">End Time</label>
          <input
            id="end"
            type="datetime-local"
            value={end}
            onChange={e => setEnd(e.target.value)}
            required
            title="The date and time when voting will end."
          />
        </div>
      </div>
      <label htmlFor="electionMode">Election Type</label>
      <select
        id="electionMode"
        value={electionMode}
        disabled
        title="This election is private and invite-only."
      >
        <option value="private">Private Election</option>
      </select>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="adminContactEmail">Admin Contact Email</label>
          <input
            id="adminContactEmail"
            type="email"
            value={adminContactEmail}
            onChange={e => setAdminContactEmail(e.target.value)}
            required
            title="The email address for the election administrator. Used for notifications and support."
          />
        </div>
        <div>
          <label htmlFor="method">Voting Method</label>
          <input
            id="method"
            value={method}
            onChange={e => setMethod(e.target.value)}
            placeholder="e.g., electronic"
            title="How votes will be cast (e.g., 'electronic', 'paper')."
          />
        </div>
      </div>
      <label htmlFor="voterCap">Voter Cap</label>
      <input
        id="voterCap"
        value={voterCap}
        onChange={e => setVoterCap(e.target.value)}
        type="number"
        min="1"
        title="Maximum number of voters allowed to participate. Leave blank for no limit."
      />
      <button type="submit" disabled={!orgId}>Create</button>
      {!orgId && <div className="muted text-xs mt-1">Select an organization first. If none are available, ask a superadmin to create or assign one.</div>}
    </form>
  );
}
