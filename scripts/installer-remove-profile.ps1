param(
  [Parameter(Mandatory = $true)]
  [string]$ConfirmedPath
)

$ErrorActionPreference = "Stop"

# Only the installed app's default profile for the current Windows account.
$roaming = [Environment]::GetFolderPath("ApplicationData")
if (-not [IO.Path]::IsPathRooted($roaming)) { exit 1 }
$expected = [IO.Path]::Combine($roaming, "SocialStream")
if (-not [string]::Equals($ConfirmedPath, $expected, [StringComparison]::OrdinalIgnoreCase)) { exit 1 }

$directory = [IO.DirectoryInfo]::new($expected)
if (-not $directory.Exists -or ($directory.Attributes -band [IO.FileAttributes]::ReparsePoint)) { exit 1 }

# NSIS recursive removal follows junctions. Delete links themselves without
# enumerating their targets, and remove only empty directories on the way out.
function Remove-SSNProfileDirectory([IO.DirectoryInfo]$Folder) {
  foreach ($entry in $Folder.EnumerateFileSystemInfos()) {
    try {
      if ($entry -is [IO.DirectoryInfo] -and -not ($entry.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        Remove-SSNProfileDirectory $entry
      } else {
        $entry.Delete()
      }
    } catch [IO.IOException], [UnauthorizedAccessException] {
      # Continue past locked entries. Delete() below fails if any remain,
      # so the uninstaller can warn the user about incomplete cleanup.
      continue
    }
  }
  $Folder.Delete()
}

Remove-SSNProfileDirectory $directory
