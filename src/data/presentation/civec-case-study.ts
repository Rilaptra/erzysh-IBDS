import type {
  CivecArchParametricModel,
  CivecCriticalMemberSummary,
  CivecProjectIdentity,
  IndependentEvidenceItem,
  LiveDemoPreset,
  ScopeMatrixItem,
  WorkedCalculationStep,
} from "@/types/presentation-types";

export const CIVEC_PROJECT_IDENTITY: CivecProjectIdentity = {
  bridgeName: "Studi Kasus Jembatan Pelengkung Baja (L = 100 m, f = 20 m)",
  competition: "Studi Kasus Validasi Struktur Baja — Program Studi Teknik Sipil",
  teamName: "Tim Pengembangan erzysh-IBDS",
  teamCode: "ARCH-100M",
  university: "Universitas Tidar",
  members: ["Rizqi Lasheva"],
  advisor: "Dosen Pengampu Aplikasi Komputer & Struktur Baja",
  rankingSummary:
    "Validasi 3-Arah (erzysh-IBDS × CSI SAP2000 v22.2.0 × Excel Manual · Galat 0,00%)",
  juryAverageScore: 0,
  location: "Bentang Utama L = 100 m · Kondisi Tanah Sedang (Model Jembatan Pelengkung Baja)",
  structureType:
    "Tied Steel Arch Bridge (Pelengkung Baja Single Arch Rib + Kabel Penggantung Segitiga/W, Tanpa Pilar Tengah)",
  spanM: 100,
  archRiseM: 20,
  totalWidthM: 10,
  carriagewayWidthM: 8,
  steelGrade: "BJ 41",
  fyMpa: 250,
  fuMpa: 410,
  elasticModulusMpa: 200_000,
  concreteDeckFcMpa: 30,
  deckThicknessMm: 200,
  hangerSpec: "Tension Rod Macalloy M60 (Ø60 mm, Min. Yield 1.204 kN, Min. Break 1.596 kN)",
  hangerCount: 72,
  archLengthM: 109.802,
  criticalArchSegmentM: 6.28079,
  springingAngleDeg: 37.24,
  rabTotalIdr: 39_273_444_000,
  constructionWeeks: 31,
  parabolicFormulaLatex:
    "Z(X) = \\frac{4f}{L^2} X (L - X), \\qquad L = 100\\text{ m}, \\quad f = 20\\text{ m}",
  standards: [
    "SNI 1729:2020 (AISC 360-16)",
    "SNI 1725:2016 (Pembebanan Jembatan)",
    "SNI 2833:2016 (Gempa Jembatan)",
    "SNI 2847:2019 / RSNI T-12-2004",
    "RSNI T-03-2005 & ASTM A325 / A108",
  ],
};

export const CIVEC_ARCH_PARAMETRIC_MODELS: readonly CivecArchParametricModel[] = [
  {
    id: "arch-model-1",
    modelLabel: "Model 1 (f = 17 m)",
    archRiseM: 17,
    riseToSpanRatio: 0.17,
    totalSteelWeightTon: 1091.3,
    maxDeflectionCm: 9.03,
    deflectionLimitCm: 12.5,
    efficiencyRatio: 1.0,
    isSelected: false,
    notes:
      "Rasio f/L = 0,170; gaya dorong horizontal tumpuan lebih besar dan lendutan paling tinggi.",
  },
  {
    id: "arch-model-2",
    modelLabel: "Model 2 (f = 18 m)",
    archRiseM: 18,
    riseToSpanRatio: 0.18,
    totalSteelWeightTon: 1096.9,
    maxDeflectionCm: 8.63,
    deflectionLimitCm: 12.5,
    efficiencyRatio: 1.046,
    isSelected: false,
    notes: "Penurunan lendutan 4,4% dengan penambahan berat baja +5,6 ton terhadap Model 1.",
  },
  {
    id: "arch-model-3",
    modelLabel: "Model 3 (f = 19 m)",
    archRiseM: 19,
    riseToSpanRatio: 0.19,
    totalSteelWeightTon: 1102.6,
    maxDeflectionCm: 8.36,
    deflectionLimitCm: 12.5,
    efficiencyRatio: 1.08,
    isSelected: false,
    notes: "Kekakuan vertikal membaik, namun masih di bawah efisiensi kekakuan Model 4.",
  },
  {
    id: "arch-model-4",
    modelLabel: "Model 4 — TERPILIH (f = 20 m)",
    archRiseM: 20,
    riseToSpanRatio: 0.2,
    totalSteelWeightTon: 1108.5,
    maxDeflectionCm: 7.028,
    deflectionLimitCm: 12.5,
    efficiencyRatio: 1.284,
    isSelected: true,
    notes:
      "Optimum rasio f/L = 1/5: lendutan tengah bentang turun 22,2% menjadi 7,028 cm (< L/800 = 12,50 cm) hanya dengan +1,58% berat baja.",
  },
];

export const CIVEC_CRITICAL_MEMBERS: readonly CivecCriticalMemberSummary[] = [
  {
    id: "member-arch-rib",
    elementName: "Busur Utama (Arch Rib)",
    sapMemberRef: "Batang 172",
    profileName: "BOX 800×600×35",
    steelGrade: "BJ 41",
    puKn: -10169.81,
    muxKnm: 1475.53,
    muyKnm: 75.42,
    vuKn: 426.21,
    tuKnm: 1.44,
    phiPnKn: 20198.19,
    phiMnKnm: 5712.93,
    dcrRatio: 0.762,
    status: "AMAN",
    ibdsRoleNote:
      "Geometri & lentur 0,00% identik di IBDS Custom BOX (r=0); tekuk aksial panjang Bab E di SAP2000/Excel.",
  },
  {
    id: "member-tied-beam",
    elementName: "Tied Beam (Balok Pengikat)",
    sapMemberRef: "Batang 1",
    profileName: "BOX 800×600×35",
    steelGrade: "BJ 41",
    puKn: 5947.45,
    muxKnm: 249.89,
    muyKnm: 76.64,
    vuKn: 40.58,
    tuKnm: 64.43,
    phiPnKn: 20947.5,
    phiMnKnm: 5712.93,
    dcrRatio: 0.328,
    status: "AMAN",
    ibdsRoleNote:
      "Tervalidasi penuh di IBDS Mode B (φtPn 0,00%, φbMn 0,0002%, J 10 digit identik, DCR biaksial 0,337).",
  },
  {
    id: "member-cross-girder",
    elementName: "Gelagar Melintang (B = 10 m)",
    sapMemberRef: "Cross Girder",
    profileName: "WF 800×300×241",
    steelGrade: "BJ 41",
    puKn: 0,
    muxKnm: 2833.66,
    muyKnm: 0,
    vuKn: 1043.99,
    tuKnm: 0,
    phiPnKn: null,
    phiMnKnm: 3762.85,
    dcrRatio: 0.753,
    status: "AMAN",
    ibdsRoleNote:
      "Tahap pra-komposit (MD1 = 476,46 kNm, φbMn = 2.089,51 kNm) 0,0000% identik di IBDS; komposit beton dihitung di Excel.",
  },
  {
    id: "member-stringer",
    elementName: "Gelagar Memanjang (L = 5 m)",
    sapMemberRef: "Stringer",
    profileName: "WF 500×300×128",
    steelGrade: "BJ 41",
    puKn: 0,
    muxKnm: 408.29,
    muyKnm: 0,
    vuKn: 326.63,
    tuKnm: 0,
    phiPnKn: null,
    phiMnKnm: 728.85,
    dcrRatio: 0.56,
    status: "AMAN",
    ibdsRoleNote:
      "Tervalidasi penuh di IBDS Mode A Rust WASM: RA = 180,383 kN, Mmax = 408,291 kNm, Δtruk = −2,682 mm (0,00%).",
  },
  {
    id: "member-upper-bracing",
    elementName: "Ikatan Angin Atas",
    sapMemberRef: "Batang 299",
    profileName: "BOX 450×200×20",
    steelGrade: "BJ 41",
    puKn: -22.45,
    muxKnm: 25.83,
    muyKnm: 0,
    vuKn: 10.33,
    tuKnm: 0.45,
    phiPnKn: 2206.1,
    phiMnKnm: 678.69,
    dcrRatio: 0.048,
    status: "AMAN",
    ibdsRoleNote:
      "Profil non-standar hasil generator Custom Parametric BOX IBDS (t = 20 mm, r = 0).",
  },
  {
    id: "member-lower-bracing",
    elementName: "Ikatan Angin Bawah",
    sapMemberRef: "Batang 511",
    profileName: "BOX 150×150×9",
    steelGrade: "BJ 41",
    puKn: 197.45,
    muxKnm: 0,
    muyKnm: 0,
    vuKn: 0,
    tuKnm: 0,
    phiPnKn: 1142.1,
    phiMnKnm: 60.47,
    dcrRatio: 0.173,
    status: "AMAN",
    ibdsRoleNote:
      "Profil standar JIS G 3466; Ag, Ix, J, dan φtPn = 1.142,10 kN 0,00% galat 3-arah.",
  },
  {
    id: "member-hanger",
    elementName: "Kabel Penggantung (72 Batang)",
    sapMemberRef: "Hanger W-Config",
    profileName: "Macalloy M60",
    steelGrade: "Tension Rod",
    puKn: 520.05,
    muxKnm: 0,
    muyKnm: 0,
    vuKn: 0,
    tuKnm: 0,
    phiPnKn: 1204,
    phiMnKnm: null,
    dcrRatio: 0.432,
    status: "AMAN",
    ibdsRoleNote: "Elemen kabel tarik murni dimodelkan pada model global SAP2000 & Excel.",
  },
];

export const CIVEC_WORKED_CALCULATION_STEPS: readonly WorkedCalculationStep[] = [
  {
    id: "calc-step-1-custom-box",
    stepNumber: 1,
    phaseLabel: "TAHAP 01 · GEOMETRI PENAMPANG",
    title: "Properti Custom BOX 800×600×35 (Pelengkung & Tied Beam)",
    summary:
      "Dikembangkan untuk kebutuhan optimasi profil pelat las non-standar (r = 0) pada Studi Kasus Jembatan Pelengkung Baja (L = 100 m, f = 20 m), IBDS menghitung luas bruto, inersia sumbu kuat/lemah, modulus plastis, dan konstanta torsi Bredt secara eksak.",
    inputs: [
      { label: "Tinggi Total", symbol: "H", value: "800", unit: "mm" },
      { label: "Lebar Sayap", symbol: "B", value: "600", unit: "mm" },
      { label: "Tebal Pelat", symbol: "t", value: "35", unit: "mm" },
      { label: "Mutu Baja", symbol: "BJ 41", value: "Fy = 250", unit: "MPa" },
    ],
    latexFormula:
      "A_g = BH - (B - 2t)(H - 2t) = 931{,}00\\text{ cm}^2, \\qquad J = \\frac{2t(B-t)^2(H-t)^2}{B+H-2t} = 9{,}83255 \\times 10^9\\text{ mm}^4",
    substitutionSummary:
      "BH − b_i h_i = (600×800) − (530×730) = 93.100 mm² = 931,00 cm²; I_x = 841.841,58 cm⁴; Z_x = 25.390,75 cm³.",
    resultLabel: "Konstanta Torsi Bredt & Luas Bruto",
    resultValue: "Ag = 931,00 cm² · J = 9.832.550.033 mm⁴",
    sniClause: "SNI 1729:2020 Tabel B4.1b & Pasal H3 (HSS Persegi)",
    codeRef: "src/core/steel/iwf-geometric-properties.ts",
    verificationNote:
      "Galat 0,0000% (identik 10 digit pada J) terhadap SAP2000 v22.2.0 & Excel Manual.",
  },
  {
    id: "calc-step-2-stringer-wasm",
    stepNumber: 2,
    phaseLabel: "TAHAP 02 · MEKANIKA RUST WASM",
    title: "Reaksi, Momen & Lendutan Gelagar Memanjang (WF 500×300×128)",
    summary:
      "Solver Rust WASM Mode A mengintegrasikan beban merata mati terfaktor q_DU bersama beban gandar truk tengah bentang T_u pada bentang 5,00 m (256 stasiun Macaulay + Euler-Bernoulli).",
    inputs: [
      { label: "Bentang Gelagar", symbol: "L", value: "5,00", unit: "m" },
      { label: "Beban Merata Terfaktor", symbol: "q_DU", value: "13,6532", unit: "kN/m" },
      { label: "Beban Truk Ultimit (x=2,5m)", symbol: "T_u", value: "292,50", unit: "kN" },
      { label: "Beban Truk Layanan", symbol: "P_svc", value: "146,25", unit: "kN" },
    ],
    latexFormula:
      "R_A = \\frac{q_{DU}L + T_u}{2} = 180{,}383\\text{ kN}, \\qquad M_{\\max} = \\frac{q_{DU}L^2}{8} + \\frac{T_u L}{4} = 408{,}291\\text{ kN}\\cdot\\text{m}",
    substitutionSummary:
      "R_A = (13,6532×5 + 292,5)/2 = 180,383 kN; M_max = 42,666 + 365,625 = 408,291 kN·m; Δ_truk = −P_svc·L³/(48EI) = −2,682 mm (< L/800 = 6,25 mm).",
    resultLabel: "Momen Ultimit & Lendutan Truk",
    resultValue: "Mmax = 408,291 kN·m · Δ = −2,682 mm (AMAN)",
    sniClause: "SNI 1725:2016 (Beban Truk 'T') & Euler-Bernoulli Orde-1",
    codeRef: "crates/mechanics-3d-wasm/src/deflection.rs",
    verificationNote: "Galat 0,00005% pada M_max dan 0,00%–0,067% pada Δ terhadap Excel Manual.",
  },
  {
    id: "calc-step-3-cross-girder",
    stepNumber: 3,
    phaseLabel: "TAHAP 03 · KAPASITAS LENTUR SNI 1729",
    title: "Kapasitas Lentur Pra-Komposit Gelagar Melintang (WF 800×300×241)",
    summary:
      "Pada tahap konstruksi sebelum pelat beton mengeras (pra-komposit), penampang baja murni WF 800×300×241 mutu BJ 41 memikul beban merata q_D1 = 38,117 kN/m sepanjang lebar jembatan B = 10,00 m.",
    inputs: [
      { label: "Lebar Bentang Melintang", symbol: "B", value: "10,00", unit: "m" },
      { label: "Beban Pra-Komposit", symbol: "q_D1", value: "38,117", unit: "kN/m" },
      { label: "Modulus Plastis Kuat", symbol: "Z_x", value: "9.286,70", unit: "cm³" },
      { label: "Faktor Reduksi Lentur", symbol: "φ_b", value: "0,90", unit: "LRFD" },
    ],
    latexFormula:
      "M_{D1} = \\frac{q_{D1} B^2}{8} = 476{,}463\\text{ kN}\\cdot\\text{m}, \\qquad \\phi_b M_n = \\phi_b F_y Z_x = 0{,}90 \\times 250 \\times 9{,}2867 = 2.089{,}51\\text{ kN}\\cdot\\text{m}",
    substitutionSummary:
      "R_A = 190,585 kN; M_D1 = 476,4625 kN·m; kapasitas lentur plastis baja murni φ_b M_n = 2.089,51 kN·m (DCR konstruksi = 0,228).",
    resultLabel: "Kapasitas Lentur Baja Murni",
    resultValue: "φbMn = 2.089,51 kN·m (DCR Pra-Komposit = 0,228)",
    sniClause: "SNI 1729:2020 Pasal F2 (Leleh Plastis Penampang Kompak)",
    codeRef: "src/core/steel/lateral-torsional-buckling-solver.ts",
    verificationNote:
      "Galat 0,0000% pada Z_x dan φ_b M_n terhadap Excel; kapasitas komposit pelat beton 3.762,85 kN·m dihitung di Excel.",
  },
  {
    id: "calc-step-4-sni-interaction",
    stepNumber: 4,
    phaseLabel: "TAHAP 04 · INTERAKSI BIAKSIAL & TORSI",
    title: "Kontrol Interaksi Tied Beam Batang 1 (BOX 800×600×35)",
    summary:
      "Tied beam menahan gaya tarik horizontal busur P_u = +5.947,45 kN sekaligus momen biaksial dan torsi. IBDS mengevaluasi Persamaan H1-1a dan interaksi torsi H3-6 secara simultan dalam satu klik Mode B.",
    inputs: [
      { label: "Gaya Tarik Aksial", symbol: "P_u", value: "+5.947,45", unit: "kN" },
      { label: "Momen Biaksial", symbol: "M_ux / M_uy", value: "249,89 / 76,64", unit: "kN·m" },
      { label: "Momen Torsi", symbol: "T_u", value: "64,43", unit: "kN·m" },
      {
        label: "Kapasitas Desain",
        symbol: "φtPn / φbMn",
        value: "20.947,5 / 5.712,9",
        unit: "kN / kN·m",
      },
    ],
    latexFormula:
      "\\text{DCR}_{H1\\text{-}1a} = \\frac{P_u}{\\phi_t P_n} + \\frac{8}{9}\\left(\\frac{M_{ux}}{\\phi_b M_{nx}} + \\frac{M_{uy}}{\\phi_b M_{ny}}\\right) = 0{,}2839 + 0{,}0532 = 0{,}337 \\le 1{,}0",
    substitutionSummary:
      "φtPn = 20.947,50 kN (0,00%), φbMn = 5.712,92 kN·m (0,0002%), φTTn = 4.084,53 kN·m (0,55%); DCR biaksial IBDS = 0,337 (vs 0,328 uniaxial Excel karena IBDS memperhitungkan Muy).",
    resultLabel: "Rasio Interaksi Biaksial H1-1a",
    resultValue: "DCR = 0,337 ≤ 1,00 (AMAN · Margin 66,3%)",
    sniClause: "SNI 1729:2020 Pasal D2, F7, H1-1a & H3-6",
    codeRef: "src/core/steel/biaxial-interaction-evaluator.ts",
    verificationNote:
      "IBDS lebih konservatif (+2,8%) karena menyertakan momen sumbu lemah Muy = 76,64 kN·m.",
  },
];

export const LIVE_DEMO_PRESETS: readonly LiveDemoPreset[] = [
  {
    id: "arch-gelagar-memanjang",
    name: "Gelagar Memanjang WF 500×300",
    badge: "STUDI KASUS · WF 500×300×128",
    subtitle: "Bentang 5,00 m · BJ 41 · Beban Mati q_DU + Gandar Truk T_u",
    description:
      "Kasus verifikasi gelagar memanjang Studi Kasus Jembatan Pelengkung Baja (L = 100 m, f = 20 m) di bawah kombinasi beban mati terfaktor q = 13,6532 kN/m dan beban truk terpusat P = 292,5 kN di tengah bentang.",
    caseOrigin: "steel-arch-case-study",
    maturityStatus: "validated",
    supportOrientation: "PINNED_ROLLER",
    spanM: 5.0,
    udlKnPerM: 13.6532,
    pointLoadKn: 292.5,
    pointLoadPosRatio: 0.5,
    steelGrade: "BJ_41",
    profileType: "IWF",
    profileLabel: "WF 500 x 300 x 128",
    momentOfInertiaMm4: 709_520_000,
    elasticModulusMpa: 200_000,
    expectedReactionKn: 180.383,
    expectedMaxMomentKnm: 408.2912,
    expectedMaxDeflectionMm: -6.1509,
    deflectionLimitDivisor: 800,
    sniNote:
      "Beban truk layanan (P = 146,25 kN tanpa q_DU) menghasilkan Δ = −2,684 mm (< L/800 = 6,25 mm, galat 0,067% terhadap Excel Manual).",
  },
  {
    id: "arch-gelagar-melintang",
    name: "Gelagar Melintang WF 800×300",
    badge: "STUDI KASUS · WF 800×300×241",
    subtitle: "Bentang 10,00 m · BJ 41 · Tahap Konstruksi Pra-Komposit",
    description:
      "Verifikasi gelagar melintang selebar dek jembatan B = 10,00 m memikul beban merata tahap pra-komposit q_D1 = 38,117 kN/m sebelum pelat beton bekerja komposit.",
    caseOrigin: "steel-arch-case-study",
    maturityStatus: "validated",
    supportOrientation: "PINNED_ROLLER",
    spanM: 10.0,
    udlKnPerM: 38.117,
    pointLoadKn: 0,
    pointLoadPosRatio: 0.5,
    steelGrade: "BJ_41",
    profileType: "IWF",
    profileLabel: "WF 800 x 300 x 241",
    momentOfInertiaMm4: 3_405_552_700,
    elasticModulusMpa: 200_000,
    expectedReactionKn: 190.585,
    expectedMaxMomentKnm: 476.4625,
    expectedMaxDeflectionMm: -7.286,
    deflectionLimitDivisor: 800,
    sniNote:
      "Momen pra-komposit M_D1 = 476,46 kN·m jauh di bawah kapasitas baja murni φbMn = 2.089,51 kN·m (galat 0,0000%).",
  },
  {
    id: "benchmark-simple-udl",
    name: "Balok Sederhana Standar",
    badge: "ANALITIK · SENDI-ROL",
    subtitle: "Bentang 6,00 m · q = 10,0 kN/m · Benchmark Euler-Bernoulli",
    description:
      "Kasus uji klasik mekanika bahan untuk memverifikasi ketepatan 256 stasiun Rust WASM terhadap solusi tertutup qL²/8 dan −5qL⁴/(384EI).",
    caseOrigin: "analytical-benchmark",
    maturityStatus: "validated",
    supportOrientation: "PINNED_ROLLER",
    spanM: 6.0,
    udlKnPerM: 10.0,
    pointLoadKn: 0,
    pointLoadPosRatio: 0.5,
    steelGrade: "BJ_37",
    profileType: "IWF",
    profileLabel: "WF 300 x 150 x 36.7",
    momentOfInertiaMm4: 100_000_000,
    elasticModulusMpa: 200_000,
    expectedReactionKn: 30.0,
    expectedMaxMomentKnm: 45.0,
    expectedMaxDeflectionMm: -8.4375,
    deflectionLimitDivisor: 360,
    sniNote:
      "Referensi tertutup eksak: R = 30,00 kN, Mmax = 45,00 kN·m, Δmax = −8,4375 mm (0,00% galat).",
  },
  {
    id: "benchmark-cantilever-point",
    name: "Balok Kantilever Uji",
    badge: "ANALITIK · KANTILEVER",
    subtitle: "Bentang 4,00 m · P = 20,0 kN di Ujung Bebas · Jepit Kiri",
    description:
      "Verifikasi integrasi lendutan negatif pada ujung bebas balok kantilever (−PL³/3EI) serta momen jepit negatif (−PL).",
    caseOrigin: "analytical-benchmark",
    maturityStatus: "validated",
    supportOrientation: "CANTILEVER_LEFT",
    spanM: 4.0,
    udlKnPerM: 0,
    pointLoadKn: 20.0,
    pointLoadPosRatio: 1.0,
    steelGrade: "BJ_37",
    profileType: "BOX",
    profileLabel: "BOX 250 x 250 x 9",
    momentOfInertiaMm4: 100_000_000,
    elasticModulusMpa: 200_000,
    expectedReactionKn: 20.0,
    expectedMaxMomentKnm: -80.0,
    expectedMaxDeflectionMm: -21.3333,
    deflectionLimitDivisor: 240,
    sniNote:
      "Referensi tertutup eksak: M_jepit = −80,00 kN·m, Δ_ujung = −21,3333 mm (0,00% galat).",
  },
];

export const IBDS_SCOPE_MATRIX: readonly ScopeMatrixItem[] = [
  {
    id: "scope-steel-sni1729",
    title: "Desain & Optimasi Profil Baja SNI 1729:2020 (IWF, BOX & Custom BOX r=0)",
    category: "CAKUPAN TERVALIDASI",
    maturityStatus: "validated",
    standardOrEngine: "SNI 1729:2020 (AISC 360-16) · 90 IWF + 23 BOX + 2.500 Custom BOX",
    summary:
      "Evaluasi DFBT (LRFD) penuh untuk 5 mutu baja (BJ 34–55): kelangsingan Tabel B4.1b, LTB 3 zona Bab F, geser Bab G, interaksi biaksial H1-1a/b, dan torsi Bredt H3-6.",
    civecRelevance:
      "Digunakan untuk optimasi profil pelat las BOX 800×600×35, BOX 450×200×20, BOX 150×150×9, WF 500×300×128, dan WF 800×300×241 pada Studi Kasus Jembatan Pelengkung Baja (L = 100 m, f = 20 m).",
    codeRefs: [
      "src/core/steel/steel-section-optimizer.ts",
      "src/core/steel/iwf-geometric-properties.ts",
      "src/core/steel/biaxial-interaction-evaluator.ts",
    ],
  },
  {
    id: "scope-mechanics-wasm",
    title: "Mekanika Balok 1D & Lendutan Euler-Bernoulli (Rust WASM Mode A & B)",
    category: "CAKUPAN TERVALIDASI",
    maturityStatus: "validated",
    standardOrEngine: "Rust mechanics-3d-wasm (104,6 KB) · 256 Stasiun · 9 Orientasi Tumpuan",
    summary:
      "Mode A menyelesaikan beban eksternal (reaksi, SFD, BMD, lendutan negatif Δ < 0); Mode B menerima gaya dalam Pu, Mux, Muy, Vu, Tu langsung dari SAP2000 untuk verifikasi cepat elemen.",
    civecRelevance:
      "Memverifikasi reaksi, momen, dan lendutan layanan truk pada gelagar memanjang/melintang serta memeriksa elemen Tied Beam dari hasil SAP2000 dengan galat 0,00%.",
    codeRefs: [
      "crates/mechanics-3d-wasm/src/lib.rs",
      "src/core/mechanics/euler-bernoulli-deflection-solver.ts",
    ],
  },
  {
    id: "scope-export-stable",
    title: "Visualisasi 3D WebGL2 & Ekspor CAD/BIM/CAE Inti (.dxf, .lsp, .s2k, .ifc, Nota A4)",
    category: "CAKUPAN TERVALIDASI",
    maturityStatus: "validated",
    standardOrEngine: "Pure WebGL2 Extruder · AutoCAD AC1009 · SAP2000 .s2k · IFC4",
    summary:
      "Ekstrusi 3D penampang IWF/BOX, 3 mode diagram gaya dalam, serta ekspor stabil ke AutoCAD, SAP2000, IFC4 BIM, dan Nota Desain siap cetak PDF.",
    civecRelevance:
      "Mempercepat transfer geometri penampang hasil optimasi dari IBDS ke SAP2000 dan dokumentasi gambar kerja CAD/BIM rekayasa jembatan.",
    codeRefs: [
      "src/components/canvas/Beam3DExtrudedViewport.tsx",
      "src/core/exporters/dxf-autocad-exporter.ts",
      "src/core/exporters/sap2000-s2k-exporter.ts",
    ],
  },
  {
    id: "scope-beta-truss-global",
    title: "Rangka Batang (Truss), Analisis Global Pelengkung 3D, Komposit & Tekuk Bab E",
    category: "BATASAN CAKUPAN & MODUL BETA",
    maturityStatus: "beta",
    standardOrEngine:
      "Roadmap FEA Global · SNI 1729 Bab E (Tekuk Kolom Panjang) & Bab I (Komposit)",
    summary:
      "IBDS saat ini berfokus pada verifikasi level elemen/member baja. Solver FEA rangka batang (Truss) global, analisis pelengkung 3D penuh, balok komposit pelat beton, dan tekuk kolom panjang Fcr Bab E berada di luar cakupan inti saat ini.",
    civecRelevance:
      "Pada Studi Kasus Jembatan Pelengkung Baja (L = 100 m, f = 20 m), analisis global 3D busur, kabel Macalloy, tekuk batang tekan 172 (Bab E), dan kapasitas komposit dikerjakan di SAP2000 v22.2.0 & Excel Manual.",
    limitationsOrRoadmap:
      "Pemeriksaan aksial pada optimizer saat ini menggunakan pendekatan leleh penampang (0,9 Ag Fy); tekuk lentur Bab E & solver FEA rangka batang masuk peta pengembangan berikutnya.",
    codeRefs: ["src/core/steel/steel-section-optimizer.ts"],
  },
  {
    id: "scope-beta-concrete",
    title: "Desain Balok Beton Bertulang (SNI 2847:2019)",
    category: "BATASAN CAKUPAN & MODUL BETA",
    maturityStatus: "beta",
    standardOrEngine: "SNI 2847:2019 (Blok Whitney 1–2 Lapis & Sengkang Geser)",
    summary:
      "Fungsional untuk lentur murni (Mu) dan geser (Vu) lengkap dengan X-Ray sangkar tulangan 3D, namun masih berstatus BETA karena belum divalidasi 3-arah terhadap studi kasus proyek penuh.",
    civecRelevance:
      "Ditandai secara eksplisit sebagai modul [BETA] pada antarmuka simulator dan halaman presentasi sebagai batasan cakupan di luar inti struktur baja tervalidasi.",
    limitationsOrRoadmap:
      "Belum mencakup interaksi kolom P-M-M, torsi beton, maupun validasi 3-arah terhadap SAP2000 Concrete Frame Design.",
    codeRefs: [
      "src/core/concrete/concrete-section-optimizer.ts",
      "src/core/concrete/whitney-flexural-designer.ts",
    ],
  },
  {
    id: "scope-beta-advanced-exporters",
    title:
      "Ekspor Lanjutan (.txt Revit Catalog, .iom.xml IDEA StatiCa, .step, .stl) & Kontrol Gestur",
    category: "BATASAN CAKUPAN & MODUL BETA",
    maturityStatus: "beta",
    standardOrEngine: "OpenBIM / STEP AP214 / MediaPipe Hand Tracking Eco-Mode",
    summary:
      "Generator ekspor lanjutan bertanda isBeta pada modal ekspor serta kontrol gestur kamera tangan 15–16 FPS tersedia sebagai fitur eksperimental.",
    civecRelevance:
      "Didokumentasikan secara transparan sebagai batasan cakupan modul BETA agar pengguna memahami tingkat kesiapan produksi setiap format ekspor.",
    limitationsOrRoadmap:
      "Uji interoperabilitas lintas versi perangkat lunak Revit/IDEA StatiCa/SolidWorks terus diperluas secara bertahap.",
    codeRefs: [
      "src/components/modals/ProfileAndModelExportModal.tsx",
      "src/core/exporters/step-stl-mesh-exporter.ts",
    ],
  },
];

/**
 * Seed items for Independent Screenshot Studio.
 * Intentionally empty so the workspace starts clean for user-uploaded SAP2000, Excel, and IBDS screenshots.
 */
export const CIVEC_SEED_EVIDENCE_ITEMS: readonly IndependentEvidenceItem[] = [];
