$ErrorActionPreference = 'Stop'

Set-Location (Join-Path $PSScriptRoot '..')

if (Test-Path 'public/hot') {
    Remove-Item 'public/hot' -Force
}

Write-Host 'Cleaning Vite cache...' -ForegroundColor Cyan
if (Test-Path 'node_modules/.vite') { Remove-Item 'node_modules/.vite' -Recurse -Force }
if (Test-Path '.vite') { Remove-Item '.vite' -Recurse -Force }

Write-Host 'Starting Vite dev server in a new window...' -ForegroundColor Cyan
Start-Process powershell -ArgumentList '-NoExit','-Command','Set-Location ''"' + (Get-Location).Path + '"''; npm run dev'

Write-Host 'Starting Laravel server on http://127.0.0.1:8000 ...' -ForegroundColor Cyan
php artisan serve --host=127.0.0.1 --port=8000
