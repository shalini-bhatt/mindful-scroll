#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
output="$root/web/public/downloads/mind-scroll-extension-beta.zip"
temp_dir="$(mktemp -d)"
archive="$temp_dir/mind-scroll-extension-beta.zip"
output_temp="$output.tmp.$$"
trap 'rm -rf "$temp_dir"; rm -f "$output_temp"' EXIT

command -v zip >/dev/null || { printf 'zip is required to package the extension.\n' >&2; exit 1; }
command -v unzip >/dev/null || { printf 'unzip is required to validate the extension package.\n' >&2; exit 1; }

files=(
  manifest.json
  popup.html
  popup.css
  popup.js
  background/sw.js
  background/sync.js
  content/youtube.js
  shared/schema.js
  shared/activity-contract.js
  shared/sync-queue.js
)

for file in "${files[@]}"; do
  if [[ ! -f "$root/$file" ]]; then
    printf 'Required extension file is missing: %s\n' "$file" >&2
    exit 1
  fi
done

node --input-type=module - "$root/manifest.json" "${files[@]}" <<'NODE'
import { readFileSync } from 'node:fs'

const [manifestPath, ...includedFiles] = process.argv.slice(2)
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
if (manifest.manifest_version !== 3) throw new Error('Expected a Manifest V3 extension.')
if (!manifest.background?.service_worker || !manifest.action?.default_popup) {
  throw new Error('The manifest must declare a service worker and popup.')
}
if (!Array.isArray(manifest.content_scripts) || manifest.content_scripts.length === 0) {
  throw new Error('The manifest must declare its tracking content script.')
}
const declaredFiles = [
  manifest.background.service_worker,
  manifest.action.default_popup,
  manifest.options_page,
  manifest.options_ui?.page,
  ...Object.values(manifest.icons || {}),
  ...(manifest.content_scripts || []).flatMap((script) => [...(script.js || []), ...(script.css || [])]),
  ...(manifest.web_accessible_resources || []).flatMap((entry) => (entry.resources || []).filter((resource) => !resource.includes('*'))),
].filter(Boolean)
for (const file of declaredFiles) {
  if (!includedFiles.includes(file)) throw new Error(`Manifest resource is not in the package file list: ${file}`)
}
NODE

cd "$root"
zip -q -r "$archive" "${files[@]}"
unzip -tqq "$archive"
listing="$(unzip -Z1 "$archive")"
for file in "${files[@]}"; do
  if ! printf '%s\n' "$listing" | grep -Fxq "$file"; then
    printf 'Packaged ZIP is missing required file: %s\n' "$file" >&2
    exit 1
  fi
done

extracted="$temp_dir/extracted"
mkdir -p "$extracted"
unzip -q "$archive" -d "$extracted"
node --input-type=module - "$extracted" <<'NODE'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.argv[2]
const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'))
const references = [
  manifest.background.service_worker,
  manifest.action.default_popup,
  ...(manifest.content_scripts || []).flatMap((script) => [...(script.js || []), ...(script.css || [])]),
]
for (const reference of references) {
  if (!existsSync(join(root, reference))) throw new Error(`Extracted extension is missing: ${reference}`)
}
const popup = readFileSync(join(root, manifest.action.default_popup), 'utf8')
for (const [, reference] of popup.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)) {
  if (!existsSync(join(root, reference))) throw new Error(`Extracted popup is missing: ${reference}`)
}
NODE

mkdir -p "$(dirname "$output")"
cp "$archive" "$output_temp"
mv -f "$output_temp" "$output"
printf 'Created and validated %s\n' "$output"