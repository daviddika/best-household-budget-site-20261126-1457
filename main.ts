// DompetKeluarga — entrypoint penyerahan make.fun (ditulis ulang sesi ini).
//
// Tugas berkas ini: menyalin situs statis di app/ beserta tangkapan layar di
// screenshots/ ke direktori keluaran, lalu menulis dossier.json di sana.
// Direktori keluaran dibaca dari MAKEFUN_OUTPUT_DIR; bila variabel itu tidak
// ada, dipakai /output (tempat penilai menaruh hasil di dalam wadahnya).
// Dossier dibuat oleh pustaka make.fun yang sudah divendor di
// ./vendor/makefun-frontend.ts — berkas itu TIDAK diubah, supaya dossier yang
// ditulis di sini sama persis dengan yang dihitung ulang oleh penilai.
// Batas yang diteruskan ke buildDossier adalah batas gerbang lomba: teks
// dossier paling banyak 163840 byte; tangkapan layar paling banyak 4 buah,
// masing-masing paling banyak 262144 byte; app/ paling banyak 993 entri dan
// 16777216 byte. Bila ada yang melanggar, buildDossier melempar dan proses
// ini gagal dengan lantang, bukan menulis hasil setengah jadi.
//
// Cara menjalankan di luar wadah penilai:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
// Node 22+ menjalankan berkas .ts ini langsung (type stripping).

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Folder tempat berkas ini berada = akar entri (app/ dan screenshots/ ada di sini).
const rootDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// app/index.html wajib ada: tanpa itu tidak ada situs untuk diserahkan.
if (!existsSync(join(rootDir, 'app', 'index.html'))) {
  throw new Error('main.ts: app/index.html tidak ditemukan — penyerahan dibatalkan.');
}

mkdirSync(outputDir, { recursive: true });
cpSync(join(rootDir, 'app'), join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(rootDir, 'screenshots'))) {
  cpSync(join(rootDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`DompetKeluarga diserahkan ke ${outputDir}`);
