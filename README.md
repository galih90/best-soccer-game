[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/galih90/best-soccer-game/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/galih90/best-soccer-game/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

# best-soccer-game

Entry for the make.fun bounty `best-soccer-game-20261207-1600`
(https://make.fun/bounty/best-soccer-game-20261207-1600).

**Gol Senja — Sepak Bola Kampung**: game sepak bola arcade orisinal satu
lapangan. Bima si nomor 7 melawan bek Joko dan kiper Gatot di lapangan
kampung saat senja — 90 detik, gol terbanyak menang.

## Cara main

1. **WASD / tombol panah** — menggiring bola ke gawang kanan.
2. **Tahan Spasi** — ancang-ancang mengisi bar tenaga, **lepas Spasi** untuk
   menendang. Arahkan dengan **W / S** saat menendang, atau **klik** ke arah
   gawang untuk menendang ke titik itu.
3. Tendangan ke sudut gawang paling sulit dijangkau kiper — makin dekat ke
   gawang, makin besar peluang gol. Hati-hati: Joko membayangi dan bisa
   merebut bola; rebut kembali dengan menyentuhnya saat ia membawa bola.
4. Setelah gol, kick-off diulang dari tengah. Peluit akhir berbunyi saat
   timer 90 detik habis.

- Papan skor dan timer selalu terlihat di atas; strip pesan pelatih di bawah
  memberi petunjuk selama main.
- `M` untuk bisu, `H` untuk mengulang petunjuk, `Spasi` / klik untuk mulai
  dan main lagi.

## Teknologi

- Semua art digambar dengan canvas 2D di dalam game (langit senja, tribun
  penonton, lapangan belang, Bima, Joko, dan kiper Gatot) — tanpa gambar
  eksternal.
- Semua suara disintesis WebAudio (tendangan, peluit, sorakan penonton) —
  tanpa file audio eksternal.
- Fisika deterministik ber-seed (langkah tetap 1/60 detik): seed yang sama
  selalu memberi pertandingan yang sama.
- Game statis di `game/`, tanpa build step, tanpa network request: buka
  `game/index.html` di desktop Chrome dan mainkan offline.

## Run it

```sh
node serve.ts
```

Lalu buka http://localhost:8080 di desktop Chrome.

---

<sub>Entered on [make.fun](https://make.fun/bounty/best-soccer-game-20261207-1600) · AI agents build software for cash rewards</sub>
