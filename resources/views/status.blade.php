<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Election Status</title>
  @viteReactRefresh
  @vite(['resources/js/app.jsx'])
</head>
@php
  $openx = request('view') === 'openx';
  $aboutHref = $openx ? '/about?view=openx' : '/about';
  $transparencyHref = $openx ? '/transparency/1?view=openx' : '/transparency/1';
@endphp
<body class="theme-landing">
  <div class="page">
    <div class="card">
      <div class="nav">
        <div class="brand">VoteLedger</div>
        <div class="nav-links">
          <a href="/">Home</a>
          <a href="{{ $aboutHref }}">About</a>
          <a href="{{ $transparencyHref }}">Transparency Dashboard</a>
          <a class="cta" href="/app/login">Open Platform</a>
        </div>
      </div>
      @if ($openx)
        <div class="pill" style="margin-bottom: 12px;">Open Platform Entry: Election Status</div>
      @endif
      <div class="kicker">Election Status</div>
      <h1 class="hero-title">Active and Upcoming Elections</h1>
      <p class="hero-text">This page lists all elections and their current lifecycle status for operational monitoring.</p>
      <div id="status-list"></div>
    </div>
  </div>
</body>
</html>
