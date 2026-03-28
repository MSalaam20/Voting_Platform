<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Transparency Dashboard</title>
  @viteReactRefresh
  @vite(['resources/js/app.jsx'])
</head>
@php
  $openx = request('view') === 'openx';
  $aboutHref = $openx ? '/about?view=openx' : '/about';
@endphp
<body class="theme-landing">
  <div class="page">
    <div class="card">
      <div class="nav">
        <div class="brand">VoteLedger</div>
        <div class="nav-links">
          <a href="/">Home</a>
          <a href="{{ $aboutHref }}">About</a>
          <a class="cta" href="/app/login">Open Platform</a>
        </div>
      </div>

      @if ($openx)
        <div class="pill" style="margin-bottom: 12px;">Open Platform Entry: Transparency Portal</div>
      @endif

      <div class="hero">
        <div>
          <div class="kicker">Public Transparency</div>
          <h1 class="hero-title">Live turnout, no candidate bias.</h1>
          <p class="hero-text">
            This dashboard shows population, registration, accreditation, votes cast, and turnout in real time.
            Candidate results remain hidden until the election is officially closed.
          </p>
        </div>
        <div id="transparency-dashboard" data-election-id="{{ $electionId ?? 1 }}"></div>
      </div>
    </div>
  </div>
</body>
</html>
