$ErrorActionPreference = 'Stop'

Set-Location (Join-Path $PSScriptRoot '..')

if (Test-Path 'public/hot') {
    Remove-Item 'public/hot' -Force
}

Write-Host '[1/3] Building frontend assets...' -ForegroundColor Cyan
npm run build

Write-Host '[2/3] Starting Laravel server on http://127.0.0.1:8000 ...' -ForegroundColor Cyan
Write-Host '[3/3] Open http://127.0.0.1:8000 in your browser.' -ForegroundColor Green
php artisan serve --host=127.0.0.1 --port=8000
