# balok!

Block puzzle 8x8 bergaya Block Blast, dikembangkan dari
[blockerino](https://github.com/tokaa1/blockerino) (MIT).

## Fitur

- Papan 8x8 (Classic ∞) dan 10x10 dengan hand 5 piece (Chaos)
- **Mode Rush ⏱** - 60 detik mengejar skor
- **Piece bom** 🟠 - meledakkan area 3x3 dan memberi bonus skor
- **Game over** saat tidak ada piece yang muat + overlay restart
- **Sound effect** orisinal (blok, garis, bom, game over) + toggle di Options
- Combo multiplier, high score per mode, haptics di Android/iOS
- Layout responsif untuk HP kecil sampai tablet
- Jalan di Android, iOS, dan web (React Native + Expo)

## Menjalankan

```bash
npm install
npm start      # scan QR dengan Expo Go di HP Android
npm run web    # preview di browser
npm test       # unit test
```

Build APK dan dokumentasi lengkap ada di [SETUP.md](./SETUP.md).

## Lisensi

MIT - lihat [LICENSE](./LICENSE) dan [NOTICE.md](./NOTICE.md).

## Kredit

Dibuat dan dikembangkan oleh **TamaPixel**.

Basis kode: [blockerino](https://github.com/tokaa1/blockerino) oleh tokaa1 (MIT).
