#!/bin/bash
# build.sh <outdir> [part...] : convert, build and check each part on its own (volume after every Fusion feature, and
# the finished part against Fusion's STEP in v41/fusion_ref), then every part as one native design in <outdir>/full.
# Every workaround is off (--raw=all): SolidCraft 0.54.1 needs none. Set SC to solidcraft-cli if it isn't installed
# in the default place.
set -e
cd "$(dirname "$0")"
P=$(pwd); OUT=$(realpath -m "$1"); shift
SC=${SC:-"/c/Program Files/SolidCraft/solidcraft-cli.exe"}
# PETG_Fit_Coupon is left out: its labels are sketch text, which extract20.py can't read, so Fusion's STEP stands in.
PARTS=${*:-Servo_Mount N20_Cartridge N20_Latch_Key Control_Pod N20_Electronics_Cover Adapter_075 Adapter_0625 Adapter_025 Adapter_075_Sleeved Adapter_Clamp_0625 Adapter_Clamp_025 Bushing_075 Bushing_0625 Bushing_025 N20_Socket_Coupon N20_Mount_Fit_Coupon}
# The coupons are cut from the mount and the pod: build those with them
deps() { case $1 in N20_Socket_Coupon) echo Servo_Mount,;; N20_Mount_Fit_Coupon) echo Servo_Mount,Control_Pod,;; esac; }
for c in $PARTS; do
  mkdir -p "$OUT/$c"; cd "$OUT/$c"
  node "$P/convert26.js" "$P/v41" script.json --only=$(deps $c)$c --check --raw=all > /dev/null
  "$SC" run script.json --results --json-out out.json --save $c.solidcraft > run.log 2>&1 || echo "$c: $(grep -i error run.log | head -1)"
  node "$P/volcheck.js" . | sed "s#^\. *#$c #"
  node "$P/compare.js" . $c
  "$SC" run compare.json --in $c.solidcraft --results --json-out compare.out.json --save $c.compared.solidcraft > compare.log 2>&1 || echo "$c compare: $(grep -i error compare.log | head -1)"
  node -e 'for (const x of require("./compare.out.json").filter(x => x && x.verdict)) console.log("  ", x.verdict)' 2>/dev/null || true
  cd "$P"
done
mkdir -p "$OUT/full"; cd "$OUT/full"
node "$P/convert26.js" "$P/v41" native.json --only=$(echo $PARTS | tr ' ' ,) --raw=all > /dev/null
echo "native build: $OUT/full/native.json (assemble22.js --base= takes it)"
