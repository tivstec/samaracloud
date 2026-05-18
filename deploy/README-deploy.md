Guia rápido de deploy

Arquivos disponíveis em `deploy/`:

- `nginx-samara.conf` — Exemplo de configuração Nginx. Copie para `/etc/nginx/sites-available/samara` e ajuste `root` e `server_name`.
- `samara-backend.service` — Exemplo de unidade `systemd` para o backend. Copie para `/etc/systemd/system/` e ajuste `WorkingDirectory` e `EnvironmentFile`.
- `samara-frontend.service` — Unidade opcional para servir `frontend/dist` via `python -m http.server` (apenas alternativa ao Nginx).
- `install-standalone.sh` — Script de suporte para instalar pacotes, PostgreSQL, Nginx e Certbot.
- `setup-backup.sh` — Script que configura backups diários via `pg_dump` e cron.
- `.env.standalone.example` — Exemplo de arquivo de ambiente para `backend/.env` em deploy standalone.

Passos sugeridos de uso (no servidor):

1. Copie o repositório para o servidor: `rsync -avz . servidor:/home/USER/` ou `git clone` no servidor.
2. Edite `deploy/install-standalone.sh` e `deploy/setup-backup.sh`, atualizando variáveis no topo (`APP_DIR`, `DB_PASS`, `DOMAIN`, etc.).
3. Torne scripts executáveis: `chmod +x deploy/*.sh`.
4. Execute o instalador (requer sudo): `sudo ./deploy/install-standalone.sh`.
5. Após copiar o código e construir a aplicação, use os exemplos em `deploy/samara-backend.service` e `deploy/nginx-samara.conf` para criar os serviços.
6. Configure SSL via Certbot: `sudo certbot --nginx -d seu.dominio.com`.
7. Configure backups: `sudo ./deploy/setup-backup.sh`.

Notas de segurança

- Altere senhas padrão imediatamente.
- Não deixe arquivos `.env` com credenciais em repositórios públicos.
- Execute os serviços como usuário não-root (por exemplo, `www-data` ou `samarauser`).
