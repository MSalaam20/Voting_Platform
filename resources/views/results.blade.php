<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Election Results</title>
    @viteReactRefresh
    @vite(['resources/js/app.jsx'])
</head>
@php
  $openx = request('view') === 'openx';
  $aboutHref = $openx ? '/about?view=openx' : '/about';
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
                    <a href="{{ $aboutHref }}">Policy Framework</a>
                    <a href="{{ $statusHref }}">Election Status</a>
                    <a href="{{ $transparencyHref }}">Transparency</a>
                    <a class="cta" href="/app/login">Open Platform</a>
                </div>
            </div>

            @if ($openx)
                <div class="pill" style="margin-bottom: 12px;">Open Platform Entry: Results Publication</div>
            @endif

            <div class="kicker">Final Publication</div>
            <h1 class="hero-title">Election Results Dashboard</h1>
            <p class="hero-text">
                Review published candidate totals and turnout outcomes for the selected election.
                This view represents the final post-close publication stage.
            </p>

            <div id="results-dashboard" data-election-id="{{ $electionId ?? 1 }}"></div>
        </div>
    </div>
</body>
</html>
