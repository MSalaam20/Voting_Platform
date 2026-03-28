import React, { useEffect, useRef } from 'react';
import { ArrowRight, Building2, Globe2, ShieldCheck, Vote, UserRoundCheck, Radar, Sparkles } from 'lucide-react';

const flowSteps = [
  'Official creates election and configures timeline.',
  'Voters are verified and invited through controlled access.',
  'Voting closes and approved outcomes are published.',
];

const pulseStats = [
  { value: '100%', label: 'Private ballot integrity' },
  { value: '1x', label: 'One voter one vote rule' },
  { value: '24/7', label: 'Audit visibility for officials' },
];

export default function LandingPage() {
  const rootRef = useRef(null);
  const rafRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const lowMotionRef = useRef(false);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const saveData = !!(navigator.connection && navigator.connection.saveData);
    const lowCpu = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
    lowMotionRef.current = prefersReducedMotion || coarsePointer || saveData || lowCpu;

    if (lowMotionRef.current) {
      node.classList.add('civic-low-motion');
    }

    node.style.setProperty('--cmx', '50%');
    node.style.setProperty('--cmy', '120px');

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handlePointerMove = (event) => {
    if (lowMotionRef.current) return;
    const node = rootRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    pointerRef.current.x = event.clientX - rect.left;
    pointerRef.current.y = event.clientY - rect.top;

    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      node.style.setProperty('--cmx', `${pointerRef.current.x}px`);
      node.style.setProperty('--cmy', `${pointerRef.current.y}px`);
    });
  };

  const handlePointerLeave = () => {
    if (lowMotionRef.current) return;
    const node = rootRef.current;
    if (!node) return;
    node.style.setProperty('--cmx', '50%');
    node.style.setProperty('--cmy', '120px');
  };

  return (
    <div
      ref={rootRef}
      className="civic-root"
      role="main"
      aria-label="Election platform entry"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="civic-spotlight" aria-hidden="true"></div>
      <header className="civic-header">
        <div className="civic-brand">
          <div className="civic-badge">EV</div>
          <div>
            <p className="civic-name">Election Nexus</p>
            <p className="civic-sub">Private and public election operations</p>
          </div>
        </div>
        <a className="civic-home" href="/">Back to Homepage</a>
      </header>

      <section className="civic-hero">
        <div className="civic-orb civic-orb-a" aria-hidden="true"></div>
        <div className="civic-orb civic-orb-b" aria-hidden="true"></div>
        <div className="civic-spectrum" aria-hidden="true"></div>
        <p className="civic-kicker">Trusted Election Infrastructure</p>
        <h1>
          Design the future of voting with
          <span> confidence and clarity</span>
        </h1>
        <p>
          Built for both private and public elections. Officials operate with control, while voters and citizens experience a clean, trusted flow.
        </p>
        <div className="civic-hero-tags" aria-label="Platform characteristics">
          <span><ShieldCheck size={14} /> Secure by default</span>
          <span><Radar size={14} /> Monitored operations</span>
          <span><Sparkles size={14} /> Publication control</span>
        </div>
        <div className="civic-pulse-strip" aria-label="Trust pulse">
          {pulseStats.map((item) => (
            <article key={item.label}>
              <strong>{item.value}</strong>
              <p>{item.label}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="civic-paths" aria-label="Primary navigation">
        <div className="civic-section-head">
          <h2>Choose Your Secure Entry</h2>
          <p>One decisive click to the right operational path.</p>
        </div>
        <article className="civic-card civic-card-private">
          <div className="civic-card-head">
            <Building2 size={18} />
            <h3>Private Election Operations</h3>
          </div>
          <p>For election officials managing organizations, candidates, voters, verification, and results controls.</p>
          <div className="civic-cta-group">
            <a href="/app/admin?view=setup&tab=overview" className="civic-cta">
              Enter Admin Command Center
              <ArrowRight size={15} />
            </a>
            <a href="/app/access" className="civic-cta civic-cta-soft">
              Official Voter Access
              <ArrowRight size={15} />
            </a>
          </div>
        </article>

        <article className="civic-card civic-card-public">
          <div className="civic-card-head">
            <Globe2 size={18} />
            <h3>Public Election View</h3>
          </div>
          <p>For public elections where visitors can see lifecycle status and post-close transparency reports.</p>
          <div className="civic-cta-group">
            <a href="/app/ges/status" className="civic-cta">
              Open Public Election Status
              <ArrowRight size={15} />
            </a>
            <a href="/app/ges/transparency/1" className="civic-cta civic-cta-soft">
              Open Public Transparency
              <ArrowRight size={15} />
            </a>
          </div>
          <div className="my-3 border-t border-blue-100"></div>
          <div className="flex flex-col items-start gap-1">
            <span className="text-xs text-yellow-700 font-semibold mb-1">Authority Access Only</span>
            <a href="/app/ges/admin" className="civic-cta civic-cta-authority bg-yellow-500 hover:bg-yellow-600 text-white font-bold">
              Open Public Election Authority Panel
              <ArrowRight size={15} />
            </a>
          </div>
        </article>
      </section>

      <section className="civic-flow" aria-label="Voting flow overview">
        <h2>Simple And Inspiring Voting Flow</h2>
        <div className="civic-flow-grid">
          {flowSteps.map((step, index) => (
            <article key={step} className="civic-flow-step">
              <span>Step {index + 1}</span>
              <p>{step}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="civic-proof" aria-label="Trust indicators">
        <article>
          <ShieldCheck size={16} />
          <p>Secured access and audit-backed administration</p>
        </article>
        <article>
          <UserRoundCheck size={16} />
          <p>Identity verification before ballot access</p>
        </article>
        <article>
          <Vote size={16} />
          <p>One-voter-one-ballot enforcement logic</p>
        </article>
      </section>
    </div>
  );
}
