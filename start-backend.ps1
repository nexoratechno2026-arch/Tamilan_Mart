# Tamilan Mart – Start Backend (Run this in a separate terminal)
# Usage: Right-click > Run with PowerShell  OR  .\start-backend.ps1

Write-Host "🌿 Starting Tamilan Mart Backend..." -ForegroundColor Green
Set-Location "$PSScriptRoot\backend"
npm run dev
