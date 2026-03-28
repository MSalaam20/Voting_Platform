import React, { useEffect, useMemo, useState } from 'react';
import api from '../api';
import Alert from './Alert';

export default function VoterAssignmentPanel({ orgId, electionId, onUpdated }) {
  const [voters, setVoters] = useState([]);
  const [assignedRows, setAssignedRows] = useState([]);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [assignAsAccredited, setAssignAsAccredited] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);

  const assignedMap = useMemo(() => {
    const map = new Map();
    assignedRows.forEach((row) => map.set(Number(row.voter_id), row));
    return map;
  }, [assignedRows]);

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

  const load = async () => {
    if (!orgId || !electionId) {
      setVoters([]);
      setAssignedRows([]);
      return;
    }

    try {
      const [{ data: voterRows }, { data: invitationRows }] = await Promise.all([
        api.get('/voters'),
        api.get(`/admin/elections/${electionId}/invitations`),
      ]);

      const orgVoters = Array.isArray(voterRows)
        ? voterRows.filter((v) => Number(v.organization_id) === Number(orgId))
        : [];

      setVoters(orgVoters);
      setAssignedRows(Array.isArray(invitationRows) ? invitationRows : []);
    } catch (error) {
      setErr(apiErrorMessage(error, 'Failed to load voter assignment data'));
    }
  };

  useEffect(() => {
    load();
  }, [orgId, electionId]);

  const toggleSelected = (voterId) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(voterId)) {
        next.delete(voterId);
      } else {
        next.add(voterId);
      }
      return next;
    });
  };

  const assignSelected = async () => {
    if (!electionId) {
      setErr('Select an election first.');
      return;
    }
    if (!selectedIds.size) {
      setErr('Select at least one voter to assign.');
      return;
    }

    setBusy(true);
    setErr(null);
    setMsg(null);

    try {
      const payloads = Array.from(selectedIds).map((voterId) => (
        api.post(`/elections/${electionId}/assign-voter`, {
          voter_id: voterId,
          eligible: true,
          accredited: assignAsAccredited,
          organization_id: orgId,
        })
      ));

      await Promise.all(payloads);
      setMsg(`Assigned ${selectedIds.size} voter(s) to the election.`);
      setSelectedIds(new Set());
      await load();
      if (typeof onUpdated === 'function') {
        await onUpdated();
      }
    } catch (error) {
      setErr(apiErrorMessage(error, 'Failed to assign selected voters'));
    } finally {
      setBusy(false);
    }
  };

  const assignedCount = assignedRows.length;

  return (
    <div className="card">
      <h3>Assign Voters To Election</h3>
      <p className="muted">Select uploaded voters and map them to the selected election as eligible participants.</p>
      {msg && <Alert type="success" message={msg} />}
      {err && <Alert type="error" message={err} />}

      <div className="statgrid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', marginBottom: '12px' }}>
        <div className="stat">
          <div className="stat-label">Organization Voters</div>
          <div className="stat-value">{voters.length}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Already Assigned</div>
          <div className="stat-value">{assignedCount}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Selected</div>
          <div className="stat-value">{selectedIds.size}</div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
        <label style={{ margin: 0, textTransform: 'none', letterSpacing: 0, fontSize: '13px' }}>
          <input
            type="checkbox"
            checked={assignAsAccredited}
            onChange={(e) => setAssignAsAccredited(e.target.checked)}
            style={{ marginRight: '8px' }}
          />
          Mark as accredited while assigning
        </label>
        <button type="button" onClick={assignSelected} disabled={busy || !selectedIds.size}>
          Assign Selected Voters
        </button>
      </div>

      <div className="elections-table">
        <table>
          <thead>
            <tr>
              <th>Select</th>
              <th>Name</th>
              <th>Email</th>
              <th>Current Assignment</th>
            </tr>
          </thead>
          <tbody>
            {voters.length === 0 ? (
              <tr>
                <td colSpan={4} className="muted">No voters available for this organization yet.</td>
              </tr>
            ) : voters.map((voter) => {
              const voterId = Number(voter.id);
              const assigned = assignedMap.get(voterId);
              return (
                <tr key={voter.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.has(voterId)}
                      onChange={() => toggleSelected(voterId)}
                    />
                  </td>
                  <td>{voter.name}</td>
                  <td>{voter.email}</td>
                  <td>
                    {assigned
                      ? `Assigned | eligible: ${assigned.eligible ? 'yes' : 'no'} | accredited: ${assigned.accredited ? 'yes' : 'no'} | voted: ${assigned.has_voted ? 'yes' : 'no'}`
                      : 'Not assigned'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
