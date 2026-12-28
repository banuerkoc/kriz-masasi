#!/bin/zsh
# zsh sahne/hepsi.sh cikti-klasoru : altı sahnenin yüksek çözünürlüklü çekimi (yarım saat kadar)
# Risk kadranı: zsh sahne/cek.sh 7 1000 1000 400 kadran.png
cd ${0:h}; O=$1; mkdir -p $O; export NL=1.4
c(){ zsh cek.sh $1 1500 1000 $2 $O/$3.png; }
c 2 400 ai-asistan; c 6 400 influencer; c 5 320 siber; c 1 240 is-kazasi; c 4 240 gida; c 3 90 deepfake
