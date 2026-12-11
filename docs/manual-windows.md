# Manual Windows

Windows memakai Node.js >=20 dan core yang sama dengan Linux/macOS. `cdx.cmd` dapat dipanggil dari CMD atau PowerShell. `cdx.ps1` adalah alternatif langsung PowerShell, tunduk pada execution policy lokal. Implementasi ini belum diuji live pada mesin Windows oleh pengerjaan Linux ini; tes integrasi launcher/batch tersedia di CI Windows.

Dari root clone di PowerShell:

```powershell
node --version
.\cdx.cmd setup
```

Jika Node tidak ditemukan, pasang Node terlebih dahulu lalu buka terminal baru. Wizard menawarkan `npm install -g @openai/codex` hanya setelah konfirmasi. Runtime default `%USERPROFILE%\.cdx`, User PATH tanpa admin, akun melalui input tersembunyi. Instalasi `.cdx` lama dapat diadopsi setelah konfirmasi; akun/config/sesi tetap di tempatnya. App dan launcher diperbarui. Config existing hanya diganti bila dipilih secara eksplisit, dengan cadangan.

Cara manual, dari root clone:

```powershell
node --version
npm install -g @openai/codex
.\cdx.cmd setup --manual
$cdxBin = Join-Path $env:USERPROFILE '.cdx\bin'
$userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
$parts = @($userPath -split ';' | Where-Object { $_ -and $_.Trim('"').TrimEnd('\') -ine $cdxBin.TrimEnd('\') })
[Environment]::SetEnvironmentVariable('Path', (($parts + $cdxBin) -join ';'), 'User')
& "$env:USERPROFILE\.cdx\bin\cdx.cmd" login sailox
```

Command PATH membuang duplikat folder cdx secara case-insensitive lalu menambah satu entri. Tidak mengubah Machine PATH. Mode manual hanya membuat app/bin/home/accounts, state, dan config baru bila belum ada; tidak memigrasikan data atau memasang Codex. Jika Codex sudah terpasang, lewati command npm.

Buka terminal baru:

```powershell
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

Jika PowerShell memilih `.ps1` yang terhalang execution policy, ketik `cdx.cmd` secara eksplisit. Tidak perlu menurunkan execution policy global. Saat memanggil path dengan spasi dari PowerShell, gunakan operator `&`, misalnya `& 'C:\folder clone\cdx.cmd' history`.

Codex dicari pada PATH (per direktori: `.exe`, `.cmd`, `.bat`). `CDX_CODEX_BIN` dapat menunjuk path absolut binary asli. Core `.cmd/.bat` dijalankan dengan quoting CMD, bukan `shell: true` pada string input pengguna. Argumen spasi/kutip/metacharacter umum diuji. Batch menolak `%`, `!`, newline, NUL; path batch juga menolak karakter ekspansi/kontrol yang berbahaya. Untuk argumen itu gunakan executable Codex asli melalui override. Sintaks CMD/PowerShell dapat mengubah input sebelum sampai ke Node; pada Windows PowerShell 5.1 kutip literal paling rumit memiliki keterbatasan native argument passing. PowerShell modern/core Node langsung membantu menghindari lapis launcher; core masih memerlukan aturan batch jika binary Codex adalah shim `.cmd`.

Akun disimpan atomik. cdx mencoba membatasi ACL folder accounts/file menggunakan SID pengguna saat ini dan `icacls`, tanpa admin. Jika gagal, tampilkan petunjuk umum dan periksa Properties > Security secara manual. `doctor` memeriksa file biasa tetapi tidak membuktikan ACL efektif. Tidak ada key di log/daftar, bahkan sebagian. Windows tidak menyediakan semantik sinyal POSIX penuh; forwarding mengikuti kemampuan Node/Windows.

```powershell
cdx update
cdx remove akun-kedua
cdx uninstall
```

Update menolak clone hilang/kotor, meminta konfirmasi, menjalankan pull `--ff-only`, lalu mengganti app saja. Config/akun/sesi/launcher tetap ada. Uninstall default hanya app/bin/User PATH; pilihan data memerlukan konfirmasi kedua dan teks `HAPUS DATA`.

Node biasanya tidak mengunci source JS setelah dibaca. Jika proses lain/antivirus mengunci app/bin, uninstall berhenti dengan petunjuk untuk menutup proses lain dan menghapus hanya folder app/bin di runtime tersebut. Tidak menjadwalkan tugas hapus, tidak menjalankan background script, dan tidak menyentuh instalasi Codex global. Untuk melepas entri User PATH secara manual:

```powershell
$cdxBin = Join-Path $env:USERPROFILE '.cdx\bin'
$userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
$parts = @($userPath -split ';' | Where-Object { $_ -and $_.Trim('"').TrimEnd('\') -ine $cdxBin.TrimEnd('\') })
[Environment]::SetEnvironmentVariable('Path', ($parts -join ';'), 'User')
```

[README](../README.md) dan [troubleshooting](troubleshooting.md).
