#Requires -Version 5.1
<#
.SYNOPSIS
  Build API + web, deploy SAM stack, sync S3, optionally invalidate CloudFront.

.DESCRIPTION
  Configure deploy targets (in order of application):

  1) scripts/deploy.env (gitignored) - created automatically from deploy.env.example on first deploy
  2) Values in deploy.env override the same variables if they were set earlier in this PowerShell session
  3) scripts/deploy.local.ps1 (optional; overrides bucket / CloudFront / etc.)

  Quick one-off override for a single run (after deploy.env is loaded, dot-source local still wins for $ vars):
       (edit scripts/deploy.env, or use deploy.local.ps1)

  Prerequisites: Node/npm, AWS CLI, SAM CLI, samconfig.toml from a prior `sam deploy --guided`.
#>

$ErrorActionPreference = "Stop"

function Import-DeployEnvFile {
  param([string]$LiteralPath)
  if (-not (Test-Path -LiteralPath $LiteralPath)) {
    return
  }
  Get-Content -LiteralPath $LiteralPath | ForEach-Object {
    $line = $_.Trim()
    if ($line -match '^\s*#' -or $line -eq '') {
      return
    }
    if ($line -match '^([A-Za-z_][A-Za-z0-9_]*)=(.*)$') {
      $key = $Matches[1]
      $val = $Matches[2].Trim()
      if (($val.Length -ge 2) -and (($val.StartsWith('"') -and $val.EndsWith('"')) -or ($val.StartsWith("'") -and $val.EndsWith("'")))) {
        $val = $val.Substring(1, $val.Length - 2)
      }
      if ([string]::IsNullOrWhiteSpace($val)) {
        return
      }
      Set-Item -Path "Env:$key" -Value $val
    }
  }
  Write-Host "==> Loaded $LiteralPath (file overrides stale process env for this run)" -ForegroundColor DarkGray
}

function Apply-DeployEnvToVariables {
  if ($env:DEPLOY_S3_BUCKET) { $script:S3Bucket = $env:DEPLOY_S3_BUCKET.Trim() }
  if ($env:DEPLOY_CLOUDFRONT_ID) { $script:CloudFrontDistributionId = $env:DEPLOY_CLOUDFRONT_ID.Trim() }
  if ($env:DEPLOY_VITE_API_BASE) { $script:ViteApiBase = $env:DEPLOY_VITE_API_BASE.Trim() }
  if ($env:SKIP_NPM_INSTALL -match '^(1|true|yes)$') { $script:SkipNpmInstall = $true }
  if ($env:SKIP_SAM_DEPLOY -match '^(1|true|yes)$') { $script:SkipSamDeploy = $true }
}

# ========================= CONFIG (defaults) =========================
$S3Bucket                    = "YOUR_SITE_BUCKET"
$CloudFrontDistributionId    = ""
$ViteApiBase                  = ""
$SkipNpmInstall               = $false
$SkipSamDeploy                = $false
# =======================================================================

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Set-Location $RepoRoot

$DeployEnvFile = Join-Path $PSScriptRoot "deploy.env"
$DeployEnvExample = Join-Path $PSScriptRoot "deploy.env.example"
if (-not (Test-Path -LiteralPath $DeployEnvFile)) {
  if (Test-Path -LiteralPath $DeployEnvExample) {
    Copy-Item -LiteralPath $DeployEnvExample -Destination $DeployEnvFile
    Write-Host ""
    Write-Host "  Created $DeployEnvFile from deploy.env.example (gitignored)." -ForegroundColor Green
    Write-Host ""
    Write-Host "  Next steps:" -ForegroundColor Cyan
    Write-Host "    1) Open scripts/deploy.env in an editor." -ForegroundColor White
    Write-Host "    2) Set DEPLOY_S3_BUCKET to your CloudFront origin S3 bucket (NOT aws-sam-cli-managed-*)." -ForegroundColor White
    Write-Host "    3) Set DEPLOY_CLOUDFRONT_ID so the cache is invalidated (recommended)." -ForegroundColor White
    Write-Host "    4) Save, then run: npm run deploy" -ForegroundColor White
    Write-Host ""
    Write-Host "  (This is a normal first-time setup, not an error.)" -ForegroundColor DarkGray
    Write-Host ""
    exit 0
  }
}

Import-DeployEnvFile -LiteralPath $DeployEnvFile
Apply-DeployEnvToVariables

$LocalConfig = Join-Path $PSScriptRoot "deploy.local.ps1"
if (Test-Path $LocalConfig) {
  Write-Host "==> Loading $LocalConfig" -ForegroundColor DarkGray
  . $LocalConfig
}

function Assert-Tool($name) {
  if (-not (Get-Command $name -ErrorAction SilentlyContinue)) {
    throw "Missing '$name' on PATH. Install it and retry."
  }
}

Assert-Tool "npm"
Assert-Tool "aws"
Assert-Tool "sam"

if ($S3Bucket -eq "YOUR_SITE_BUCKET" -or [string]::IsNullOrWhiteSpace($S3Bucket)) {
  throw @"
No S3 bucket configured.

Option A - scripts/deploy.env should exist (run deploy once to create it from the example), then set DEPLOY_S3_BUCKET.

Option B - set env vars for this session, then deploy:
  `$env:DEPLOY_S3_BUCKET = 'your-bucket-name'
  npm run deploy

Option C - scripts/deploy.local.ps1 (see scripts/deploy.local.ps1.example)

Option D - edit `$S3Bucket in scripts/deploy.ps1 CONFIG block.
"@
}

if ($S3Bucket -match 'sam-cli-managed|samclisourcebucket') {
  if ($env:DEPLOY_ALLOW_SAM_STAGING_BUCKET -match '^(1|true|yes)$') {
    Write-Host ""
    Write-Host "WARNING: DEPLOY_S3_BUCKET is a SAM artifact bucket (DEPLOY_ALLOW_SAM_STAGING_BUCKET is set)." -ForegroundColor Yellow
    Write-Host "         This will NOT update a normal CloudFront+website setup." -ForegroundColor Yellow
    Write-Host ""
  } else {
    throw @"
DEPLOY_S3_BUCKET points at a SAM CLI staging bucket ($S3Bucket), not your public website bucket.

That bucket is only for Lambda upload artifacts during 'sam deploy'. Putting web/dist there does not change
what visitors see behind CloudFront.

Fix:
  1) In AWS: CloudFront > your distribution > Origins - note the S3 bucket (e.g. mysite-prod-abc).
  2) Set DEPLOY_S3_BUCKET in scripts/deploy.env to THAT bucket name (no s3:// prefix).

If you truly intend to sync to this bucket, run:
  `$env:DEPLOY_ALLOW_SAM_STAGING_BUCKET = '1'
  npm run deploy
"@
  }
}

Write-Host "==> Repo: $RepoRoot" -ForegroundColor Cyan
Write-Host "==> S3 bucket: $S3Bucket" -ForegroundColor Cyan

Write-Host "`n==> AWS identity (confirm this is the account you expect)" -ForegroundColor Cyan
aws sts get-caller-identity

if (-not $SkipNpmInstall) {
  Write-Host "`n==> npm install (root + workspaces)" -ForegroundColor Cyan
  npm install
}

Write-Host "`n==> Package Lambda (api)" -ForegroundColor Cyan
npm run package:api

if (-not $SkipSamDeploy) {
  Write-Host "`n==> sam build" -ForegroundColor Cyan
  sam build -t infra/template.yaml

  Write-Host "`n==> sam deploy" -ForegroundColor Cyan
  sam deploy --no-confirm-changeset
} else {
  Write-Host "`n==> Skipping SAM deploy (`$SkipSamDeploy = true)" -ForegroundColor Yellow
}

Write-Host "`n==> Build web (Vite)" -ForegroundColor Cyan
if (-not [string]::IsNullOrWhiteSpace($ViteApiBase)) {
  $env:VITE_API_BASE = $ViteApiBase.TrimEnd("/")
  Write-Host "    VITE_API_BASE=$($env:VITE_API_BASE)" -ForegroundColor DarkGray
} else {
  Remove-Item Env:\VITE_API_BASE -ErrorAction SilentlyContinue
  Write-Host "    VITE_API_BASE unset (same-origin /api)" -ForegroundColor DarkGray
}
npm run build --workspace web

$indexPath = Join-Path $RepoRoot "web/dist/index.html"
if (Test-Path $indexPath) {
  $idx = Get-Item $indexPath
  Write-Host "`n==> Local web/dist/index.html last write: $($idx.LastWriteTimeUtc.ToString('u')) (UTC)" -ForegroundColor DarkGray
}

Write-Host "`n==> S3 sync" -ForegroundColor Cyan
aws s3 sync web/dist "s3://$S3Bucket" --delete

Write-Host "`n==> S3 object head (index.html on bucket - should match a fresh deploy)" -ForegroundColor Cyan
aws s3api head-object --bucket $S3Bucket --key index.html --query '{LastModified:LastModified,ETag:ETag,ContentLength:ContentLength}' --output table 2>$null
if ($LASTEXITCODE -ne 0) {
  Write-Host "    Could not head s3://$S3Bucket/index.html - wrong bucket, key missing, or IAM denied." -ForegroundColor Yellow
}

$buildSnippet = $null
$distDir = Join-Path $RepoRoot "web/dist"
if (Test-Path $distDir) {
  $hit = Get-ChildItem -LiteralPath $distDir -Recurse -File -ErrorAction SilentlyContinue |
    Where-Object { $_.Extension -in ".js", ".html", ".css" } |
    Select-String -Pattern "Site build:" -SimpleMatch -ErrorAction SilentlyContinue |
    Select-Object -First 1
  if ($hit) {
    $buildSnippet = $hit.Line.Trim()
    if ($buildSnippet.Length -gt 120) {
      $buildSnippet = $buildSnippet.Substring(0, 117) + "..."
    }
    Write-Host "`n==> Built bundle contains: $buildSnippet" -ForegroundColor Cyan
  }
}

if (-not [string]::IsNullOrWhiteSpace($CloudFrontDistributionId)) {
  Write-Host "`n==> CloudFront primary origin (must include your bucket name)" -ForegroundColor Cyan
  $origin = aws cloudfront get-distribution-config --id $CloudFrontDistributionId --query "DistributionConfig.Origins.Items[0].DomainName" --output text 2>$null
  if ($LASTEXITCODE -eq 0 -and $origin) {
    $origin = $origin.Trim()
    Write-Host "    $origin" -ForegroundColor Gray
    if ($origin -notmatch [regex]::Escape($S3Bucket)) {
      Write-Host ""
      Write-Host "WARNING: That origin does NOT contain DEPLOY_S3_BUCKET ($S3Bucket)." -ForegroundColor Red
      Write-Host "         You may be uploading to the WRONG bucket for this distribution (skip if origin is a deliberate custom hostname)." -ForegroundColor Red
      Write-Host ""
    }
  } else {
    Write-Host "    (Could not read distribution config - check id and IAM: cloudfront:GetDistributionConfig)" -ForegroundColor Yellow
  }
}

if (-not [string]::IsNullOrWhiteSpace($CloudFrontDistributionId)) {
  Write-Host "`n==> CloudFront invalidation" -ForegroundColor Cyan
  aws cloudfront create-invalidation --distribution-id $CloudFrontDistributionId --paths "/*" | Out-Host
} else {
  Write-Host ""
  Write-Host "!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!" -ForegroundColor Yellow
  Write-Host "  CloudFront: no invalidation ran (DEPLOY_CLOUDFRONT_ID empty)." -ForegroundColor Yellow
  Write-Host "  The live site can look unchanged for hours/days until cache expires." -ForegroundColor Yellow
  Write-Host "  Set DEPLOY_CLOUDFRONT_ID in scripts/deploy.env or deploy.local.ps1, then redeploy." -ForegroundColor Yellow
  Write-Host "!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!" -ForegroundColor Yellow
}

Write-Host "`n==> Direct S3 URL (bypasses CloudFront - use to prove what is in the bucket)" -ForegroundColor Cyan
$presigned = aws s3 presign "s3://$S3Bucket/index.html" --expires-in 900 2>$null
if ($LASTEXITCODE -eq 0 -and -not [string]::IsNullOrWhiteSpace($presigned)) {
  Write-Host $presigned.Trim()
  Write-Host "  - If this page still shows an OLD Site build, sync failed or wrong bucket." -ForegroundColor DarkGray
  Write-Host "  - If this page is NEW but your public domain is old: wrong CloudFront distro, browser cache, or wrong URL." -ForegroundColor DarkGray
} else {
  Write-Host "    (Could not presign - add s3:GetObject for this path or check bucket name.)" -ForegroundColor Yellow
}

Write-Host "`nVerify in browser: scroll to footer - 'Site build:' should show UTC time from THIS run." -ForegroundColor Green
if (-not [string]::IsNullOrWhiteSpace($env:DEPLOY_PUBLIC_URL)) {
  Write-Host "Your DEPLOY_PUBLIC_URL: $($env:DEPLOY_PUBLIC_URL.Trim())" -ForegroundColor Green
}
Write-Host "If that time is old, you are not hitting the bucket/invalidation you think you are." -ForegroundColor Green
Write-Host ""