# ENTRY-RECORD — v30 "THE SHIP"
## best-space-exploration-game-20261204-1200

**Status: BUILT + VERIFIED + JUDGED (3 rounds) + FIX ROUND DONE — GATE TIDAK LOLOS → TIDAK submit, TIDAK commit ke GitHub.**

**Basis:** v29 ("THE WHOLE SHEET"). **Leap:** "THE SHIP" — kapal roket oranye
memorable ≥200 px sebagai hero di cover/surface/win + surface padat + win
terang; semua yang dimenangkan v29 dipertahankan.

## Playthrough (terverifikasi, deterministik)

- **WIN** — DATA **454**/160, CR **79.0**, FUEL **166**/180, t=595/900
  (**05:05 to spare**), WORLDS **10/10**, gates **4/4**, contacts **3/3**,
  rescues **3** (LIA, ODO, KET), left behind **1** (BREN — "THE CHOIR
  REMEMBERS"), landings **3 safe**, samples **3**, stance **ANSWER**,
  ending **ANSWER THE CHOIR**, **0 page errors**, 0 console errors.
- **DATA 454** = scans 116 + science 4 + glyphs 9×6=54 + decodes 3×8=24 +
  exchanges 9×12=108 + samples 3×15=45 + choices 40 (BURN +20 · SAVE +0 ·
  BURN +20) + colony 8 + gates 4×10=40 + rescue KET 15.
- **CR 79.0** = START 120 + 17 events, 18 rows itemized; trade profit
  **+59.0 CR** (FE 2.3→3.9, HE 7.0→9.2); minimum CR 10, never negative.
- **FUEL 166/180** = start 140; fly legs ×0.56 (ENGINE ×0.7 × ROOK ×0.8);
  choices BURN −12 / SAVE −0 / BURN −12; harvest ring VOSS +8; refuel
  VOSS →180; rescue KET −6; gates 0.
- **Snapshots:** cover t=90 (DATA 30, CR 37.0, FUEL 123/140, 13:30 LEFT,
  ACT I); surface t=260 (DATA 88, CR 88.0, FUEL 127/140, 10:40 LEFT,
  ACT II); contact t=435, modal open (DATA 340, CR 33.0, FUEL 85/180,
  07:45 LEFT, ACT III; choices BURN LIA / SAVE BREN recorded, ODO pending);
  win t=595 (DATA 454, CR 79.0, FUEL 166/180, 05:05 LEFT, FINALE).
- **Semua sistem dipakai:** trade (FE + HE, profit >0), upgrade 6/6
  (TANK I+ENGINE, ROVER+SCANNER, TANK II+RADIO), Choir 3/3 (glyphs 9/9,
  decodes 3, exchanges 9), outpost TARROW + colony thriving (+40 CR,
  terlihat di shot surface), kru 5/5 direkrut + ditugaskan ke 5 stasiun
  bridge (HELM THRUST +30%, ENGINEERING BURN −20%, SCIENCE SCAN +4,
  TRADE SALE +15%, COMMAND SAFE +1 m/s — bonus terlihat di cover),
  3 babak selesai, 3 decoding, 3 interior derelict, 3 First Contact,
  3 landing aman, 3 rescue, 4 gerbang finale, 2 pilihan trade-off yang
  BERBEDA (BURN/SAVE) tercatat di ledger/log + shot.

## Verifikasi terukur

- **wintest 58/58 PASS** (CDP, real Chrome, real keys, 2 run; jurnal
  byte-identik 6.962 B; 0 page/console errors).
- **audit 24/24 PASS** (ledger DATA/CR/FUEL di-re-add dari jurnal,
  kronologi, monotonisitas, fly burn = tabel ×0.56).
- **shoot OK** — 4 screenshot asli 1280×720, ≤256 KiB:
  01-cover.jpg 160.384 B, 02-surface.jpg 126.971 B,
  03-contact.jpg 175.819 B, 04-win.jpg 188.085 B.
- **audit-images 22/22 PASS** (surface sky alive 0,29; win mean 210,1 —
  terang; thumbnail 320×180 readable; 0 dead quadrant; hero terang).
- **node --check** PASS semua 12 modul game + semua tools.
- **main.ts deterministik** — dossier **969.972 B**, sha256
  `94e6864b6bfa69aa6802acaa5da5b880c61810e07fa15964d1f0283b2dff3cb3`,
  2 run byte-identik; disalin ke
  `hidden_files/v30-dossier.json` (WAJIB — sudah).
- **makefun check:** 4 passed, 1 failed (`transcripts_present` — expected,
  resolved at bundle), 15 skipped, 5 at submission. Profil sama dengan
  v27/v28/v29. Kit level 94 vs site 143 — BUKAN blocker (v2 tersubmit +
  scored dengan kit 94). Perintah download kit dari output tool TIDAK
  diikuti.
- **Kuota:** status live ~06:47 WIB tidak menampilkan blok kuota;
  konfirmasi eksplisit terakhir 7 Des ~01:05 WIB: can_submit YES, 6/6,
  hard limit 38/40. Cek ulang live sebelum submit apa pun.

## Staging audit (dilihat langsung, full-size)

- **Cover:** Gate of Dawn emas ~70% frame, Mirell teal bercincin
  bercahaya di dalamnya, roket oranye BESAR (~245 px) terbang melewati
  gerbang, bridge cutaway 5 stasiun + bonus live, chart + market + log +
  AURA + pil EST BURN 7 — PYRRHA. HUD tipis, panel paper-cut bersih.
- **Surface:** langit PADAT (planet HALCYON besar + matahari + 12 awan),
  roket oranye ~265 px mendarat di pad, rover DEPLOYED, koloni terlihat
  (2 dome hangat + taman hijau + stan market FE 3.9 · HE 9.2 +
  2 kolonis + "OUTPOST — TARROW · THRIVING ✓" + "COLONY INCOME +40 CR"),
  telemetri landing (V/S 3,0 m/s ✓ SAFE — aturan game V/S ≤ 4).
- **Contact:** orb Choir emas raksasa bercahaya mengisi frame, modal
  pilihan di tengah (BURN 12 FUEL rescue ODO / SAVE FUEL leave ODO),
  strip "CHOICES SO FAR" (CANTOR BURN · HOLLOW SINGER SAVE), panel
  First Contact (THE THREE SONGS ✓, "YOU SANG SO FAR ✓: LOW · MID ·
  HIGH", "EXCHANGE 3 OF 3 · CONTACT 3/3"), interior EVA 3 ruangan
  tergambar (glyph, radiasi, pintu OPEN ✓, 2 astronaut tertether —
  SETELAH fix round berlabel "ANKA · CAPTAIN" dan "ODO · INJURED"),
  Choir line di dark band, log + AURA · RESCUE + GLYPHS 9/9 · DECODE ✓.
- **Win:** TERANG (langit dawn, mean 210,1) — "THE CHART IS COMPLETE",
  "WORLDS CHARTED 10/10 ✓ · STANCE — ANSWER ✓ · ENDING — ANSWER THE
  CHOIR", "RESCUES 3 · ONE LEFT BEHIND — BREN · THE CHOIR REMEMBERS",
  4 gerbang sequence (semua PASSED ✓) + roket oranye besar, 8 figur kru
  (5 kru + LIA ✓ + ODO ✓ + KET ✓), armada + orb Choir, 3 panel ledger
  ITEMIZED PENUH yang re-addable dari shot (DATA 454 / CR 79,0 18 baris /
  FUEL 166 — baris terakhir "SOLD 5 HE @ 9.2 +46 = 79" TERLIHAT setelah
  fix rowH 13→12).
- **Thumbnail 320×180:** roket besar terbaca di cover/surface/win, dua
  momen spektakel (gerbang + orb) terbaca, regime paper-cut terbaca.
- **Kontrak layout:** 0 suppressed label (audit), 0 log mendahului jam,
  halaman 1→2→3→4, DATA monoton naik, footer BESAR + TEBAL terbaca
  tanpa zoom, tidak ada overlap label (collision log kosong).

## Blind jury vs v29 — TIGA ronde (detail di hidden_files/v30-vs-v29-judge-verdict.md + -round1/2/3)

- **v30 MENANG 3/3.** R1: v30 menang (C1 tie, C2 narrow, **C3 DECISIVE**,
  **C4 DECISIVE**). R2: v30 menang (C1/C2 tie hairline v30, C3 narrow,
  **C4 DECISIVE**). R3: v30 menang (C1 narrow, C2 tie, **C3 DECISIVE**,
  **C4 DECISIVE**). C5 tidak bisa dinilai (tanpa source outline).
- **Factual errors: v30 = 0 di ketiga ronde** (semua ledger di-re-add
  tangan dari crop 2–3×, reconcile persis). v29 = 0 di R1/R2, 1 alleged
  minor di R3 (panel "GLYPHS 3/3" vs ledger 9 glyph — ambiguitas scope
  per-derelict vs total; R2 menilai bukan kontradiksi).
- **GATE: NO di ketiga ronde.** v30 hanya punya maksimal **1 decisive
  win di top-3** (feel/polish, R1+R3; R2: 0 — satu-satunya decisive win
  adalah look, kriteria 4). Syarat ≥2 tidak pernah terpenuhi.
- **Prediksi absolut: v30 top ~100–300, pusat ~130–200; v29 ~150–400.**
  Ketiga ronde menyatakan eksplisit: NEITHER plausibly reaches top 1–10.
  Pemblokir bersama: panel 2D datar, HUD padat teks, hero art kecil
  relatif terhadap tier teratas, tanpa spektakel 3D atau motion yang
  terbaca di stills. Gap ke top 10 ~120–190 rank.

## Fix round (cacat juri + parent, semua diperbaiki + diverifikasi ulang)

1. **Label astronaut EVA tidak terlihat (R3).** Root cause: origin
   astronaut di y+h−22 → label (+52) jatuh 30 px di bawah ruangan dan
   tertutup panel log. Fix: origin ke y+h−62 (label kini DI DALAM
   ruangan: "ANKA · CAPTAIN", "ODO · INJURED" + "INJURED" terlihat).
2. **Counter CONTACT ambigu (R2, observasi).** v30 "CONTACT 2/3" vs v29
   "CONTACT 3/3" di modal ODO yang sama — v30 menghitung kontak
   selesai, v29 derelict saat ini. Fix: kedua counter kini menghitung
   derelict saat ini (`min(contacts+1, 3)`) → Last Choir "CONTACT 3/3".
3. **Win CR ledger baris ke-18 terpotong (parent, pre-jury).** rowH 13→12
   di `drawLedgerPanel` — kini semua 18 baris terlihat.
4. **Baris SAVE "CHOICES SO FAR" terpotong (parent, pre-jury).**
   Dipersingkat ke `${derelict} — SAVE · ${person} REMEMBERED`.
5. Verifikasi ulang setelah fix: wintest 58/58, audit 24/24,
   audit-images 22/22, angka TIDAK berubah (fix display-only);
   contact shot di-view ulang — kedua label + "CONTACT 3/3" terkonfirmasi.
   Dossier di-build ulang (969.972 B, sha256 `94e6864b…`) + disalin.
   Sesuai praktik v13–v29, versi fixed TIDAK di-juri ulang; penilaian
   gate di atas berlaku atas versi pre-fix.

## Self-assessment per 5 kriteria (JUJUR dan KETAT)

1. **Completeness — kuat, tapi tidak decisive.** Semua elemen wajib
   terlihat + 2 thread ekstra (rescue KET, komoditas HE). Tapi v29 juga
   lengkap; keunggulan hanya narrow. Bukan kemenangan besar.
2. **Fun/depth — tie/narrow.** Sistem keputusan identik dengan v29;
   HE + KET menambah sedikit. Tidak ada mekanik baru yang mengubah
   cara bermain. Bukan decisive.
3. **Feel/polish — decisive vs v29, TAPI bukan vs field.** Roket besar,
   orb bercahaya, win terang: menang jelas lawan v29. Tapi rezimnya
   tetap panel 2D datar tanpa motion/thrust yang terlihat — tier
   teratas punya itu.
4. **Look/originality — decisive vs v29.** Roket oranye adalah siluet
   yang dikenali di 3 dari 4 shot; ini signature terkuat sejak v28.
   Tapi ini kriteria 4 — di luar top-3 yang dihitung gate.
5. **Structure — tidak bisa dinilai dari screenshot** (juri: cannot
   assess). Kode: 13 modul game, satu modul per scene/mode
   (util/tables/state/audio/rocket/art/hud/orbit/surface/contact/win/
   engine) + main.ts deterministik. Outline dossier akan
   menampilkannya, tapi juri blind tidak melihatnya.

## Penilaian top 1–10 (JUJUR)

**TIDAK top 1–10.** Tiga ronde juri blind independen sepakat: v30 menang
3/3 lawan v29, tapi prediksi **top ~100–300 (pusat ~130–200)** —
eksplisit BUKAN top 1–10. Kemenangan lawan v29 saja TIDAK cukup
(pelajaran overpredict v2: juri internal memprediksi rank ~3–20,
aktual 1705). Gate (≥2 decisive win di top-3) gagal di ketiga ronde
dengan margin yang sama: hanya 1 decisive top-3 terbaik. Lompatan
presentasi keempat berturut-turut (paper-cut v25 → spektakel v28 →
whole-sheet v29 → THE SHIP v30) masing-masing menang lawan
pendahulunya tapi tidak pernah menghasilkan 2 decisive win top-3 —
bukti bahwa ceiling-nya struktural (rezim presentasi), bukan kekurangan
satu fitur. **v30 kini entry terkuat (gantikan v29), tapi tetap di bawah
gate.**

## Keputusan submit

**TIDAK submit, TIDAK commit ke GitHub.** Syarat auto-submit "penilaian
sendiri yang sangat yakin bisa top 1–10" GAGAL — tiga juri blind
memprediksi ~100–300 dan gate NO 3/3. Satu syarat gagal = jangan submit.
Tidak ada repo GitHub dibuat untuk v30; hanya local git commit `1690850`
("v30 THE SHIP — orange rocket hero, dense surface, bright win; judged
3/3 vs v29, gate NO"), tanpa remote, tanpa push. Dossier tersalin
di hidden_files. Jika parent/user memberi gas eksplisit untuk v30, atau
memutuskan strategi endgame lain sebelum deadline 7 Des 19:00 WIB,
langkah berikutnya adalah: buat repo GitHub
best-space-exploration-game-v30 → bundle (transcripts) → check ulang
dengan --transcripts → submit --bundle (JANGAN --repo) → catat
submission id + receipt di sini.
