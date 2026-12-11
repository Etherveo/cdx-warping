# Launcher langsung dari PowerShell; cdx.cmd juga dapat digunakan.
$ErrorActionPreference = 'Stop'
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Error 'cdx memerlukan Node.js >=20. Pasang Node, lalu buka terminal baru.'
    exit 1
}
$core = Join-Path $PSScriptRoot 'src/cli.mjs'
if (-not (Test-Path -LiteralPath $core)) { $core = Join-Path $PSScriptRoot '../app/src/cli.mjs' }
& node $core @args
exit $LASTEXITCODE
