# Manual Linux

Perlu Node.js >=20, npm, terminal bash/zsh/fish, dan Codex CLI. Semua command berikut dijalankan dari root clone. Path dengan spasi didukung. Jangan menggunakan path Node nvm yang di-hardcode.

Cara mudah:

```sh
./cdx setup
```

Wizard mendeteksi platform, Node, shell, binary Codex, dan runtime. Pemasangan npm hanya berjalan bila disetujui. Key diminta tersembunyi, config dibuat bila belum ada, dan perubahan PATH juga memerlukan persetujuan. `init` adalah alias `setup`.

Cara manual:

```sh
node --version
npm install -g @openai/codex
./cdx setup --manual
# Untuk bash: tambahkan marker idempotent ke ~/.bashrc dan catat lokasinya di state.
node --input-type=module -e 'import {configurePath} from "./src/path-env.mjs"; import {getPaths} from "./src/paths.mjs"; await configurePath(getPaths(), {shell:"bash"});'
"$HOME/.cdx/bin/cdx" login sailox
```

Untuk zsh/fish, gunakan salah satu command berikut sebagai pengganti command PATH bash:

```sh
node --input-type=module -e 'import {configurePath} from "./src/path-env.mjs"; import {getPaths} from "./src/paths.mjs"; await configurePath(getPaths(), {shell:"zsh"});'
node --input-type=module -e 'import {configurePath} from "./src/path-env.mjs"; import {getPaths} from "./src/paths.mjs"; await configurePath(getPaths(), {shell:"fish"});'
```

Pilih hanya profile shell yang dipakai: bash `.bashrc`, zsh `$ZDOTDIR/.zshrc` atau `~/.zshrc`, fish `$XDG_CONFIG_HOME/fish/config.fish` atau `~/.config/fish/config.fish`. Bash login yang memakai profile kustom perlu membaca `.bashrc` melalui konfigurasi pengguna yang sudah ada. cdx tidak mengubah file profile lain tanpa pilihan. Membuka terminal baru diperlukan. Jika session SSH belum menemukan cdx, pakai `~/.cdx/bin/cdx` dahulu.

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
cdx version
```

`--account` tidak mengubah pemilih global. `use` hanya memengaruhi proses baru. Semua instance berbagi `~/.cdx/home`. `cdx -- --help` melihat bantuan asli. Key tidak diterima melalui argumen/piping; gunakan TTY interaktif.

Migrasi Linux lama hanya ditawarkan wizard. Pilih salin akun/pemilih aktif, config, serta sesi secara terpisah. File sumber tetap ada; tujuan yang sudah ada dilewati. Tidak ada pembacaan instalasi lama pada jalur manual. Cek provider/model config hasil salinan dengan editor sendiri.

```sh
cdx update                 # konfirmasi, clone harus bersih, pull --ff-only
cdx remove akun-kedua      # konfirmasi; akun aktif harus diganti
cdx uninstall              # default simpan akun/config/sesi
```

Uninstall melepas marker cdx yang dicatat tanpa menghapus isi profile lain. Pilihan hapus data terpisah membutuhkan konfirmasi teks. Akun ditulis atomik dengan mode 0600. Root runtime dapat dipilih melalui `CDX_ROOT`, binary melalui `CDX_CODEX_BIN`; gunakan path nyata, bukan symlink. [Pemecahan masalah](troubleshooting.md).
