# 📖 BUKU PANDUAN PENGGUNA (USER MANUAL)

## Interactive 3D Beam Deflection & Structural Design Simulator (IBDS)

### Platform Rekayasa Struktur 3D/2D Interaktif & Optimasi Desain Penampang SNI

---

> **Mata Kuliah:** Aplikasi Komputer Teknik Sipil  
> **Aplikasi:** Interactive 3D Beam Deflection & Structural Design Simulator (IBDS)  
> **Versi Aplikasi:** v0.7.0 — Rust WASM Engine v0.6.0 (Build 2026)  
> **Pengembang:** Rizqi Lasheva Purnama Putra (Erzy.sh)  
> **Akses Live Demo (Web / PWA):** [https://erzysh-ibds.vercel.app](https://erzysh-ibds.vercel.app)  
> **Keynote Deck (5 Slide):** [/presentation](https://erzysh-ibds.vercel.app/presentation)  
> **Penjelajah Rilis:** [/changelog](https://erzysh-ibds.vercel.app/changelog)  
> **Repositori Sumber (GitHub):** [https://github.com/Rilaptra/erzysh-IBDS](https://github.com/Rilaptra/erzysh-IBDS)

---

## DAFTAR ISI

1. [BAB 1: GAMBARAN UMUM & INFORMASI APLIKASI](#bab-1-gambaran-umum--informasi-aplikasi)
   - 1.1 Deskripsi Produk
   - 1.2 Tujuan & Manfaat Praktis
   - 1.3 Pengguna Sasaran (Target Audience)
   - 1.4 Standar Rekayasa & Acuan Regulasi
   - 1.5 Spesifikasi Perangkat & Kebutuhan Sistem
2. [BAB 2: AKSES DAN CARA PENGGUNAAN APLIKASI](#bab-2-akses-dan-cara-penggunaan-aplikasi)
   - 2.1 Akses Langsung via Web Browser
   - 2.2 Instalasi Progressive Web App (PWA) di Desktop Windows/macOS
   - 2.3 Instalasi Progressive Web App (PWA) di Smartphone Android
3. [BAB 3: PENGENALAN RUANG KERJA & ANTARMUKA PENGGUNA](#bab-3-pengenalan-ruang-kerja--antarmuka-pengguna)
   - 3.1 Panggung Kanvas 3D WebGL (Erzysh Dark Void `#0A0A0A`)
   - 3.2 Palang Navigasi Cepat (Quick Dock Bar)
   - 3.3 Sistem Jendela Mengambang (Floating Windows)
   - 3.4 Pengalih Sumbu Koordinat Dinamis (Z-Up vs Y-Up)
   - 3.5 HUD Defleksi & Colorbar Kontur Gaya Dalam
   - 3.6 Toolbar Kamera, Tombol Tutorial & Badge Pengunjung
4. [BAB 4: PANDUAN PENGOPERASIAN LANGKAH DEMI LANGKAH](#bab-4-panduan-pengoperasian-langkah-demi-langkah)
   - 4.1 Langkah 1: Memilih Material & Mode Pembebanan
   - 4.2 Langkah 2: Mengatur Bentang & 5 Kategori Tumpuan
   - 4.3 Langkah 3: Menginput Beban Balok (Mode A vs Mode B)
   - 4.4 Langkah 4: Membaca & Menavigasi Diagram Gaya Dalam 2D (SFD, BMD, NFD, TFD)
   - 4.5 Langkah 5: Optimasi Penampang Beton Bertulang (SNI 2847:2019)
   - 4.6 Langkah 6: Optimasi Penampang Profil Baja IWF & BOX (SNI 1729:2020)
   - 4.7 Langkah 7: Ekspor Hasil Desain ke Software CAD, BIM, & CAE Industri
   - 4.8 Tutorial Interaktif "IBDS Engineer Quest" (9 Misi) & Halaman Pendukung
5. [BAB 5: PANDUAN FITUR KONTROL MULTIMODAL & ASISTEN AI](#bab-5-panduan-fitur-kontrol-multimodal--asisten-ai)
   - 5.1 Kontrol Gerakan Tangan Tanpa Sentuh (MediaPipe Hand Tracking)
   - 5.2 Kontrol Perintah Suara (Voice Commands) & Daftar Perintah
   - 5.3 Asisten AI Konsultan Rekayasa Struktur
   - 5.4 Konfigurasi Kunci API Google Gemini & Sistem Failover Cadangan (Backup Keys)
6. [BAB 6: PEMELIHARAAN SISTEM, TROUBLESHOOTING & FAQ](#bab-6-pemeliharaan-sistem-troubleshooting--faq)
   - 6.1 Kendala Akselerasi Hardware WebGL
   - 6.2 Kendala Izin Kamera & Pelacakan Tangan
   - 6.3 Kendala Pengenalan Suara (Microphone)
   - 6.4 Kendala Pembacaan File Ekspor di Software Eksternal
7. [BAB 7: GLOSARIUM ISTILAH & NOTASI STANDAR TEKNIK SIPIL](#bab-7-glosarium-istilah--notasi-standar-teknik-sipil)

---

# BAB 1: GAMBARAN UMUM & INFORMASI APLIKASI

### 1.1 Deskripsi Produk

**Interactive 3D Beam Deflection & Structural Design Simulator (IBDS)** adalah platform rekayasa struktur generasi baru berbasis Web dan Progressive Web App (PWA). Aplikasi ini dirancang untuk menyelesaikan dua tantangan utama dalam rekayasa struktur:

1. **Analisis Mekanika Struktur:** Menyelesaikan lendutan elastis balok prismatik dan diagram gaya dalam (SFD, BMD, NFD, TFD) secara _real-time_ (60–120 FPS) menggunakan komputasi intensif **Rust WebAssembly (`wasm32-unknown-unknown`)** dengan metode kompatibilitas Mohr dan fungsi singularitas Macaulay.
2. **Optimasi Desain Penampang:** Mengotomatiskan pemilihan dimensi serta penulangan beton bertulang berdasarkan **SNI 2847:2019** serta seleksi profil baja struktural IWF/BOX berdasarkan **SNI 1729:2020** untuk mencapai rasio efisiensi kapasitas optimum ($0{,}90 \le \text{DCR} \le 1{,}00$).

### 1.2 Tujuan & Manfaat Praktis

- **Mengeliminasi Human Error:** Menggantikan perhitungan manual yang memakan waktu dan rentan salah hitung pada kombinasi pembebanan statis tertentu dan statis tak tentu.
- **Visualisasi Intuitif 3D:** Memperlihatkan deformasi fisik balok tanpa distorsi penampang secara nyata di ruang 3D, lengkap dengan kontur warna tegangan bergaya software industri seperti SAP2000.
- **Interoperabilitas Lengkap:** Memungkinkan hasil rancangan langsung diekspor ke berbagai software standar industri (AutoCAD, SAP2000, Revit, SolidWorks, IDEA StatiCa) tanpa perlu menggambar ulang dari awal.

### 1.3 Pengguna Sasaran (Target Audience)

1. **Mahasiswa Teknik Sipil:** Sebagai media pembelajaran interaktif mekanika bahan, analisis struktur, perancangan struktur beton, dan perancangan struktur baja.
2. **Dosen & Praktisi Akademik:** Alat bantu visualisasi di ruang kuliah untuk mendemonstrasikan perilaku lendutan balok dan batas keruntuhan penampang secara langsung.
3. **Insinyur Perencana Struktur (Structural Engineer):** Alat bantu verifikasi awal (_preliminary design tool_) untuk menentukan dimensi penampang yang paling hemat dan aman sebelum dimodelkan secara kompleks.

### 1.4 Standar Rekayasa & Acuan Regulasi

Aplikasi ini beroperasi dengan mengacu secara ketat pada regulasi teknis resmi di Indonesia:

- **SNI 2847:2019:** Persyaratan Beton Struktural untuk Bangunan Gedung (Blok Tegangan Ekuivalen Whitney, kontrol regangan tarik netto $\epsilon_t \ge 0{,}005$, dan perancangan sengkang geser).
- **SNI 1729:2020:** Spesifikasi untuk Bangunan Gedung Baja Struktural (Klasifikasi kelangsingan penampang Tabel B4.1b, Tekuk Torsi Lateral / LTB Bab F, dan interaksi beban lentur-aksial-torsi Bab H).
- **JIS G 3192 / JIS G 3466:** Standar dimensi profil baja struktural IWF (I-Beam Wide Flange) dan Hollow Structural Sections (HSS BOX).

### 1.5 Spesifikasi Perangkat & Kebutuhan Sistem

| Komponen              | Spesifikasi Minimum                                  | Spesifikasi Rekomendasi                                          |
| :-------------------- | :--------------------------------------------------- | :--------------------------------------------------------------- |
| **Sistem Operasi**    | Windows 10/11, macOS Catalina+, Android 10+, iOS 14+ | Windows 11 64-bit atau Android 13+                               |
| **Browser Web**       | Chrome 90+, Edge 90+, Safari 14+, Firefox 90+        | Google Chrome atau Microsoft Edge Versi Terbaru                  |
| **Akselerasi Grafis** | WebGL 2.0 didukung hardware                          | GPU terdedikasi / GPU terintegrasi modern (Iris Xe, Radeon, RTX) |
| **Perangkat Input**   | Keyboard & Mouse / Layar Sentuh                      | Mouse + Webcam 720p (Gestur) + Mikrofon (Suara)                  |
| **Koneksi Internet**  | Diperlukan saat pemuatan awal pertama kali           | Offline PWA (setelah terpasang sepenuhnya di cache)              |

---

# BAB 2: AKSES DAN CARA PENGGUNAAN APLIKASI

Aplikasi IBDS dirancang dengan arsitektur **Adaptive Progressive Web App (PWA)** sehingga dapat digunakan secara langsung melalui peramban web maupun diinstal sebagai aplikasi native mandiri di komputer desktop dan smartphone Android.

### 2.1 Akses Langsung via Web Browser

1. Buka peramban modern pilihan Anda (disarankan **Google Chrome** atau **Microsoft Edge**).
2. Ketikkan alamat resmi pada bilah alamat URL:  
   👉 **`https://erzysh-ibds.vercel.app`**
3. Tekan **Enter**. Aplikasi akan memuat runtime WebAssembly dalam 1–2 detik dan menampilkan layar kerja 3D bertema _Erzysh Dark Void_.

### 2.2 Instalasi Progressive Web App (PWA) di Desktop Windows/macOS

Memasang aplikasi sebagai PWA memberikan kenyamanan ruang kerja tanpa gangguan address bar browser (_full-screen app experience_):

1. Buka alamat `https://erzysh-ibds.vercel.app` di Google Chrome atau Microsoft Edge.
2. Perhatikan ikon **Instal Aplikasi** (ikon layar monitor dengan tanda panah ke bawah) yang muncul di sebelah kanan bilah URL.
3. Klik tombol **Instal** ketika jendela _pop-up_ muncul.
4. Pintasan aplikasi **IBDS 3D Beam Simulator** akan otomatis terpasang di Desktop dan Start Menu Windows Anda.
5. Aplikasi kini dapat dibuka secara langsung tanpa membuka tab browser terlebih dahulu.

### 2.3 Instalasi Progressive Web App (PWA) di Smartphone Android

Aplikasi IBDS menyediakan tampilan khusus mobile yang dioptimalkan untuk input sentuh cepat (Touch-First Direct Forces Mode):

1. Buka `https://erzysh-ibds.vercel.app` melalui **Chrome for Android**.
2. Ketuk ikon menu titik tiga (**⋮**) di pojok kanan atas browser.
3. Pilih opsi **Tambahkan ke Layar Utama** (_Add to Home Screen_) atau **Instal Aplikasi**.
4. Ikon aplikasi IBDS akan muncul di laci aplikasi ponsel Anda dan dapat diakses selayaknya aplikasi Android (.apk) mandiri.

---

# BAB 3: PENGENALAN RUANG KERJA & ANTARMUKA PENGGUNA

Antarmuka kerja IBDS mengadopsi estetika rekayasa modern bertema gelap (**Erzysh Dark Void `#0A0A0A`**) yang nyaman di mata untuk sesi kerja berdurasi panjang, dilengkapi grid ortogonal presisi dan aksen pendaran Cyan/Teal.

```
+---------------------------------------------------------------------------------------------+
| [Quick Dock Bar: 1.Material | 2.Beban | 3.Parameter | 4.Optimasi | 5.Diagram | 6.AI & Gestur]  |
|                                                                                             |
|  +-------------------------+      +---------------------------+     +--------------------+  |
|  | [1] Jendela Material    |      |    VIEWPORT 3D WEBGL      |     | [Colorbar Legend]  |  |
|  | - Beton SNI 2847        |      |    (Balok Terdeformasi    |     | 0.00 mm (Biru)     |  |
|  | - Baja SNI 1729         |      |     60-120 FPS Kontur)    |     | ...                |  |
|  +-------------------------+      +---------------------------+     | -14.20 mm (Merah)  |  |
|  +-------------------------+                                        +--------------------+  |
|  | [2] Jendela Beban Balok |                                                                |
|  | - Bentang L & Tumpuan   |      +---------------------------+                             |
|  | - Beban P & q           |      | 3D Axis Gizmo (Z-Up/Y-Up) |                             |
|  +-------------------------+      +---------------------------+                             |
|                                                                                             |
|  [HUD Defleksi: Delta_max = -14.20 mm (L/422)]                      [Status: 60 FPS | WASM] |
+---------------------------------------------------------------------------------------------+
```

### 3.1 Panggung Kanvas 3D WebGL (Erzysh Dark Void `#0A0A0A`)

Pusat layar menyajikan model balok 3D interaktif yang diekstrusi mengikuti garis lengkung elastis:

- **Navigasi Kamera 3D:**
  - **Putar Kamera (Orbit):** Klik dan seret tombol kiri mouse pada area kanvas kosong.
  - **Geser Kamera (Pan):** Klik dan seret tombol kanan mouse atau tombol tengah (scroll click).
  - **Perbesar/Perkecil (Zoom):** Gulirkan roda mouse (_mouse wheel_).
- **Gradasi Warna Kontur:** Gradasi warna pada permukaan balok mencerminkan intensitas lendutan lokal sesuai standar visualisasi finite element analysis (FEA).

### 3.2 Palang Navigasi Cepat (Quick Dock Bar)

Terletak di bagian atas layar (`z-index: 40`), palang ini selalu dapat diakses untuk membuka atau menutup 6 jendela kerja secara instan:

1. `1. Material & Mode Pembebanan`: Memilih Beton Bertulang / Baja Struktural & paradigma Mode A / Mode B (default terbuka).
2. `2. Beban & Tumpuan Balok (Mode A / B)`: Bentang, tumpuan, beban P/q, sudut kemiringan $\alpha$ & eksentrisitas $e$ (default terbuka).
3. `3. Parameter Desain SNI & Filter`: Mutu material, dimensi penampang, $L_b$, Custom BOX Parametrik, & batas lendutan L/n.
4. `4. Hasil Optimasi & Ekspor CAD/CAE`: Peringkat profil baja / kebutuhan tulangan beton & tombol Ekspor (default terbuka).
5. `5. Diagram Gaya Dalam (SFD / BMD / NFD)`: Kontrol 4 diagram (SFD, BMD, NFD, TFD) & 3 mode tata letak.
6. `6. Gestur Tangan & Asisten Rekayasa AI`: Hand tracking webcam, perintah suara, & chat AI Ucuy.

### 3.3 Sistem Jendela Mengambang (Floating Windows)

Setiap panel di dalam aplikasi dirancang sebagai jendela mengambang modular:

- **Menggeser (Drag):** Klik pada bilah judul jendela (_header_) dan seret ke posisi mana pun di layar.
- **Meminimalkan (Minimize):** Klik ikon strip (`–`) di kanan atas jendela untuk menyembunyikan isi panel.
- **Menutup (Close):** Klik ikon silang (`×`) untuk menutup jendela (bisa dibuka kembali lewat Quick Dock Bar).
- **Fokus Otomatis:** Mengetuk jendela apa pun akan otomatis membawanya ke lapisan paling depan (_auto-z-index_).

### 3.4 Pengalih Sumbu Koordinat Dinamis (Z-Up vs Y-Up)

Di sudut kanan bawah viewport, terdapat tombol **3D Axis Switcher**:

- **Mode Z-Up (Default Rekayasa Sipil):** Sumbu $Z$ mengarah ke atas (vertikal), sumbu $X$ sepanjang bentang balok, dan sumbu $Y$ mengarah ke samping. Ini adalah konvensi resmi **SAP2000, AutoCAD, ETABS, dan Revit**.
- **Mode Y-Up (Default Grafika Komputer):** Sumbu $Y$ mengarah ke atas, sumbu $X$ horizontal, dan sumbu $Z$ kedalaman. Ini adalah konvensi **WebGL, Three.js, Blender, dan SolidWorks**.

### 3.5 HUD Defleksi & Colorbar Kontur Gaya Dalam

- **Kartu HUD Defleksi Maksimum (Kiri Bawah):** Menampilkan nilai lendutan terbesar balok dengan konvensi tanda negatif gravitasi ($\Delta_{\max} < 0$, misal `-14.20 mm`), rasio bentang izin (misal $\Delta = L/422$), serta status kelayakan lendutan terhadap batas izin $\Delta_{\text{izin}} = L/360$ atau $L/240$.
- **Colorbar Kontur Vertikal (Kanan Layar):** Indikator spektrum warna kontur dari nilai deformasi minimum (Biru Cyan) hingga deformasi maksimum (Merah Terang).

### 3.6 Toolbar Kamera, Tombol Tutorial & Badge Pengunjung

Di atas kanvas terdapat toolbar kontrol kamera bersama:

- **`3D Isometrik`** (tombol pintas `3`): kamera perspektif isometrik.
- **`Tampak Depan 2D`** (tombol pintas `1`): proyeksi ortografis sejajar overlay diagram 2D.
- **`Fit`** (tombol pintas `F` / klik-ganda): memusatkan balok ke tengah layar.
- Saat material Beton aktif, muncul pula **`Solid + Potongan`** dan **`Wireframe Tulangan`** untuk berganti sub-mode visual 3D beton.
- Di kanan atas header terdapat tombol **Tutorial** (memulai/melanjutkan tur 9 misi) dan **Badge Pengunjung** (counter GA4 sejak 1 Nov 2026, cache 15 menit).
- Di sudut kanan bawah terdapat **3D Axis Switcher** mini gizmo untuk berganti Z-Up / Y-Up (lihat 3.4).

---

# BAB 4: PANDUAN PENGOPERASIAN LANGKAH DEMI LANGKAH

Berikut adalah alur operasional standar dari awal pemodelan hingga keluaran dokumen desain rekayasa.

### 4.1 Langkah 1: Memilih Material & Mode Pembebanan

1. Klik tombol **1. Material** pada Quick Dock Bar untuk memunculkan jendela material.
2. Pada tab **Tipe Material**, pilih salah satu opsi:
   - 🧱 **Beton Bertulang (SNI 2847:2019):** Untuk balok beton bertulang penampang persegi dengan konfigurasi tulangan lentur tarik, tulangan tekan, dan sengkang geser.
   - 🔩 **Profil Baja Struktural (SNI 1729:2020):** Untuk balok baja profil IWF (Wide Flange) atau BOX (Hollow Structural Section).
3. Pada tab **Paradigma Pembebanan**, pilih metode input:
   - **Mode A (Gaya Eksternal Interaktif):** Pengguna menginput beban titik ($P$) dan beban merata ($q$). Solver WASM akan menghitung reaksi tumpuan, gaya dalam, dan lendutan secara simultan.
   - **Mode B (Gaya Dalam Langsung):** Pengguna langsung menginput nilai gaya hasil analisis struktur global ($M_{ux}, M_{uy}, P_u, V_u, T_u$). Sangat cocok untuk verifikasi cepat dimensi penampang.

### 4.2 Langkah 2: Mengatur Bentang & 5 Kategori Tumpuan

1. Buka jendela **2. Beban**.
2. Masukkan panjang bentang balok ($L$) dalam satuan meter (misal `6.00 m`). Rentang slider yang didukung adalah $1{,}00\text{ m}$ hingga $24\text{ m}$ dengan langkah $0{,}25\text{ m}$.
3. Pilih salah satu dari **5 Kategori Tumpuan (9 Variasi Orientasi)** pada dropdown:
   - **Sendi — Rol (Simply Supported)** & **Rol — Sendi** (statis tertentu)
   - **Kantilever (Jepit Kiri — Bebas)** & **Kantilever (Bebas — Jepit Kanan)**
   - **Jepit — Jepit (Fixed End)** (statis tak tentu derajat 3)
   - **Jepit — Rol** & **Rol — Jepit** (statis tak tentu derajat 1)
   - **Jepit — Sendi** & **Sendi — Jepit**
4. **Berat Sendiri Balok (_Include Self-Weight_):** Aktifkan opsi centang jika ingin beban berat sendiri penampang balok dihitung secara otomatis oleh sistem berdasarkan kerapatan massa material ($\gamma_{\text{beton}} = 24\text{ kN/m}^3$ atau $\gamma_{\text{baja}} = 78{,}5\text{ kN/m}^3$).

### 4.3 Langkah 3: Menginput Beban Balok (Mode A vs Mode B)

Jika Anda menggunakan **Mode A (Gaya Eksternal)**:

1. **Beban Terpusat (_Point Loads_ $P$):**
   - Klik **Tambah Beban Titik**.
   - Masukkan besar gaya $P$ dalam $\text{kN}$ (nilai positif mengarah ke bawah searah gravitasi).
   - Masukkan posisi jarak beban $x$ dari tumpuan kiri ($0 \le x \le L$).
2. **Beban Merata (_Distributed Loads_ $q$):**
   - Klik **Tambah Beban Merata**.
   - Masukkan intensitas beban $q$ dalam $\text{kN/m}$.
   - Tentukan posisi awal ($x_{\text{start}}$) dan posisi akhir ($x_{\text{end}}$) beban merata.
3. **Sudut Kemiringan ($\alpha$) & Eksentrisitas Lateral ($e$)** _(baru v0.7.0)_: Setiap beban titik/merata memiliki slider **$\alpha$ (−75° s/d +75°, langkah 5°)** dan **$e$ (−300 s/d +300 mm, langkah 10 mm)**. Beban miring/eksentrik membangkitkan gaya aksial (NFD) & momen torsi (TFD) melalui kesetimbangan 3D Rust WASM v0.6.0.
4. Perhatikan kanvas 3D: Balok akan langsung melengkung secara _real-time_ seketika slider atau angka beban diubah!

### 4.4 Langkah 4: Membaca & Menavigasi Diagram Gaya Dalam 2D (SFD, BMD, NFD, TFD)

1. Buka jendela **5. Diagram** pada Quick Dock Bar.
2. Centang diagram yang ingin ditampilkan:
   - 🔴 **SFD (Shear Force Diagram):** Diagram bidang gaya lintang/geser $V(x)$.
   - 🔵 **BMD (Bending Moment Diagram):** Diagram bidang momen lentur $M(x)$ lengkap dengan posisi momen puncak $M_{\max}$.
   - 🟢 **NFD (Normal Force Diagram):** Diagram bidang gaya aksial $N(x)$.
   - 🟡 **TFD (Torsional Force Diagram):** Diagram bidang momen torsi $T(x)$.
3. Pilih **Mode Tampilan Diagram**:
   - **Mode 1 (`IN_PLACE_BEAM_AXIS` — As Balok):** Diagram terproyeksi 3D menempel tepat pada sumbu balok.
   - **Mode 2 (`STACKED_VERTICAL` — Bertumpuk Vertikal):** Diagram terproyeksi 3D disusun berjajar di bawah balok dan dapat dirotasi 360° mengikuti kamera (v0.7.0).
   - **Mode 3 (`FLOATING_WINDOW` — Jendela Khusus):** Diagram tampil di Jendela 5 untuk inspeksi presisi tinggi.
   - Setiap diagram memiliki tema warna terpisah untuk nilai **positif (+)** dan **negatif (−)**.

### 4.5 Langkah 5: Optimasi Penampang Beton Bertulang (SNI 2847:2019)

Jika Anda memilih material **Beton Bertulang**:

1. Buka jendela **3. Parameter** dan atur properti material:
   - Mutu kuat tekan beton $f'_c$ (misal $25\text{ MPa}$) atau langsung memilih mutu kubus **K-xxx** (dengan opsi _Manual fc'_).
   - Mutu baja tulangan lentur $f_y$: **BJTP 24 / BJTP 30** (polos, fy 240/300 MPa) atau **BJTS 40 / 50 / 60** (ulir, fy 400/500/600 MPa).
   - Mutu tulangan sengkang geser $f_{yt}$: BJTP 24/30 (polos D6–D16) atau BJTS 40/50/60 (ulir D10–D36).
   - Tebal selimut beton bersih $c_c$ (misal $40\text{ mm}$ untuk balok eksterior/interior).
   - Dimensi awal balok: Lebar $b_w$ (misal $300\text{ mm}$) dan Tinggi total $h$ (misal $500\text{ mm}$).
2. Buka jendela **4. Optimasi**. Sistem akan otomatis menghitung:
   - **Kebutuhan Tulangan Tarik ($A_s$):** Jumlah dan diameter batang tulangan (misal `4 D 19`).
   - **Tulangan Tekan ($A'\_s$):** Batang tulangan tekan jika momen lentur membutuhkan penampang ganda atau tulangan praktis gantung sengkang (misal `2 D 13`).
   - **Sengkang Geser ($V_u$ vs $\phi V_c + \phi V_s$):** Diameter dan jarak spasi sengkang tertutup (misal `D10 - 125 mm`) sesuai ketentuan spasi maksimum SNI 2847 Pasal 9.7.6.
   - **Kontrol Regangan Tarik Netto ($\epsilon_t$):** Memastikan penampang terkontrol tarik ($\epsilon_t \ge 0{,}005$) sehingga faktor reduksi kekuatan lentur $\phi = 0{,}90$.
3. **Pilihan Tampilan 3D Balok Beton:**
   - **Solid Mode:** Balok beton ditampilkan utuh dengan visualisasi potongan melintang di kedua ujungnya.
   - **X-Ray Rebar Cage Mode:** Selubung beton menjadi transparan dan menampilkan rangkaian sangkar tulangan memanjang 3D beserta barisan cincin sengkang di sepanjang bentang.

### 4.6 Langkah 6: Optimasi Penampang Profil Baja IWF & BOX (SNI 1729:2020)

Jika Anda memilih material **Baja Struktural**:

1. Buka jendela **3. Parameter** dan pilih mutu baja:
   - Pilihan mutu lengkap: **BJ 34** (fy 210), **BJ 37** (240), **BJ 41** (250), **BJ 50** (290), **BJ 55** (410 MPa) — dengan $f_u$ 340/370/410/500/550 MPa.
   - Panjang bentang tak tertumpu lateral ($L_b$) untuk evaluasi Tekuk Torsi Lateral (LTB).
   - **Custom BOX Parametrik** (saat tipe BOX): atur rentang H & B, langkah dimensi, tebal dinding, dan aturan sudut (tajam $r=0$ / fillet) untuk menghasilkan katalog HSS buatan.
   - **Batas Lendutan ($L/n$):** pilih L/180, L/240, L/360 (default), atau L/480 sesuai Tabel 24.2.2 SNI 2847 & kaidah SNI 1729; untuk kantilever, bentang efektif dihitung $2L$.
2. Buka jendela **4. Optimasi**. Sistem akan mengevaluasi katalog profil baja secara otomatis dan menampilkan **Tabel Pemeringkatan Efisiensi Profil**:
   - Menghitung kapasitas momen nominal $\phi M_n$ berdasarkan kelangsingan sayap/badan dan panjang tak tertumpu $L_b$ terhadap batas plastis $L_p$ dan batas inelastis $L_r$.
   - Menghitung **Rasio Kapasitas (Demand-to-Capacity Ratio / DCR)**:
     $$\text{DCR} = \frac{M_u}{\phi M_n}$$
   - Profil diurutkan berdasarkan berat per meter ($W$) teringan yang memiliki rasio efisiensi aman:
     $$0{,}90 \le \text{DCR} \le 1{,}00$$
   - Profil yang tidak aman ($\text{DCR} > 1{,}00$) diberi tanda bahaya **OVERSTRESSED** berwarna merah.

### 4.7 Langkah 7: Ekspor Hasil Desain ke Software CAD, BIM, & CAE Industri

Setelah pemodelan dan optimasi selesai, Anda dapat mengekspor model ke software teknik lain:

1. Klik tombol **Ekspor** pada Jendela **4. Hasil Optimasi & Ekspor CAD/CAE** untuk membuka dialog modal _Profile & Model Exporter_.
2. Dialog modal **Profile & Model Exporter** akan terbuka.
3. Pilih format file yang dibutuhkan:
   - 📐 **AutoCAD (`.dxf`):** Gambar kerja 2D potongan melintang & 3D wireframe (DXF AC1009 ASCII, kompatibel AutoCAD 2000–2026) dengan 4 layer teknik terpisah.
   - 🧮 **AutoLISP (`.lsp`):** Skrip parametrik `(c:DRAW_BEAM_SECTION)` yang menggambar ulang profil secara otomatis di dalam AutoCAD / Civil 3D.
   - 🏢 **Autodesk Revit / BIM (`.ifc`):** Model IFC4 (ISO 16739) dengan entitas `IfcBeam`, profil parametrik, & _property set_ analisis struktural.
   - 🗂️ **Revit Family Type Catalog (`.txt`, Beta):** Katalog parameter dimensi penampang untuk _family_ Revit.
   - 📊 **CSI SAP2000 / ETABS (`.s2k`):** Model teks lengkap: material, frame section, 5 jenis restraint tumpuan, & beban.
   - ⚙️ **SolidWorks / Inventor / Fusion 360 (`.step`, Beta):** Solid B-Rep AP214 (ISO 10303-21) dalam satuan milimeter.
   - 🖨️ **3D Printing / Meshing (`.stl`, Beta):** Jaring segitiga 3D balok melendut untuk printer 3D & mesher CFD/FEA.
   - ⚡ **IDEA StatiCa (`.iom.xml`, Beta):** IDEA Open Model XML dengan gaya dalam terfaktor untuk analisis sambungan.
   - 📄 **Nota Desain Balok (`.html` → A4/PDF):** Lembar perhitungan resmi siap cetak (_Print / Save as PDF_) lengkap rumus KaTeX, diagram SVG, & matriks kepatuhan ULS/SLS — dihasilkan `/api/report/calculation-sheet`.
4. Klik tombol **Unduh Berkas** pada format yang dipilih. File akan langsung tersimpan di folder _Downloads_ komputer Anda.

### 4.8 Tutorial Interaktif "IBDS Engineer Quest" (9 Misi) & Halaman Pendukung

**IBDS Engineer Quest** adalah tur _onboarding_ dipandu maskot AI **Ucuy** (9 misi) dengan _spotlight HUD_, narasi suara TTS, dan dukungan perintah suara per misi:

1. **Cara memulai:** tombol **Tutorial** di _workstation_ desktop / header Android, tombol tutorial di Landing Page, atau _deep-link_ `https://erzysh-ibds.vercel.app/simulator?tutorial=1` (ganti angka `1`–`9` untuk melompat ke misi tertentu).
2. **Alur 9 misi:** ① Pilih Material & Mode Beban → ② Atur Bentang, Tumpuan & Beban → ③ Parameter Desain SNI → ④ Eksplorasi Viewport 3D → ⑤ Diagram Gaya Dalam → ⑥ Optimasi Penampang → ⑦ Asisten AI, Suara & Gestur → ⑧ Ekspor AutoCAD `.dxf` → ⑨ Panduan membuka file DXF di AutoCAD (OPEN → `ZOOM` → `EXTENTS`, milimeter).
3. Setiap misi otomatis membuka jendela mengambang yang relevan dan menyorot targetnya; misi dinyatakan tuntas otomatis saat aksi dilakukan baik via klik maupun perintah suara.

**Halaman pendukung di luar simulator:**

- **`/presentation`** — Keynote deck 5 slide (Pembuka & 3D · Cakupan & Batasan · Demo Interaktif WASM · Validasi 3-arah IBDS × SAP2000 × Excel · Penutup & Demo). Mode **Scroll** default; tekan **F** fullscreen/Mode Deck, **D** ganti mode, **G** lompat slide, **?** daftar pintasan; URL `?view=deck&slide=N` membuka slide tertentu dan `?presenter=clean` menyembunyikan kontrol untuk presentasi formal.
- **`/changelog`** — penjelajah rilis dengan pencarian instan, filter kategori, indeks versi, & kartu statistik; modal **What's New** di landing muncul otomatis saat ada rilis yang belum dilihat.
- **PDF panduan** tersedia di `/presentation/manual/Panduan_01_IBDS.pdf` (24 slide).

---

# BAB 5: PANDUAN FITUR KONTROL MULTIMODAL & ASISTEN AI

Salah satu keunggulan utama IBDS adalah kemampuan berinteraksi secara hands-free tanpa menyentuh keyboard dan mouse, sangat bermanfaat saat presentasi di depan kelas atau di meja kerja lab.

### 5.1 Kontrol Gerakan Tangan Tanpa Sentuh (MediaPipe Hand Tracking)

Fitur ini memanfaatkan kecerdasan buatan visi komputer (MediaPipe) untuk mendeteksi gestur tangan Anda melalui webcam:

1. Buka jendela **6. AI & Gestur** pada Quick Dock Bar.
2. Geser tombol toggle **Aktifkan Kamera Gestur Tangan** ke posisi **ON**.
3. Browser akan meminta izin akses kamera. Klik **Izinkan (_Allow_)**.
4. Jendela pratinjau kamera akan muncul di sudut kanan bawah memperlihatkan titik-titik persendian tangan (21 landmark tangan).
5. **Daftar Gestur Tangan (5 Mode Kursor Diskret):**
   - ✋ **`◎` Open Palm — Pointer & Orbit Kamera:** Telapak terbuka menggerakkan kursor virtual bebas; seret untuk mengorbit kamera 3D.
   - 🤏 **`⌖` Pinch Click — Klik Tanpa Dip:** Rapatkan ujung telunjuk & ibu jari untuk klik tombol UI; kursor terkunci agar koordinat tidak turun saat mencubit (ambang pra-pinch 0.068, klik 0.052).
   - ✊ **`▼` Fist Load — Atur Beban:** Kepalkan tangan untuk mengubah besaran & posisi beban titik pada balok.
   - ☝️ **`▸` Point Precision — Snap Titik Eksak:** Hanya telunjuk terentang untuk _snap_ ke titik kurva balok terdekat (inspeksi presisi).
   - ✌️ **`▣` Two-Finger Grab — Geser Jendela:** Telunjuk + jari tengah terentang untuk menyeret jendela mengambang.
6. **Eco-Mode Termal:** Saat tangan tidak terdeteksi atau perangkat panas ($<45°$C), inferensi kamera turun otomatis ke 16 FPS (env `NEXT_PUBLIC_HAND_TRACKING_FPS`, default 15; `NEXT_PUBLIC_HAND_TRACKING_ECO_MODE=true`) untuk menghemat CPU/baterai.

### 5.2 Kontrol Perintah Suara (Voice Commands) & Daftar Perintah

Aplikasi dilengkapi pengenal suara terus-menerus (_Continuous Web Speech Recognition_) yang mendukung Bahasa Indonesia dan Bahasa Inggris:

1. Pada jendela **6. AI & Gestur**, aktifkan toggle **Dengarkan Suara (Voice Command)**.
2. Berikan izin akses mikrofon browser ketika diminta.
3. Ucapkan perintah dengan suara jelas. Setiap perintah yang berhasil dikenali akan dibalas dengan nada _chime_ lembut dan notifikasi hijau di pojok layar.
4. **Tabel Perintah Suara Lengkap:**

| Kategori        | Contoh Perintah Bahasa Indonesia             | Contoh Perintah Bahasa Inggris  | Aksi yang Dijalankan                     |
| :-------------- | :------------------------------------------- | :------------------------------ | :--------------------------------------- |
| **Material**    | _"ganti ke beton"_, _"pilih material beton"_ | _"switch to concrete"_          | Mengubah material ke Beton Bertulang     |
|                 | _"ganti ke baja"_, _"pilih profil baja"_     | _"switch to steel"_             | Mengubah material ke Baja Profil         |
| **Tumpuan**     | _"tumpuan kantilever"_, _"ubah jepit bebas"_ | _"set cantilever"_              | Mengubah tumpuan ke Kantilever           |
|                 | _"tumpuan sendi rol"_, _"balok sederhana"_   | _"set pinned roller"_           | Mengubah tumpuan ke Sendi-Rol            |
|                 | _"tumpuan jepit jepit"_                      | _"set fixed fixed"_             | Mengubah tumpuan ke Jepit-Jepit          |
| **Diagram**     | _"tampilkan sfd"_, _"buka diagram geser"_    | _"toggle sfd"_, _"show shear"_  | Menyalakan/mematikan diagram SFD         |
|                 | _"tampilkan bmd"_, _"diagram momen"_         | _"toggle bmd"_, _"show moment"_ | Menyalakan/mematikan diagram BMD         |
|                 | _"tampilkan nfd"_, _"diagram aksial"_        | _"toggle nfd"_                  | Menyalakan/mematikan diagram NFD         |
| **Filter Baja** | _"filter iwf"_, _"hanya baja wf"_            | _"filter iwf"_                  | Menyaring katalog hanya profil IWF       |
|                 | _"filter box"_, _"hanya profil pipa hollow"_ | _"filter box"_                  | Menyaring katalog hanya profil BOX       |
|                 | _"tampilkan semua baja"_                     | _"filter all steel"_            | Menampilkan seluruh katalog baja         |
| **Simulasi**    | _"jalankan optimasi"_, _"hitung penampang"_  | _"run optimization"_            | Memicu algoritma optimasi penampang      |
|                 | _"reset simulasi"_, _"kembalikan awal"_      | _"reset simulation"_            | Mengembalikan parameter ke nilai default |
| **Ekspor**      | _"ekspor autocad"_, _"unduh dxf"_            | _"export dxf"_                  | Mengunduh file AutoCAD DXF               |
|                 | _"ekspor sap2000"_, _"unduh s2k"_            | _"export sap2000"_              | Mengunduh file script SAP2000 S2K        |
|                 | _"ekspor bim"_, _"unduh ifc"_                | _"export ifc"_                  | Mengunduh model Revit IFC                |

#### 5.2.1 Wake Word "Ucuy", Tepuk Tangan Ganda & Perintah Majemuk

- **Wake Word (saat mikrofon di-mute):** Ucapkan salah satu dari **"halo cuy"**, **"oi cuy"**, **"hey cuy"**, **"woi cuy"**, **"halo ucuy"**, **"oi ucuy"**, **"hey ucuy"**, **"woi ucuy"**, atau **"ucuy"** untuk mengaktifkan kembali pengenalan suara.
- **Tepuk Tangan Ganda (Double Clap):** Berdekatan 2× dalam jendela 150–850 ms (puncak energi & _crest factor_ dibedakan dari suara manusia/musik; cooldown 1 detik) juga mengaktifkan mikrofon.
- **Perintah Majemuk (Compound):** Beberapa aksi dalam satu kalimat — mis. _"ganti ke beton dan buka jendela beban"_ atau _"halo cuy ubah ke baja dan tampilkan BMD"_ — dipecah otomatis menjadi beberapa aksi berurutan.
- **Saran Kontekstual:** Setelah setiap perintah, muncul 3–4 tombol saran tindakan lanjutan yang disesuaikan konteks.
- **Dua Bahasa:** Pengenal default `id-ID`, mendukung `en-US`; **48 perintah** pada **11 kategori** registry (material, filter baja, diagram & mode diagram, tumpuan, mode beban, parameter, aksi simulasi, ekspor, jendela UI, kamera/koordinat, AI).

| Kategori tambahan | Contoh Perintah Bahasa Indonesia                               | Contoh Bahasa Inggris            | Aksi                                              |
| :---------------- | :------------------------------------------------------------- | :------------------------------- | :------------------------------------------------ |
| **Mode Diagram**  | _"mode diagram vertikal"_, _"diagram bertumpuk"_               | _"stacked diagram mode"_         | Mengubah tata letak (In-Place / Stacked / Window) |
| **Jendela UI**    | _"buka jendela beban"_, _"tutup semua jendela"_                | _"open load window"_             | Membuka/menutup jendela mengambang                |
| **Kamera**        | _"tampak depan 2d"_, _"tampilkan isometrik"_, _"fit tampilan"_ | _"front view"_, _"fit camera"_   | Preset kamera 3D/2D & fit                         |
| **Suara**         | _"bisukan suara"_, _"nyalakan suara"_                          | _"mute voice"_, _"unmute voice"_ | Mute/unmute pengenalan perintah                   |

### 5.3 Asisten AI Konsultan Rekayasa Struktur

Di dalam jendela **6. AI & Gestur**, terdapat panel percakapan langsung dengan AI Konsultan Struktur:

- Anda dapat menanyakan pertanyaan teknis seperti:
  - _"Mengapa profil IWF 300x150x6.5x9 mengalami keruntuhan LTB pada bentang 6 meter?"_
  - _"Berapa batas lendutan izin untuk balok pemikul dinding bata menurut SNI?"_
  - _"Jelaskan cara kerja blok tegangan ekivalen Whitney pada beton bertulang!"_
- AI akan menjawab secara ilmiah dengan mencantumkan pasal-pasal standar SNI terkait dan memberikan saran optimasi dimensi penampang.
- **Persona "Ucuy":** Asisten ramah yang menyapa lewat wake word, menjelaskan rasional hasil optimasi, dan memisahkan pertanyaan percakapan dari perintah aksi diskrit.
- **Gemini Live Speech:** Respon audio _native streaming_ 24 kHz (model via `GEMINI_LIVE_MODEL`, persona suara via `GEMINI_LIVE_VOICE`, mis. Aoede) untuk keluaran suara langsung; tersedia kontrol mute/unmute pada panel.

### 5.4 Konfigurasi Kunci API Google Gemini & Sistem Failover Cadangan (Backup Keys)

Layanan AI pada IBDS (Intent Router, Konsultan Struktur, Live Speech Voice Synthesis, dan Release Pipeline) ditenagai oleh **Google Gemini API**. Google AI Studio Free Tier menerapkan batas laju kuota gratis (15 permintaan per menit / 1.500 permintaan per hari).

Untuk memastikan aplikasi tidak pernah terhenti atau error saat kuota kunci utama habis (HTTP 429 _Too Many Requests_ / `RESOURCE_EXHAUSTED` atau HTTP 400 _API_KEY_INVALID_), IBDS dilengkapi dengan **Sistem Failover dan Rotasi Kunci Cadangan Otomatis** dengan enkripsi header keamanan `x-goog-api-key` dan _progressive cooldown backoff_.

#### 1. Cara Menambahkan Kunci Cadangan di File `.env`

Buka file `.env` di folder proyek, Anda dapat memilih salah satu metode konfigurasi yang paling nyaman:

- **Metode A: Kunci Cadangan Tunggal (Paling Praktis)**

  ```bash
  # Kunci Utama
  GEMINI_API_KEY=AIzaSyD-KunciUtamaGoogleStudio1234567
  # Kunci Cadangan (Fallback otomatis)
  GEMINI_API_KEY_BACKUP=AIzaSyB-KunciCadanganGoogleStudio9876543
  ```

- **Metode B: Multi-Kunci Dipisahkan Tanda Koma (`GEMINI_API_KEYS`)**

  ```bash
  GEMINI_API_KEYS=AIzaSy-KunciUtama,AIzaSy-KunciCadangan1,AIzaSy-KunciCadangan2
  ```

- **Metode C: Kunci Terindeks (`GEMINI_API_KEY_1..10`)**
  ```bash
  GEMINI_API_KEY_1=AIzaSy-Kunci1
  GEMINI_API_KEY_2=AIzaSy-Kunci2
  GEMINI_API_KEY_3=AIzaSy-Kunci3
  ```

> [!NOTE]
> Sistem secara cerdas memfilter placeholder bawaan (`your_gemini_api_key_here`), menghapus tanda kutip (`"..."` atau `'...'`), memangkas spasi berlebih, dan menduplikasi kunci secara otomatis.

#### 2. Cara Kerja Sistem Failover

1. **Deteksi Laju Kuota & Kegagalan Kredensial:** Mengenali respons HTTP 429 (`RESOURCE_EXHAUSTED`), HTTP 401 (`UNAUTHENTICATED`), HTTP 403 (`PERMISSION_DENIED`), dan HTTP 400 (`API_KEY_INVALID`).
2. **Rotasi Instan Tanpa Delay:** Begitu terdeteksi, kunci yang terkena limit langsung diberi status _cooldown_ dan sistem seketika memindahkan permintaan ke kunci cadangan berikutnya.
3. **Progressive Backoff Scaling:** Durasi cooldown berskala eksponensial (60s $\to$ 120s $\to$ 240s $\to$ maks 900s) jika kunci berulang kali gagal, dan otomatis di-reset saat panggilan berhasil.
4. **Keamanan Kredensial:** Kunci API dikirim melalui HTTP Header `x-goog-api-key`, mengeliminasi paparan token di query URL dan log error browser/server.
5. **Jaminan Fallback Offline:** Jika seluruh kunci API habis atau perangkat offline, aplikasi secara otomatis beralih ke engine deterministik lokal (RegEx Intent Matcher & Heuristik SNI 2847 / SNI 1729) sehingga antarmuka tetap berjalan 100% lancar tanpa crash.

#### 3. Verifikasi Konfigurasi Kunci Cadangan

Jalankan pengujian unit mandiri melalui terminal:

```bash
bun test tests/config/app-config.test.ts tests/ai/gemini-api-failover.test.ts
```

Jika konfigurasi valid, seluruh 50+ pengujian unit rotasi kunci dan failover akan berstatus **`pass`**.

---

# BAB 6: PEMELIHARAAN SISTEM, TROUBLESHOOTING & FAQ

### 6.1 Kendala Akselerasi Hardware WebGL

- **Gejala:** Kanvas 3D berwarna hitam pekat, atau muncul pesan _"WebGL context lost"_.
- **Penyebab:** Akselerasi perangkat keras (_Hardware Acceleration_) dinonaktifkan di peramban web atau driver GPU komputer belum diperbarui.
- **Solusi:**
  1. Pada Google Chrome/Edge, buka menu **Settings** $\to$ **System**.
  2. Pastikan opsi **"Use graphics acceleration when available"** dalam posisi **AKTIF (ON)**.
  3. Ketikkan `chrome://gpu` pada bilah alamat untuk memastikan status _WebGL 2.0_ berstatus _Hardware Accelerated_.
  4. Lakukan restart browser.

### 6.2 Kendala Izin Kamera & Pelacakan Tangan

- **Gejala:** Kamera tidak menyala atau muncul ikon gembok/silang merah pada bilah alamat browser.
- **Penyebab:** Izin akses webcam diblokir secara permanen oleh pengaturan keamanan situs.
- **Solusi:**
  1. Klik ikon pengaturan perizinan di sebelah kiri bilah URL (ikon slider atau gembok).
  2. Ubah perizinan **Camera** menjadi **Allow (Izinkan)**.
  3. Lakukan _refresh_ halaman (tekan `F5`).
  4. Pastikan pencahayaan ruangan memadai agar kecerdasan buatan MediaPipe dapat mendeteksi persendian telapak tangan Anda dengan kontras yang baik.

### 6.3 Kendala Pengenalan Suara (Microphone)

- **Gejala:** Suara perintah telah diucapkan tetapi tidak memicu aksi atau status menampilkan _"Voice Listening Muted"_.
- **Penyebab:** Mikrofon salah memilih input device atau browser memblokir audio permission.
- **Solusi:**
  1. Periksa izin mikrofon di bilah URL browser dan pilih **Allow**.
  2. Buka Pengaturan Suara Windows (_Sound Settings_) dan pastikan mikrofon default yang aktif menghasilkan input bar volume ketika Anda berbicara.
  3. Pastikan tidak ada software meeting (Zoom/Teams) yang mengunci akses eksklusif mikrofon Anda (_Exclusive Mic Mode_).

### 6.4 Kendala Pembacaan File Ekspor di Software Eksternal

- **Kendala AutoCAD (.dxf):** File `.dxf` dari IBDS menggunakan standar **AutoCAD Release 12 / AC1009 ASCII**, standar paling kompatibel di dunia. File ini dijamin dapat dibuka langsung oleh versi AutoCAD apa pun dari AutoCAD 2000 hingga AutoCAD 2026 tanpa perlu konverter tambahan.
- **Kendala SolidWorks (.step):** Jika SolidWorks meminta opsi import, pilih opsi **"Default B-Rep Surface/Solid"** dengan unit milimeter.
- **Kendala SAP2000 (.s2k):** Buka SAP2000, pilih menu **File $\to$ Import $\to$ SAP2000 .s2k Text File**. Jangan gunakan menu _Open_, melainkan menu _Import_.
- **Kendala Revit (.ifc):** Impor via **File $\to$ Open $\to$ IFC** atau _Link IFC_; profil parametrik terbaca sebagai _Family Type_, opsional disertai Type Catalog `.txt`.
- **Wake Word Tidak Dikenali:** Pastikan mikrofon aktif dan ucapkan frasa utuh ("halo ucuy"); fitur ini hanya aktif saat pengenalan suara sedang _mute/standby_.
- **Tutorial Tidak Muncul Lagi:** Buka `https://erzysh-ibds.vercel.app/simulator?tutorial=1` untuk memaksa tur mulai dari Misi 1, atau klik tombol **Tutorial** di header workstation.

---

# BAB 7: GLOSARIUM ISTILAH & NOTASI STANDAR TEKNIK SIPIL

| Simbol / Istilah     | Nama Besaran & Satuan                             | Penjelasan Fisis & Acuan                                                                        |
| :------------------- | :------------------------------------------------ | :---------------------------------------------------------------------------------------------- |
| **$L$**              | Panjang Bentang ($\text{m}$ / $\text{mm}$)        | Jarak horizontal bersih antara dua sumbu tumpuan balok.                                         |
| **$P$**              | Beban Terpusat ($\text{kN}$)                      | Gaya titik eksternal yang bekerja tegak lurus sumbu batang.                                     |
| **$q$**              | Beban Merata ($\text{kN/m}$)                      | Intensitas beban terbagi rata di sepanjang bentang balok.                                       |
| **$M_u$**            | Momen Lentur Terfaktor ($\text{kN}\cdot\text{m}$) | Momen lentur ultimate hasil kombinasi pembebanan struktur.                                      |
| **$V_u$**            | Gaya Geser Terfaktor ($\text{kN}$)                | Gaya lintang maksimum terfaktor yang harus dipikul sengkang.                                    |
| **$\Delta\_{\max}$** | Lendutan Maksimum ($\text{mm}$)                   | Deformasi translasi vertikal terbesar balok (konvensi $\Delta < 0$).                            |
| **$L/\Delta$**       | Rasio Kelayakan Lendutan                          | Perbandingan bentang terhadap defleksi izin (standar: $L/360$ atau $L/240$).                    |
| **$f'\_c$**          | Kuat Tekan Beton ($\text{MPa}$)                   | Kuat tekan karakteristik silinder beton umur 28 hari (SNI 2847).                                |
| **$f_y$**            | Kuat Leleh Baja Tulangan ($\text{MPa}$)           | Tegangan leleh baja tulangan memanjang lentur (BJTS).                                           |
| **$A_s$**            | Luas Tulangan Tarik ($\text{mm}^2$)               | Kebutuhan total luas penampang batang tulangan lentur tarik.                                    |
| **$A'\_s$**          | Luas Tulangan Tekan ($\text{mm}^2$)               | Kebutuhan tulangan baja pada serat beton yang mengalami tekan.                                  |
| **$s$**              | Jarak Spasi Sengkang ($\text{mm}$)                | Jarak as-ke-as antar sengkang geser tertutup arah memanjang.                                    |
| **$\epsilon_t$**     | Regangan Tarik Netto                              | Regangan pada serat tulangan baja tarik terluar (batas $\ge 0{,}005$).                          |
| **$\phi$**           | Faktor Reduksi Kekuatan                           | Koefisien reduksi keamanan SNI ($\phi = 0{,}90$ lentur, $\phi = 0{,}75$ geser).                 |
| **$E$**              | Modulus Elastisitas ($\text{MPa}$)                | Kekakuan elastis bahan ($E_{\text{baja}} = 200.000\text{ MPa}$, $E_c = 4700\sqrt{f'_c}$).       |
| **$I_x$**            | Momen Inersia Penampang ($\text{mm}^4$)           | Momen inersia sumbu kuat penampang terhadap sumbu lentur utama.                                 |
| **LTB**              | _Lateral-Torsional Buckling_                      | Fenomena tekuk torsi lateral pada balok profil baja tak terkekang.                              |
| **$L_b$**            | _Unbraced Length_ ($\text{mm}$)                   | Jarak bebas antar pengekang lateral pada balok baja.                                            |
| **DCR**              | _Demand-to-Capacity Ratio_                        | Rasio efisiensi kapasitas ($M_u / \phi M_n$). Target aman: $0{,}90 \le \text{DCR} \le 1{,}00$.  |
| **WASM**             | _WebAssembly_                                     | Format instruksi biner komputasi berperforma mendekati native di browser.                       |
| **$\alpha$**         | Sudut Kemiringan Beban ($^\circ$)                 | Inklinasi beban terhadap vertikal (−75° s/d +75°); membangkitkan gaya aksial & torsi.           |
| **$e$**              | Eksentrisitas Lateral ($\text{mm}$)               | Offset beban terhadap pusat geser (−300 s/d +300 mm); menghasilkan momen torsi $T = V \cdot e$. |
| **$L/480$**          | Batas Lendutan Ketat                              | Untuk partisi getas / kaca struktural; pilihan lain L/180, L/240, & L/360 (default).            |
| **Nota Desain**      | Calculation Sheet (HTML A4)                       | Lembar perhitungan resmi siap cetak PDF via `/api/report/calculation-sheet`.                    |

---

> **Catatan Konversi ke Dokumen Word (.docx):**  
> Dokumen ini disusun dengan hierarki Markdown standar (`#`, `##`, `###`), tabel Markdown, alert block, dan formula matematis KaTeX. Dokumen ini dapat langsung diimpor ke aplikasi konverter dokumen seperti Pandoc, Typora, VS Code Markdown to DOCX Converter, atau AI pengolah dokumen untuk menghasilkan berkas **Buku Panduan Pengguna (.docx)** resmi siap cetak.
