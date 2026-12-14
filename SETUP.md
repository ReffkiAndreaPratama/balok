# Block Blast Clone (berbasis blockerino)

Game block puzzle 8x8 gaya Block Blast: seret potongan balok ke papan,
isi satu baris/kolom penuh untuk menghapusnya dan mencetak skor.

Dibangun dengan **React Native + Expo (TypeScript)**, sehingga satu
basis kode bisa jalan di **Android**, iOS, dan web.

## Fitur pembeda (tidak ada di Block Blast)

- **Piece bom** (blok oranye) - saat ditempatkan, meledakkan area 3x3
  di sekitarnya dan memberi bonus skor.
- **Mode Rush ⏱** - 60 detik mengejar skor setinggi mungkin.
- **Game over & restart** - run berakhir saat tidak ada piece di hand
  yang muat di papan (atau waktu habis di Rush), lalu muncul overlay
  skor akhir dengan tombol main lagi / menu.
- **Sound effect orisinal** - blok ditaruh, baris pecah, bom meledak, dan
  game over. Semua WAV disintesis sendiri oleh `scripts/generate-sounds.js`
  (bebas lisensi, offline).
- **Menu Options** - toggle sound & vibration, hapus high score, info versi.
- **Palet warna sendiri** - teal, coral, violet, amber, sky, dan pink.
- Nama & identitas "balok!" dengan kredit TamaPixel.

## Menjalankan

```bash
npm install
npm start          # lalu scan QR dengan aplikasi Expo Go di HP Android
npm run web        # preview di browser
```

## Responsif

Ukuran blok, hitbox drag, dan hand dihitung otomatis dari ukuran layar
(`constants/Board.tsx`):

- `GRID_BLOCK_SIZE` menyesuaikan agar papan **10x10** tetap muat (lebar
  layar dan tinggi layar), maksimal 46px seperti desain asli.
- `HAND_BLOCK_SIZE` menyesuaikan agar **5 piece** muat dalam satu baris.
- `HITBOX_SIZE` dan `DRAG_JUMP_LENGTH` ikut diskalakan proporsional.

Jadi aman di HP kecil (360dp ke atas), tablet, dan web.

## Testing di HP Android tanpa Android SDK

1. Install aplikasi **Expo Go** dari Play Store.
2. Jalankan `npm start` di komputer.
3. Scan QR code yang muncul dari dalam Expo Go (HP dan komputer harus
   di jaringan yang sama).

## Build APK

Butuh Android SDK + JDK 17 (`java` sudah terpasang di mesin ini).

```bash
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
```

Alternatif tanpa Android SDK: build di cloud dengan
[EAS Build](https://docs.expo.dev/build/introduction/):

```bash
npm install -g eas-cli
eas login
eas build -p android
```

## Struktur kode

| Path | Isi |
| --- | --- |
| `app/index.tsx` | Layar utama (menu / game) |
| `components/Background.tsx` | Gradient + grid latar belakang |
| `components/game/Game.tsx` | Logika inti permainan, timer Rush, game over & restart |
| `components/game/BlockGrid.tsx` | Papan 8x8 |
| `components/game/HandPieces.tsx` | 3 potongan di bawah papan |
| `components/game/GameHud.tsx` | Skor, combo bar, timer Rush |
| `components/game/GameOverOverlay.tsx` | Overlay skor akhir + tombol restart |
| `constants/Piece.tsx` | Definisi bentuk potongan (termasuk bom) |
| `constants/Board.tsx` | Ukuran & aturan papan, ledakan bom, skala responsif |
| `constants/Hand.tsx` | Hand, deteksi "tidak ada langkah tersisa" |
| `constants/Color.tsx` | Palet warna |
| `constants/Settings.tsx` | Pengaturan sound & vibration (persisten) |
| `constants/Sound.tsx` | Pemutar sound effect (expo-audio) |
| `constants/Storage.tsx` | Penyimpanan skor lokal |
| `scripts/generate-sounds.js` | Generator WAV sound effect |

## Ide pengembangan lanjutan

- Hapus iklan / tambahkan rewarded ads (mis. AdMob) atau jual versi bebas iklan.
- Leaderboard online dan pencapaian.
- Ganti skin/palet warna dan tambah efek suara.
- Mode harian / tantangan dengan seed tetap.
- Ganti nama, ikon, dan splash screen di `app.json` sebelum publish.
