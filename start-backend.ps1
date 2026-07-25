# Echo Heaven – Start Backend (Run this in a separate terminal)
# Usage: Right-click > Run with PowerShell  OR  .\start-backend.ps1

Write-Host "🌿 Starting Echo Heaven Backend..." -ForegroundColor Green
Set-Location "$PSScriptRoot\backend"
npm run dev
