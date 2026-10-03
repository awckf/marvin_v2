#!/bin/bash
# Upload marvin_v2 vers l'hébergement OVH (marvincoaching.com) en SFTP (lftp + ssh).
# Toujours SFTP (port 22) : jamais de FTP en clair, aucun repli possible.
# A lancer soi-meme dans son propre terminal : ne demande que le mot de
# passe maitre du vault perso (une seule fois), jamais stocke ni relaye.
set -euo pipefail

DRY_RUN=""
if [[ "${1:-}" == "--dry-run" ]]; then
  DRY_RUN="--dry-run"
  echo "Mode --dry-run : aucun fichier ne sera modifie sur OVH, simulation uniquement."
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
VAULT="$HOME/.local/share/claude-vault/perso.kdbx"
ENTRY="OVH FTP Marvin"

for bin in keepassxc-cli lftp ssh; do
  command -v "$bin" >/dev/null 2>&1 || { echo "Erreur: '$bin' introuvable dans le PATH." >&2; exit 1; }
done
[[ -f "$VAULT" ]] || { echo "Erreur: vault introuvable: $VAULT" >&2; exit 1; }

# Un seul appel keepassxc-cli, plusieurs -a => un seul prompt de mot de
# passe maitre au lieu d'un par attribut (-s pour reveler l'attribut
# protege Password en clair).
mapfile -t CREDS < <(keepassxc-cli show -a URL -a Username -a Password -s "$VAULT" "$ENTRY")
if [[ ${#CREDS[@]} -ne 3 ]]; then
  echo "Erreur: reponse inattendue de keepassxc-cli (${#CREDS[@]} ligne(s), 3 attendues)." >&2
  echo "Mot de passe maitre incorrect, saisie annulee, ou entree '$ENTRY' introuvable ?" >&2
  exit 1
fi
FTP_HOST="${CREDS[0]}"
FTP_USER="${CREDS[1]}"
FTP_PASS="${CREDS[2]}"
# L'entree du vault peut contenir une URL complete (ftp://hote:21/chemin) :
# on ne garde que le nom d'hote, le protocole et le port sont imposes ici.
FTP_HOST="${FTP_HOST#*://}"
FTP_HOST="${FTP_HOST##*@}"
FTP_HOST="${FTP_HOST%%/*}"
FTP_HOST="${FTP_HOST%%:*}"
if [[ -z "$FTP_HOST" || -z "$FTP_USER" || -z "$FTP_PASS" ]]; then
  echo "Erreur: un attribut de l'entree '$ENTRY' est vide (URL/Username/Password)." >&2
  exit 1
fi

# Script lftp ecrit dans un fichier temporaire prive plutot que passe en
# argument (-u user,pass) : evite que le mot de passe soit visible dans
# `ps` le temps de la commande, et evite l'ambiguite d'un mot de passe
# contenant une virgule (separateur du "-u user,pass").
LFTP_SCRIPT="$(mktemp)"
chmod 600 "$LFTP_SCRIPT"
trap 'rm -f "$LFTP_SCRIPT"; unset FTP_HOST FTP_USER FTP_PASS CREDS' EXIT

cat > "$LFTP_SCRIPT" <<EOF
set cmd:fail-exit yes
set net:max-retries 2
set net:timeout 20
set sftp:auto-confirm no
set sftp:connect-program "ssh -a -x -o StrictHostKeyChecking=accept-new"
open "sftp://$FTP_HOST" -p 22
user "$FTP_USER" "$FTP_PASS"
mirror -R --verbose $DRY_RUN \
  --exclude-glob .git* \
  --exclude ^\.git/ \
  --exclude ^\.claude/ \
  --exclude ^\.scripts/ \
  --exclude ^memory/ \
  --exclude ^images/originals-backup/ \
  . www/
bye
EOF

cd "$PROJECT_DIR"
# lftp (surtout en --dry-run) peut imprimer des commandes internes sous
# forme d'URL complete sftp://user:pass@host/... : on filtre systematiquement
# la sortie pour ne jamais laisser le mot de passe apparaitre dans le
# terminal ou etre colle ailleurs.
lftp -f "$LFTP_SCRIPT" 2>&1 | sed -E 's#(s?ftp://)[^:/@[:space:]]+:[^@[:space:]]+@#\1[REDACTED]@#g'

echo "Upload OVH termine."
