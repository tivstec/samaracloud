#!/usr/bin/env bash
# setup-backup.sh - Configura backups diários do PostgreSQL para Samara
# Editar variáveis conforme necessário

set -euo pipefail

BACKUP_DIR=/var/backups/samara
DB_NAME=samara_db
DB_USER=samara_user
DB_PASS=TroqueEstaSenha
RETENTION_DAYS=30

sudo mkdir -p ${BACKUP_DIR}
sudo chown root:root ${BACKUP_DIR}
sudo chmod 700 ${BACKUP_DIR}

# create .pgpass for automated dumps (restrict permissions)
PGPASS_FILE=/root/.pgpass
sudo bash -c "cat > ${PGPASS_FILE} <<EOF
localhost:5432:${DB_NAME}:${DB_USER}:${DB_PASS}
EOF"
sudo chmod 600 ${PGPASS_FILE}

# Create cron job for daily backup at 03:00
CRON_ENTRY="0 3 * * * PGPASSFILE=${PGPASS_FILE} pg_dump -U ${DB_USER} -h localhost ${DB_NAME} | gzip > ${BACKUP_DIR}/samara_db_\\$(date +\\%F).sql.gz && find ${BACKUP_DIR} -type f -mtime +${RETENTION_DAYS} -delete"

# add to root crontab if not present
(crontab -l 2>/dev/null | grep -F "samara_db_" ) || (crontab -l 2>/dev/null; echo "${CRON_ENTRY}") | crontab -

echo "Backup configurado em ${BACKUP_DIR}, retenção ${RETENTION_DAYS} dias."

echo "Para testar manualmente:"
echo "PGPASSFILE=${PGPASS_FILE} pg_dump -U ${DB_USER} -h localhost ${DB_NAME} | gzip > ${BACKUP_DIR}/test_\$(date +%F).sql.gz"
