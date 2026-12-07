param(
    [Parameter(Mandatory = $true)]
    [ValidatePattern('^[a-p]{32}$')]
    [string]$ExtensionId,
    [string]$Store = (Join-Path $env:LOCALAPPDATA 'RebuildLens\mcp'),
    [string]$InstallDir = (Join-Path $env:LOCALAPPDATA 'RebuildLens\native-host'),
    [string]$Python
)

$ErrorActionPreference = 'Stop'
$hostName = 'com.rebuildlens.capture'
$registryRoot = 'HKCU:\Software\Google\Chrome\NativeMessagingHosts'
$registryKey = Join-Path $registryRoot $hostName
$installPath = [IO.Path]::GetFullPath($InstallDir)
$storePath = [IO.Path]::GetFullPath($Store)
$parent = Split-Path -Parent $PSScriptRoot
if (!$Python) { $Python = Join-Path $parent '.venv\Scripts\python.exe' }
$pythonPath = (Resolve-Path -LiteralPath $Python).ProviderPath
$manifestPath = Join-Path $installPath "$hostName.json"
$compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'

if (!(Test-Path -LiteralPath $compiler)) {
    throw 'The Windows .NET Framework x64 C# compiler is required.'
}
if (Test-Path -LiteralPath $registryKey) {
    $existing = (Get-Item -LiteralPath $registryKey).GetValue('')
    if ($existing -ne $manifestPath) { throw "The native host is already registered at $existing." }
}

New-Item -ItemType Directory -Path $installPath -Force | Out-Null
New-Item -ItemType Directory -Path $storePath -Force | Out-Null
$launcher = Join-Path $installPath 'rebuild-lens-native-host.exe'
& $compiler '/nologo' '/target:winexe' '/optimize+' "/out:$launcher" (Join-Path $PSScriptRoot 'NativeHostLauncher.cs')
if ($LASTEXITCODE -ne 0) { throw "Compiling the native host launcher failed ($LASTEXITCODE)." }

foreach ($script in ('native_host.py', 'snapshots.py')) {
    Copy-Item -LiteralPath (Join-Path $parent $script) -Destination (Join-Path $installPath $script)
}
$utf8 = New-Object System.Text.UTF8Encoding($false)
[IO.File]::WriteAllLines((Join-Path $installPath 'bridge-settings.txt'), [string[]]@(
    $pythonPath, (Join-Path $installPath 'native_host.py'), $storePath
), $utf8)
$manifest = [ordered]@{
    name = $hostName
    description = 'Skills IT local capture bridge'
    path = $launcher
    type = 'stdio'
    allowed_origins = @("chrome-extension://$ExtensionId/")
} | ConvertTo-Json
[IO.File]::WriteAllText($manifestPath, $manifest, $utf8)
if (!(Test-Path -LiteralPath $registryRoot)) { New-Item -Path $registryRoot -Force | Out-Null }
if (!(Test-Path -LiteralPath $registryKey)) { New-Item -Path $registryKey | Out-Null }
Set-Item -LiteralPath $registryKey -Value $manifestPath
[pscustomobject]@{ Manifest = $manifestPath; Store = $storePath; ExtensionId = $ExtensionId } | ConvertTo-Json -Compress
