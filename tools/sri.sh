#!/usr/bin/env bash
# Prints the subresource-integrity hash for each library index.html loads from jsDelivr.
# jsDelivr serves npm package files byte for byte, so the hashes are taken from the npm tarballs.
# Run it after bumping a version in index.html, and paste the hashes next to the URLs there.
#   bash tools/sri.sh
set -euo pipefail
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
for s in \
  "pdfjs-dist@3.11.174:build/pdf.min.js" \
  "pdfjs-dist@3.11.174:build/pdf.worker.min.js" \
  "mammoth@1.8.0:mammoth.browser.min.js" \
  "jspdf@4.2.1:dist/jspdf.umd.min.js" \
  "html2canvas@1.4.1:dist/html2canvas.min.js"
do
  pkg="${s%%:*}"; file="${s##*:}"; dir="$tmp/$(echo "$pkg" | tr '@/' '__')"
  mkdir -p "$dir" && (cd "$dir" && npm pack "$pkg" --silent >/dev/null && tar -xzf ./*.tgz)
  printf '%s/%s\n  sha384-%s\n' "$pkg" "$file" \
    "$(openssl dgst -sha384 -binary "$dir/package/$file" | openssl base64 -A)"
done
