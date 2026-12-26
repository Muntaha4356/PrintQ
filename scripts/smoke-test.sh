#!/usr/bin/env bash
# PrintQ API smoke test — exercises every endpoint end to end against a running
# instance of apps/api. Requires: curl, jq, and a running server (npm run dev -w
# @printq/api) with a reachable PostgreSQL database already migrated
# (npx prisma migrate deploy from apps/api).
#
# Usage: BASE_URL=http://localhost:4000 ./scripts/smoke-test.sh
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:4000}"
API="$BASE_URL/api"
AGENT_TOKEN="${AGENT_TOKEN:-dev-agent-token}"
PASS=0
FAIL=0

say() { printf '\n\033[1;36m=== %s ===\033[0m\n' "$1"; }
ok()  { PASS=$((PASS+1)); printf '  \033[0;32mOK\033[0m  %s\n' "$1"; }
bad() { FAIL=$((FAIL+1)); printf '  \033[0;31mFAIL\033[0m %s\n' "$1"; }

check() {
  # check <description> <expected_status> <actual_status>
  if [ "$3" = "$2" ]; then ok "$1 ($3)"; else bad "$1 (expected $2, got $3)"; fi
}

RAND=$RANDOM$RANDOM
STUDENT_EMAIL="student.$RAND@example.edu"
VENDOR_EMAIL="vendor.$RAND@example.edu"
PASSWORD="password123"

say "health"
CODE=$(curl -s -o /tmp/health.json -w '%{http_code}' "$BASE_URL/health")
check "GET /health" 200 "$CODE"
cat /tmp/health.json; echo

say "auth: register student"
CODE=$(curl -s -o /tmp/reg_student.json -w '%{http_code}' -X POST "$API/auth/register" \
  -H 'Content-Type: application/json' \
  -d "{\"name\":\"Student One\",\"email\":\"$STUDENT_EMAIL\",\"password\":\"$PASSWORD\",\"role\":\"student\",\"studentId\":\"S-100\"}")
check "register student" 201 "$CODE"
STUDENT_TOKEN=$(jq -r '.token' /tmp/reg_student.json)

say "auth: register vendor (first vendor should succeed)"
CODE=$(curl -s -o /tmp/reg_vendor.json -w '%{http_code}' -X POST "$API/auth/register" \
  -H 'Content-Type: application/json' \
  -d "{\"name\":\"Vendor One\",\"email\":\"$VENDOR_EMAIL\",\"password\":\"$PASSWORD\",\"role\":\"vendor\",\"shopName\":\"Campus Print Shop\"}")
check "register vendor" 201 "$CODE"
VENDOR_TOKEN=$(jq -r '.token' /tmp/reg_vendor.json)

say "auth: register a second vendor (must be rejected — single-vendor scope)"
CODE=$(curl -s -o /tmp/reg_vendor2.json -w '%{http_code}' -X POST "$API/auth/register" \
  -H 'Content-Type: application/json' \
  -d "{\"name\":\"Vendor Two\",\"email\":\"vendor2.$RAND@example.edu\",\"password\":\"$PASSWORD\",\"role\":\"vendor\",\"shopName\":\"Other Shop\"}")
check "second vendor registration blocked" 409 "$CODE"

say "auth: login (wrong password)"
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$API/auth/login" \
  -H 'Content-Type: application/json' \
  -d "{\"email\":\"$STUDENT_EMAIL\",\"password\":\"wrong\"}")
check "login wrong password" 401 "$CODE"

say "auth: login (correct)"
CODE=$(curl -s -o /tmp/login_student.json -w '%{http_code}' -X POST "$API/auth/login" \
  -H 'Content-Type: application/json' \
  -d "{\"email\":\"$STUDENT_EMAIL\",\"password\":\"$PASSWORD\"}")
check "login student" 200 "$CODE"

say "auth: me"
CODE=$(curl -s -o /tmp/me.json -w '%{http_code}' "$API/auth/me" -H "Authorization: Bearer $STUDENT_TOKEN")
check "GET /auth/me" 200 "$CODE"

say "users: profile + preferences"
CODE=$(curl -s -o /dev/null -w '%{http_code}' "$API/users/me" -H "Authorization: Bearer $STUDENT_TOKEN")
check "GET /users/me" 200 "$CODE"
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$API/users/me" \
  -H "Authorization: Bearer $STUDENT_TOKEN" -H 'Content-Type: application/json' \
  -d '{"name":"Student Renamed","phone":"0300-1234567"}')
check "PATCH /users/me" 200 "$CODE"
CODE=$(curl -s -o /dev/null -w '%{http_code}' "$API/users/me/preferences" -H "Authorization: Bearer $STUDENT_TOKEN")
check "GET /users/me/preferences" 200 "$CODE"
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$API/users/me/preferences" \
  -H "Authorization: Bearer $STUDENT_TOKEN" -H 'Content-Type: application/json' \
  -d '{"defaultColor":true,"defaultSides":"double","defaultCopies":2}')
check "PATCH /users/me/preferences" 200 "$CODE"
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$API/users/me/preferences" \
  -H "Authorization: Bearer $VENDOR_TOKEN" -H 'Content-Type: application/json' \
  -d '{"defaultColor":true}')
check "vendor cannot set print defaults" 400 "$CODE"

say "vendor: public profile"
CODE=$(curl -s -o /tmp/vendor_profile.json -w '%{http_code}' "$API/vendor/profile" -H "Authorization: Bearer $STUDENT_TOKEN")
check "GET /vendor/profile" 200 "$CODE"

say "pricing: rates + quote"
CODE=$(curl -s -o /dev/null -w '%{http_code}' "$API/pricing/rates")
check "GET /pricing/rates" 200 "$CODE"
CODE=$(curl -s -o /tmp/quote.json -w '%{http_code}' -X POST "$API/pricing/quote" \
  -H 'Content-Type: application/json' -d '{"pages":10,"color":false,"sides":"single","copies":2}')
check "POST /pricing/quote" 200 "$CODE"
cat /tmp/quote.json; echo
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$API/pricing/quote" \
  -H 'Content-Type: application/json' -d '{"pages":10,"color":false,"sides":"triple","copies":2}')
check "POST /pricing/quote invalid sides -> 400" 400 "$CODE"

say "documents: upload a PDF"
printf '%%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]>>endobj\ntrailer<</Root 1 0 R>>\n%%%%EOF' > /tmp/sample.pdf
CODE=$(curl -s -o /tmp/upload.json -w '%{http_code}' -X POST "$API/documents" \
  -H "Authorization: Bearer $STUDENT_TOKEN" \
  -F "file=@/tmp/sample.pdf;type=application/pdf" -F "pages=3")
check "POST /documents" 201 "$CODE"
cat /tmp/upload.json; echo
DOCUMENT_ID=$(jq -r '.id' /tmp/upload.json)

CODE=$(curl -s -o /dev/null -w '%{http_code}' "$API/documents/$DOCUMENT_ID" -H "Authorization: Bearer $STUDENT_TOKEN")
check "GET /documents/:id" 200 "$CODE"
CODE=$(curl -s -o /dev/null -w '%{http_code}' "$API/documents/$DOCUMENT_ID" -H "Authorization: Bearer $VENDOR_TOKEN")
check "vendor can read any document" 200 "$CODE"

CODE=$(curl -s -o /tmp/preview_token.json -w '%{http_code}' "$API/documents/$DOCUMENT_ID/preview-token" -H "Authorization: Bearer $STUDENT_TOKEN")
check "GET /documents/:id/preview-token" 200 "$CODE"
PREVIEW_TOKEN=$(jq -r '.token' /tmp/preview_token.json)
CODE=$(curl -s -o /dev/null -w '%{http_code}' "$API/documents/$DOCUMENT_ID/preview?token=$PREVIEW_TOKEN")
check "GET /documents/:id/preview?token=" 200 "$CODE"
CODE=$(curl -s -o /dev/null -w '%{http_code}' "$API/documents/$DOCUMENT_ID/preview" -H "Authorization: Bearer $STUDENT_TOKEN")
check "GET /documents/:id/preview (bearer)" 200 "$CODE"

say "agent: file download with AGENT_TOKEN"
CODE=$(curl -s -o /dev/null -w '%{http_code}' "$API/documents/$DOCUMENT_ID/file?agentToken=$AGENT_TOKEN")
check "GET /documents/:id/file?agentToken=" 200 "$CODE"
CODE=$(curl -s -o /dev/null -w '%{http_code}' "$API/documents/$DOCUMENT_ID/file" -H "x-agent-token: $AGENT_TOKEN")
check "GET /documents/:id/file (header)" 200 "$CODE"
CODE=$(curl -s -o /dev/null -w '%{http_code}' "$API/documents/$DOCUMENT_ID/file?agentToken=wrong-token")
check "GET /documents/:id/file wrong token -> 401" 401 "$CODE"

say "agent: status (vendor only)"
CODE=$(curl -s -o /dev/null -w '%{http_code}' "$API/agent/status" -H "Authorization: Bearer $VENDOR_TOKEN")
check "GET /agent/status (vendor)" 200 "$CODE"
CODE=$(curl -s -o /dev/null -w '%{http_code}' "$API/agent/status" -H "Authorization: Bearer $STUDENT_TOKEN")
check "GET /agent/status (student forbidden)" 403 "$CODE"

say "orders: create"
CODE=$(curl -s -o /tmp/order.json -w '%{http_code}' -X POST "$API/orders" \
  -H "Authorization: Bearer $STUDENT_TOKEN" -H 'Content-Type: application/json' \
  -d "{\"documentId\":\"$DOCUMENT_ID\",\"color\":false,\"sides\":\"single\",\"copies\":2,\"paymentMethod\":\"easypaisa\"}")
check "POST /orders" 201 "$CODE"
cat /tmp/order.json; echo
ORDER_ID=$(jq -r '.id' /tmp/order.json)

say "orders: list + summary + detail"
CODE=$(curl -s -o /dev/null -w '%{http_code}' "$API/orders" -H "Authorization: Bearer $STUDENT_TOKEN")
check "GET /orders (student, no pagination params)" 200 "$CODE"
CODE=$(curl -s -o /dev/null -w '%{http_code}' "$API/orders?page=1&pageSize=5" -H "Authorization: Bearer $VENDOR_TOKEN")
check "GET /orders?page=&pageSize= (vendor)" 200 "$CODE"
CODE=$(curl -s -o /tmp/summary.json -w '%{http_code}' "$API/orders/summary" -H "Authorization: Bearer $STUDENT_TOKEN")
check "GET /orders/summary" 200 "$CODE"
cat /tmp/summary.json; echo
CODE=$(curl -s -o /dev/null -w '%{http_code}' "$API/orders/$ORDER_ID" -H "Authorization: Bearer $STUDENT_TOKEN")
check "GET /orders/:id (owner)" 200 "$CODE"

say "orders: a second student cannot see this order"
STUDENT2_EMAIL="student2.$RAND@example.edu"
CODE=$(curl -s -o /tmp/reg_student2.json -w '%{http_code}' -X POST "$API/auth/register" \
  -H 'Content-Type: application/json' \
  -d "{\"name\":\"Student Two\",\"email\":\"$STUDENT2_EMAIL\",\"password\":\"$PASSWORD\",\"role\":\"student\"}")
check "register second student" 201 "$CODE"
STUDENT2_TOKEN=$(jq -r '.token' /tmp/reg_student2.json)
CODE=$(curl -s -o /dev/null -w '%{http_code}' "$API/orders/$ORDER_ID" -H "Authorization: Bearer $STUDENT2_TOKEN")
check "GET /orders/:id (other student forbidden)" 403 "$CODE"
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$API/orders/$ORDER_ID/approve" -H "Authorization: Bearer $STUDENT_TOKEN")
check "student cannot approve" 403 "$CODE"

say "orders: vendor approves"
CODE=$(curl -s -o /tmp/approve.json -w '%{http_code}' -X PATCH "$API/orders/$ORDER_ID/approve" -H "Authorization: Bearer $VENDOR_TOKEN")
check "PATCH /orders/:id/approve" 200 "$CODE"
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$API/orders/$ORDER_ID/approve" -H "Authorization: Bearer $VENDOR_TOKEN")
check "re-approve already-approved order -> 400" 400 "$CODE"

say "orders: status transitions"
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$API/orders/$ORDER_ID/status" \
  -H "Authorization: Bearer $VENDOR_TOKEN" -H 'Content-Type: application/json' -d '{"status":"printing"}')
check "APPROVED -> PRINTING" 200 "$CODE"
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$API/orders/$ORDER_ID/status" \
  -H "Authorization: Bearer $VENDOR_TOKEN" -H 'Content-Type: application/json' -d '{"status":"completed"}')
check "PRINTING -> COMPLETED" 200 "$CODE"
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$API/orders/$ORDER_ID/status" \
  -H "Authorization: Bearer $VENDOR_TOKEN" -H 'Content-Type: application/json' -d '{"status":"printing"}')
check "COMPLETED -> PRINTING blocked" 400 "$CODE"

say "orders: reject path (separate order)"
CODE=$(curl -s -o /tmp/order2.json -w '%{http_code}' -X POST "$API/orders" \
  -H "Authorization: Bearer $STUDENT_TOKEN" -H 'Content-Type: application/json' \
  -d "{\"documentId\":\"$DOCUMENT_ID\",\"color\":true,\"sides\":\"double\",\"copies\":1,\"paymentMethod\":\"jazzcash\"}")
check "POST /orders (second order)" 201 "$CODE"
ORDER2_ID=$(jq -r '.id' /tmp/order2.json)
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$API/orders/$ORDER2_ID/reject" \
  -H "Authorization: Bearer $VENDOR_TOKEN" -H 'Content-Type: application/json' -d '{"reason":"Out of paper"}')
check "PATCH /orders/:id/reject" 200 "$CODE"

say "auth: logout revokes token"
CODE=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$API/auth/logout" -H "Authorization: Bearer $STUDENT_TOKEN")
check "POST /auth/logout" 200 "$CODE"
CODE=$(curl -s -o /dev/null -w '%{http_code}' "$API/auth/me" -H "Authorization: Bearer $STUDENT_TOKEN")
check "revoked token rejected afterwards" 401 "$CODE"

echo
printf '\033[1m%s passed, %s failed\033[0m\n' "$PASS" "$FAIL"
[ "$FAIL" -eq 0 ]
