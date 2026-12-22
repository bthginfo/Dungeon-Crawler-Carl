#!/bin/bash
# all three classes in parallel
for c in brecher klinge resonanz; do npx tsx tools/bot/run.ts "${1:-2}" "${2:-3}" $c > /tmp/bot_$c.txt 2>&1 & done; wait; cat /tmp/bot_brecher.txt /tmp/bot_klinge.txt /tmp/bot_resonanz.txt
