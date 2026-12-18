# Installs the malars-brand-photo skill globally for Claude (Code) and Google Antigravity (Windows).
# Usage (PowerShell):  powershell -ExecutionPolicy Bypass -File scripts\install.ps1
$ErrorActionPreference = "Stop"

$Src  = Split-Path -Parent $PSScriptRoot
$Name = "malars-brand-photo"
$Targets = @(
  (Join-Path $HOME ".claude\skills"),          # Claude Code - global skills
  (Join-Path $HOME ".gemini\config\skills")    # Google Antigravity - global skills
)

foreach ($base in $Targets) {
  New-Item -ItemType Directory -Force -Path $base | Out-Null
  $dest = Join-Path $base $Name
  if (Test-Path $dest) { Remove-Item -Recurse -Force $dest }
  Copy-Item -Recurse -Force $Src $dest
  Write-Host "Installed -> $dest"
}

try { python -c "import PIL, numpy" 2>$null } catch {}
if ($LASTEXITCODE -ne 0) { Write-Host "Note: run  pip install pillow numpy opencv-python  (opencv is optional)" }
Write-Host "Done. Restart Claude Code / Antigravity if they were open."
