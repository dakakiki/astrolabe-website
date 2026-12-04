<#
.SYNOPSIS
  Mirrors the AstroLabe theme between the local WordPress and this repository.

.DESCRIPTION
  The local WordPress holds the theme as a real folder (wp-content\themes\astrolabe),
  so an All-in-One WP Migration export carries it to the live site. This repository
  keeps the same files under theme\astrolabe. The script copies one side over the
  other with robocopy /MIR: files missing on the source side are deleted on the
  target side.

.PARAMETER From
  wp   = WordPress -> repository (after editing in WordPress or ACF; then review git diff)
  repo = repository -> WordPress (after git pull or editing the repository copy)

.EXAMPLE
  .\tools\sync-theme.ps1 -From wp
#>
param(
    [Parameter(Mandatory = $true)]
    [ValidateSet('wp', 'repo')]
    [string]$From,

    [string]$WordPress = 'C:\wamp64\www\astrolabe.online.website__10.2026'
)

$ErrorActionPreference = 'Stop'

$repoRoot  = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$repoTheme = Join-Path $repoRoot 'theme\astrolabe'
$wpTheme   = Join-Path $WordPress 'wp-content\themes\astrolabe'

foreach ($dir in @($repoTheme, $wpTheme)) {
    $style = Join-Path $dir 'style.css'
    if (-not (Test-Path $style)) { throw "No style.css in $dir" }
    if (-not (Select-String -Path $style -Pattern '^Theme Name:\s*AstroLabe\s*$' -Quiet)) {
        throw "$dir is not the AstroLabe theme"
    }
    if ((Get-Item $dir).LinkType) { throw "$dir is a link; expected a real folder" }
}

if ($From -eq 'wp') { $src = $wpTheme; $dst = $repoTheme } else { $src = $repoTheme; $dst = $wpTheme }

robocopy $src $dst /MIR /COPY:DAT /DCOPY:T /NJH /NJS /NP /NDL
if ($LASTEXITCODE -ge 8) { throw "robocopy failed with exit code $LASTEXITCODE" }
Write-Host "Mirrored $src -> $dst"

if ($From -eq 'wp') {
    git -C $repoRoot status --short -- theme/astrolabe
}
exit 0
