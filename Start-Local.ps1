$ErrorActionPreference = 'Stop'
$translationNode = Get-Command node -ErrorAction SilentlyContinue
if ($translationNode) {
    & $translationNode.Source (Join-Path $PSScriptRoot 'server.mjs')
    exit $LASTEXITCODE
}
$translationRuntime = Get-ChildItem -LiteralPath 'C:\Program Files\WindowsApps' -Directory -Filter 'OpenAI.CodexPrimaryRuntime*' -ErrorAction SilentlyContinue |
    Sort-Object Name -Descending |
    ForEach-Object { Join-Path $_.FullName 'dependencies\node\bin\node.exe' } |
    Where-Object { Test-Path -LiteralPath $_ } |
    Select-Object -First 1
if (-not $translationRuntime) { throw 'Node.js 20+ is required. No software was installed.' }
& $translationRuntime (Join-Path $PSScriptRoot 'server.mjs')
exit $LASTEXITCODE
