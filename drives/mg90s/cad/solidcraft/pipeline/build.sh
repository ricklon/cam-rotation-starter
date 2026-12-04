#!/bin/bash
# build.sh <outdir> [part...] : convert, build and volume-check each part on its own, then the whole set as one
# design with the stand-ins, saved as v52/MG90S SolidCraft v52.solidcraft (an archive: the parts are edited in ../rev-b). Needs solidcraft-cli on PATH or SC set.
set -e
cd "$(dirname "$0")"
P=$(pwd); OUT=$(realpath -m "$1"); shift
SC=${SC:-"/c/Program Files/SolidCraft/solidcraft-cli.exe"}
PARTS=${*:-Bushing_075 Bushing_0625 Bushing_025 Adapter_075 Adapter_0625 Adapter_025 Adapter_075_Sleeved Control_Pod Fit_Test_Coupon Shim_075 Adapter_Clamp_0625 Adapter_Clamp_025 Servo_Mount}
RAW=--raw=ring,csk,cap,dflat,flange,pdrelief,d1tool,socket   # every N20 workaround off: 0.54.1 needs none
for c in $PARTS; do
  mkdir -p "$OUT/$c"; cd "$OUT/$c"
  node "$P/convert26.js" "$P/v52" script.json --only=$c --check $RAW > /dev/null
  "$SC" run script.json --results --json-out out.json --save $c.solidcraft > run.log 2>&1 || echo "$c: $(grep -i error run.log | head -1)"
  node "$P/volcheck.js" .  | sed "s#^\. #$c #"
  node "$P/compare.js" . $c
  "$SC" run compare.json --in $c.solidcraft --results --json-out compare.out.json --save $c.compared.solidcraft > compare.log 2>&1 || echo "$c compare: $(grep -i error compare.log | head -1)"
  node -e 'for (const x of require("./compare.out.json").filter(x => x && x.verdict)) console.log("  ", x.a.name || "", x.verdict)' 2>/dev/null || true
  cd "$P"
done
mkdir -p "$OUT/full"; cd "$OUT/full"
node "$P/convert26.js" "$P/v52" script.json --only=$(echo $PARTS | tr ' ' ,) $RAW > /dev/null
node "$P/assemble.js" script.json design.json "$P/v52/MG90S SolidCraft v52.solidcraft"
"$SC" run design.json > run.log 2>&1 && echo "saved MG90S SolidCraft v52.solidcraft" || grep -i error run.log | head -3
