<#
.SYNOPSIS
  Step 3 Finalize Script (Numbered Folders 1..N, ZERO Workspace Temp Files!).
  - Reads specs/<Id>/grid_4x4.png (or auto-assigns next sequential Id if -Id 0 with -RefImage & -GridImage).
  - Performs clean border flood-fill alpha cutout + 3px black-outline luminance de-fringe (also supports pre-transparent PNGs).
  - Writes ONLY clean final deliverables into weapon_grid_studio\generated\<Id>\:
      * 4x4.png        (1024x1024 RGBA 4x4 grid-aligned)
      * <W>x<H>.png    (trimmed (W*256)x(H*256) RGBA, omitted if W=4 & H=4)
  - Runs exact pixel-by-pixel 16-cell occupancy audit ([■] 20%-80%, [✕] <=10%).
  - Updates specs/<Id>/shape.json & prompt.txt if missing/new, rebuilds specs_index.json.
  - Auto-deletes OS %TEMP%\wgs_tmp_<Id>\ (and -RawImage if inside %TEMP% or -DeleteRaw is passed).
  - NEVER creates _work/ or _qa/ folders inside the workspace!

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File weapon_grid_studio\scripts\finalize_weapon_grid.ps1 `
    -Id 3 -RawImage "$env:TEMP\wgs_tmp_3\raw.png"
#>
param(
  [int]$Id = 0,
  [Parameter(Mandatory = $true)][string]$RawImage,
  [string]$RefImage = "",
  [string]$GridImage = "",
  [string]$Note = "",
  [int]$PadX = 16,
  [int]$PadY = 16,
  [int]$OffsetX = 0,
  [int]$OffsetY = 0,
  [double]$ScaleAdjust = 1.0,
  [switch]$DeleteRaw,
  [switch]$KeepTemp
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$StudioRoot = Split-Path -Parent $PSScriptRoot
$SpecsRoot  = Join-Path $StudioRoot "specs"
$GenRoot    = Join-Path $StudioRoot "generated"
New-Item -ItemType Directory -Force -Path $SpecsRoot | Out-Null
New-Item -ItemType Directory -Force -Path $GenRoot | Out-Null

# Auto-allocate next integer Id (1, 2, 3...) if -Id not supplied
if ($Id -le 0) {
  $maxId = 0
  foreach ($root in @($SpecsRoot, $GenRoot)) {
    Get-ChildItem $root -Directory | ForEach-Object {
      if ($_.Name -match '^[1-9]\d*$') {
        $n = [int]$_.Name
        if ($n -gt $maxId) { $maxId = $n }
      }
    }
  }
  $Id = $maxId + 1
  Write-Output "Auto-allocated next weapon Id: #$Id"
}

$SpecDir = Join-Path $SpecsRoot "$Id"
$GenDir  = Join-Path $GenRoot "$Id"
New-Item -ItemType Directory -Force -Path $SpecDir | Out-Null
New-Item -ItemType Directory -Force -Path $GenDir | Out-Null

if ([string]::IsNullOrWhiteSpace($RefImage))  { $RefImage  = Join-Path $SpecDir "ref.png" }
if ([string]::IsNullOrWhiteSpace($GridImage)) { $GridImage = Join-Path $SpecDir "grid_4x4.png" }

$rawPath  = (Resolve-Path $RawImage).Path
$gridPath = (Resolve-Path $GridImage).Path
$refPath  = if (Test-Path $RefImage) { (Resolve-Path $RefImage).Path } else { "" }

# 1. Auto-parse 4x4 grid_4x4 image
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

$flatMat = New-Object 'int[]' 16
for ($r = 0; $r -lt 4; $r++) {
  for ($c = 0; $c -lt 4; $c++) {
    $flatMat[$r * 4 + $c] = $matrix[$r][$c]
  }
}

$out4x4Path  = Join-Path $GenDir "4x4.png"
$writeTrim   = -not ($bw -eq 4 -and $bh -eq 4)
$outTrimPath = if ($writeTrim) { Join-Path $GenDir "${bw}x${bh}.png" } else { "" }

# Remove any outdated trimmed WxH.png in generated/<Id>/ if grid bounds changed
Get-ChildItem $GenDir -File -Filter "*.png" | ForEach-Object {
  if ($_.Name -match '^[1-4]x[1-4]\.png$' -and $_.Name -ne "4x4.png" -and $_.Name -ne "${bw}x${bh}.png") {
    Remove-Item -Force $_.FullName
  }
}

# 2. C# high-speed alpha cutout + alignment + pixel-exact verification (zero temp files)
$csharp = @'
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;

public class WeaponGridFinalizerV2 {
    public static int Run(
        string rawPath, string outTrimPath, string out4x4Path,
        int[] flatMat, int minC, int minR, int bw, int bh,
        int padX, int padY, int offsetX, int offsetY, double scaleAdjust)
    {
        byte[] rawBytes = File.ReadAllBytes(rawPath);
        using (var ms = new MemoryStream(rawBytes))
        using (var srcRaw = new Bitmap(ms))
        using (var src = new Bitmap(srcRaw.Width, srcRaw.Height, PixelFormat.Format32bppArgb)) {
            using (var g = Graphics.FromImage(src)) {
                g.Clear(Color.Transparent);
                g.DrawImage(srcRaw, 0, 0, src.Width, src.Height);
            }
            int w = src.Width, h = src.Height;
            var rect = new Rectangle(0, 0, w, h);
            var bd = src.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
            int bytes = Math.Abs(bd.Stride) * h;
            byte[] buf = new byte[bytes];
            Marshal.Copy(bd.Scan0, buf, 0, bytes);
            int stride = bd.Stride;

            int transparentCorners = 0;
            int[,] corners = { {0,0}, {w-1,0}, {0,h-1}, {w-1,h-1} };
            for (int k = 0; k < 4; k++) {
                int idx = corners[k,1] * stride + corners[k,0] * 4;
                if (buf[idx + 3] < 20) transparentCorners++;
            }
            bool alreadyTransparent = (transparentCorners >= 3);
            Console.WriteLine("Input mode: " + (alreadyTransparent ? "Pre-transparent RGBA PNG" : "Opaque white-bg image (flood-fill + 3px black-outline de-fringe)"));

            if (!alreadyTransparent) {
                bool[] isBg = new bool[w * h];
                var q = new Queue<int>();
                Func<int, int, bool> isNearWhite = (x, y) => {
                    int idx = y * stride + x * 4;
                    int b = buf[idx], g2 = buf[idx + 1], r = buf[idx + 2], a = buf[idx + 3];
                    if (a < 20) return true;
                    int minC2 = Math.Min(r, Math.Min(g2, b));
                    int maxC2 = Math.Max(r, Math.Max(g2, b));
                    return minC2 >= 225 && (maxC2 - minC2) <= 22;
                };

                for (int x = 0; x < w; x++) {
                    if (isNearWhite(x, 0) && !isBg[x]) { isBg[x] = true; q.Enqueue(x); }
                    int bot = (h - 1) * w + x;
                    if (isNearWhite(x, h - 1) && !isBg[bot]) { isBg[bot] = true; q.Enqueue(bot); }
                }
                for (int y = 0; y < h; y++) {
                    int left = y * w;
                    if (isNearWhite(0, y) && !isBg[left]) { isBg[left] = true; q.Enqueue(left); }
                    int right = y * w + (w - 1);
                    if (isNearWhite(w - 1, y) && !isBg[right]) { isBg[right] = true; q.Enqueue(right); }
                }

                int[] dx = { 1, -1, 0, 0 };
                int[] dy = { 0, 0, 1, -1 };
                while (q.Count > 0) {
                    int cur = q.Dequeue();
                    int cx = cur % w, cy = cur / w;
                    for (int d = 0; d < 4; d++) {
                        int nx = cx + dx[d], ny = cy + dy[d];
                        if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
                            int ni = ny * w + nx;
                            if (!isBg[ni] && isNearWhite(nx, ny)) {
                                isBg[ni] = true;
                                q.Enqueue(ni);
                            }
                        }
                    }
                }

                int[] dist = new int[w * h];
                for (int i = 0; i < w * h; i++) dist[i] = isBg[i] ? 0 : 99;
                for (int pass = 1; pass <= 3; pass++) {
                    for (int y = 1; y < h - 1; y++) {
                        for (int x = 1; x < w - 1; x++) {
                            int i = y * w + x;
                            if (dist[i] == 99) {
                                if (dist[i - 1] == pass - 1 || dist[i + 1] == pass - 1 ||
                                    dist[i - w] == pass - 1 || dist[i + w] == pass - 1) {
                                    dist[i] = pass;
                                }
                            }
                        }
                    }
                }

                for (int y = 0; y < h; y++) {
                    for (int x = 0; x < w; x++) {
                        int i = y * w + x;
                        int idx = y * stride + x * 4;
                        if (isBg[i]) {
                            buf[idx] = 0; buf[idx + 1] = 0; buf[idx + 2] = 0; buf[idx + 3] = 0;
                        } else if (dist[i] <= 3) {
                            int b = buf[idx], g2 = buf[idx + 1], r = buf[idx + 2];
                            int maxC2 = Math.Max(r, Math.Max(g2, b));
                            int minC2 = Math.Min(r, Math.Min(g2, b));
                            if (maxC2 - minC2 <= 35) {
                                double lum = (r * 0.299 + g2 * 0.587 + b * 0.114);
                                if (lum > 45) {
                                    double alpha = Math.Max(0.0, Math.Min(1.0, (245.0 - lum) / 210.0));
                                    byte a = (byte)Math.Round(alpha * 255.0);
                                    buf[idx] = 0; buf[idx + 1] = 0; buf[idx + 2] = 0; buf[idx + 3] = a;
                                } else {
                                    buf[idx] = 0; buf[idx + 1] = 0; buf[idx + 2] = 0; buf[idx + 3] = 255;
                                }
                            }
                        }
                    }
                }
            }

            int minX = w, minY = h, maxX = -1, maxY = -1;
            for (int y = 0; y < h; y++) {
                for (int x = 0; x < w; x++) {
                    int idx = y * stride + x * 4;
                    if (buf[idx + 3] > 10) {
                        if (x < minX) minX = x;
                        if (x > maxX) maxX = x;
                        if (y < minY) minY = y;
                        if (y > maxY) maxY = y;
                    }
                }
            }
            Marshal.Copy(buf, 0, bd.Scan0, bytes);
            src.UnlockBits(bd);

            if (maxX < minX || maxY < minY) {
                Console.Error.WriteLine("ERROR: Empty content after alpha cutout.");
                return 2;
            }

            int cw = maxX - minX + 1;
            int ch = maxY - minY + 1;
            int trimW = bw * 256;
            int trimH = bh * 256;

            double baseScale = Math.Min((trimW - padX * 2.0) / cw, (trimH - padY * 2.0) / ch);
            double scale = baseScale * scaleAdjust;
            int dw = (int)Math.Round(cw * scale);
            int dh = (int)Math.Round(ch * scale);
            int ox = (trimW - dw) / 2 + offsetX;
            int oy = (trimH - dh) / 2 + offsetY;

            Console.WriteLine(string.Format("Source {0}x{1} -> bbox {2}x{3} -> placed in {4}x{5} at ({6},{7}) size {8}x{9} (margins L={6} T={7} R={10} B={11})",
                w, h, cw, ch, trimW, trimH, ox, oy, dw, dh, trimW - ox - dw, trimH - oy - dh));

            using (var outTrim = new Bitmap(trimW, trimH, PixelFormat.Format32bppArgb)) {
                using (var g = Graphics.FromImage(outTrim)) {
                    g.Clear(Color.Transparent);
                    g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                    g.SmoothingMode = SmoothingMode.HighQuality;
                    g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                    g.DrawImage(src, new Rectangle(ox, oy, dw, dh), new Rectangle(minX, minY, cw, ch), GraphicsUnit.Pixel);
                }
                if (!string.IsNullOrEmpty(outTrimPath)) {
                    outTrim.Save(outTrimPath, ImageFormat.Png);
                }

                using (var out4 = new Bitmap(1024, 1024, PixelFormat.Format32bppArgb)) {
                    using (var g = Graphics.FromImage(out4)) {
                        g.Clear(Color.Transparent);
                        g.DrawImage(outTrim, minC * 256, minR * 256, trimW, trimH);
                    }
                    out4.Save(out4x4Path, ImageFormat.Png);

                    int failures = 0;
                    int warnings = 0;
                    Console.WriteLine("Exact 4x4 Cell Occupancy (1024x1024, every pixel):");
                    for (int r = 0; r < 4; r++) {
                        string line = string.Format("  Row {0}: ", r + 1);
                        for (int c = 0; c < 4; c++) {
                            int nonTrans = 0, total = 256 * 256;
                            for (int py = r * 256; py < (r + 1) * 256; py++) {
                                for (int px = c * 256; px < (c + 1) * 256; px++) {
                                    if (out4.GetPixel(px, py).A > 10) nonTrans++;
                                }
                            }
                            double pct = Math.Round(100.0 * nonTrans / total, 1);
                            bool isOcc = flatMat[r * 4 + c] == 1;
                            if (isOcc) {
                                string tag = (pct < 20.0 || pct > 80.0) ? "!" : " ";
                                if (tag == "!") warnings++;
                                line += string.Format("[#{0},{1}:{2,5:0.0}%{3}] ", c + 1, r + 1, pct, tag);
                            } else {
                                string tag = (pct > 10.0) ? "X" : " ";
                                if (tag == "X") failures++;
                                line += string.Format("[x{0},{1}:{2,5:0.0}%{3}] ", c + 1, r + 1, pct, tag);
                            }
                        }
                        Console.WriteLine(line);
                    }

                    if (failures > 0) Console.WriteLine(string.Format("AUDIT RESULT: FAIL ({0} empty cell(s) exceeded 10% overhang!)", failures));
                    else if (warnings > 0) Console.WriteLine(string.Format("AUDIT RESULT: WARN ({0} occupied cell(s) outside 20%-80% target)", warnings));
                    else Console.WriteLine("AUDIT RESULT: PASS (All occupied cells 20%-80% & all empty cells <=10%!)");

                    return failures;
                }
            }
        }
    }
}
'@

if (-not ("WeaponGridFinalizerV2" -as [type])) {
  Add-Type -TypeDefinition $csharp -ReferencedAssemblies System.Drawing
}

$failCount = [WeaponGridFinalizerV2]::Run(
  $rawPath, $outTrimPath, $out4x4Path,
  $flatMat, $minC, $minR, $bw, $bh,
  $PadX, $PadY, $OffsetX, $OffsetY, $ScaleAdjust
)

# 3. Safely ensure specs/<Id>/ files exist (no self-overwrite lock!)
$destRef  = Join-Path $SpecDir "ref.png"
$destGrid = Join-Path $SpecDir "grid_4x4.png"

if ($refPath -and ($refPath.ToLowerInvariant() -ne $destRef.ToLowerInvariant())) {
  $bytesRef = [System.IO.File]::ReadAllBytes($refPath)
  $msRef = New-Object System.IO.MemoryStream(,$bytesRef)
  $imgRef = [System.Drawing.Image]::FromStream($msRef)
  $imgRef.Save($destRef, [System.Drawing.Imaging.ImageFormat]::Png)
  $imgRef.Dispose(); $msRef.Dispose()
}
if ($gridPath.ToLowerInvariant() -ne $destGrid.ToLowerInvariant()) {
  $bytesGrid = [System.IO.File]::ReadAllBytes($gridPath)
  $msGrid = New-Object System.IO.MemoryStream(,$bytesGrid)
  $imgGrid = [System.Drawing.Image]::FromStream($msGrid)
  $imgGrid.Save($destGrid, [System.Drawing.Imaging.ImageFormat]::Png)
  $imgGrid.Dispose(); $msGrid.Dispose()
}

# Preserve existing note if not overridden
$shapePath = Join-Path $SpecDir "shape.json"
if ([string]::IsNullOrWhiteSpace($Note) -and (Test-Path $shapePath)) {
  try {
    $prev = Get-Content $shapePath -Raw -Encoding UTF8 | ConvertFrom-Json
    if ($prev.note) { $Note = [string]$prev.note }
  } catch {}
}

$trimmedMatrix = @()
for ($r = $minR; $r -le $maxR; $r++) {
  $tRow = @()
  for ($c = $minC; $c -le $maxC; $c++) { $tRow += $matrix[$r][$c] }
  $trimmedMatrix += ,$tRow
}
$relCells = @()
foreach ($pair in $rawCells) {
  $relCells += ,@(($pair[0] - $minC), ($pair[1] - $minR))
}

$nowIso = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
$shapeObj = [ordered]@{
  id = "$Id"
  index = $Id
  name = "#$Id"
  gridSize = 4
  cellCount = $rawCells.Count
  matrix4x4 = $matrix
  trimmedMatrix = $trimmedMatrix
  bounds = [ordered]@{ minC = $minC; minR = $minR; maxC = $maxC; maxR = $maxR; w = $bw; h = $bh }
  cells = $relCells
  note = $Note
  updatedAt = $nowIso
}
$shapeJson = $shapeObj | ConvertTo-Json -Depth 6
[System.IO.File]::WriteAllText($shapePath, $shapeJson, (New-Object System.Text.UTF8Encoding($false)))

# 4. Rebuild specs_index.json
node (Join-Path $PSScriptRoot "rebuild_index.cjs")

# 5. Auto-cleanup OS %TEMP% ephemeral directory (ZERO leftover temp files!)
if (-not $KeepTemp) {
  $osTemp = [System.IO.Path]::GetTempPath().TrimEnd('\').ToLowerInvariant()
  $ephemeralDir = Join-Path ([System.IO.Path]::GetTempPath()) "wgs_tmp_$Id"
  if ($DeleteRaw -or $rawPath.ToLowerInvariant().StartsWith($osTemp)) {
    if (Test-Path $rawPath) { Remove-Item -Force $rawPath -ErrorAction SilentlyContinue }
  }
  if (Test-Path $ephemeralDir) {
    Remove-Item -Recurse -Force $ephemeralDir -ErrorAction SilentlyContinue
  }
}

Write-Output "Saved final deliverables (zero workspace temp files):"
Write-Output "  - $out4x4Path"
if ($writeTrim) { Write-Output "  - $outTrimPath" }
