#!/bin/bash
# AI-look check plus screenshots, written to a temp folder.
# usage: check.sh <url> <page|app|component> <ui files or folders...>
[ $# -ge 3 ] || { echo "usage: check.sh <url> <page|app|component> <ui files...>"; exit 2; }
url=$1; scope=$2; shift 2
here=$(cd "$(dirname "$0")" && pwd); lint="$here/../../hallmark/scripts/sloplint.mjs"
export HALLMARK_PUPPETEER="$here"
[ -f "$lint" ] || { echo "hallmark skill not found: $lint"; exit 2; }
curl -s -o /dev/null -m 10 "$url" || { echo "nothing is serving $url"; exit 2; }
files=(); for f in "$@"; do [ -e "$f" ] || { echo "no such file: $f"; exit 2; }; files+=("$(cd "$(dirname "$f")" && pwd)/$(basename "$f")"); done
out=$(mktemp -d /tmp/pro-design.XXXXXX); cd "$out" || exit 2
node "$lint" "${files[@]}" --scope "$scope" --url "$url" > lint.log 2>&1
# Gate 20 is Hallmark's own stamp, which pro-design doesn't use.
grep -vE '^ *FAIL 20 |^sloplint:' lint.log
fails=$(grep -E '^ *FAIL ' lint.log | grep -vcE '^ *FAIL 20 ')
grep -q '^sloplint:' lint.log || { echo "the checker crashed"; fails=$((fails + 1)); }
grep -q 'render tier not run' lint.log && fails=$((fails + 1))
echo "FAILs to fix: $fails"; find "$out" -name '*.png'
[ "$fails" -eq 0 ]
