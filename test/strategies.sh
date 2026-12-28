#!/usr/bin/env bash
set -eu
out=$1
export out
for key in 900000 700000 DEPTH;do
 mkdir -p "$out/$key"
 for p in solo pair wide economy flex greedy single common first plain noReveal soloFirst soloOnce soloBare soloNoBoost soloGreedy duo soloNoRank soloNoRaise soloNoVoucher;do
  for trip in cruise resort tour;do echo "$key $trip $p";done
 done
done | xargs -n3 -P6 bash -ec 'start="$1";prefix="";if [ "$1" = "DEPTH" ];then start=0;prefix=DEPTH;fi; node test/strategy.cjs "$2" "$3" "$start" 200 16 "$prefix" > "$out/$1/$2-$3.jsonl"; echo "$1 $2 $3"' _
