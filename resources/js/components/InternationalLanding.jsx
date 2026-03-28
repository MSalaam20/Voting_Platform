import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Building2, Globe2, ShieldCheck, Sparkles, CircleCheck, Landmark, GraduationCap, Users, BriefcaseBusiness } from 'lucide-react';

const policyPoints = [
  'One voter, one ballot enforcement across every election.',
  'Invitation and OTP flows with controlled access boundaries.',
  'Transparency publication without exposing voter identities.',
  'Audit-ready lifecycle records for governance and compliance.',
];

const sectors = [
  { label: 'Government Commissions', icon: Landmark },
  { label: 'Universities', icon: GraduationCap },
  { label: 'Associations', icon: Users },
  { label: 'Corporate Councils', icon: BriefcaseBusiness },
];

const trustBlocks = [
  {
    title: 'Private Election Governance',
    text: 'Admin teams control organization setup, election lifecycle, voter verification, and controlled publication rules in one command center.',
  },
  {
    title: 'Public Trust Visibility',
    text: 'Citizens and observers track status, turnout indicators, and approved final results through the transparency-facing public mode.',
  },
  {
    title: 'Identity and Ballot Integrity',
    text: 'Identity verification is required before ballot access while preserving secret-ballot principles through non-identifying result publication.',
  },
  {
    title: 'Institutional Readiness',
    text: 'The platform supports professional election operations with audit evidence, compliance exports, and readiness-oriented administration flow.',
  },
];

const workflow = [
  {
    step: 'Step 1',
    title: 'Create Election',
    points: [
      'Election name and description',
      'Start and end time',
      'Candidate list',
      'Assigned voter list',
      'Public or private visibility policy',
    ],
  },
  {
    step: 'Step 2',
    title: 'Invite Voters',
    points: [
      'Send unique links via email and SMS',
      'Tokenized links include voter and election scope',
      'Invitation links expire automatically',
      'Resend and revoke controls for administrators',
    ],
  },
  {
    step: 'Step 3',
    title: 'Secure Voting',
    points: [
      'Voter verifies identity before ballot access',
      'Verification factors: birthdate, OTP, passcode or phone check',
      'Vote submission is private and one-time',
      'Session and invitation are invalidated after successful vote',
    ],
  },
  {
    step: 'Step 4',
    title: 'Transparent Results',
    points: [
      'Admin panel tracks participation and turnout live',
      'Public sees final candidate totals only after election close',
      'Published metrics include registered, votes cast, and turnout',
      'No voter identity is revealed in transparency reports',
    ],
  },
];

export default function InternationalLanding() {
  const landingRef = useRef(null);
  const rafRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [visualMode, setVisualMode] = useState('calm');
  const [spotlightEnabled, setSpotlightEnabled] = useState(true);

  useEffect(() => {
    const node = landingRef.current;
    if (!node) return;

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const saveData = !!(navigator.connection && navigator.connection.saveData);
    const lowCpu = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
    const disableSpotlight = prefersReducedMotion || coarsePointer || saveData || lowCpu;

    setSpotlightEnabled(!disableSpotlight);

    node.style.setProperty('--mx', '50%');
    node.style.setProperty('--my', '140px');

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handlePointerMove = (event) => {
    const node = landingRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    pointerRef.current.x = event.clientX - rect.left;
    pointerRef.current.y = event.clientY - rect.top;

    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      node.style.setProperty('--mx', `${pointerRef.current.x}px`);
      node.style.setProperty('--my', `${pointerRef.current.y}px`);
    });
  };

  const handlePointerLeave = () => {
    const node = landingRef.current;
    if (!node) return;
    node.style.setProperty('--mx', '50%');
    node.style.setProperty('--my', '140px');
  };

  return (
    <div
      ref={landingRef}
      className={`intl-landing ${visualMode === 'dynamic' ? 'intl-mode-dynamic' : 'intl-mode-calm'} ${spotlightEnabled ? '' : 'intl-low-motion'}`.trim()}
      role="main"
      aria-label="Election Nexus external landing page"
      onPointerMove={spotlightEnabled ? handlePointerMove : undefined}
      onPointerLeave={spotlightEnabled ? handlePointerLeave : undefined}
    >
      {spotlightEnabled && <div className="intl-spotlight" aria-hidden="true"></div>}
      <a className="skip-link" href="#intl-main-content">Skip to main content</a>

      <header className="intl-nav">
        <div className="intl-brand-wrap">
          <div className="intl-brand-mark">EN</div>
          <div>
            <p className="intl-brand-label">Election Nexus</p>
            <p className="intl-brand-sub">National-grade digital election operations platform</p>
          </div>
        </div>
        <div className="intl-links" aria-label="Primary navigation">
          <a href="/about" className="intl-nav-link">About Platform</a>
          <a href="/status" className="intl-nav-link">Governance Brief</a>
          <button
            type="button"
            className="intl-visual-toggle"
            onClick={() => setVisualMode((prev) => (prev === 'dynamic' ? 'calm' : 'dynamic'))}
            aria-pressed={visualMode === 'dynamic'}
            aria-label="Toggle landing visual intensity"
          >
            Visual: {visualMode === 'dynamic' ? 'Dynamic' : 'Calm'}
          </button>
        </div>
      </header>

      <section className="intl-hero" id="intl-main-content">
        <div>
          <p className="intl-kicker">Election Operations Workflow</p>
          <h1>Enterprise-Grade Election Governance, Engineered For Trust</h1>
          <p className="intl-subtitle">
            This is the operational path used in professional election environments,
            including strict access control, identity verification, and controlled result transparency.
          </p>
          <div className="intl-actions">
            <a href="/app" className="intl-btn intl-btn-primary intl-btn-main" aria-label="Open Platform main entry">
              Open Platform
              <ArrowRight size={15} />
            </a>
          </div>
        </div>

        <aside className="intl-hero-panel" aria-label="Election integrity policy highlights">
          <div className="intl-policy-head">
            <ShieldCheck size={18} />
            <strong>Integrity Policy Layer</strong>
          </div>
          <ul>
            {policyPoints.map((point) => (
              <li key={point}>
                <CircleCheck size={14} />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <p>Security and governance controls are built into each step of the election lifecycle.</p>
        </aside>
      </section>

      <section className="intl-sector-strip" aria-label="Supported election sectors">
        <div className="intl-sector-title">
          <Sparkles size={16} />
          <span>Trusted Across Institutional Election Contexts</span>
        </div>
        <div className="intl-sector-list">
          {sectors.map(({ label, icon: Icon }) => (
            <span key={label} className="intl-sector-chip"><Icon size={13} /> {label}</span>
          ))}
        </div>
      </section>

      <section className="intl-trust-grid" aria-label="Platform capability blocks">
        {trustBlocks.map((block) => (
          <article key={block.title} className="intl-card">
            <h3>{block.title}</h3>
            <p>{block.text}</p>
          </article>
        ))}
      </section>

      <section className="intl-workflow" aria-label="Four-step election workflow">
        <div className="intl-workflow-header">
          <h2>How the election flow works</h2>
          <a href="/app/login?flow=otp">Secure Voter Access</a>
        </div>
        <div className="intl-workflow-grid">
          {workflow.map((item) => (
            <article key={item.title} className="intl-step-card">
              <p className="intl-step-index">{item.step}</p>
              <h3>{item.title}</h3>
              <ul>
                {item.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="intl-dual-panels" aria-label="Public and private operating modes">
        <article className="intl-panel">
          <p className="intl-panel-kicker">Professional Structure</p>
          <h3><Building2 size={17} style={{ verticalAlign: 'text-bottom' }} /> Multi-Tenant Architecture</h3>
          <p>
            Organizations share the platform while data is isolated by tenant boundaries,
            preventing cross-organization access to elections, voters, and results.
          </p>
          <a href="/app/admin?view=setup&tab=overview">Open Admin Workflow</a>
        </article>

        <article className="intl-panel">
          <p className="intl-panel-kicker">Governance and Trust</p>
          <h3><Globe2 size={17} style={{ verticalAlign: 'text-bottom' }} /> Auditability and Transparency</h3>
          <p>
            Administrative operations are tracked with timestamped audit events, and participation dashboards expose
            election health in real time while preserving secret ballot principles.
          </p>
          <a href="/transparency/1?view=openx">Open Public Transparency</a>
        </article>
      </section>

      <section className="intl-final-cta" aria-label="Final call to action">
        <h2>Professional Election Excellence, From Governance To Publication</h2>
        <p>
          Election Nexus provides institutions with a disciplined, end-to-end election framework
          built for operational control, voter integrity assurance, auditability, and trusted
          transparency publication standards.
        </p>
        <p className="intl-final-note">
          Designed for governments, institutions, and election authorities that require dependable execution,
          policy-aligned security controls, and credible public trust outcomes.
        </p>
      </section>
    </div>
  );
}
