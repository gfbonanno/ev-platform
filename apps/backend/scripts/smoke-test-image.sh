#!/usr/bin/env bash
# Smoke test of the backend image against a running MySQL and Mailpit.
# 1. Run the migrations with the image.
# 2. Start the app with a read-only root filesystem, as Kubernetes does.
# 3. Check GET /, the CORS preflight, a contact request, and its email.
#
# Settings (environment variables):
#   IMAGE          image to test, for example ev-platform-backend:local
#   DATABASE_URL   MySQL URL, as the container sees it
#   SMTP_URL       SMTP URL, as the container sees it
#   MAILPIT_API    Mailpit HTTP address, as this shell sees it
#   DOCKER_NETWORK network arguments for docker run (default: none)
#
# Locally, with `pnpm db:up` and `pnpm mail:up`:
#   IMAGE=ev-platform-backend:local \
#   DATABASE_URL=mysql://ev:ev@host.docker.internal:3306/ev_platform \
#   SMTP_URL=smtp://host.docker.internal:1026 \
#   MAILPIT_API=http://localhost:8026 \
#   apps/backend/scripts/smoke-test-image.sh
set -euo pipefail

: "${IMAGE:?Set IMAGE}"
: "${DATABASE_URL:?Set DATABASE_URL}"
: "${SMTP_URL:?Set SMTP_URL}"
: "${MAILPIT_API:?Set MAILPIT_API}"
read -r -a network <<< "${DOCKER_NETWORK:-}"

origin="https://frontend.ev-platform.test"
port=3999
name="ev-platform-smoke-$$"

common=(
  --env "DATABASE_URL=$DATABASE_URL"
  --env "DATABASE_ALLOW_PUBLIC_KEY_RETRIEVAL=true"
  --env "SMTP_URL=$SMTP_URL"
  --env "MAIL_FROM=EV Platform <no-reply@ev-platform.test>"
  --env "CONTACT_TEAM_EMAIL=team@ev-platform.test"
  --env "CORS_ORIGINS=$origin"
  --env "PORT=$port"
  --read-only --tmpfs /tmp
)

cleanup() { docker rm -f "$name" >/dev/null 2>&1 || true; }
trap cleanup EXIT

echo "Running the migrations"
docker run --rm ${network[@]+"${network[@]}"} "${common[@]}" "$IMAGE" \
  node node_modules/typeorm/cli.js migration:run -d dist/database/data-source.js

echo "Starting the app"
publish=(--publish "$port:$port")
if [[ "${DOCKER_NETWORK:-}" == *host* ]]; then
  publish=()
fi
docker run --detach --name "$name" ${network[@]+"${network[@]}"} ${publish[@]+"${publish[@]}"} "${common[@]}" "$IMAGE" >/dev/null

for _ in $(seq 1 60); do
  if curl --silent --fail "http://localhost:$port/" >/dev/null; then break; fi
  sleep 1
done
curl --silent --fail "http://localhost:$port/" >/dev/null \
  || { docker logs "$name"; echo "The app did not answer GET /"; exit 1; }
echo "GET / answers 200"

allowed=$(curl --silent --output /dev/null --dump-header - \
  --request OPTIONS "http://localhost:$port/contact-requests" \
  --header "Origin: $origin" \
  --header "Access-Control-Request-Method: POST" \
  --header "Access-Control-Request-Headers: content-type" \
  | tr -d '\r' | awk -F': ' 'tolower($1)=="access-control-allow-origin" {print $2}')
[[ "$allowed" == "$origin" ]] || { echo "The CORS preflight did not allow $origin"; exit 1; }
echo "The CORS preflight allows $origin"

curl --silent --request DELETE "$MAILPIT_API/api/v1/messages" >/dev/null
status=$(curl --silent --output /dev/null --write-out '%{http_code}' \
  --request POST "http://localhost:$port/contact-requests" \
  --header 'Content-Type: application/json' --header "Origin: $origin" \
  --data '{"name":"Smoke","surname":"Test","email":"smoke.test@example.com","birthDate":null,"instagram":"@smoke.test"}')
[[ "$status" == "201" ]] || { docker logs "$name"; echo "POST /contact-requests returned $status"; exit 1; }
echo "POST /contact-requests returns 201"

for _ in $(seq 1 30); do
  total=$(curl --silent "$MAILPIT_API/api/v1/messages" | sed -n 's/.*"total":\([0-9]*\).*/\1/p')
  if [[ "${total:-0}" -ge 1 ]]; then break; fi
  sleep 1
done
[[ "${total:-0}" -ge 1 ]] || { docker logs "$name"; echo "No team email arrived in Mailpit"; exit 1; }
echo "The team email arrived in Mailpit"
echo "Smoke test passed"
