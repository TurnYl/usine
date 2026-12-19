#!/usr/bin/env bash
# Installe les outils du pôle Sécurité dans ~/.local/bin (Linux, macOS, WSL, conteneur cloud).
# Gitleaks et OSV-Scanner : binaires officiels GitHub, empreinte SHA-256 vérifiée. Semgrep : pip.
# ZAP : image Docker officielle si Docker est là. Relancer le script met à jour. Aucun droit administrateur.
set -euo pipefail

DEST="${DEST:-$HOME/.local/bin}"
OSV_VERSION="${OSV_VERSION:-v2.2.2}"
mkdir -p "$DEST"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT

case "$(uname -s)" in Linux) OS=linux ;; Darwin) OS=darwin ;; *) echo "Système non géré : utiliser installer-outils-securite.ps1 sous Windows." >&2; exit 1 ;; esac
case "$(uname -m)" in x86_64|amd64) ARCH_G=x64; ARCH_O=amd64 ;; arm64|aarch64) ARCH_G=arm64; ARCH_O=arm64 ;; *) echo "Architecture non gérée." >&2; exit 1 ;; esac

verifier_empreinte() { # fichier, liste d'empreintes, nom attendu dans la liste
  local attendu; attendu="$(grep -E "[ *]$3\$" "$2" | awk '{print $1}')"
  [ -n "$attendu" ] || { echo "Empreinte introuvable pour $3" >&2; exit 1; }
  local obtenu; obtenu="$( (sha256sum "$1" 2>/dev/null || shasum -a 256 "$1") | awk '{print $1}')"
  [ "$attendu" = "$obtenu" ] || { echo "Empreinte fausse pour $3 : téléchargement refusé." >&2; exit 1; }
}

# Gitleaks : dernière version publiée.
GL_TAG="${GITLEAKS_VERSION:-$(curl -fsSL https://api.github.com/repos/gitleaks/gitleaks/releases/latest | sed -n 's/.*"tag_name": *"\(v[^"]*\)".*/\1/p' | head -1)}"
GL_VER="${GL_TAG#v}"
GL_ARCHIVE="gitleaks_${GL_VER}_${OS}_${ARCH_G}.tar.gz"
curl -fsSL -o "$TMP/$GL_ARCHIVE" "https://github.com/gitleaks/gitleaks/releases/download/${GL_TAG}/${GL_ARCHIVE}"
curl -fsSL -o "$TMP/gl.sums" "https://github.com/gitleaks/gitleaks/releases/download/${GL_TAG}/gitleaks_${GL_VER}_checksums.txt"
verifier_empreinte "$TMP/$GL_ARCHIVE" "$TMP/gl.sums" "$GL_ARCHIVE"
tar -xzf "$TMP/$GL_ARCHIVE" -C "$TMP" gitleaks && install -m 0755 "$TMP/gitleaks" "$DEST/gitleaks"

# OSV-Scanner : version épinglée (la même que la CI).
OSV_BIN="osv-scanner_${OS}_${ARCH_O}"
curl -fsSL -o "$TMP/$OSV_BIN" "https://github.com/google/osv-scanner/releases/download/${OSV_VERSION}/${OSV_BIN}"
curl -fsSL -o "$TMP/osv.sums" "https://github.com/google/osv-scanner/releases/download/${OSV_VERSION}/osv-scanner_SHA256SUMS"
verifier_empreinte "$TMP/$OSV_BIN" "$TMP/osv.sums" "$OSV_BIN"
install -m 0755 "$TMP/$OSV_BIN" "$DEST/osv-scanner"

# Semgrep : paquet Python officiel, dans l'espace de l'utilisateur.
if command -v pipx >/dev/null 2>&1; then pipx install --force semgrep >/dev/null
else python3 -m pip install --user --quiet --upgrade semgrep 2>/dev/null || python3 -m pip install --user --quiet --upgrade --break-system-packages semgrep; fi

# OWASP ZAP : image Docker officielle.
if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
  docker pull -q ghcr.io/zaproxy/zaproxy:stable >/dev/null && ZAP="image Docker ghcr.io/zaproxy/zaproxy:stable"
else
  ZAP="absent (Docker introuvable) : la CI le lance à chaque PR"
fi

export PATH="$DEST:$HOME/.local/bin:$PATH"
echo "Gitleaks    : $(gitleaks version)"
echo "OSV-Scanner : $(osv-scanner --version | head -1)"
echo "Semgrep     : $(semgrep --version)"
echo "ZAP         : $ZAP"
echo "Ajouter $DEST au PATH si ce n'est pas déjà fait."
