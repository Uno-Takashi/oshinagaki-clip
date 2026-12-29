#!/usr/bin/env bash
# Dev Container を作った後に 1 回だけ動く。
set -euo pipefail

cd "$(dirname "$0")/.."

# 名前付きボリュームとその親は、root のものとして作られることがある。
for dir in node_modules "$HOME/.local" "$HOME/.local/share" "$HOME/.local/share/pnpm" "$HOME/.cache" \
  "$HOME/.cache/ms-playwright"; do
  if [[ -d "$dir" && ! -w "$dir" ]]; then
    sudo chown -R "$(id -u):$(id -g)" "$dir"
  fi
done

git config --global --add safe.directory "$(pwd)" || true

if gh auth status >/dev/null 2>&1; then
  gh auth setup-git || true
fi

echo "==> pnpm（package.json の版）"
npm install --global "pnpm@$(node -p 'require("./package.json").packageManager.split("@")[1]')"

echo "==> パッケージ"
pnpm install --frozen-lockfile

echo "==> Chromium と、その動作に要るライブラリ"
# apt の取得は、ときどき途中で切れる。3 回まで試す。
for attempt in 1 2 3; do
  if pnpm exec playwright install --with-deps chromium; then
    break
  elif [[ $attempt -eq 3 ]]; then
    echo "Chromium を入れられませんでした。後で「pnpm exec playwright install --with-deps chromium」を試してください。" >&2
    exit 1
  fi
  sleep 5
done

echo "==> 完了: pnpm check、pnpm test:e2e、pnpm storybook"
