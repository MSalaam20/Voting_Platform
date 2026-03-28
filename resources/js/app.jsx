import './bootstrap';
import '../css/app.css';
import './styles.css';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import ResultsDashboard from './components/ResultsDashboard';
import LoginForm from './components/LoginForm';
import VoterDashboard from './components/VoterDashboard';
import AdminPanel from './components/AdminPanel';
import PublicVoterRegistration from './components/PublicVoterRegistration';
import { StatusDashboard as GESStatusDashboard, ElectionDetails as GESElectionDetails, Transparency as GESTransparency } from './components/GESPublic';
import InternationalLanding from './components/InternationalLanding';
import VoterTransparencyPortal from './components/VoterTransparencyPortal';
import GESAdminPanel from './components/GESAdminPanel/AdminPanel';
import VoterPortalApp from './components/VoterPortal/App';

document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  if (body) {
    body.classList.remove('theme-landing', 'theme-openx');
    const params = new URLSearchParams(window.location.search);
    const openxView = params.get('view') === 'openx';
    if (window.location.pathname.startsWith('/app') || openxView) {
      body.classList.add('theme-openx');
    } else {
      body.classList.add('theme-landing');
    }
  }

  const resultsEl = document.getElementById('results-dashboard');
  if (resultsEl) {
    const electionId = resultsEl.dataset.electionId || 1;
    createRoot(resultsEl).render(<ResultsDashboard electionId={electionId} />);
  }

  const spaEl = document.getElementById('app');
  if (spaEl) {
    createRoot(spaEl).render(
      <BrowserRouter basename="/app">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginForm />} />
          <Route path="/voter" element={<VoterDashboard />} />
          <Route path="/admin/*" element={<AdminPanel />} />
          <Route path="/register/:electionId" element={<PublicVoterRegistration />} />
          <Route path="/ges/admin" element={<GESAdminPanel />} />
          <Route path="/transparency" element={<VoterTransparencyPortal />} />
          <Route path="/ges/status" element={<GESStatusDashboard />} />
          <Route path="/ges/election/:id" element={<GESElectionDetails />} />
          <Route path="/ges/transparency/:id" element={<GESTransparency />} />
          <Route path="/access/*" element={<VoterPortalApp />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    );
  }

  const transparencyEl = document.getElementById('transparency-dashboard');
  if (transparencyEl) {
    const electionId = transparencyEl.dataset.electionId || 1;
    createRoot(transparencyEl).render(<PublicTransparency electionId={electionId} />);
  }

  const statusEl = document.getElementById('status-list');
  if (statusEl) {
    createRoot(statusEl).render(<PublicElectionStatus />);
  }

  const homeEl = document.getElementById('home-landing-app');
  if (homeEl) {
    createRoot(homeEl).render(<InternationalLanding />);
  }

});
