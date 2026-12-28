#!/bin/zsh
# zsh sahne/cek.sh sahneNo en boy ornek cikti.png : bir sahneyi çeker (kameralar burada)
cd ${0:h}; D=${TMPDIR:-/tmp}/kriz-izle; mkdir -p $D; cp sahne.metal $D/; { [ ! -x $D/izle ] || [ izle.swift -nt $D/izle ]; } && swiftc -O izle.swift -o $D/izle
typeset -A K; K[1]="1.45 .35 1.75 8.2 .55 1.25 -1 32 .05 8.0 .010"; K[2]="1.6 .25 1.95 5.9 .22 1.72 -.2 36 .075 5.9 0"; K[3]="1.35 0 2.9 9.4 .25 2.62 0 32 .06 8.9 0"
K[7]="1.2 0 0 11 0 0 0 26.5 .02 10.9 0"
K[4]="1.45 .7 4.3 7.4 .28 .62 -.05 33 .06 7.9 0"; K[5]="1.35 -.5 2.5 9.2 .4 1.85 0 32 .06 7.1 0"; K[6]="1.25 .2 3.5 10.4 -.1 3.05 0 37 .05 10.5 0"
$D/izle $1 $2 $3 $4 doku/$1.png $D/h$1.png ${=K[$1]} && ffmpeg -nostdin -v error -y -i $D/h$1.png -vf "nlmeans=s=${NL:-2.2}:p=5:r=9" -frames:v 1 -update 1 $5
