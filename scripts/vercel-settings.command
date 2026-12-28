#!/bin/bash
# Double-click in Finder. Sends .env.vercel to the Vercel project, redeploys and checks the live site.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
SITE=https://gymapp-three-pi.vercel.app
TARGET=(--project gymapp --scope tina-f6ef)
vc() { npx -y vercel@69 "$@"; }
stop() { echo; echo "STOPPED: $1"; exit 1; }

command -v npx >/dev/null || stop "Node.js was not found."
[ -f .env.vercel ] || stop ".env.vercel is missing."
if grep -q '^GOOGLE_CLIENT_SECRET=$' .env.vercel; then
  read -r -s -p "Paste the Google client secret (it stays invisible), then press ENTER: " google; echo
  google=$(printf '%s' "$google" | tr -d '[:space:]')
  case $google in GOCSPX-*) ;; *) stop "a Google client secret starts with GOCSPX-. Nothing was changed." ;; esac
  case $google in *[!A-Za-z0-9_-]*) stop "the secret has unexpected characters. Nothing was changed." ;; esac
  for f in .env.vercel .env.local; do
    # The shell writes the value itself, so it never shows in the process list.
    rest=$(grep -v '^GOOGLE_CLIENT_SECRET=' "$f") && printf '%s\nGOOGLE_CLIENT_SECRET=%s\n' "$rest" "$google" > "$f"
  done
  echo "Secret saved on this computer."
fi
read -r -p "Press the ENTER key to connect the live site (sends .env.vercel to the Vercel project gymapp): "
echo "1/4 Signing in to Vercel (approve it in the browser if asked)..."
vc whoami </dev/null >/dev/null 2>&1 || vc login || stop "Vercel sign-in did not finish."

echo "2/4 Saving settings..."
while IFS= read -r line <&3 || [ -n "$line" ]; do
  key=${line%%=*}; value=${line#*=}
  [ -n "$key" ] && [ "$key" != "$line" ] || continue
  case $key in
    MONGODB_DB|NEXT_PUBLIC_*|VAPID_SUBJECT|PREMIUM_UNLOCKED|BETTER_AUTH_URL|GOOGLE_CLIENT_ID|CLOUDINARY_CLOUD_NAME|CLOUDINARY_API_KEY) type=config ;;
    *) type=secret ;;
  esac
  # The value goes through stdin, so it never shows in the process list.
  out=$(printf '%s' "$value" | vc env add "$key" --environment production --type "$type" --force --yes "${TARGET[@]}" 2>&1) || { echo "${out//"$value"/***}" | tail -5; stop "could not save $key"; }
  echo "  saved $key"
done 3< .env.vercel

echo "3/4 Redeploying (1-3 minutes)..."
vc redeploy "${SITE#https://}" --scope tina-f6ef </dev/null || stop "the redeploy failed."

echo "4/4 Checking the live site..."
for _ in $(seq 1 12); do
  code=$(curl -s -o /dev/null -m 20 -w '%{http_code}' "$SITE/api/auth/get-session")
  [ "$code" = 200 ] && { echo; echo "DONE. The live site is connected: $SITE"; exit 0; }
  sleep 5
done
stop "the live site still answers $code."
