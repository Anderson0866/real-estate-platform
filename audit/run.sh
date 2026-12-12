#!/bin/sh
set -eu

url="${AUDIT_URL:-http://127.0.0.1:3000/}"
status=0

node keyboard.mjs "$url" || status=1
lighthouse "$url" --quiet --no-enable-error-reporting \
  --chrome-flags="--headless=new --no-sandbox --disable-dev-shm-usage" \
  --output=html --output=json --output-path=/reports/lighthouse || status=1
axe "$url" --exit --load-delay=1200 --save=axe-results.json --dir=/reports \
  --chrome-path=/usr/bin/chromium --chromedriver-path=/usr/bin/chromedriver \
  --chrome-options="no-sandbox,disable-dev-shm-usage" || status=1

exit "$status"
