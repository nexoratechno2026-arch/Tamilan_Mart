# Tamilan Mart – Start Frontend (Run this in a separate terminal)
# Usage: Right-click > Run with PowerShell  OR  .\start-frontend.ps1

Write-Host "🌿 Starting Tamilan Mart Frontend..." -ForegroundColor Green
Set-Location "$PSScriptRoot\frontend"
npm run dev
