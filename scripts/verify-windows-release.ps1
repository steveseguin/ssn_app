param(
    [Parameter(Mandatory = $true)][string]$Directory,
    [string]$Version
)

$ErrorActionPreference = 'Stop'
if (!$Version) { $Version = (Get-Content -LiteralPath "$PSScriptRoot/../package.json" -Raw | ConvertFrom-Json).version }
if ($Version -notmatch '^\d+\.\d+\.\d+$') { throw 'Invalid release version' }
Add-Type -AssemblyName System.IO.Compression.FileSystem

foreach ($kind in 'installer', 'portable') {
    $name = if ($kind -eq 'installer') { "socialstreamninja-setup-$Version.exe" } else { 'socialstreamninja-portable.exe' }
    $file = Get-Item -LiteralPath (Join-Path $Directory $name)
    $sig = Get-AuthenticodeSignature -LiteralPath $file.FullName
    if ($sig.Status -ne 'Valid' -or !$sig.TimeStamperCertificate -or
        $sig.SignerCertificate.GetNameInfo('SimpleName', $false) -cne 'Steve Seguin' -or
        $sig.SignerCertificate.GetNameInfo('SimpleName', $true) -notlike 'Microsoft ID Verified CS *') {
        throw "Expected a trusted, timestamped Azure signature on $name"
    }
    if ($file.VersionInfo.ProductVersion -notin $Version, "$Version.0") { throw "Incorrect version on $name" }

    $hash = (Get-FileHash -LiteralPath $file.FullName).Hash
    $zip = [IO.Compression.ZipFile]::OpenRead((Join-Path $Directory "socialstreamninja_win_v${Version}_$kind.zip"))
    try {
        if ($zip.Entries.Count -ne 1 -or $zip.Entries[0].FullName -cne $name -or $zip.Entries[0].Length -ne $file.Length) {
            throw "Unexpected contents in the $kind ZIP"
        }
        $stream = $zip.Entries[0].Open()
        try {
            if ((Get-FileHash -InputStream $stream).Hash -cne $hash) { throw "ZIP does not match $name" }
        } finally {
            $stream.Dispose()
        }
    } finally {
        $zip.Dispose()
    }
    $result = "$name SHA-256 $hash"
    Write-Output $result
    if ($env:GITHUB_STEP_SUMMARY) { $result >> $env:GITHUB_STEP_SUMMARY }
}
