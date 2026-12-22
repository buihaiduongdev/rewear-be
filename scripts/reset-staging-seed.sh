#!/usr/bin/env bash
set -euo pipefail

# Reset & re-seed Staging DB on AWS EC2 via AWS SSM (no SSH required).
# Usage:
#   pnpm seed:staging:reset              # Reset & seed DB + connect GHN shops
#   pnpm seed:staging:reset -- --deploy  # Also trigger & wait for BE deploy.yml on main first
#   ./scripts/reset-staging-seed.sh [--deploy]

AWS_REGION="${AWS_REGION:-ap-southeast-1}"
INSTANCE_ID="${INSTANCE_ID:-i-0405033f93ebcfd65}"
STAGING_API="${STAGING_API:-https://13-212-149-134.sslip.io/api}"
BE_REPO="${BE_REPO:-buihaiduongdev/rewear-be}"

if [[ "${1:-}" == "--deploy" ]]; then
  echo "==> Triggering GitHub Actions deploy.yml on $BE_REPO (main)..."
  gh workflow run deploy.yml -R "$BE_REPO" --ref main
  sleep 4
  RUN_ID="$(gh run list -R "$BE_REPO" --workflow=deploy.yml --branch=main --limit=1 --json databaseId --jq '.[0].databaseId')"
  echo "==> Watching deploy run #$RUN_ID..."
  gh run watch "$RUN_ID" -R "$BE_REPO" --exit-status
fi

echo "==> Sending seed (--fresh) + GHN sync command via AWS SSM to $INSTANCE_ID ($AWS_REGION)..."
CMD_ID="$(aws ssm send-command \
  --region "$AWS_REGION" \
  --instance-ids "$INSTANCE_ID" \
  --document-name "AWS-RunShellScript" \
  --parameters 'commands=[
    "set -e",
    "cd /opt/rewear",
    "docker compose exec -T api node dist/database/seeds/seed.runner.js --fresh",
    "docker compose exec -T api node dist/database/seeds/connect-ghn-shops.js"
  ]' \
  --query 'Command.CommandId' \
  --output text)"

echo "SSM CommandId: $CMD_ID"
echo "==> Waiting for SSM command to finish..."

while true; do
  STATUS="$(aws ssm get-command-invocation \
    --region "$AWS_REGION" \
    --instance-id "$INSTANCE_ID" \
    --command-id "$CMD_ID" \
    --query 'Status' \
    --output text 2>/dev/null || echo "Pending")"

  case "$STATUS" in
    Success)
      echo "==> SSM Command succeeded!"
      aws ssm get-command-invocation \
        --region "$AWS_REGION" \
        --instance-id "$INSTANCE_ID" \
        --command-id "$CMD_ID" \
        --query 'StandardOutputContent' \
        --output text
      break
      ;;
    Failed|Cancelled|TimedOut|Undeliverable|Terminated)
      echo "==> SSM Command failed with status: $STATUS" >&2
      aws ssm get-command-invocation \
        --region "$AWS_REGION" \
        --instance-id "$INSTANCE_ID" \
        --command-id "$CMD_ID" \
        --query '{Out:StandardOutputContent,Err:StandardErrorContent}' >&2
      exit 1
      ;;
    *)
      sleep 3
      ;;
  esac
done

echo "==> Verifying Staging login (buyer@demo.dev)..."
HTTP_CODE="$(curl -s -o /dev/null -w "%{http_code}" -X POST "$STAGING_API/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"buyer@demo.dev","password":"Password123@"}')"

if [[ "$HTTP_CODE" == "200" ]]; then
  echo "OK (HTTP 200) — Staging is freshly seeded and ready."
else
  echo "WARNING: Login check returned HTTP $HTTP_CODE" >&2
  exit 1
fi
