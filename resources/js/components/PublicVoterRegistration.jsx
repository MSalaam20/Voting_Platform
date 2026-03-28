import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import Alert from './Alert';
import AppShell from './AppShell';

export default function PublicVoterRegistration() {
  const { electionId } = useParams();
  const navigate = useNavigate();
  const [phase, setPhase] = useState('register');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const [selectedElection, setSelectedElection] = useState(null);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    nationalId: '',
    verificationMethod: 'email_otp',
    otpCode: '',
  });

  useEffect(() => {
    const loadElection = async () => {
      try {
        const { data } = await api.get('/elections/status');
        const election = Array.isArray(data)
          ? data.find((e) => Number(e.id) === Number(electionId))
          : null;
        setSelectedElection(election || null);
      } catch {
        // keep page functional even if details fail to load
      }
    };
    loadElection();
  }, [electionId]);

  const electionLabel = useMemo(() => {
    if (!selectedElection) return `Election #${electionId}`;
    return `${selectedElection.title}`;
  }, [selectedElection, electionId]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    setLoading(true);
    try {
      const { data } = await api.post(`/public/elections/${electionId}/register`, {
        full_name: form.fullName,
        email: form.email,
        phone: form.phone,
        national_id: form.nationalId,
        verification_method: form.verificationMethod,
      });
      setMsg(data?.message || 'Registration initiated. OTP sent.');
      setPhase('verify');
    } catch (error) {
      setErr(error.response?.data?.error || error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    setLoading(true);
    try {
      const { data } = await api.post(`/public/elections/${electionId}/verify-registration`, {
        email: form.email,
        otp_code: form.otpCode,
        browser_fingerprint: [navigator.userAgent, navigator.language].join('|').slice(0, 120),
      });

      localStorage.setItem('token', data.token);
      setMsg('Verification successful. Redirecting to voting workspace...');
      setTimeout(() => {
        navigate(`/voter?entry=ballot&election_id=${encodeURIComponent(electionId)}`);
      }, 500);
    } catch (error) {
      setErr(error.response?.data?.error || error.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell
      title="Public Election Registration"
      subtitle={`Register and verify identity for ${electionLabel}.`}
      actions={<span className="pill">Public Registration</span>}
    >
      {msg && <Alert type="success" message={msg} />}
      {err && <Alert type="error" message={err} />}

      {phase === 'register' ? (
        <form onSubmit={handleRegister} className="form card">
          <h3>Step 1: Register to Vote</h3>
          <label>Full Name</label>
          <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />

          <label>Email</label>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />

          <label>Phone</label>
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />

          <label>National ID</label>
          <input value={form.nationalId} onChange={(e) => setForm({ ...form, nationalId: e.target.value })} required />

          <label>Verification Method</label>
          <select value={form.verificationMethod} onChange={(e) => setForm({ ...form, verificationMethod: e.target.value })}>
            <option value="email_otp">Email OTP</option>
            <option value="sms_otp">SMS OTP</option>
          </select>

          <button type="submit" disabled={loading}>{loading ? 'Submitting...' : 'Register'}</button>
        </form>
      ) : (
        <form onSubmit={handleVerify} className="form card">
          <h3>Step 2: Verify OTP</h3>
          <p className="muted">Enter the one-time code sent to your selected verification channel.</p>

          <label>Email</label>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />

          <label>OTP Code</label>
          <input value={form.otpCode} onChange={(e) => setForm({ ...form, otpCode: e.target.value })} required />

          <button type="submit" disabled={loading}>{loading ? 'Verifying...' : 'Verify and Continue'}</button>
          <button type="button" className="btn-ghost" onClick={() => setPhase('register')}>Back</button>
        </form>
      )}
    </AppShell>
  );
}
