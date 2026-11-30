#!/usr/bin/env bash
# Crea MOZART_MASTER_SOURCE_CODE_COMPLETE.zip con la struttura 01..10 e verifica che si compili da zero.
# Uso: scripts/make-master-package.sh [cartella_uscita]
set -euo pipefail
OUT="${1:-$PWD/_master_out}"; REPO="$(cd "$(dirname "$0")/.." && pwd)"; W="$OUT/pkg"
rm -rf "$W"; mkdir -p "$W"/{01_MASTER_SOURCE,02_ORIGINAL_BACKUP,03_VERSIONED_BACKUPS,04_DOCUMENTATION,05_DATABASE,06_SECURITY,07_BUILD_RELEASE,08_AI_RECOVERY,09_TEST_REPORTS,10_GRAPHIC_AUDIO_ASSETS}
cd "$REPO"
git archive HEAD | tar -x -C "$W/01_MASTER_SOURCE"
git archive --format=zip -o "$W/02_ORIGINAL_BACKUP/MOZART_MASTER_ORIGINAL_BACKUP.zip" mozart-master-original-backup
git archive --format=zip -o "$W/03_VERSIONED_BACKUPS/mozart_$(git rev-parse --short HEAD).zip" HEAD
cp mozart-master/04_DOCUMENTATION/*.md MOZART-RIEPILOGO.md "$W/04_DOCUMENTATION/"
cp mozart-master/04_DOCUMENTATION/DATABASE.md "$W/05_DATABASE/"
cp mozart-master/04_DOCUMENTATION/SECURITY.md PRIVACY.md "$W/06_SECURITY/"
cp mozart-master/04_DOCUMENTATION/{BUILD,INSTALLATION}.md codemagic.yaml mozart-ios/project.yml .env.example "$W/07_BUILD_RELEASE/"
cp mozart-master/MOZART_AI_RECOVERY.md mozart-master/08_AI_RECOVERY/START_WITH_ANOTHER_AI.md AGENTS.md CLAUDE.md "$W/08_AI_RECOVERY/"
cp mozart-master/04_DOCUMENTATION/TEST_REPORT.md "$W/09_TEST_REPORTS/"
cp -r leggio/*.png leggio/*.webp leggio/*.jpg leggio/vendor "$W/10_GRAPHIC_AUDIO_ASSETS/" 2>/dev/null || true
echo "Git: $(git rev-parse HEAD)" > "$W/COMMIT.txt"
( cd "$W" && zip -qr "$OUT/MOZART_MASTER_SOURCE_CODE_COMPLETE.zip" . )
# verifica: estrae in una cartella separata e compila la web-app
V="$OUT/verifica"; rm -rf "$V"; mkdir -p "$V"; unzip -q "$OUT/MOZART_MASTER_SOURCE_CODE_COMPLETE.zip" -d "$V"
( cd "$V/01_MASTER_SOURCE" && python3 leggio/build.py >/dev/null && test -s leggio/index.html && echo "VERIFICA OK: la web-app si compila dal pacchetto estratto" )
