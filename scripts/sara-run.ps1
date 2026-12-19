# Runs from data\sara-demo inside the local Sellbird installation.
param([switch]$Live)
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path (Split-Path $PSScriptRoot))
$env:PYTHONUTF8 = '1'
$env:SARA_NODE = Join-Path $env:ProgramFiles 'nodejs\node.exe'
$secret = Get-Content -LiteralPath "$PSScriptRoot\store.dpapi" | ConvertTo-SecureString
$env:BLOB_READ_WRITE_TOKEN = [Net.NetworkCredential]::new('', $secret).Password
$mode = if ($Live) { '--live' } else { '--check' }
try {
    & .\.venv\Scripts\python.exe "$PSScriptRoot\sara-sellbird.py" $mode
    $resultCode = $LASTEXITCODE
} finally {
    Remove-Item Env:BLOB_READ_WRITE_TOKEN
}
"$(Get-Date -Format o) $mode exit $resultCode" | Set-Content "$PSScriptRoot\status.txt"
exit $resultCode
