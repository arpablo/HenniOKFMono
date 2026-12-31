# Installs the OKF Viewer for Windows from the pre-release desktop-latest, for
# the user alone, and opens it:
#
#   irm https://raw.githubusercontent.com/arpablo/HenniOKFMono/main/apps/desktop/install.ps1 | iex
#
# The installer is not signed. A file that PowerShell downloads carries no
# mark of the web, so Windows runs it without the warning of SmartScreen.
# Nothing of the protection of Windows is switched off.
$ErrorActionPreference = "Stop"
$release = if ($env:OKF_VIEWER_RELEASE) { $env:OKF_VIEWER_RELEASE } else {
  "https://github.com/arpablo/HenniOKFMono/releases/download/desktop-latest"
}
$setup = Join-Path ([System.IO.Path]::GetTempPath()) "okf-viewer-setup.exe"
Write-Host "Downloading the OKF Viewer ..."
Invoke-WebRequest -UseBasicParsing "$release/okf-viewer-windows-x64-setup.exe" -OutFile $setup
Write-Host "Installing ..."
Start-Process -FilePath $setup -ArgumentList "/S" -Wait
Remove-Item $setup
$app = Join-Path $env:LOCALAPPDATA "Programs\OKF Viewer\OKF Viewer.exe"
if (Test-Path $app) {
  Write-Host "Installed in $app."
  Start-Process $app
} else {
  Write-Host "The installer ran. Open the OKF Viewer from the Start menu."
}
