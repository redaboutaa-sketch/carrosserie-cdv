# Carrosserie CDV — exploitation production

- Site : https://carrosserie-cdv.fr (www → 301 vers le domaine principal)
- Dépôt : https://github.com/redaboutaa-sketch/carrosserie-cdv (projet Lovable)
- Stack : TanStack Start (React 19, SSR), Nitro `node-server`, Node 22
- Données : **Supabase autonome sur ce VPS** (PostgreSQL + PostgREST + Storage), plus aucune dépendance à Lovable Cloud
- E-mails de devis : Brevo (API transactionnelle)
- Proxy : Traefik partagé (`/opt/traefik`), configuré uniquement par les labels de `docker-compose.yml`. Certificats Let's Encrypt renouvelés par Traefik.

## Architecture

```
Internet ─► Traefik ─┬─► web (carrosserie-cdv-web:3000)          ─► Brevo (e-mails)
                     │        │ réseau interne carrosserie-cdv_internal (10.248.140.0/28, sans Internet)
                     │        ▼
                     │   supabase-gateway:8000 ─┬─► rest (PostgREST) ─┐
                     │                          └─► storage ──────────┼─► db (PostgreSQL 17)
                     └─► storage-public:8080 ───► storage  (uniquement /storage/v1/object/sign/*, GET/HEAD)
```

- Base, API REST et API de stockage : **jamais exposées publiquement** (vérifié par `healthcheck.sh`).
- Seul public : téléchargement par lien signé (liens des e-mails de devis, valables 7 jours).
- Volumes : `carrosserie-cdv_db-data`, `carrosserie-cdv_db-config`, `carrosserie-cdv_storage-data`.

## Fichiers

| Chemin | Rôle |
|---|---|
| `app/` | Clone Git (checkout détaché sur le commit déployé ; ne pas modifier à la main) |
| `docker/Dockerfile` | bun install (lockfile) → tests Vitest → build → runtime non-root |
| `docker-compose.yml` | web + Supabase (db, rest, storage, supabase-gateway, storage-public) |
| `.env` (600) | `IMAGE_TAG` + secrets Supabase (POSTGRES_PASSWORD, JWT_SECRET, ANON_KEY, SERVICE_ROLE_KEY) |
| `runtime.env` (600) | Variables de l'application (Brevo, etc.) |
| `supabase/` | Init PostgreSQL (`db/roles.sql`, `db/jwt.sql`) et confs nginx (passerelle, accès public signé) |
| `supabase-setup/` | `schema.sql`, `apply.sh` (rejouable), `verify.sh` (test de bout en bout) |
| `assets/` | Images Lovable rapatriées (`/__l5e/assets-v1/...`) |
| `backups/` | `config-*.tar.gz` (30 derniers) et `data-*/` (14 derniers) |
| `logs/` | `deployments.log`, `backup.log`, logs de build |
| `/etc/cron.d/carrosserie-cdv` | Sauvegarde quotidienne à 03:40 |

## Commandes

```bash
cd /opt/carrosserie-cdv
scripts/healthcheck.sh                        # état complet
docker compose ps                             # conteneurs
docker compose logs -f --tail 200 web         # logs application (aussi : db, rest, storage)
docker compose restart web                    # redémarrer l'application
scripts/deploy.sh <ref>                       # déployer (voir ci-dessous)
scripts/rollback.sh [<sha>]                   # lister / revenir à une version du code
scripts/backup.sh                             # sauvegarde config + base + fichiers
scripts/restore-data.sh backups/data-...      # vérifier une sauvegarde (sans risque)
scripts/restore-data.sh backups/data-... --production   # restaurer (confirmation RESTAURER)
scripts/migrate.sh --dry-run                  # migrations Lovable en attente
scripts/test-email.sh                         # e-mail de test via Brevo
scripts/test-deepseek.sh                      # vérifie la clé DeepSeek (image de test)
supabase-setup/verify.sh                      # test de bout en bout du stockage
```

Après modification de `runtime.env` ou `.env` : `docker compose up -d --no-deps web`.

## Déploiement

`deploy.sh` : sauvegarde → récupération Git → assets → build + tests → **migrations additives** → bascule du seul service `web` → healthcheck → retour arrière automatique si KO.

- Tant que la PR #4 n'est pas fusionnée dans `main` : `scripts/deploy.sh origin/integration/production` (branche poussée = production + phase 2 SEO/performance ; déployée le 2026-12-21, commit `ee97c6f`). **Ne plus déployer `deploy/seo-geo` ni `feat/deepseek-damage` : cela retirerait la phase 2 ou les pages SEO.** Après fusion de la PR #4, revenir au défaut `origin/main`. `deploy.sh` refuse tout commit sans Brevo, Supabase autonome et DeepSeek.
- SEO : après modification de `src/lib/site.ts` ou `src/lib/service-pages.ts`, régénérer `public/robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt` avec `bun scripts/generate-seo-files.ts` (sinon les tests bloquent le build). Docs : `app/docs/seo/`.
- Description IA des dommages : `DEEPSEEK_API_KEY` et `DEEPSEEK_MODEL` (défaut `deepseek-flash`, seul modèle DeepSeek acceptant les images) dans `runtime.env`, puis `docker compose up -d --no-deps web` et `scripts/test-deepseek.sh`.
- Migrations (`app/drizzle/migrations`) : appliquées automatiquement si additives ; toute migration
  contenant DROP/TRUNCATE/DELETE/RENAME/REVOKE/changement de type/SET NOT NULL est **bloquée** (déploiement annulé)
  et doit être validée à la main. Suivi : table `cdv_ops.applied_migrations`.
- Les changements dans `app/supabase/` (Lovable) ne sont pas appliqués automatiquement.

## Traefik (labels du service web)

- `carrosserie-cdv-compress` : compression gzip/brotli (ajouté le 2026-12-20).
- Routeur `carrosserie-cdv-static` : `Cache-Control: public, max-age=604800` sur `/images/*` et `/__l5e/*`.
- Copie d'avant modification : `backups/docker-compose.yml.before-seo-*`.

## OpenSEO (outil SEO, indépendant du site)

`/opt/open-seo`, accessible uniquement sur `http://127.0.0.1:3091` (tunnel SSH). Voir `app/docs/seo/openseo-setup.md`.
Arrêter sans perte : `cd /opt/open-seo && COMPOSE_FILE=deploy/standalone/compose.yaml:deploy/standalone/compose.local.yaml docker compose stop`.

## Accès SQL (diagnostic)

```bash
docker exec -it carrosserie-cdv-db psql -U supabase_admin -h localhost -d postgres
#   select id, created_at, full_name, service, email_sent from public.quote_requests order by created_at desc limit 20;
```

## Restauration

- Code : `scripts/rollback.sh <sha>` (ne touche pas aux données).
- Données : `scripts/restore-data.sh <dossier>` d'abord (vérification dans une base jetable), puis `--production`.
  Le mode production sauvegarde l'état actuel, arrête le site, restaure en une transaction, redémarre le site
  (même en cas d'erreur). Ne pas restaurer une sauvegarde antérieure à une migration de schéma sans vérifier la compatibilité.
- Configuration : `tar -xzf backups/config-....tar.gz -C /tmp/restore`, comparer, recopier.

## Interdits

- `docker compose down -v`, `docker system prune`, `docker volume prune` : jamais.
- Pas de `drizzle-kit push` / reset. Schéma : `supabase-setup/apply.sh` et `scripts/migrate.sh` uniquement.
- Ne pas modifier `/opt/traefik` pour ce site : tout passe par les labels.
- Ne pas publier de port de la base ou de Supabase sur l'hôte.
