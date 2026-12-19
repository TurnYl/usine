# Installe les outils du pôle Sécurité sous Windows, dans %LOCALAPPDATA%\usine\outils (aucun droit administrateur).
# Gitleaks et OSV-Scanner : binaires officiels GitHub, empreinte SHA-256 vérifiée.
# Semgrep et ZAP : images Docker officielles si Docker Desktop est là (Semgrep n'a pas de version Windows stable).
# Lancer : powershell -ExecutionPolicy Bypass -File outils\installer-outils-securite.ps1
$ErrorActionPreference = "Stop"
$Dest = Join-Path $env:LOCALAPPDATA "usine\outils"
$OsvVersion = if ($env:OSV_VERSION) { $env:OSV_VERSION } else { "v2.2.2" }
New-Item -ItemType Directory -Force -Path $Dest | Out-Null
$Tmp = Join-Path ([IO.Path]::GetTempPath()) ([Guid]::NewGuid())
New-Item -ItemType Directory -Path $Tmp | Out-Null

function Verifier-Empreinte($Fichier, $Liste, $Nom) {
  $ligne = Get-Content $Liste | Where-Object { $_ -match "[ *]$([regex]::Escape($Nom))$" } | Select-Object -First 1
  if (-not $ligne) { throw "Empreinte introuvable pour $Nom" }
  $attendu = ($ligne -split '\s+')[0].ToLower()
  $obtenu = (Get-FileHash -Algorithm SHA256 $Fichier).Hash.ToLower()
  if ($attendu -ne $obtenu) { throw "Empreinte fausse pour $Nom : téléchargement refusé." }
}

try {
  # Gitleaks
  $tag = if ($env:GITLEAKS_VERSION) { $env:GITLEAKS_VERSION } else { (Invoke-RestMethod https://api.github.com/repos/gitleaks/gitleaks/releases/latest).tag_name }
  $ver = $tag.TrimStart("v")
  $zip = "gitleaks_${ver}_windows_x64.zip"
  Invoke-WebRequest -UseBasicParsing -OutFile "$Tmp\$zip" "https://github.com/gitleaks/gitleaks/releases/download/$tag/$zip"
  Invoke-WebRequest -UseBasicParsing -OutFile "$Tmp\gl.sums" "https://github.com/gitleaks/gitleaks/releases/download/$tag/gitleaks_${ver}_checksums.txt"
  Verifier-Empreinte "$Tmp\$zip" "$Tmp\gl.sums" $zip
  Expand-Archive -Force "$Tmp\$zip" "$Tmp\gl"
  Copy-Item -Force "$Tmp\gl\gitleaks.exe" "$Dest\gitleaks.exe"

  # OSV-Scanner
  $exe = "osv-scanner_windows_amd64.exe"
  Invoke-WebRequest -UseBasicParsing -OutFile "$Tmp\$exe" "https://github.com/google/osv-scanner/releases/download/$OsvVersion/$exe"
  Invoke-WebRequest -UseBasicParsing -OutFile "$Tmp\osv.sums" "https://github.com/google/osv-scanner/releases/download/$OsvVersion/osv-scanner_SHA256SUMS"
  Verifier-Empreinte "$Tmp\$exe" "$Tmp\osv.sums" $exe
  Copy-Item -Force "$Tmp\$exe" "$Dest\osv-scanner.exe"

  # Semgrep et ZAP par Docker
  $docker = Get-Command docker -ErrorAction SilentlyContinue
  if ($docker) {
    docker pull -q semgrep/semgrep | Out-Null
    docker pull -q ghcr.io/zaproxy/zaproxy:stable | Out-Null
    $images = "images Docker semgrep/semgrep et ghcr.io/zaproxy/zaproxy:stable"
  } else {
    $images = "absents (installer Docker Desktop) : la CI les lance à chaque PR"
  }

  $chemin = [Environment]::GetEnvironmentVariable("Path", "User")
  if ($chemin -notlike "*$Dest*") { [Environment]::SetEnvironmentVariable("Path", "$chemin;$Dest", "User") }
  Write-Host "Gitleaks    : $(& "$Dest\gitleaks.exe" version)"
  Write-Host "OSV-Scanner : $((& "$Dest\osv-scanner.exe" --version) | Select-Object -First 1)"
  Write-Host "Semgrep, ZAP: $images"
  Write-Host "Ouvrir un nouveau terminal pour que le PATH soit pris en compte."
} finally {
  Remove-Item -Recurse -Force $Tmp
}
