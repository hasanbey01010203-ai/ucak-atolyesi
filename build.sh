#!/bin/sh
set -e
cd "$(dirname "$0")"
OUT=${OUT:-index.html}
{
  cat src/head.html
  printf '<script>\n{\n(function () {\n'
  cat src/[1-9]*.js
  if [ -n "$DEBUG" ]; then printf '\nwindow.__d = { GX, TR, GM, UI, IN, Store, AU, fitOf, FM, FW, FP, FS, SY, PLANES, ENG, MO, FHUD, KEYS, get save(){return save}, set save(v){save=v}%s };\n' "$DEBUG_EXTRA"; fi
  printf '\n})();\n}\n</script>\n</body>\n</html>\n'
} > "$OUT"
echo "built $OUT: $(wc -c < "$OUT") bytes"
