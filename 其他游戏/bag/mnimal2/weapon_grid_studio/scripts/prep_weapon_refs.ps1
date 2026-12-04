<#
.SYNOPSIS
  Step 1 Inspect & Prep Script (Zero Workspace Temp Files!).
  - Reads specs/<Id>/ref.png + specs/<Id>/grid_4x4.png (or explicit paths).
  - Auto-parses 4x4 grid, trimmed WxH bounds, and recommended generation aspect ratio.
  - Writes ZERO files by default!
  - Pass -TempForApi ONLY when an image-gen API needs upscaled ref + 2x2 style board;
    files are written strictly to OS %TEMP%\wgs_tmp_<Id>\ and auto-deleted by finalize_weapon_grid.ps1.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File weapon_grid_studio\scripts\prep_weapon_refs.ps1 -Id 3
  powershell -ExecutionPolicy Bypass -File weapon_grid_studio\scripts\prep_weapon_refs.ps1 -Id 3 -Theme blade -TempForApi
#>
param(
  [Parameter(Mandatory = $true)][int]$Id,
  [string]$RefImage = "",
  [string]$GridImage = "",
  [ValidateSet("default", "blade", "magic", "gold")][string]$Theme = "default",
  [switch]$TempForApi
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

if ($Id -lt 1) { throw "Id must be a positive integer (>= 1)." }

$StudioRoot = Split-Path -Parent $PSScriptRoot
$WorkspaceRoot = Split-Path -Parent $StudioRoot
$IconsDir = Join-Path $WorkspaceRoot "miniMal\icons\512"
$SpecDir = Join-Path $StudioRoot "specs\$Id"

if ([string]::IsNullOrWhiteSpace($RefImage))  { $RefImage  = Join-Path $SpecDir "ref.png" }
if ([string]::IsNullOrWhiteSpace($GridImage)) { $GridImage = Join-Path $SpecDir "grid_4x4.png" }

$refPath  = (Resolve-Path $RefImage).Path
$gridPath = (Resolve-Path $GridImage).Path

# 1. Auto-parse 4x4 grid image
$gridBmp = [System.Drawing.Bitmap]::FromFile($gridPath)
$gw = $gridBmp.Width; $gh = $gridBmp.Height
$matrix = @()
$rawCells = @()
$minC = 4; $maxC = -1; $minR = 4; $maxR = -1

for ($r = 0; $r -lt 4; $r++) {
  $row = @()
  for ($c = 0; $c -lt 4; $c++) {
    $sx = [int](($c + 0.5) * $gw / 4.0)
    $sy = [int](($r + 0.5) * $gh / 4.0)
    $px = $gridBmp.GetPixel($sx, $sy)
    $occ = ($px.G - $px.R) -gt 25 -and $px.G -gt 140
    if ($occ) {
      $row += 1
      $rawCells += ,@($c, $r)
      if ($c -lt $minC) { $minC = $c }
      if ($c -gt $maxC) { $maxC = $c }
      if ($r -lt $minR) { $minR = $r }
      if ($r -gt $maxR) { $maxR = $r }
    } else {
      $row += 0
    }
  }
  $matrix += ,$row
}
$gridBmp.Dispose()

if ($rawCells.Count -eq 0) { throw "No green occupied cells detected in $gridPath." }

$bw = $maxC - $minC + 1
$bh = $maxR - $minR + 1

$ratioMap = @{
  "1x1" = "1:1 (1024x1024)"
  "2x2" = "1:1 (1024x1024)"
  "3x3" = "1:1 (1024x1024)"
  "4x4" = "1:1 (1024x1024)"
  "2x3" = "2:3 portrait (1024x1536)"
  "3x2" = "3:2 landscape (1536x1024)"
  "1x2" = "2:3 portrait (keep centered in 1x2)"
  "2x1" = "3:2 landscape (keep centered in 2x1)"
  "1x3" = "2:3 portrait (keep narrow vertical in 1x3)"
  "3x1" = "3:2 landscape (keep flat horizontal in 3x1)"
  "1x4" = "2:3 portrait (strict vertical column)"
  "4x1" = "3:2 landscape (strict horizontal bar)"
  "2x4" = "2:3 portrait"
  "4x2" = "3:2 landscape"
  "3x4" = "2:3 or 3:4 portrait"
  "4x3" = "3:2 or 4:3 landscape"
}
$key = "${bw}x${bh}"
$aspectRec = if ($ratioMap.ContainsKey($key)) { $ratioMap[$key] } else { "${bw}:${bh}" }

$refProbe = [System.Drawing.Image]::FromFile($refPath)
$rw = $refProbe.Width; $rh = $refProbe.Height
$refProbe.Dispose()
$isPixelArt = ([math]::Max($rw, $rh) -le 220)

$themeSets = @{
  default = @(
    (Join-Path $IconsDir "Weapon_TridentGold.png"),
    (Join-Path $IconsDir "Armor_MagicCrown.png"),
    (Join-Path $IconsDir "Weapon_CrystalSword.png"),
    (Join-Path $StudioRoot "generated\1\3x3.png")
  )
  blade = @(
    (Join-Path $IconsDir "Weapon_CrystalSword.png"),
    (Join-Path $IconsDir "Weapon_Scimitar_01.png"),
    (Join-Path $IconsDir "Weapon_Arrow_02.png"),
    (Join-Path $IconsDir "Weapon_FireIceSword.png")
  )
  magic = @(
    (Join-Path $IconsDir "Weapon_MagicStaff_01.png"),
    (Join-Path $IconsDir "Weapon_SkullStaffGold.png"),
    (Join-Path $IconsDir "Armor_MagicCrown.png"),
    (Join-Path $StudioRoot "generated\2\3x3.png")
  )
  gold = @(
    (Join-Path $IconsDir "Weapon_TridentGold.png"),
    (Join-Path $IconsDir "Armor_MagicCrown.png"),
    (Join-Path $IconsDir "Armor_HelmGolden.png"),
    (Join-Path $StudioRoot "generated\2\3x3.png")
  )
}
$chosen = $themeSets[$Theme]

Write-Output "=== INSPECT SPEC #$Id ==="
Write-Output "Ref: $refPath (${rw}x${rh}, pixelArt=$isPixelArt)"
Write-Output "Grid: $gridPath"
Write-Output "Detected 4x4 Grid ($($rawCells.Count) cells, trimmed ${bw}x${bh}, bounds minC=$minC minR=$minR maxC=$maxC maxR=$maxR):"
for ($r = 0; $r -lt 4; $r++) {
  $rowStr = ($matrix[$r] | ForEach-Object { if ($_ -eq 1) { "[#]" } else { "[x]" } }) -join " "
  Write-Output "  Row $($r+1): $rowStr"
}
Write-Output "Trimmed ${bw}x${bh} Local Grid (for STRICT ORTHOGONAL 0/90 deg generation):"
for ($r = $minR; $r -le $maxR; $r++) {
  $rowStr = @()
  for ($c = $minC; $c -le $maxC; $c++) {
    $rowStr += if ($matrix[$r][$c] -eq 1) { "[#]" } else { "[x]" }
  }
  Write-Output "  Local Row $($r - $minR + 1): $($rowStr -join ' ')"
}
Write-Output "Recommended Aspect Ratio: $aspectRec"
Write-Output "Output Target: weapon_grid_studio\generated\$Id\4x4.png + ${bw}x${bh}.png (composite at ($($minC*256), $($minR*256)))"
Write-Output "Style Reference Anchors ($Theme):"
foreach ($p in $chosen) { if (Test-Path $p) { Write-Output "  - $p" } }

# Optional ephemeral temp files strictly inside OS %TEMP% (NEVER in workspace!)
if ($TempForApi) {
  $tmpDir = Join-Path ([System.IO.Path]::GetTempPath()) "wgs_tmp_$Id"
  New-Item -ItemType Directory -Force -Path $tmpDir | Out-Null

  $refSrc = [System.Drawing.Bitmap]::FromFile($refPath)
  $maxDim = [math]::Max($rw, $rh)
  $scale = if ($isPixelArt) { [math]::Max(2, [int][math]::Floor(640 / $maxDim)) } else { 1.0 }
  $pad = 40
  $uw = [int]($rw * $scale) + $pad * 2
  $uh = [int]($rh * $scale) + $pad * 2
  $upBmp = New-Object System.Drawing.Bitmap($uw, $uh, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($upBmp)
  $g.Clear([System.Drawing.Color]::White)
  if ($isPixelArt) {
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
  } else {
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  }
  $g.DrawImage($refSrc, $pad, $pad, [int]($rw * $scale), [int]($rh * $scale))
  $g.Dispose(); $refSrc.Dispose()
  $refUpPath = Join-Path $tmpDir "ref_upscaled.png"
  $upBmp.Save($refUpPath, [System.Drawing.Imaging.ImageFormat]::Png)
  $upBmp.Dispose()

  $board = New-Object System.Drawing.Bitmap(1024, 1024, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $gb = [System.Drawing.Graphics]::FromImage($board)
  $gb.Clear([System.Drawing.Color]::White)
  $gb.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $gb.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  for ($i = 0; $i -lt 4; $i++) {
    if (Test-Path $chosen[$i]) {
      $im = [System.Drawing.Image]::FromFile($chosen[$i])
      $s = [math]::Min(464.0 / $im.Width, 464.0 / $im.Height)
      $dw = [int][math]::Round($im.Width * $s)
      $dh = [int][math]::Round($im.Height * $s)
      $cx = ($i % 2) * 512 + [int]((512 - $dw) / 2)
      $cy = [math]::Floor($i / 2) * 512 + [int]((512 - $dh) / 2)
      $gb.DrawImage($im, $cx, $cy, $dw, $dh)
      $im.Dispose()
    }
  }
  $gb.Dispose()
  $boardPath = Join-Path $tmpDir "style_board.png"
  $board.Save($boardPath, [System.Drawing.Imaging.ImageFormat]::Png)
  $board.Dispose()

  Write-Output "Ephemeral OS TEMP files (auto-deleted by finalize_weapon_grid.ps1):"
  Write-Output "  - $refUpPath"
  Write-Output "  - $boardPath"
  Write-Output "Suggested raw output path: $(Join-Path $tmpDir 'raw.png')"
}
