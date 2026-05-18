Docker deployment

This repository includes Dockerfiles for `backend` and `frontend`, together with a `docker-compose.yml` configured to work with Traefik for HTTPS.

Quick start (on server):

1. Copy repository and create `backend/.env.docker` from `backend/.env.docker.example`.
2. Create `.env` in the project root from `.env.example` and set:

```env
DOMAIN=seu.dominio.com
LETSENCRYPT_EMAIL=seu@email.com
POSTGRES_USER=samara_user
POSTGRES_PASSWORD=samara_pass
POSTGRES_DB=samara_db
```

3. Build and start containers:

```bash
docker compose build
docker compose up -d
```

4. Initialize the database from the backend container:

```bash
docker compose exec backend sh -c "psql \"$DATABASE_URL\" -f ./db/schema.sql"
docker compose exec backend npm run seed
```

5. Verify the application:
- Frontend via `https://<DOMAIN>`
- API via `https://<DOMAIN>/api`
- Traefik dashboard via `https://<DOMAIN>/traefik`

Production variant:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

Notes:
- `backend/.env.docker` must use `db` as the Postgres hostname.
- Traefik handles TLS automatically with Let's Encrypt.
- Protect the Traefik dashboard by creating `deploy/traefik/htpasswd`:

```bash
htpasswd -nb admin SuaSenhaSegura > deploy/traefik/htpasswd
```

## Quick checklist

- [ ] Create `.env` in the root from `.env.example`
- [ ] Create `backend/.env.docker` from `backend/.env.docker.example`
- [ ] Set a valid `DOMAIN` and `LETSENCRYPT_EMAIL`
- [ ] Ensure `deploy/traefik/acme.json` is `chmod 600`
- [ ] Run `docker compose build`
- [ ] Run `docker compose up -d`
- [ ] Run `docker compose exec backend sh -c "psql \"$DATABASE_URL\" -f ./db/schema.sql"`
- [ ] Run `docker compose exec backend npm run seed`
- [ ] Verify `https://<DOMAIN>` and `https://<DOMAIN>/traefik`
- [ ] Add Traefik dashboard auth and restart containers
