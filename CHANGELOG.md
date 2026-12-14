# Changelog

Semua perubahan penting proyek ini didokumentasikan di sini.
Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/) dan
[Semantic Versioning](https://semver.org/lang/id/).

## [1.1.0] - 2026-12-15

### Added

- Piece bom oranye yang meledakkan area 3x3 dan memberi bonus skor.
- Mode Rush ⏱ 60 detik dengan countdown.
- Deteksi game over saat tidak ada piece yang muat, dengan overlay skor
  akhir, tombol main lagi dan menu.
- Layout responsif: ukuran papan, hand, hitbox, dan jarak drag menyesuaikan
  ukuran layar sehingga papan 10x10 tetap muat di HP kecil.
- Background gradient dengan grid halus.
- Kredit TamaPixel di menu dan dokumentasi.

### Changed

- Rebranding menjadi **balok!** dengan palet warna baru (teal, coral,
  violet, amber, sky, pink).
- README dan SETUP.md ditulis ulang.

### Fixed

- Android: layar kosong/putih saat masuk mode game, disebabkan prop
  `boxShadow` berupa string CSS yang tidak valid di native.
- Android: sound effect gagal dimuat di release build (asset kini
  di-resolve ke URI file lokal lewat `expo-asset` dan di-preload).
- Performa: menghapus pemanggilan `runOnJS` tiap frame pada update
  layout drag & drop.

### Removed

- Power-up undo dan shuffle.

## [1.0.0] - 2026-12-14

- Rilis awal, dikembangkan dari [blockerino](https://github.com/tokaa1/blockerino) (MIT).
