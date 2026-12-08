# Windows PowerShell 5.1 redraws download progress per chunk and stalls a large setup exe.
$ProgressPreference = 'SilentlyContinue'
# Older Windows PowerShell omits TLS 1.2 until it is added.
try {
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
} catch {}

$ErrorActionPreference = 'Stop'
$headers = @{
  'User-Agent' = 'orca-install-ring-node'
  Accept       = 'application/vnd.github+json'
}
$api = 'https://api.github.com/repos/YAdlerHub/orca/releases'

function Get-SetupAsset($Release) {
  $setups = @($Release.assets | Where-Object { $_.name -like '*Setup.exe' })
  $named = $setups | Where-Object { $_.name -eq 'orca-windows-setup.exe' } | Select-Object -First 1
  if ($named) { return $named }
  return $setups | Select-Object -First 1
}

$latest = Invoke-RestMethod -Headers $headers -Uri "$api/latest"
$asset = Get-SetupAsset $latest
if (-not $asset) {
  # A later tag may ship no desktop installer; v0.1.0-ring published the Windows setup.
  $pinned = Invoke-RestMethod -Headers $headers -Uri "$api/tags/v0.1.0-ring"
  $asset = Get-SetupAsset $pinned
}

if (-not $asset -or -not $asset.browser_download_url) {
  Write-Output 'No Windows setup download URL on the Orca release.'
  exit 1
}
$url = $asset.browser_download_url

$dest = Join-Path $env:TEMP $asset.name
Invoke-WebRequest -Uri $url -OutFile $dest -UseBasicParsing
Write-Output 'After install, record this computer:'
Write-Output 'orca ring nodes add --label "This computer" --kind local'
Start-Process -FilePath $dest
