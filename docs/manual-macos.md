# Manual macOS

Diperlukan Node.js >=20, npm, dan Codex CLI. Launcher POSIX memakai `/bin/sh`, core mengenali `darwin`. Dukungan ini sudah diimplementasikan dan dimasukkan ke CI macOS, tetapi belum dibuktikan live di Mac pada pengerjaan dari Linux ini. Keberhasilan CI perlu dilihat setelah pemilik menjalankannya.

Dari folder clone:

```sh
node --version
./cdx setup
```

Wizard menawarkan instalasi Codex via npm dengan konfirmasi, akun/key tersembunyi, model/effort, dan perubahan PATH opsional. Model default `gpt-6.1-sol`, effort `medium`. Tidak memasang Node otomatis dan tidak mengubah config Codex utama.

Cara manual untuk shell zsh default:

```sh
node --version
npm install -g @openai/codex
./cdx setup --manual
node --input-type=module -e 'import {configurePath} from "./src/path-env.mjs"; import {getPaths} from "./src/paths.mjs"; await configurePath(getPaths(), {shell:"zsh"});'
"$HOME/.cdx/bin/cdx" login sailox
```

Jika Codex sudah terpasang, lewati npm. `setup --manual` menyalin produk dan hanya membuat config bila belum ada, tanpa membaca instalasi lama. Command PATH memakai marker idempotent di `${ZDOTDIR:-$HOME}/.zshrc`, tidak menambahkan baris export berulang. Untuk bash, gunakan `shell:"bash"` agar `.bash_profile` terminal login Mac diubah. Untuk fish, gunakan `shell:"fish"` agar `${XDG_CONFIG_HOME:-$HOME/.config}/fish/config.fish` diubah. Metadata profile disimpan untuk uninstall. Jalankan hanya command untuk shell yang dipakai; shell kustom memerlukan konfigurasi sendiri.

Buka terminal baru:

```sh
cdx doctor
cdx history
cdx history --all
cdx history --last
cdx login akun-kedua
cdx --account sailox --effort high
# Terminal kedua:
cdx --account akun-kedua --effort=max
cdx list
cdx current
cdx use sailox
cdx config
cdx config --open
cdx -- --help
cdx version
```

`config --open` meminta persetujuan lalu memakai `/usr/bin/open`, yang mengikuti asosiasi aplikasi `.toml` macOS. Edit manual lokasi dari `cdx config` jika aplikasi belum tersedia.

Data akun/config/sesi ada di `~/.cdx`. Akun diberi mode 0600; root/accounts baru dibuat privat. `--account` hanya mengganti key child; `use` mengganti default proses baru. Semua akun berbagi sesi dalam `~/.cdx/home`. Model atau versi Codex mungkin menolak `max`; wrapper tidak mengubahnya diam-diam. Pilih `medium` atau perbarui Codex.

```sh
cdx update
cdx remove akun-kedua
cdx uninstall
```

Update hanya app dari clone bersih melalui `git pull --ff-only` setelah konfirmasi. Uninstall default mempertahankan data dan melepas marker PATH cdx saja. Hapus data adalah pilihan terpisah dengan teks konfirmasi. Migrasi wrapper Linux otomatis hanya ditawarkan pada Linux; jika membawa data ke Mac, salin sendiri setelah cadangan dan jaga mode file akun, atau login ulang melalui prompt. [Troubleshooting](troubleshooting.md).
