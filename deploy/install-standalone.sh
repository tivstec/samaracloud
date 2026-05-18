#!/usr/bin/env bash
# install-standalone.sh - Automatiza preparação de servidor Debian/Ubuntu para Samara
# Edite as variáveis abaixo antes de executar.

set -euo pipefail

# Configurar conforme seu ambiente
APP_USER=www-data
APP_DIR=/home/USER/samara
DOMAIN=seu.dominio.com
DB_NAME=samara_db
DB_USER=samara_user
DB_PASS=TroqueEstaSenha
NODE_VERSION=20

echo "Atualizando sistema e instalando pacotes..."
sudo apt update
sudo apt upgrade -y
sudo apt install -y curl wget git build-essential ca-certificates gnupg lsb-release software-properties-common

echo "Instalando Node.js (NodeSource)..."
curl -fsSL https://deb.nodesource.com/setup_${NODE_VERSION}.x | sudo -E bash -
sudo apt install -y nodejs

echo "Instalando PostgreSQL, Nginx e Certbot..."
sudo apt install -y postgresql postgresql-contrib nginx certbot python3-certbot-nginx
sudo systemctl enable --now postgresql

echo "Criando usuário e banco PostgreSQL"
sudo -u postgres psql -v ON_ERROR_STOP=1 <<'PSQL'
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = '${DB_USER}') THEN
    CREATE USER ${DB_USER} WITH PASSWORD '${DB_PASS}';
  END IF;
END
$$;
CREATE DATABASE ${DB_NAME} OWNER ${DB_USER};
GRANT ALL PRIVILEGES ON DATABASE ${DB_NAME} TO ${DB_USER};
PSQL

echo "Criando diretório da aplicação em ${APP_DIR} e ajustando permissões"
sudo mkdir -p "${APP_DIR}"
sudo chown -R "${APP_USER}:${APP_USER}" "${APP_DIR}"

echo "O servidor está pronto para receber o código. Copie o repositório para ${APP_DIR} e então execute os comandos de build e configuração abaixo."

cat <<EOF
Passos após copiar o código para ${APP_DIR}:

cd ${APP_DIR}/backend
npm install
cp .env.example .env
# Edite backend/.env para apontar DATABASE_URL para o banco local
# DATABASE_URL=postgresql://${DB_USER}:${DB_PASS}@localhost:5432/${DB_NAME}
# JWT_SECRET=uma-senha-muito-secreta
psql "postgresql://${DB_USER}:${DB_PASS}@localhost:5432/${DB_NAME}" -f ./db/schema.sql
npm run seed

cd ${APP_DIR}/frontend
npm install
npm run build

sudo cp ${APP_DIR}/deploy/samara-backend.service /etc/systemd/system/samara-backend.service
sudo sed -i "s|/home/USER/samara|${APP_DIR}|g" /etc/systemd/system/samara-backend.service
sudo systemctl daemon-reload
sudo systemctl enable --now samara-backend.service
sudo journalctl -u samara-backend -f

sudo cp ${APP_DIR}/deploy/nginx-samara.conf /etc/nginx/sites-available/samara
sudo sed -i "s|/home/USER/samara|${APP_DIR}|g" /etc/nginx/sites-available/samara
sudo sed -i "s/seu.dominio.com/${DOMAIN}/g" /etc/nginx/sites-available/samara
sudo ln -sf /etc/nginx/sites-available/samara /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

sudo certbot --nginx -d ${DOMAIN}
EOF

echo "Instalação inicial concluída. Revise os arquivos gerados e ajuste as variáveis antes de rodar os comandos no servidor."