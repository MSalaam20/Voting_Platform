import React, { useEffect, useRef, useState } from 'react';
import api from '../api';
import Alert from './Alert';
import ResultsDashboard from './ResultsDashboard';
import AnalyticsDashboard from './AnalyticsDashboard';
import UserManagement from './UserManagement';
import AdminOrgForm from './AdminOrgForm';
import AdminElectionForm from './AdminElectionForm';
import AdminCandidateForm from './AdminCandidateForm';
import VoterDocumentUploadForm from './VoterDocumentUploadForm';
import VoterAssignmentPanel from './VoterAssignmentPanel';
import ElectionReadinessPanel from './ElectionReadinessPanel';
import ElectionInvitationsPanel from './ElectionInvitationsPanel';
import AdminLogin from './AdminLogin';
import AppShell from './AppShell';
import MetricCard from './MetricCard';
import WorkflowTracker from './WorkflowTracker';
import QuickActionCard from './QuickActionCard';
import InsightPanel from './InsightPanel';
import { Bell, Building2, ChartNoAxesCombined, ListChecks, Mail, ShieldCheck, UserCog, Users, Vote } from 'lucide-react';

export default function AdminPanel() {
  const [currentUser, setCurrentUser] = useState(null);
  const [elections, setElections] = useState([]);
  const [voters, setVoters] = useState([]);
  const [logs, setLogs] = useState([]);
  const [orgs, setOrgs] = useState([]);
  const [liveTracker, setLiveTracker] = useState(null);
  const [err, setErr] = useState(null);
  const [selectedElection, setSelectedElection] = useState(null);
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [editingOrgId, setEditingOrgId] = useState(null);
  const [orgDraft, setOrgDraft] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    logo_url: '',
    invite_domain: '',
  });
  const [activeTab, setActiveTab] = useState('overview'); // overview, analytics, users, management
  const [entryContext, setEntryContext] = useState('command');
  const [successNotice, setSuccessNotice] = useState(null);
  const [activeWorkflowSection, setActiveWorkflowSection] = useState(null);
  const [overviewConsoleView, setOverviewConsoleView] = useState('snapshot');
  const [isDownloadingReport, setIsDownloadingReport] = useState(false);
  const [isDownloadingHealth, setIsDownloadingHealth] = useState(false);
  const [readiness, setReadiness] = useState(null);
  const [showAlertsMenu, setShowAlertsMenu] = useState(false);
  const alertsMenuRef = useRef(null);

  const selectedOrganization = orgs.find((o) => Number(o.id) === Number(selectedOrg));
  const hasSelectedOrg = Boolean(selectedOrganization);
  const selectedElectionRecord = elections.find((e) => Number(e.id) === Number(selectedElection));
  const selectedOrgElections = hasSelectedOrg
    ? elections.filter((e) => Number(e.organization_id) === Number(selectedOrg))
    : [];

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

  const totalElections = elections.length;
  const scopedElections = currentUser?.role === 'superadmin' && hasSelectedOrg
    ? elections.filter((e) => Number(e.organization_id) === Number(selectedOrg))
    : elections;
  const scopedVoters = currentUser?.role === 'superadmin' && hasSelectedOrg
    ? voters.filter((v) => Number(v.organization_id) === Number(selectedOrg))
    : voters;
  const activeElections = scopedElections.filter((e) => ['open', 'scheduled'].includes(String(e.status || '').toLowerCase())).length;
  const totalRegisteredVoters = scopedVoters.length;
  const totalVotesCast = scopedElections.reduce((sum, e) => sum + Number(e.votes_cast ?? 0), 0);
  const turnoutPct = totalRegisteredVoters > 0
    ? Number(((totalVotesCast / totalRegisteredVoters) * 100).toFixed(2))
    : 0;
  const electionRows = scopedElections.map((e) => {
    const registered = Number(e.registered_voters || 0);
    const cast = Number(e.votes_cast || 0);
    const turnout = registered > 0 ? Number(((cast / registered) * 100).toFixed(2)) : 0;
    return { election: e, registered, cast, turnout };
  });
  const topTurnoutElection = electionRows.length > 0
    ? electionRows.reduce((best, row) => (row.turnout > best.turnout ? row : best), electionRows[0])
    : null;
  const highestParticipationElection = electionRows.length > 0
    ? electionRows.reduce((best, row) => (row.cast > best.cast ? row : best), electionRows[0])
    : null;
  const pendingElectionCount = scopedElections.filter((e) => ['draft', 'scheduled'].includes(String(e.status || '').toLowerCase())).length;
  const completedElectionCount = scopedElections.filter((e) => ['closed', 'archived'].includes(String(e.status || '').toLowerCase())).length;
  const recentFailureEvents = logs.filter((log) => /fail|error|exception|smtp/i.test(String(log.action || ''))).length;
  const openElectionTurnout = selectedElectionRecord && String(selectedElectionRecord.status || '').toLowerCase() === 'open'
    ? Number(liveTracker?.turnout || 0)
    : null;
  const operationalAlerts = [
    currentUser?.role === 'superadmin' && !hasSelectedOrg ? 'Select an organization to avoid cross-org mistakes.' : null,
    selectedElection && readiness && String(readiness.status || '').toLowerCase() === 'open' && !readiness.ready_to_open
      ? 'Election is open but readiness checks are incomplete. Review lifecycle controls.'
      : null,
    selectedElection && readiness && (readiness.counts?.assigned ?? 0) > 0 && !(readiness.checklist?.links_sent_threshold_met)
      ? `Verification links are below threshold (${readiness.counts?.verification_links_sent ?? 0}/${readiness.counts?.links_threshold_target ?? 0}).`
      : null,
    openElectionTurnout !== null && openElectionTurnout < 10
      ? 'Turnout is currently low for an open election. Consider reminders.'
      : null,
    openElectionTurnout !== null && openElectionTurnout > 95
      ? 'Turnout spike detected on open election. Review live activity and audit trail.'
      : null,
    recentFailureEvents > 0
      ? `Recent failure/error audit events detected: ${recentFailureEvents}. Review Activity Log.`
      : null,
  ].filter(Boolean);
  const workflowProgressSteps = [
    { id: 'organization', label: 'Organization', done: hasSelectedOrg },
    { id: 'election', label: 'Election', done: Boolean(selectedElection) },
    { id: 'candidates', label: 'Candidates', done: (readiness?.counts?.candidates ?? 0) > 0 },
    { id: 'voters', label: 'Voters Uploaded', done: scopedVoters.length > 0 },
    { id: 'assignment', label: 'Voters Assigned', done: (readiness?.counts?.assigned ?? 0) > 0 },
    { id: 'verification', label: 'Verification Links', done: Boolean(readiness?.checklist?.links_sent_threshold_met) },
    { id: 'invitations', label: 'Invitations', done: (readiness?.counts?.invitations_sent ?? 0) > 0 },
    { id: 'readiness', label: 'Ready To Open', done: Boolean(readiness?.ready_to_open) },
  ];
  const completedWorkflowSteps = workflowProgressSteps.filter((step) => step.done).length;
  const workflowProgressPercent = workflowProgressSteps.length > 0
    ? Math.round((completedWorkflowSteps / workflowProgressSteps.length) * 100)
    : 0;

  const quickActions = [
    currentUser?.role === 'superadmin'
      ? { key: 'organization', label: '1. Create Organization', section: 'organization', requiresOrg: false, requiresElection: false, lockReason: null }
      : null,
    { key: 'election', label: '2. Create Election', section: 'election', requiresOrg: true, requiresElection: false, lockReason: !hasSelectedOrg ? 'Select an organization first.' : null },
    { key: 'candidates', label: '3. Add Candidates', section: 'candidates', requiresOrg: true, requiresElection: true, lockReason: !hasSelectedOrg ? 'Select an organization first.' : null },
    { key: 'voters', label: '4. Upload Voters', section: 'voters', requiresOrg: true, requiresElection: false, lockReason: !hasSelectedOrg ? 'Select an organization first.' : null },
    { key: 'verification', label: '5. Send Verification', section: 'verification', requiresOrg: true, requiresElection: false, lockReason: !hasSelectedOrg ? 'Select an organization first.' : null },
    { key: 'reports', label: '6. Download Reports', section: 'reports', requiresOrg: false, requiresElection: true, lockReason: null },
  ].filter(Boolean);

  const workflowMeta = {
    organization: {
      title: 'Organization Governance Setup',
      description: 'Configure institutional ownership, branding, and governance domain controls.',
    },
    election: {
      title: 'Election Configuration',
      description: 'Define election profile, schedule, and operational rules for the selected organization.',
    },
    candidates: {
      title: 'Candidate Configuration',
      description: 'Register and verify candidates participating in the selected election.',
    },
    voters: {
      title: 'Voter Intake',
      description: 'Upload and register voter records under controlled intake procedures.',
    },
    assignment: {
      title: 'Voter Assignment',
      description: 'Map voters to the active election context and enforce one-voter integrity.',
    },
    verification: {
      title: 'Verification Controls',
      description: 'Issue and monitor verification links to establish trusted voter eligibility.',
    },
    invitations: {
      title: 'Invitation Operations',
      description: 'Send secure invitations and track acknowledgement readiness.',
    },
    readiness: {
      title: 'Readiness Validation',
      description: 'Review mandatory checks before transitioning an election to open state.',
    },
    lifecycle: {
      title: 'Lifecycle Governance',
      description: 'Control status transitions across draft, scheduled, open, closed, and archived.',
    },
    monitor: {
      title: 'Live Monitoring',
      description: 'Observe turnout, participation activity, and live election operations.',
    },
    reports: {
      title: 'Reporting and Exports',
      description: 'Generate compliance and operational reports for audits and records.',
    },
  };

  const primaryNavItems = [
    { key: 'dashboard', label: 'Dashboard', icon: ChartNoAxesCombined },
    ...(currentUser?.role === 'superadmin' ? [{ key: 'organization', label: 'Create Organization', icon: Building2 }] : []),
    { key: 'election', label: 'Create Election', icon: ListChecks },
    { key: 'candidates', label: 'Add Candidates', icon: ShieldCheck },
    { key: 'voters', label: 'Upload Voters', icon: Users },
    { key: 'verification', label: 'Send Verification', icon: Mail },
    { key: 'reports', label: 'Download Reports', icon: ListChecks },
    { key: 'monitoring', label: 'Monitoring', icon: ChartNoAxesCombined },
    { key: 'audit', label: 'Audit Logs', icon: ShieldCheck },
    { key: 'settings', label: 'Settings', icon: UserCog },
  ];

  const resolvePrimaryActive = () => {
    if (activeTab === 'analytics') return 'monitoring';
    if (activeTab === 'users' || activeTab === 'management') return 'settings';
    if (activeWorkflowSection === 'organization') return 'organization';
    if (activeWorkflowSection === 'election') return 'election';
    if (activeWorkflowSection === 'candidates') return 'candidates';
    if (activeWorkflowSection === 'voters' || activeWorkflowSection === 'assignment') return 'voters';
    if (activeWorkflowSection === 'verification') return 'verification';
    if (activeWorkflowSection === 'reports') return 'reports';
    if (activeWorkflowSection === 'invitations') return 'invitations';
    if (activeWorkflowSection === 'monitor') return 'monitoring';
    if (activeTab === 'overview') return 'dashboard';
    return 'dashboard';
  };

  const navigatePrimary = (key) => {
    setErr(null);

    if (key === 'dashboard') {
      setActiveTab('overview');
      setActiveWorkflowSection(null);
      return;
    }

    if (key === 'organization') {
      setActiveTab('workflows');
      openWorkflowSection('organization', { requireOrg: false });
      return;
    }

    if (key === 'election') {
      setActiveTab('workflows');
      openWorkflowSection('election', { requireOrg: true });
      return;
    }

    if (key === 'candidates') {
      setActiveTab('workflows');
      openWorkflowSection('candidates', { requireOrg: true, requireElection: true });
      return;
    }

    if (key === 'voters') {
      setActiveTab('workflows');
      openWorkflowSection('voters', { requireOrg: true });
      return;
    }

    if (key === 'verification') {
      setActiveTab('workflows');
      openWorkflowSection('verification', { requireOrg: true });
      return;
    }

    if (key === 'reports') {
      setActiveTab('workflows');
      openWorkflowSection('reports', { requireOrg: true, requireElection: true });
      return;
    }

    if (key === 'monitoring') {
      setActiveTab('analytics');
      setActiveWorkflowSection(null);
      return;
    }

    if (key === 'audit') {
      setActiveTab('audit-logs');
      setActiveWorkflowSection(null);
      return;
    }

    if (key === 'settings') {
      setActiveTab(currentUser?.role === 'superadmin' ? 'users' : 'management');
      setActiveWorkflowSection(null);
    }
  };

  const openWorkflowSection = (section, { requireOrg = false, requireElection = false, missingMessage } = {}) => {
    if (requireOrg && !hasSelectedOrg) {
      setErr(missingMessage || 'Select an organization first.');
      return;
    }
    if (requireElection && !selectedElection) {
      const fallbackElection = hasSelectedOrg ? selectedOrgElections[0] : elections[0];
      if (fallbackElection) {
        setSelectedElection(Number(fallbackElection.id));
      } else {
        setErr(hasSelectedOrg
          ? 'No election found for selected organization. Create an election first.'
          : (missingMessage || 'Select an election first.'));
        return;
      }
    }
    setErr(null);
    setActiveWorkflowSection(section);
  };

  const handleOrganizationSelection = (orgId) => {
    const normalized = Number(orgId);
    if (!Number.isFinite(normalized)) return;

    // Superadmin can toggle off org selection; organization admins stay locked by role guard.
    if (currentUser?.role === 'superadmin' && Number(selectedOrg) === normalized) {
      setSelectedOrg(null);
      setSelectedElection(null);
      setReadiness(null);
      setErr(null);
      return;
    }

    setSelectedOrg(normalized);

    // Clear election context if it belongs to another organization.
    if (selectedElectionRecord && Number(selectedElectionRecord.organization_id) !== normalized) {
      setSelectedElection(null);
      setReadiness(null);
    }
    setErr(null);
  };

  const getDownloadFilename = (contentDisposition, fallbackName) => {
    if (!contentDisposition) return fallbackName;
    const utf8Match = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i);
    if (utf8Match?.[1]) {
      return decodeURIComponent(utf8Match[1]);
    }
    const quotedMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
    if (quotedMatch?.[1]) {
      return quotedMatch[1];
    }
    return fallbackName;
  };

  const downloadReport = async (path, fallbackFilename, successMessage) => {
    setErr(null);
    setIsDownloadingReport(true);
    try {
      const response = await api.get(path, { responseType: 'blob' });
      const filename = getDownloadFilename(response.headers?.['content-disposition'], fallbackFilename);
      const blobUrl = window.URL.createObjectURL(response.data);
      const anchor = document.createElement('a');
      anchor.href = blobUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(blobUrl);
      setSuccessNotice(successMessage || 'Report downloaded successfully.');
    } catch (error) {
      setErr(apiErrorMessage(error, 'Failed to download report. Please try again.'));
    } finally {
      setIsDownloadingReport(false);
    }
  };

  const downloadHealthSnapshot = async () => {
    setErr(null);
    setIsDownloadingHealth(true);
    try {
      const params = new URLSearchParams();
      if (selectedOrg) params.set('organization_id', String(selectedOrg));
      if (selectedElection) params.set('election_id', String(selectedElection));
      const query = params.toString();
      const endpoint = query ? `/admin/operations/health?${query}` : '/admin/operations/health';
      const { data } = await api.get(endpoint);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
      const blobUrl = window.URL.createObjectURL(blob);
      const fileTag = selectedElection ? `election_${selectedElection}` : selectedOrg ? `org_${selectedOrg}` : 'global';
      const anchor = document.createElement('a');
      anchor.href = blobUrl;
      anchor.download = `operations_health_${fileTag}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(blobUrl);
      setSuccessNotice('Operations health snapshot downloaded.');
    } catch (error) {
      setErr(apiErrorMessage(error, 'Failed to download operations health snapshot.'));
    } finally {
      setIsDownloadingHealth(false);
    }
  };

  const renderWorkflowSection = () => {
    if (!currentUser) return <p className="muted">Loading...</p>;
    
    switch (activeWorkflowSection) {
      case 'organization':
        return currentUser.role === 'superadmin'
          ? <AdminOrgForm onCreated={loadDashboard} />
          : <p className="muted">Only superadmin can create organizations.</p>;
      case 'election':
        return <AdminElectionForm orgId={selectedOrg} orgName={selectedOrganization?.name || ''} onCreated={loadDashboard} />;
      case 'voters':
        return <VoterDocumentUploadForm orgId={selectedOrg} mode="intake" onUploaded={loadDashboard} />;
      case 'assignment':
        return <VoterAssignmentPanel orgId={selectedOrg} electionId={selectedElection} onUpdated={loadDashboard} />;
      case 'verification':
        return <VoterDocumentUploadForm orgId={selectedOrg} mode="verification" onUploaded={loadDashboard} />;
      case 'candidates':
        return <AdminCandidateForm orgId={selectedOrg} electionId={selectedElection} onCreated={loadDashboard} />;
      case 'invitations':
        return selectedElection
          ? <ElectionInvitationsPanel electionId={selectedElection} />
          : <p className="muted">Select an election first to send invitations.</p>;
      case 'readiness':
        return (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
              <h3 style={{ margin: 0 }}>Readiness And Progress</h3>
              <button type="button" onClick={loadReadiness} disabled={!selectedElection}>Refresh Checklist</button>
            </div>
            <ElectionReadinessPanel readiness={readiness} />
          </div>
        );
      case 'lifecycle':
        if (!selectedElection) {
          return <p className="muted">Select an election first to manage lifecycle.</p>;
        }
        return (
          <div>
            <h3>Election Lifecycle Controls</h3>
            <p className="muted">Move the election through scheduled, open, closed, and archived states with readiness checks.</p>
            <div className="statgrid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', marginBottom: '12px' }}>
              <div className="stat">
                <div className="stat-label">Current Status</div>
                <div className="stat-value" style={{ fontSize: '16px' }}>{selectedElectionRecord?.status || 'unknown'}</div>
              </div>
              <div className="stat">
                <div className="stat-label">Ready To Open</div>
                <div className="stat-value" style={{ fontSize: '16px' }}>{readiness?.ready_to_open ? 'Yes' : 'No'}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button type="button" onClick={() => updateElectionStatus('draft')}>Set Draft</button>
              <button type="button" onClick={() => updateElectionStatus('scheduled')}>Set Scheduled</button>
              <button type="button" onClick={() => updateElectionStatus('open')} disabled={readiness ? !readiness.ready_to_open : true}>Open Election</button>
              <button type="button" onClick={() => updateElectionStatus('closed')}>Close Election</button>
              <button type="button" onClick={() => updateElectionStatus('archived')}>Archive / Publish</button>
            </div>
          </div>
        );
      case 'monitor':
        if (!selectedElection) {
          return <p className="muted">Select an election first to monitor election metrics.</p>;
        }
        return (
          <div>
            <h3>Live Participation Tracker</h3>
            {liveTracker ? (
              <div className="statgrid" style={{ marginBottom: '14px' }}>
                <div className="stat">
                  <div className="stat-label">Registered Voters</div>
                  <div className="stat-value">{liveTracker.registered}</div>
                </div>
                <div className="stat">
                  <div className="stat-label">Votes Cast</div>
                  <div className="stat-value">{liveTracker.votesCast}</div>
                </div>
                <div className="stat">
                  <div className="stat-label">Turnout</div>
                  <div className="stat-value">{liveTracker.turnout}%</div>
                </div>
                <div className="stat">
                  <div className="stat-label">Remaining Voters</div>
                  <div className="stat-value">{liveTracker.remaining}</div>
                </div>
              </div>
            ) : (
              <p className="muted">Participation metrics are loading...</p>
            )}

            <h3>Live Results for Selected Election</h3>
            <ResultsDashboard electionId={selectedElection} pollMs={3000} endpoint={`/api/admin/elections/${selectedElection}/results`} />
          </div>
        );
      case 'reports':
        if (!selectedElection) {
          return <p className="muted">Select an election first to download reports.</p>;
        }
        return (
          <div>
            <h3>Download Reports</h3>
            <p className="muted">Export election and compliance data as CSV files for audits and records (CSV-only mode).</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <button
                type="button"
                onClick={() => downloadReport(`/export/report/${selectedElection}?format=csv`, `election_report_${selectedElection}.csv`, 'Full election report downloaded.')}
                disabled={isDownloadingReport}
              >
                Full Election Report (CSV)
              </button>
              <button
                type="button"
                onClick={() => downloadReport(`/export/results/${selectedElection}?format=csv`, `results_election_${selectedElection}.csv`, 'Election results downloaded.')}
                disabled={isDownloadingReport}
              >
                Results Report (CSV)
              </button>
              <button
                type="button"
                onClick={() => downloadReport(`/export/participation/${selectedElection}?format=csv`, `voter_participation_${selectedElection}.csv`, 'Participation report downloaded.')}
                disabled={isDownloadingReport}
              >
                Participation Report (CSV)
              </button>
              <button
                type="button"
                onClick={() => {
                  const orgQuery = selectedOrg ? `?organization_id=${selectedOrg}&format=csv` : '?format=csv';
                  downloadReport(`/export/audit${orgQuery}`, 'audit_logs.csv', 'Audit log report downloaded.');
                }}
                disabled={isDownloadingReport}
              >
                Audit Logs (CSV)
              </button>
              <button
                type="button"
                onClick={() => {
                  const orgQuery = selectedOrg ? `?organization_id=${selectedOrg}` : '';
                  downloadReport(`/export/bundle/${selectedElection}${orgQuery}`, `election_reports_${selectedElection}.zip`, 'All reports bundle downloaded.');
                }}
                disabled={isDownloadingReport}
              >
                Download All Reports (ZIP)
              </button>
            </div>
            {isDownloadingReport && <p className="muted" style={{ marginTop: '10px' }}>Preparing download...</p>}
          </div>
        );
      default:
        return null;
    }
  };

  const loadDashboard = async () => {
    const [orgRes, elRes, voterRes, auditRes] = await Promise.allSettled([
      api.get('/organizations'),
      api.get('/admin/elections'),
      api.get('/voters'),
      api.get('/audit'),
    ]);

    if (orgRes.status === 'fulfilled') {
      setOrgs(orgRes.value.data);
    } else {
      setOrgs([]);
    }

    if (elRes.status === 'fulfilled') {
      setElections(elRes.value.data);
    } else {
      setElections([]);
    }

    if (voterRes.status === 'fulfilled') {
      const rows = Array.isArray(voterRes.value.data) ? voterRes.value.data : [];
      setVoters(rows);
    } else {
      setVoters([]);
    }

    if (auditRes.status === 'fulfilled') {
      setLogs(auditRes.value.data);
    } else {
      setLogs([]);
    }

    const failed = [orgRes, elRes, voterRes, auditRes].find((r) => r.status === 'rejected');
    if (failed?.reason) {
      setErr(apiErrorMessage(failed.reason, 'Failed to load dashboard data'));
    } else {
      setErr(null);
    }

    if (selectedElection) {
      try {
        const { data } = await api.get(`/admin/elections/${selectedElection}/readiness`);
        setReadiness(data || null);
      } catch {
        setReadiness(null);
      }
    }
  };

  const updateElectionStatus = async (status) => {
    if (!selectedElection) return;
    if (status === 'open' && readiness && !readiness.ready_to_open) {
      setErr('Election is not ready to open yet. Complete readiness checklist first.');
      return;
    }
    try {
      await api.patch(`/elections/${selectedElection}`, { status });
      await loadDashboard();
      await loadReadiness();
    } catch (error) {
      setErr(apiErrorMessage(error, 'Failed to update election status'));
    }
  };

  const loadReadiness = async () => {
    if (!selectedElection) {
      setReadiness(null);
      return;
    }
    try {
      const { data } = await api.get(`/admin/elections/${selectedElection}/readiness`);
      setReadiness(data || null);
    } catch (error) {
      setReadiness(null);
      setErr(apiErrorMessage(error, 'Failed to load election readiness data'));
    }
  };

  const startEditOrganization = (org) => {
    setEditingOrgId(org.id);
    setOrgDraft({
      name: org.name || '',
      email: org.email || '',
      phone: org.phone || '',
      address: org.address || '',
      logo_url: org.logo_url || '',
      invite_domain: org.invite_domain || '',
    });
    setErr(null);
  };

  const cancelEditOrganization = () => {
    setEditingOrgId(null);
    setOrgDraft({
      name: '',
      email: '',
      phone: '',
      address: '',
      logo_url: '',
      invite_domain: '',
    });
  };

  const saveOrganization = async () => {
    if (!editingOrgId) return;
    try {
      await api.patch(`/organizations/${editingOrgId}`, {
        name: orgDraft.name,
        email: orgDraft.email || null,
        phone: orgDraft.phone || null,
        address: orgDraft.address || null,
        logo_url: orgDraft.logo_url || null,
        invite_domain: orgDraft.invite_domain || null,
      });
      await loadDashboard();
      cancelEditOrganization();
      setSuccessNotice('Organization updated');
    } catch (error) {
      setErr(apiErrorMessage(error, 'Failed to update organization'));
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    const view = params.get('view');
    const orgFromUrl = params.get('org');
    const orgFromStorage = localStorage.getItem('adminSelectedOrgId');
    const allowedTabs = ['overview', 'analytics', 'users', 'management'];
    const allowedViews = ['setup', 'command'];

    const normalizedTab = allowedTabs.includes(tab) ? tab : 'overview';
    const normalizedView = allowedViews.includes(view) ? view : 'command';

    if (tab !== normalizedTab || view !== normalizedView) {
      params.set('tab', normalizedTab);
      params.set('view', normalizedView);
      const next = `${window.location.pathname}?${params.toString()}`;
      window.history.replaceState({}, '', next);
    }

    setActiveTab(normalizedTab);
    setEntryContext(normalizedView);

    const seededOrg = orgFromUrl || orgFromStorage;
    if (seededOrg && !Number.isNaN(Number(seededOrg))) {
      setSelectedOrg(Number(seededOrg));
    }
  }, []);

  useEffect(() => {
    if (currentUser) {
      if (currentUser.role !== 'superadmin' && currentUser.organization_id) {
        setSelectedOrg(currentUser.organization_id);
      }
      setActiveWorkflowSection(null);
      loadDashboard();
    }
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;

    const params = new URLSearchParams(window.location.search);

    if (currentUser.role !== 'superadmin') {
      const lockedOrgId = Number(currentUser.organization_id || 0) || null;
      if (lockedOrgId && Number(selectedOrg) !== Number(lockedOrgId)) {
        setSelectedOrg(lockedOrgId);
        return;
      }
      if (lockedOrgId) {
        localStorage.setItem('adminSelectedOrgId', String(lockedOrgId));
        params.set('org', String(lockedOrgId));
      } else {
        localStorage.removeItem('adminSelectedOrgId');
        params.delete('org');
      }
    } else {
      if (selectedOrg) {
        localStorage.setItem('adminSelectedOrgId', String(selectedOrg));
        params.set('org', String(selectedOrg));
      } else {
        localStorage.removeItem('adminSelectedOrgId');
        params.delete('org');
      }
    }

    const next = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, '', next);
  }, [currentUser, selectedOrg]);

  useEffect(() => {
    if (!currentUser || currentUser.role !== 'superadmin') return;
    if (!selectedOrg) return;

    const exists = orgs.some((org) => Number(org.id) === Number(selectedOrg));
    if (!exists) {
      setSelectedOrg(null);
      setSelectedElection(null);
      setReadiness(null);
    }
  }, [currentUser, orgs, selectedOrg]);

  useEffect(() => {
    if (!currentUser || !hasSelectedOrg) return;

    const orgElectionRows = elections.filter((e) => Number(e.organization_id) === Number(selectedOrg));
    if (orgElectionRows.length === 0) {
      setSelectedElection(null);
      setReadiness(null);
      return;
    }

    const normalizedStatus = (row) => String(row?.status || '').toLowerCase();
    const preferredOngoing = orgElectionRows.find((row) => ['open', 'scheduled'].includes(normalizedStatus(row)));
    const preferredRecent = orgElectionRows
      .slice()
      .sort((a, b) => new Date(b.updated_at || b.created_at || 0).getTime() - new Date(a.updated_at || a.created_at || 0).getTime())[0];
    const preferredElection = preferredOngoing || preferredRecent || orgElectionRows[0];
    const currentInOrg = orgElectionRows.some((e) => Number(e.id) === Number(selectedElection));

    if (!currentInOrg || (preferredOngoing && Number(selectedElection) !== Number(preferredOngoing.id))) {
      setSelectedElection(Number(preferredElection.id));
      setReadiness(null);
    }
  }, [currentUser, hasSelectedOrg, selectedOrg, selectedElection, elections]);

  useEffect(() => {
    const notice = sessionStorage.getItem('adminRegistrationSuccess');
    if (notice) {
      setSuccessNotice(notice);
      sessionStorage.removeItem('adminRegistrationSuccess');
    }
  }, []);

  useEffect(() => {
    if (!currentUser || !selectedElection) {
      setLiveTracker(null);
      return;
    }

    let active = true;
    const loadTracker = async () => {
      try {
        const { data } = await api.get(`/admin/elections/${selectedElection}/results`);
        if (!active) return;
        const summary = data?.summary || {};
        const registered = Number(summary.registered || 0);
        const votesCast = Number(summary.votes_cast || 0);
        const remaining = Math.max(0, registered - votesCast);
        const turnout = registered > 0 ? Number(((votesCast / registered) * 100).toFixed(2)) : 0;
        setLiveTracker({ registered, votesCast, turnout, remaining });
      } catch {
        if (active) {
          setLiveTracker(null);
        }
      }
    };

    loadTracker();
    const interval = setInterval(loadTracker, 5000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [currentUser, selectedElection]);

  useEffect(() => {
    if (!currentUser || !selectedElection) {
      setReadiness(null);
      return;
    }
    loadReadiness();
  }, [currentUser, selectedElection]);

  useEffect(() => {
    if (!showAlertsMenu) return undefined;

    const handleOutsideClick = (event) => {
      if (alertsMenuRef.current && !alertsMenuRef.current.contains(event.target)) {
        setShowAlertsMenu(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [showAlertsMenu]);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    delete api.defaults.headers.common['Authorization'];
    setCurrentUser(null);
  };

  if (!currentUser) {
    return <AdminLogin onSuccess={setCurrentUser} />;
  }

  const sidebarButtonStyle = {};
  const sidebarActiveButtonStyle = {};
  const sidebarLogoutStyle = {};

  return (
    <AppShell
      title="Admin Dashboard"
      subtitle={currentUser ? (entryContext === 'setup'
        ? `Setup mode: configure organizations, elections, and voters.`
        : `Command mode: monitor election lifecycle and publish outcomes.`)
        : 'Loading...'}
      className="admin-openx-page"
      cardClassName="admin-openx-card"
    >
      {!currentUser ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px', color: '#6b7280' }}>
          <p>Loading dashboard...</p>
        </div>
      ) : (
        <>
          <div className="cc-topbar">
        <div className="cc-topbar-brand">
          <div className="cc-brand-mark">VL</div>
          <div>
            <strong>VoteLedger</strong>
            <p>Secure Election Command Center</p>
          </div>
        </div>

        <div className="cc-topbar-context">
          <div className="cc-context-field">
            <label>Organization</label>
            {currentUser?.role === 'superadmin' ? (
              <select
                value={selectedOrg || ''}
                onChange={(event) => {
                  const value = event.target.value;
                  if (!value) {
                    setSelectedOrg(null);
                    return;
                  }
                  handleOrganizationSelection(Number(value));
                }}
              >
                <option value="">All Organizations</option>
                {orgs.map((org) => (
                  <option key={org.id} value={org.id}>{org.name}</option>
                ))}
              </select>
            ) : (
              <div className="cc-context-readonly">{selectedOrganization?.name || 'Organization not assigned'}</div>
            )}
          </div>

          <div className="cc-context-field">
            <label>Election</label>
            <select
              value={selectedElection || ''}
              onChange={(event) => {
                const value = event.target.value;
                setSelectedElection(value ? Number(value) : null);
              }}
            >
              <option value="">Select Election</option>
              {scopedElections.map((election) => (
                <option key={election.id} value={election.id}>{election.title}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="cc-topbar-actions" ref={alertsMenuRef}>
          <button
            type="button"
            className="cc-bell-btn"
            aria-label="Notifications"
            aria-expanded={showAlertsMenu}
            onClick={() => setShowAlertsMenu((prev) => !prev)}
          >
            <Bell size={16} />
            <span>{operationalAlerts?.length || 0}</span>
          </button>
          {showAlertsMenu && (
            <div className="cc-alert-popover" role="dialog" aria-label="Notifications panel">
              <div className="cc-alert-popover-head">
                <strong>Notifications</strong>
                <span>{operationalAlerts?.length || 0}</span>
              </div>
              <div className="cc-alert-popover-body">
                {operationalAlerts.length === 0 ? (
                  <p className="muted">No active alerts.</p>
                ) : (
                  operationalAlerts.slice(0, 6).map((alert, idx) => (
                    <div key={idx} className="cc-alert-popover-item">
                      <span className="cc-alert-dot" aria-hidden="true"></span>
                      <p>{alert}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
          <div className="cc-profile-box">
            <strong>{currentUser?.name || 'User'}</strong>
            <span>{currentUser?.role || ''}</span>
          </div>
          <button type="button" className="cc-settings-btn" onClick={() => navigatePrimary('settings')}>Settings</button>
        </div>
      </div>

      <div className="cc-shell">
        <aside className="cc-sidebar" aria-label="Primary navigation">
          {primaryNavItems.map((item) => {
            const Icon = item.icon;
            const active = resolvePrimaryActive() === item.key;
            return (
              <button
                key={item.key}
                type="button"
                className={`cc-sidebar-item ${active ? 'active' : ''}`}
                onClick={() => navigatePrimary(item.key)}
                style={active ? sidebarActiveButtonStyle : sidebarButtonStyle}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
          <button type="button" className="cc-sidebar-logout" onClick={handleLogout} style={sidebarLogoutStyle}>Logout</button>
        </aside>

        <main className="cc-main-workspace">
          {successNotice && <Alert type="success" message={successNotice} />}
          {err && <Alert type="error" message={err} />}

          {currentUser && currentUser.role !== 'superadmin' && !currentUser.organization_id && (
            <Alert
              type="error"
              message="Your account is not linked to any organization yet. Ask a superadmin to assign an organization, or sign in with a superadmin account to create one."
            />
          )}

          {activeTab === 'overview' && !activeWorkflowSection && currentUser && (
            <div className="cc-overview-grid">
              <section className="cc-surface">
                <h3>Executive Overview</h3>
                <div className="cc-metric-grid">
                  <MetricCard label="Total Elections" value={scopedElections.length} icon={Building2} />
                  <MetricCard label="Active Elections" value={activeElections} icon={ChartNoAxesCombined} />
                  <MetricCard label="Total Voters" value={totalRegisteredVoters} icon={Users} />
                  <MetricCard label="Votes Cast" value={totalVotesCast} icon={Vote} />
                  <MetricCard label="Turnout" value={`${turnoutPct}%`} icon={ChartNoAxesCombined} />
                  {currentUser?.role === 'superadmin' && <MetricCard label="Organizations" value={orgs.length} icon={Building2} />}
                </div>
              </section>

              {operationalAlerts.length > 0 && (
                <section className="cc-surface" style={{borderLeft: '4px solid #f59e0b'}}>
                  <h3>Active Alerts ({operationalAlerts.length})</h3>
                  <div className="cc-alerts-list">
                    {operationalAlerts.map((alert, idx) => (
                      <div key={idx} className="alert-item" style={{padding: '10px', borderBottom: '1px solid #e5e7eb', display: 'flex', gap: '8px'}}>
                        <span style={{color: '#f59e0b', marginTop: '2px'}}>⚠</span>
                        <p style={{margin: 0, fontSize: '13px'}}>{alert}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <section className="cc-surface">
                <div className="cc-workflow-head">
                  <h3>Current Election Focus</h3>
                  <span style={{fontSize: '12px', color: '#6b7280'}}>{selectedElectionRecord ? 'Auto-tracked by selected organization' : 'Select organization to auto-track election'}</span>
                </div>
                {selectedElectionRecord ? (
                  <div className="stats-grid">
                    <div className="stat-box">
                      <p className="stat-label">Election</p>
                      <p className="stat-value" style={{fontSize: '18px'}}>{selectedElectionRecord.title}</p>
                    </div>
                    <div className="stat-box">
                      <p className="stat-label">Status</p>
                      <p className="stat-value" style={{fontSize: '18px', textTransform: 'capitalize'}}>{String(selectedElectionRecord.status || 'draft')}</p>
                    </div>
                    <div className="stat-box">
                      <p className="stat-label">Registered</p>
                      <p className="stat-value">{liveTracker?.registered ?? 0}</p>
                    </div>
                    <div className="stat-box">
                      <p className="stat-label">Live Turnout</p>
                      <p className="stat-value">{liveTracker?.turnout ?? 0}%</p>
                    </div>
                  </div>
                ) : (
                  <p className="muted" style={{margin: 0}}>No election in focus yet. Choose an organization to automatically track its ongoing election.</p>
                )}
              </section>

              <section className="cc-surface">
                <div className="cc-workflow-head">
                  <h3>Election Status</h3>
                  <span style={{fontSize: '12px', color: '#6b7280'}}>Latest 8 elections</span>
                </div>
                <div className="elections-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Election Name</th>
                        <th>Status</th>
                        <th>Registered</th>
                        <th>Votes Cast</th>
                        <th>Turnout</th>
                        <th>Last Updated</th>
                      </tr>
                    </thead>
                    <tbody>
                      {scopedElections.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="muted" style={{textAlign: 'center', padding: '20px'}}>No elections available</td>
                        </tr>
                      ) : scopedElections.slice(0, 8).map((e) => {
                        const registered = Number(e.registered_voters || 0);
                        const cast = Number(e.votes_cast || 0);
                        const turnout = registered > 0 ? `${Math.round((cast / registered) * 100)}%` : '0%';
                        return (
                          <tr key={e.id} style={{cursor: 'pointer'}} onClick={() => setSelectedElection(e.id)}>
                            <td><strong>{e.title}</strong></td>
                            <td><span className={`badge badge-${String(e.status || 'draft').toLowerCase()}`}>{e.status || 'draft'}</span></td>
                            <td>{registered}</td>
                            <td>{cast}</td>
                            <td><strong>{turnout}</strong></td>
                            <td style={{fontSize: '12px'}}>{e.updated_at ? new Date(e.updated_at).toLocaleDateString() : '-'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="cc-surface">
                <div className="cc-workflow-head">
                  <h3>Performance Highlights</h3>
                  <span style={{fontSize: '12px', color: '#6b7280'}}>Direct election momentum snapshot</span>
                </div>
                <div className="stats-grid">
                  <div className="stat-box">
                    <p className="stat-label">Top Turnout Election</p>
                    <p className="stat-value" style={{fontSize: '20px'}}>{topTurnoutElection ? `${topTurnoutElection.turnout}%` : '0%'}</p>
                    <p style={{fontSize: '12px', color: '#0f766e', margin: '4px 0 0 0'}}>{topTurnoutElection ? topTurnoutElection.election.title : 'No election data yet'}</p>
                  </div>
                  <div className="stat-box">
                    <p className="stat-label">Highest Participation</p>
                    <p className="stat-value" style={{fontSize: '20px'}}>{highestParticipationElection ? highestParticipationElection.cast : 0}</p>
                    <p style={{fontSize: '12px', color: '#0f766e', margin: '4px 0 0 0'}}>{highestParticipationElection ? highestParticipationElection.election.title : 'No election data yet'}</p>
                  </div>
                  <div className="stat-box">
                    <p className="stat-label">Pending Elections</p>
                    <p className="stat-value" style={{fontSize: '20px'}}>{pendingElectionCount}</p>
                    <p style={{fontSize: '12px', color: '#b45309', margin: '4px 0 0 0'}}>Draft and scheduled pipeline</p>
                  </div>
                  <div className="stat-box">
                    <p className="stat-label">Completed Elections</p>
                    <p className="stat-value" style={{fontSize: '20px'}}>{completedElectionCount}</p>
                    <p style={{fontSize: '12px', color: '#1d4ed8', margin: '4px 0 0 0'}}>Closed and archived elections</p>
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'workflows' && currentUser && (
            <div className="cc-surface">
              {renderWorkflowSection()}
            </div>
          )}

          {activeTab === 'analytics' && selectedElection && (
            <div className="cc-surface">
              <AnalyticsDashboard electionId={selectedElection} />
            </div>
          )}

          {activeTab === 'audit-logs' && currentUser && (
            <div className="cc-surface">
              <h2>Audit Logs</h2>
              <div className="elections-table" style={{ maxHeight: '600px', overflow: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Action</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="muted">No audit logs available.</td>
                      </tr>
                    ) : logs.map((log, idx) => (
                      <tr key={idx}>
                        <td style={{fontSize: '12px', whiteSpace: 'nowrap'}}>{new Date(log.created_at).toLocaleTimeString()}</td>
                        <td><strong>{log.action || 'System Event'}</strong></td>
                        <td style={{fontSize: '12px', color: '#6b7280'}}>{typeof log.details === 'object' ? JSON.stringify(log.details) : log.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'users' && currentUser?.role === 'superadmin' && (
            <div className="cc-surface">
              <UserManagement />
            </div>
          )}

          {activeTab === 'management' && (
            <div className="cc-surface">
              <h2>Election Management</h2>
              {selectedElection ? (
                <div>
                  <h3>Edit Election #{selectedElection}</h3>
                  <AdminElectionForm orgId={selectedOrg} orgName={selectedOrganization?.name || ''} onCreated={loadDashboard} />
                </div>
              ) : (
                <p>Select an election from dashboard context to edit it.</p>
              )}
            </div>
          )}
        </main>

        <InsightPanel
          readiness={readiness}
          operationalAlerts={operationalAlerts}
          liveTracker={liveTracker}
          selectedElectionRecord={selectedElectionRecord}
        />
      </div>
        </>
      )}
    </AppShell>
  );
}
