import React, { useState } from 'react';
import { Building2, Radar, ShieldCheck, Sparkles } from 'lucide-react';
import api from '../api';
import Alert from './Alert';

export default function AdminLogin({ onSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    passwordConfirm: '',
    role: 'superadmin',
    organizationId: '',
  });

  const getApiErrorMessage = (err, fallback) => {
    const status = err?.response?.status;
    const data = err?.response?.data;

    if (status === 429) {
      return 'Too many attempts. Please wait one minute and try again.';
    }

    if (data?.error) return data.error;
    if (data?.message) return data.message;

    if (data?.errors && typeof data.errors === 'object') {
      const first = Object.values(data.errors).flat()[0];
      if (first) return String(first);
    }

    return fallback;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.post('/admin/auth/login', {
        email,
        password,
      });

      localStorage.setItem('adminToken', res.data.token);
      localStorage.setItem('adminUser', JSON.stringify(res.data.user));
      api.defaults.headers.common.Authorization = `Bearer ${res.data.token}`;

      onSuccess(res.data.user);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Login failed'));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (formData.password !== formData.passwordConfirm) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      await api.post('/admin/auth/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        password_confirmation: formData.passwordConfirm,
        role: formData.role,
        organization_id: formData.organizationId || null,
      });

      const loginRes = await api.post('/admin/auth/login', {
        email: formData.email,
        password: formData.password,
      });

      localStorage.setItem('adminToken', loginRes.data.token);
      localStorage.setItem('adminUser', JSON.stringify(loginRes.data.user));
      api.defaults.headers.common.Authorization = `Bearer ${loginRes.data.token}`;
      sessionStorage.setItem(
        'adminRegistrationSuccess',
        'Profile created successfully. Welcome to the admin dashboard.'
      );

      onSuccess(loginRes.data.user);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-openx-root" role="main" aria-label="Admin command center access">
      <div className="admin-openx-spotlight" aria-hidden="true"></div>

      <header className="admin-openx-head">
        <div className="admin-openx-brand-badge">EV</div>
        <div>
          <p className="admin-openx-brand">Election Nexus</p>
          <p className="admin-openx-sub">Secure governance and election operations</p>
        </div>
      </header>

      <div className="admin-openx-layout">
        <section className="admin-openx-story" aria-label="Platform trust summary">
          <p className="admin-openx-kicker">Election Nexus Control Layer</p>
          <h1>{isRegistering ? 'Administrator Onboarding Workspace' : 'Administrative Command Workspace'}</h1>
          <p>
            This workspace is designed for institutions that require verifiable controls,
            transparent process readiness, and dependable operational continuity.
          </p>
          <div className="admin-openx-proof-grid">
            <article>
              <ShieldCheck size={16} />
              <span>Identity-bound administrative access</span>
            </article>
            <article>
              <Radar size={16} />
              <span>Real-time monitoring of critical actions</span>
            </article>
            <article>
              <Sparkles size={16} />
              <span>Audit-ready records for every cycle</span>
            </article>
            <article>
              <Building2 size={16} />
              <span>Structured controls across organizations</span>
            </article>
          </div>
        </section>

        <section className="admin-openx-workspace" aria-label={isRegistering ? 'Registration workspace' : 'Login workspace'}>
          <div className="admin-openx-workspace-head">
            <div>
              <p className="admin-openx-workspace-kicker">Secure Command Access</p>
              <h2>{isRegistering ? 'Create Administrator Account' : 'Sign In to Command Center'}</h2>
            </div>
          </div>

          {error && <Alert type="error" message={error} />}

          {!isRegistering ? (
            <form onSubmit={handleLogin} className="form admin-openx-form">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                required
              />

              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="******"
                required
              />

              <button type="submit" disabled={loading}>
                {loading ? 'Logging in...' : 'Login'}
              </button>

              <p className="admin-openx-switch-line">
                First time?{' '}
                <button type="button" className="auth-link-btn" onClick={() => setIsRegistering(true)}>
                  Create account
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="form admin-openx-form">
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />

              <label htmlFor="regEmail">Email</label>
              <input
                id="regEmail"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />

              <label htmlFor="regPassword">Password</label>
              <input
                id="regPassword"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />

              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                id="confirmPassword"
                type="password"
                value={formData.passwordConfirm}
                onChange={(e) => setFormData({ ...formData, passwordConfirm: e.target.value })}
                required
              />

              <label htmlFor="role">Role</label>
              <select
                id="role"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              >
                <option value="superadmin">Super Admin</option>
                <option value="orgadmin">Org Admin</option>
                <option value="election_officer">Election Officer</option>
                <option value="observer">Observer</option>
              </select>

              <button type="submit" disabled={loading}>
                {loading ? 'Registering...' : 'Register'}
              </button>

              <p className="admin-openx-switch-line">
                Already have an account?{' '}
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => {
                    setIsRegistering(false);
                    setError(null);
                  }}
                >
                  Login
                </button>
              </p>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
