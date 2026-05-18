# Gestão de Processos Judiciais

Solução inicial para um sistema web de gestão processual com foco em:
- automação de andamentos e intimações;
- controle de prazos e agenda;
- cadastro unificado de clientes e processos;
- indicadores estratégicos (KPIs);
- acesso individualizado por usuário;
- arquitetura pronta para integrar APIs de tribunais, incluindo TJRS.

## Arquitetura proposta

- `backend/`: API REST com Node.js, Express e PostgreSQL;
- `frontend/`: interface web React + Vite;
- `db/schema.sql`: modelo inicial de banco de dados;
- `frontend/src/`: páginas de login, dashboard e cadastro de processos.

## Benefícios

- Automação: acompanhamento centralizado de intimações e movimentações;
- Controle de prazos: alertas e agenda de compromissos;
- Segurança: autenticação JWT e permissões de acesso;
- Gestão estratégica: indicadores de processos por urgência e fase;
- Organização: processos categorizados por área, cliente e fase processual.

## Como iniciar

### Backend

```bash
cd backend
npm install
cp .env.example .env
# ajustar variáveis e rodar o banco
npm run seed
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Próximos passos

1. Ajustar `backend/.env` com `DATABASE_URL`, `JWT_SECRET` e `TRIBUNAL_API_TOKEN`;
2. Definir integração oficial com TJRS usando `backend/services/tjrs.js`;
3. Expandir cadastro de processos com andamentos, audiências e alertas automáticos;
4. Melhorar relatórios e matriz de priorização dentro do dashboard.
## Funcionalidades adicionadas

- Painel administrativo para gerenciamento de usuários com controles de perfil.
**Guia de instalação em servidor Debian / Ubuntu**

Este guia descreve, passo a passo, como preparar um servidor Debian/Ubuntu (22.04 LTS ou similar) para hospedar o sistema **Samara** (backend Node.js + PostgreSQL + frontend estático servido por Nginx). Inclui instalação de pacotes, configuração de banco, serviços `systemd`, Nginx, SSL e opções com Docker.

Os arquivos de suporte estão em `deploy/`:
- `deploy/install-standalone.sh` — instalador de dependências para Debian/Ubuntu
- `deploy/samara-backend.service` — exemplo de serviço `systemd` para backend
- `deploy/nginx-samara.conf` — exemplo de configuração Nginx
- `deploy/setup-backup.sh` — backup diário PostgreSQL
- `deploy/.env.standalone.example` — exemplo de `.env` para deploy standalone
- `deploy/README-deploy.md` — guia rápido de deploy manual
- `deploy/README-docker.md` — guia rápido de deploy com Docker

**Visão geral das etapas**
- Preparar servidor e instalar pacotes essenciais
- Instalar e configurar PostgreSQL (criar usuário e banco)
- Preparar `.env` para backend
- Instalar dependências do backend, executar migrations/seed
- Build do frontend e configurar Nginx para servir os arquivos
- Configurar `systemd` para backend (e opcionalmente para um servidor estático do frontend)
- Configurar SSL com Certbot
- Configurar firewall e backups

1) Requisitos mínimos
- Sistema: Debian 12 / Ubuntu 22.04 ou superior
- Usuário com sudo
- 1 CPU, 1-2 GB RAM (produção recomenda mais)
- Espaço em disco conforme volume de dados

2) Atualizar sistema e instalar dependências
```bash
sudo apt update
sudo apt upgrade -y

# Dependências básicas
sudo apt install -y curl wget git build-essential ca-certificates
```

3) Instalar Node.js (NodeSource recomendado)
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node -v
npm -v
```

4) Instalar PostgreSQL
```bash
sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable --now postgresql
sudo -u postgres psql -c "SELECT version();"
```

Criar usuário e banco para a aplicação (substitua valores):
```bash
sudo -u postgres createuser --pwprompt samara_user
sudo -u postgres createdb -O samara_user samara_db
# ou via psql:
# sudo -u postgres psql
# CREATE USER samara_user WITH PASSWORD 'SENHA_SEGURA';
# CREATE DATABASE samara_db OWNER samara_user;
```

5) Preparar variáveis de ambiente (backend)
Use `backend/.env.example` ou `deploy/.env.standalone.example` como base:
```bash
cp backend/.env.example backend/.env
# ou
cp deploy/.env.standalone.example backend/.env
```
Edite `backend/.env` com as credenciais corretas para o PostgreSQL local e um JWT secreto forte.

6) Inicializar banco de dados (schema + seed)
```bash
cd backend
npm install
psql "$DATABASE_URL" -f ./db/schema.sql
npm run seed
```

7) Instalar e iniciar backend como serviço `systemd`
Use o exemplo em `deploy/samara-backend.service` e ajuste `WorkingDirectory` e `EnvironmentFile` para o caminho real do seu projeto.

Exemplo mínimo de unidade:
```ini
[Unit]
Description=Samara Backend
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/home/USER/samara/backend
ExecStart=/usr/bin/node server.js
Restart=always
Environment=NODE_ENV=production
EnvironmentFile=/home/USER/samara/backend/.env

[Install]
WantedBy=multi-user.target
```

Habilitar e iniciar:
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now samara-backend.service
sudo journalctl -u samara-backend -f
```

8) Build do frontend e configuração do Nginx
```bash
cd frontend
npm install
npm run build
# os arquivos de build ficarão em frontend/dist
```

Instalar Nginx e configurar site (exemplo em `deploy/nginx-samara.conf`):
```bash
sudo apt install -y nginx
sudo cp deploy/nginx-samara.conf /etc/nginx/sites-available/samara
sudo ln -s /etc/nginx/sites-available/samara /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

Exemplo mínimo de `server` Nginx (aponta para `frontend/dist` e proxy para API):
```nginx
server {
	listen 80;
	server_name seu.dominio.com;

	root /home/USER/samara/frontend/dist;
	index index.html;

	location /api/ {
		proxy_pass http://127.0.0.1:4000/api/;
		proxy_set_header Host $host;
		proxy_set_header X-Real-IP $remote_addr;
		proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
		proxy_set_header X-Forwarded-Proto $scheme;
	}

	location / {
		try_files $uri $uri/ /index.html;
	}
}
```

9) Habilitar HTTPS com Certbot
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d seu.dominio.com
sudo systemctl reload nginx
```

10) Firewall básico (ufw)
```bash
sudo apt install -y ufw
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
sudo ufw status
```

11) Backups e manutenção
- Configurar `pg_dump` rotineiro (cron) para exportar o banco
- Armazenar backups em local seguro (S3 ou servidor remoto)

Exemplo de cron (backup diário):
```cron
0 3 * * * PGPASSWORD=SENHA_SEGURA pg_dump -U samara_user -h localhost samara_db | gzip > /var/backups/samara_db_$(date +\%F).sql.gz
```

12) Opcional: Implantação com Docker
- Se preferir, crie `Dockerfile` para backend e `nginx`+`dist` image para frontend, ou use `docker-compose` com serviços `db`, `backend`, `frontend`, `traefik`.
- Há um `docker-compose.prod.yml` opcional para produção com volumes de log e ajustes de ambiente.
- Para desenvolvimento local, use `docker-compose.override.yml` para expor `backend` em `http://localhost:4000` e `frontend` em `http://localhost:8080`.

13) Verificações finais
- Acesse `https://seu.dominio.com` e verifique login
- Verifique logs: `sudo journalctl -u samara-backend -f` e `sudo tail -f /var/log/nginx/error.log`

14) Troubleshooting rápido
- Erro 502 no Nginx: verifique se backend está rodando (`systemctl status samara-backend`)
- Conexão ao DB: confirme `DATABASE_URL` e se o usuário tem permissões
- Permissões de arquivo: `www-data` precisa acesso a pasta `frontend/dist` se servir estático

Se quiser, eu gero os arquivos `deploy/` (systemd + nginx + .env examples) automaticamente para copiar para o servidor.

**Usando a implantação com Docker + Traefik**

Se optar pelo deploy em containers, há suporte pronto com `docker-compose.yml` e configuração do Traefik para obter certificados automaticamente via Let's Encrypt. Antes de rodar, copie `.env.example` para `.env` e edite as variáveis na raiz do repositório:

Arquivo: `.env`

```env
DOMAIN=seu.dominio.com
LETSENCRYPT_EMAIL=seu@email.com
POSTGRES_USER=samara_user
POSTGRES_PASSWORD=samara_pass
POSTGRES_DB=samara_db
```

Certifique-se de editar `backend/.env.docker` com a `DATABASE_URL` apontando para `db` (ex.: `postgresql://samara_user:samara_pass@db:5432/samara_db`).

Antes de subir os containers, garanta permissões seguras para o arquivo ACME do Traefik:

```bash
chmod 600 deploy/traefik/acme.json
```

Em seguida, construa e suba os serviços:

```bash
docker compose build
docker compose up -d
```

Verifique os logs do Traefik para confirmar obtenção de certificados:

```bash
docker compose logs -f traefik
```

O Traefik Dashboard está disponível em `https://seu.dominio.com/traefik`.

Para proteger o painel, gere uma senha básica e coloque o hash em `deploy/traefik/htpasswd`:

```bash
htpasswd -nb admin SuaSenhaSegura > deploy/traefik/htpasswd
```

Depois disso, reinicie os containers:

```bash
docker compose down
docker compose up -d
```

## Checklist final de deploy

### Deploy Debian/Ubuntu
- [ ] Atualizar o servidor e instalar pacotes básicos
- [ ] Instalar Node.js, PostgreSQL, Nginx e Certbot
- [ ] Criar usuário e banco PostgreSQL para Samara
- [ ] Copiar o código e definir `APP_DIR`/paths corretos
- [ ] Criar `backend/.env` a partir de `backend/.env.example` ou `deploy/.env.standalone.example`
- [ ] Instalar dependências backend e executar `psql "$DATABASE_URL" -f ./db/schema.sql`
- [ ] Executar `npm run seed`
- [ ] Construir frontend com `npm run build`
- [ ] Copiar `deploy/samara-backend.service` e recarregar `systemd`
- [ ] Copiar `deploy/nginx-samara.conf`, ajustar `root` e `server_name`, testar e recarregar Nginx
- [ ] Executar `sudo certbot --nginx -d seu.dominio.com`
- [ ] Habilitar firewall e permitir `OpenSSH` + `Nginx Full`
- [ ] Configurar backups periódicos com `pg_dump`

### Deploy Docker + Traefik
- [ ] Copiar repositório para o servidor
- [ ] Criar `backend/.env.docker` a partir de `backend/.env.docker.example`
- [ ] Criar `.env` na raiz a partir de `.env.example`
- [ ] Ajustar `DOMAIN`, `LETSENCRYPT_EMAIL`, `POSTGRES_USER`, `POSTGRES_PASSWORD` e `POSTGRES_DB`
- [ ] Garantir `chmod 600 deploy/traefik/acme.json`
- [ ] Executar `docker compose build` e `docker compose up -d`
- [ ] Inicializar DB e seed dentro do container backend
- [ ] Verificar logs do Traefik e acessar `https://<DOMAIN>`
- [ ] Proteger o painel Traefik com `deploy/traefik/htpasswd`
- [ ] Reiniciar `docker compose down` e `docker compose up -d`
