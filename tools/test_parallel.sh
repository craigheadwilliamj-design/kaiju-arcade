#!/bin/bash
# The whole test suite in three parts at once (about 10 minutes; one after another is about three times that). Prints the totals and any failures.
# It runs on a copy, so you can keep editing while it goes.
cd "$(dirname "$0")/.." || exit 1
npm run -s build >/dev/null || exit 1
T=$(mktemp -d); mkdir -p "$T/qa" "$T/res"
cp -r src public tests dist docs tools package.json ./*.mjs ./*.md "$T/"
cd "$T" || exit 1
for i in 0 1 2; do
 node --experimental-strip-types --test $(ls tests/*.test.ts | awk "NR%3==$i") >"res/$i.txt" 2>&1 </dev/null &
done
wait
grep -hE "^# (tests|pass|fail)|^not ok" res/*.txt
if grep -qhE "^# fail [1-9]|^not ok" res/*.txt || [ "$(cat res/*.txt | grep -c '^# fail 0')" != 3 ]; then echo "Details: $T/res"; exit 1; fi
rm -rf "$T"
