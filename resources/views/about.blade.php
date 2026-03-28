<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>How It Works | VoteLedger</title>
  @viteReactRefresh
  @vite(['resources/js/app.jsx'])
</head>
@php
  $openx = request('view') === 'openx';
  $statusHref = $openx ? '/status?view=openx' : '/status';
  $transparencyHref = $openx ? '/transparency/1?view=openx' : '/transparency/1';
@endphp
<body class="theme-landing">
  <div class="page">
    <div class="card">
      <div class="nav">
        <div class="brand">VoteLedger</div>
        <div class="nav-links">
          <a href="/">Home</a>
          <a href="{{ $statusHref }}">Election Status</a>
          <a href="{{ $transparencyHref }}">Transparency Dashboard</a>
          <a class="cta" href="/app/login">Open Platform</a>
        </div>
      </div>

      @if ($openx)
        <div class="pill" style="margin-bottom: 12px;">Open Platform Entry: Policy Framework</div>
      @endif

      <div class="kicker">Election Operations Workflow</div>
      <h1 class="hero-title">How the platform works from setup to final publication</h1>
      <p class="hero-text">
        This is the operational path used in professional election environments,
        including strict access control, identity verification, and controlled result transparency.
      </p>

      <section class="workflow-grid" aria-label="Four step voting workflow">
        <article class="workflow-card">
          <p class="workflow-step">Step 1</p>
          <h3>Create Election</h3>
          <ul>
            <li>Election name and description</li>
            <li>Start and end time</li>
            <li>Candidate list</li>
            <li>Assigned voter list</li>
            <li>Public or private visibility policy</li>
          </ul>
        </article>

        <article class="workflow-card">
          <p class="workflow-step">Step 2</p>
          <h3>Invite Voters</h3>
          <ul>
            <li>Send unique links via email and SMS</li>
            <li>Tokenized links include voter and election scope</li>
            <li>Invitation links expire automatically</li>
            <li>Resend and revoke controls for administrators</li>
          </ul>
        </article>

        <article class="workflow-card">
          <p class="workflow-step">Step 3</p>
          <h3>Secure Voting</h3>
          <ul>
            <li>Voter verifies identity before ballot access</li>
            <li>Verification factors: birthdate, OTP, passcode or phone check</li>
            <li>Vote submission is private and one-time</li>
            <li>Session and invitation are invalidated after successful vote</li>
          </ul>
        </article>

        <article class="workflow-card">
          <p class="workflow-step">Step 4</p>
          <h3>Transparent Results</h3>
          <ul>
            <li>Admin panel tracks participation and turnout live</li>
            <li>Public sees final candidate totals only after election close</li>
            <li>Published metrics include registered, votes cast, and turnout</li>
            <li>No voter identity is revealed in transparency reports</li>
          </ul>
        </article>
      </section>

      <section class="home-enterprise-layout" aria-label="Governance architecture">
        <article>
          <h3>Multi-Tenant Architecture</h3>
          <p>
            Organizations share the platform while data is isolated by tenant boundaries,
            preventing cross-organization access to elections, voters, and results.
          </p>
        </article>
        <article>
          <h3>Auditability by Design</h3>
          <p>
            Administrative operations are tracked with timestamped audit events,
            supporting governance review and institutional compliance.
          </p>
        </article>
        <article>
          <h3>Operational Transparency</h3>
          <p>
            Participation dashboards expose election health in real time while preserving secret ballot principles.
          </p>
        </article>
      </section>

      <section class="home-final-cta" aria-label="Workflow call to action" style="margin-top: 20px;">
        <h2>Start Your Secure Election Today</h2>
        <a class="home-btn-primary" href="/app/admin?view=setup&tab=overview">Create and Launch Election</a>
      </section>
    </div>
  </div>
</body>
</html>
