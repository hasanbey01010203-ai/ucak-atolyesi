#!/bin/sh
# src/head.html içindeki /*@CSS*/ yerine src/css-*.css, <body> sonuna src/html-*.html, sonra src/[1-9]*.js (ad sırasıyla)
set -e
cd "$(dirname "$0")"
OUT=${OUT:-index.html}
{
  sed '/^\/\*@CSS\*\/$/,$d' src/head.html
  for f in src/css-*.css; do [ -f "$f" ] && cat "$f"; done
  sed '1,/^\/\*@CSS\*\/$/d' src/head.html
  for f in src/html-*.html; do [ -f "$f" ] && cat "$f"; done
  printf '<script>\n{\n(function () {\n'
  cat src/[1-9]*.js
  if [ -n "$DEBUG" ]; then printf '\nwindow.__d = { GX, TR, GM, UI, IN, Store, AU, fitOf, FM, FW, FP, FS, SY, HK, PLANES, ENG, MO, FHUD, KEYS, APT, get save(){return save}, set save(v){save=v}%s };\n' "$DEBUG_EXTRA"; fi
  printf '\n})();\n}\n</script>\n</body>\n</html>\n'
} > "$OUT"
echo "built $OUT: $(wc -c < "$OUT") bytes"
