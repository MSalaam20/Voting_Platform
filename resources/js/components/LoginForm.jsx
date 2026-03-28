import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import Alert from './Alert';
import AppShell from './AppShell';

export default function LoginForm() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [phase, setPhase] = useState('request'); // request -> verify
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const [birthdate, setBirthdate] = useState('');
  const [passcode, setPasscode] = useState('');
  const [phoneLast4, setPhoneLast4] = useState('');
  const [inviteContext, setInviteContext] = useState(null);
  const [flowContext, setFlowContext] = useState('otp');

  const browserFingerprint = () => {
    const raw = [navigator.userAgent, navigator.language, Intl.DateTimeFormat().resolvedOptions().timeZone].join('|');
    return btoa(unescape(encodeURIComponent(raw))).slice(0, 120);
  };

  // Debug: confirm component mounted
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const flow = params.get('flow');
    const inviteToken = params.get('invite_token');
    const inviteSignature = params.get('sig');
    const electionId = params.get('election_id');
    const voterId = params.get('voter_id');

    const normalizedFlow = flow === 'identity' || flow === 'otp' ? flow : 'otp';
    if (flow !== normalizedFlow) {
      params.set('flow', normalizedFlow);
      const next = `${window.location.pathname}?${params.toString()}`;
      window.history.replaceState({}, '', next);
    }
    setFlowContext(normalizedFlow);

    if (inviteToken && inviteSignature && electionId && voterId) {
      setInviteContext({ inviteToken, inviteSignature, electionId: Number(electionId), voterId: Number(voterId) });
      setPhase('invite-verify');
    }
  }, []);

  const requestOtp = async (e) => {
    e.preventDefault();
    setErr(null); setMsg(null);
    try {
      const { data } = await api.post('/auth/request-otp', { email });
      setMsg('OTP sent. (Debug code: ' + data.debug_code + ')');
      setPhase('verify');
    } catch (error) {
      setErr(error.response?.data?.error || 'Failed to request OTP');
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    setErr(null); setMsg(null);
    try {
      const { data } = await api.post('/auth/login-otp', { email, code });
      localStorage.setItem('token', data.token);
      setMsg('Logged in! Redirecting to voter dashboard...');
      setTimeout(() => { navigate('/voter'); }, 500);
    } catch (error) {
      setErr(error.response?.data?.error || 'Invalid code');
    }
  };

  const verifyInvitation = async (e) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    if (!inviteContext) {
      setErr('Invitation context not found');
      return;
    }

    if (!birthdate && !passcode && !phoneLast4) {
      setErr('Enter at least one verification factor');
      return;
    }

    try {
      const { data } = await api.post('/auth/invite-verify', {
        invite_token: inviteContext.inviteToken,
        invite_signature: inviteContext.inviteSignature,
        election_id: inviteContext.electionId,
        voter_id: inviteContext.voterId,
        birthdate: birthdate || null,
        passcode: passcode || null,
        phone_last4: phoneLast4 || null,
        browser_fingerprint: browserFingerprint(),
      });

      localStorage.setItem('token', data.token);
      setMsg('Verification successful. Redirecting to your election...');
      setTimeout(() => {
        navigate(`/voter?election_id=${encodeURIComponent(inviteContext.electionId)}`);
      }, 500);
    } catch (error) {
      setErr(error.response?.data?.error || 'Verification failed');
    }
  };

  return (
    <AppShell
      title="Voter Login"
      subtitle={flowContext === 'identity'
        ? 'Identity verification flow for invitation-based or controlled-access voting.'
        : 'Secure one-time access to your election ballot.'}
      actions={<span className="pill">{flowContext === 'identity' ? 'Identity Check' : 'OTP Required'}</span>}
    >
      {msg && <Alert type="success" message={msg} />}
      {err && <Alert type="error" message={err} />}
      <div style={{ marginTop: '20px' }}>
        {phase === 'invite-verify' ? (
          <div>
            <h3>Step 1: Verify Identity</h3>
            <p className="muted">Use at least one verification factor before ballot access.</p>
            <form onSubmit={verifyInvitation} className="form">
              <label>Birthdate (optional)</label>
              <input type="date" value={birthdate} onChange={e => setBirthdate(e.target.value)} />

              <label>Custom Passcode (optional)</label>
              <input type="password" value={passcode} onChange={e => setPasscode(e.target.value)} placeholder="Enter your passcode" />

              <label>Last 4 Digits of Phone (optional)</label>
              <input type="text" maxLength={4} value={phoneLast4} onChange={e => setPhoneLast4(e.target.value.replace(/\D+/g, ''))} placeholder="1234" />

              <button type="submit" className="btn btn-primary" style={{ marginTop: '16px' }}>Verify & Continue</button>
            </form>
          </div>
        ) : phase === 'request' ? (
          <div>
            <h3>Step 1: Request OTP Code</h3>
            <form onSubmit={requestOtp} className="form">
              <label>Email Address</label>
              <input 
                type="email"
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                placeholder="Enter your email"
                required 
              />
              <button type="submit" className="btn btn-primary" style={{ marginTop: '16px' }}>Send OTP</button>
            </form>
          </div>
        ) : (
          <div>
            <h3>Step 2: Verify OTP Code</h3>
            <p className="muted">Check your email for the OTP code</p>
            <form onSubmit={verifyOtp} className="form">
              <label>OTP Code</label>
              <input 
                type="text"
                value={code} 
                onChange={e => setCode(e.target.value)} 
                placeholder="Enter the 6-digit code"
                required 
              />
              <button type="submit" className="btn btn-primary" style={{ marginTop: '16px' }}>Verify & Login</button>
              <button 
                type="button" 
                className="btn btn-secondary" 
                style={{ marginTop: '8px' }}
                onClick={() => { setPhase('request'); setEmail(''); setCode(''); }}
              >
                Back to Email
              </button>
            </form>
          </div>
        )}
      </div>
    </AppShell>
  );
}
