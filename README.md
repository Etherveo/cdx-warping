# cdx 0.1.0

**Draf README untuk dinilai dan diedit pemilik.**

`cdx` membuka Codex CLI dengan akun Xingchi pilihanmu. Key akun hanya dimasukkan ke environment proses Codex; config dan sesi memakai `~/.cdx/home`. Default template: model `gpt-6.1-sol`, reasoning effort `medium`. Node.js >=20 diperlukan; tidak ada dependency eksternal, build step, atau binary bawaan.

Implementasi dan tes lokal sudah berjalan di Linux. Windows/macOS masih perlu hasil CI dan pengujian mesin asli sebelum disebut terbukti live. Workflow CI disediakan untuk ketiga OS pada Node 20 dan 24; keberadaan workflow belum berarti workflow sudah dijalankan.

## Pasang dengan wizard

Pasang Node.js >=20 terlebih dahulu. Clone repo ini, masuk ke folder clone, kemudian jalankan:

```sh
# Linux atau macOS
./cdx setup
```

```powershell
# Windows, dari PowerShell
.\cdx.cmd setup
```

Wizard menawarkan pemasangan Codex via `npm install -g @openai/codex` jika binary belum ditemukan, menanyakan akun dan key tersembunyi, model/effort, serta izin menambahkan PATH. Semua konfirmasi default **tidak**. Setup tidak memasang Node. Jika config sudah ada, pilih mempertahankannya atau menggantinya secara eksplisit dengan cadangan. Buka terminal baru setelah setup.

## Mulai memakai

Ajarkan dan gunakan `history` untuk melihat atau melanjutkan sesi:

```sh
cdx history
cdx history --all
cdx history --last
cdx                         # sesi baru/interaktif
cdx login sailox            # key hanya lewat prompt tersembunyi
cdx login akun-kedua
cdx list
cdx use sailox
cdx current
cdx --effort high
cdx --account akun-kedua --effort=max
cdx exec "cek bug ini"
```

`history` adalah alias deterministik `codex resume`; picker dan filter mengikuti Codex yang terpasang. `cdx resume` tetap passthrough. Model/provider dapat menolak effort tertentu, termasuk `max`: cdx meneruskan nilainya tanpa mengganti diam-diam. Gunakan `medium` jika versi Codex atau model belum mendukungnya.

Dua terminal dapat memakai akun berbeda dengan `--account sailox` dan `--account akun-kedua`. Pilihan ini tidak mengubah akun aktif global. `CDX_ACCOUNT` juga dapat memilih akun per terminal; flag mengungguli environment. Semua instance tetap berbagi config dan sesi dalam home cdx yang sama.

Flag wrapper `--account` dan `--effort` hanya dibaca **di depan** argumen Codex, dalam urutan bebas, dengan bentuk `--flag nilai` atau `--flag=nilai`. Setelah command pertama, argumen menjadi milik Codex. Pemisah `--` menonaktifkan pengenalan command/flag wrapper untuk sisa argumen:

```sh
cdx --effort high --account=sailox history --last
cdx -- --help               # bantuan Codex asli
cdx --version               # versi Codex asli, juga sebelum setup
cdx version                 # wrapper + Codex + platform + runtime
cdx --help                  # bantuan singkat wrapper
```

## Pemasangan manual dengan command persis

Jalankan semua command di folder clone. `setup --manual` hanya menyalin app/launcher, membuat runtime/state, dan membuat config bila belum ada. Mode ini tidak memasang Codex, tidak membaca instalasi lama, tidak meminta key, dan tidak mengubah PATH. Setelah itu tambahkan PATH dengan command eksplisit di bawah (idempotent), lalu login melalui terminal interaktif.

Linux, bash (untuk zsh/fish ganti `shell:"bash"` menjadi `shell:"zsh"` atau `shell:"fish"`):

```sh
node --version
npm install -g @openai/codex
./cdx setup --manual
node --input-type=module -e 'import {configurePath} from "./src/path-env.mjs"; import {getPaths} from "./src/paths.mjs"; await configurePath(getPaths(), {shell:"bash"});'
"$HOME/.cdx/bin/cdx" login sailox
# Buka terminal baru, kemudian:
cdx doctor
cdx history
```

macOS, zsh (default terminal Mac):

```sh
node --version
npm install -g @openai/codex
./cdx setup --manual
node --input-type=module -e 'import {configurePath} from "./src/path-env.mjs"; import {getPaths} from "./src/paths.mjs"; await configurePath(getPaths(), {shell:"zsh"});'
"$HOME/.cdx/bin/cdx" login sailox
# Buka terminal baru, kemudian:
cdx doctor
cdx history
```

Windows, PowerShell (User PATH saja, tanpa admin):

```powershell
node --version
npm install -g @openai/codex
.\cdx.cmd setup --manual
$cdxBin = Join-Path $env:USERPROFILE '.cdx\bin'
$userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
$parts = @($userPath -split ';' | Where-Object { $_ -and $_.Trim('"').TrimEnd('\') -ine $cdxBin.TrimEnd('\') })
[Environment]::SetEnvironmentVariable('Path', (($parts + $cdxBin) -join ';'), 'User')
& "$env:USERPROFILE\.cdx\bin\cdx.cmd" login sailox
# Buka terminal baru, kemudian:
cdx doctor
cdx history
```

Command npm di jalur manual memang tindakan pemasangan yang dipilih pengguna. Jika Codex sudah ada, lewati command npm. Login menanyakan apakah akun langsung dijadikan aktif; akun pertama otomatis aktif. Jangan menulis key sebagai argumen, environment di command contoh, atau ke repo.

Profile PATH memakai marker khusus root cdx: bash Linux `.bashrc`, bash macOS `.bash_profile`, zsh `${ZDOTDIR:-$HOME}/.zshrc`, fish `${XDG_CONFIG_HOME:-$HOME/.config}/fish/config.fish`. Marker ditambah sekali dan tidak menduplikasi entri PATH saat profile dibaca lagi. Shell lain perlu konfigurasi manual. Detail: [Linux](docs/manual-linux.md), [Windows](docs/manual-windows.md), [macOS](docs/manual-macos.md), [troubleshooting](docs/troubleshooting.md).

## Perawatan dan penyimpanan

| Command | Perilaku |
| --- | --- |
| `cdx init` | Alias wizard `setup` |
| `cdx doctor` | Checklist read-only dengan langkah perbaikan; exit 1 bila ada yang perlu diperiksa |
| `cdx config` | Lokasi runtime, config, akun, home, dan binary Codex; tidak membuka file akun |
| `cdx config --open` | Konfirmasi membuka config dengan aplikasi default OS; tidak mengeksekusi string `EDITOR` |
| `cdx update` | Setelah konfirmasi, pull `--ff-only` dari clone bersih yang dicatat saat setup; hanya salin app |
| `cdx remove nama` | Konfirmasi penghapusan akun; akun aktif perlu pengganti yang terdaftar |
| `cdx uninstall` | Konfirmasi melepas app/bin/PATH; data dipertahankan secara default |

Uninstall menanyakan penghapusan data secara terpisah, lalu membutuhkan teks `HAPUS DATA`. Menolak pertanyaan data berarti hanya app/bin/PATH dilepas. State disimpan bersama data agar lokasi clone dan profile masih diketahui. Codex asli tetap dikelola terpisah melalui npm. Jika Windows mengunci app/bin, tutup proses cdx lain dan ikuti pesan penghapusan folder; tidak ada tugas hapus tertunda tersembunyi.

```text
~/.cdx/                      # Windows: %USERPROFILE%\.cdx
  app/                       # src, templates, package.json saja
  bin/                       # cdx pada POSIX; cdx.cmd + cdx.ps1 pada Windows
  home/                      # CODEX_HOME, config.toml, sesi Codex
  accounts/<nama>.env         # key, 0600 POSIX; ACL Windows best-effort
  active-account
  state.json                 # versi, platform, clone sumber, metadata PATH
```

Setup Windows dapat mengadopsi `.cdx` lama di tempat. Setup Linux menawarkan penyalinan akun/pemilih aktif dari `~/.config/codex`, config dari `~/.codex/config.toml`, dan sesi opsional dari `~/.codex/sessions`. Semua memerlukan pilihan pengguna; tujuan yang sudah ada dilewati dan sumber tidak dihapus. Config lama yang diadopsi tetap perlu dicek kesesuaiannya dengan Xingchi.

`CDX_CODEX_BIN` dapat menunjuk **path absolut binary asli** bila PATH perlu override. `CDX_ROOT` dapat menunjuk folder runtime khusus lain; jangan menunjuk home atau root filesystem. Launcher hasil copy mencari app relatif di `../app`, sehingga salin launcher dan app sebagai satu struktur. Symlink pada path tulis ditolak; gunakan path direktori nyata. Path nvm tidak di-hardcode.

Windows mengutamakan `codex.exe`, lalu `.cmd`, lalu `.bat` pada setiap direktori PATH. Batch melewati `cmd.exe` dengan quoting untuk spasi, kutip, dan metacharacter umum. `%`, `!`, newline, dan NUL sengaja ditolak pada argumen batch; gunakan binary `.exe` untuk kebutuhan itu. Launcher `.cmd` sendiri juga mengikuti aturan parsing CMD; gunakan PowerShell modern atau core Node langsung jika sintaks terminal mengubah kutip sebelum cdx menerimanya. Dukungan sinyal Windows mengikuti kemampuan Node/Windows; jaminan sinyal POSIX diuji di Linux/macOS.

## Pengembangan lokal

```sh
node --test
```

Tes memakai home/root sementara, key sintetis, Codex palsu, serta Git lokal sementara untuk update tanpa jaringan. Tidak ada tes yang membaca akun, config, atau sesi live. Workflow CI mencakup `windows-latest`, `ubuntu-latest`, dan `macos-latest`. `.task-local/` adalah bahan pemeriksaan lokal yang diabaikan Git dan tidak disalin sebagai app. LICENSE tetap berlaku.
