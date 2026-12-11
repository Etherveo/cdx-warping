# Pemecahan masalah

Mulai dengan `cdx doctor` dan `cdx config`. Doctor hanya membaca, tidak memasang/mengubah file dan tidak memuat nilai key. Exit 1 berarti ada checklist yang perlu diperiksa. Jangan membagikan file akun, sesi, `.env`, atau isi config yang telah dimodifikasi tanpa memeriksa rahasia di dalamnya.

| Gejala | Langkah |
| --- | --- |
| `cdx` tidak ditemukan | Buka terminal baru; jalankan launcher dari clone atau path lengkap `~/.cdx/bin/cdx` / `%USERPROFILE%\.cdx\bin\cdx.cmd`. Jalankan setup dan setujui PATH. |
| Node tidak ditemukan/terlalu lama | Pasang Node.js >=20 sendiri, lalu buka terminal baru. cdx tidak memasang Node. |
| Codex belum ditemukan | Jalankan setup dan setujui pemasangan npm, atau `npm install -g @openai/codex`. Periksa `codex --version`. |
| `CDX_CODEX_BIN` tidak jalan | Gunakan path absolut binary Codex asli, bukan launcher cdx. Override yang invalid tidak diam-diam memakai binary lain. |
| Belum setup | Jalankan `cdx setup`; mode manual perlu `cdx login` setelah pemasangan. |
| Akun belum ada/tidak aktif | `cdx list`, `cdx login nama`, lalu `cdx use nama`. `--account nama` memilih untuk satu jalan. |
| Login tidak menerima pipe | Memang perlu terminal interaktif yang mendukung raw input tersembunyi. Jangan kirim key sebagai argumen. |
| File akun invalid | Masukkan ulang lewat `cdx login nama`. Parser lama menerima baris `XINGCHI_API_KEY=...` dengan kutip opsional/BOM, tanpa menjalankan file env sebagai shell. |
| Effort/model ditolak | Coba `cdx --effort medium`. Dukungan bergantung pada Codex dan model Xingchi; perbarui Codex terpisah via npm bila perlu. `max` tidak diturunkan diam-diam. |
| Dua terminal berebut akun | Gunakan `--account` pada masing-masing terminal, bukan bergantian `use`. Home/config/sesi tetap dibagi. |
| Ingin bantuan asli | `cdx -- --help` atau `codex --help`; `cdx --help` adalah bantuan wrapper. |
| Riwayat kosong | Gunakan `cdx history --all`. Picker dan filter mengikuti `codex resume`; sesi baru berada dalam home cdx, bukan home Codex utama. |
| Migrasi melewati tujuan | cdx tidak menimpa diam-diam. Periksa cadangan dan pilih manual; sumber lama tetap ada. |
| Config tidak berganti setelah setup | Saat prompt existing, default mempertahankan. Pilih ganti secara eksplisit untuk template baru; cadangan `config.toml.backup-<waktu>` disimpan. |
| Update menolak clone kotor/hilang | Simpan perubahan clone sendiri; atau clone repo baru dan setup dari root clone itu untuk merekam sumber baru. cdx tidak menjalankan reset/stash otomatis. |
| Pull fast-forward gagal | Periksa upstream/remote Git secara manual. cdx tidak melakukan merge otomatis dan tidak menyalin app jika pull gagal. |
| Windows execution policy | Panggil `cdx.cmd` langsung. Tidak perlu mengubah kebijakan global PowerShell. |
| Windows argumen `%`/`!`/newline ditolak | Gunakan binary `codex.exe` melalui override. Pada `.cmd/.bat` karakter itu tidak diteruskan karena ekspansi CMD. Kutip kompleks juga dipengaruhi shell pemanggil. |
| Izin Windows | ACL best-effort melalui SID + icacls. Periksa Properties > Security untuk folder accounts dan tiap file akun. Doctor tidak menjamin ACL efektif. |
| PATH shell tidak berubah | Periksa shell pada pesan setup, ZDOTDIR/XDG_CONFIG_HOME, dan profile terkait. Bash Linux menggunakan `.bashrc`, bash Mac `.bash_profile`. Shell login/kustom mungkin perlu pengaturan sendiri. |
| Marker PATH rusak | Periksa profile, pertahankan satu pasangan marker cdx yang lengkap, lalu ulangi setup. Jangan menghapus konfigurasi pengguna lain. |
| Operasi menolak symlink | Gunakan runtime/profile/source dengan path direktori nyata. Batas ini menghindari penulisan/penghapusan melalui symlink. |
| Uninstall terkunci Windows | Tutup proses cdx lain. Hapus hanya app/bin runtime yang dicetak. Akun/config/sesi tetap ada kecuali purge dipilih. Buka terminal baru agar PATH terbarui. |

`cdx uninstall` menanyakan pelepasan app/PATH terlebih dahulu. Jawab **tidak** pada pertanyaan data untuk menyimpan akun/config/sesi. Untuk menghapus data, jawab ya dan ketik persis `HAPUS DATA`. Jika teks tidak cocok, seluruh uninstall dibatalkan. Akun aktif terakhir tidak dapat dihapus melalui `remove` tanpa pengganti; tambahkan akun pengganti, atau gunakan uninstall dengan penghapusan data eksplisit.

Runtime advanced/test dapat diarahkan memakai `CDX_ROOT`. Jangan menunjuk home/root filesystem, jangan menggunakan symlink, dan jangan mengarahkan tes ke runtime pengguna sungguhan. Tes repo menggunakan temp home/root, key sintetis, dan Codex palsu, tanpa akses jaringan. CI Windows/macOS belum bisa diklaim lulus sebelum hasil runner tersedia; uji login/live API Xingchi memerlukan tindakan pemilik terpisah.
