# FSSAI Official Source & Evidence Audit Report

**Project:** VyaparSaathi AI (Voice-First Government Interface Navigator)  
**Audit Date:** 2026-12-17  

## 1. Official Sources Retrieved & Verified

| Source ID | Title | Official URL | Type | Notification / Date | SHA-256 (Computed from Downloaded Bytes) | Status |
|---|---|---|---|---|---|---|
| `FSSAI_GAZETTE_2011` | Food Safety and Standards (Licensing and Registration of Food Businesses) Regulations, 2011 | `https://www.fssai.gov.in/upload/uploadfiles/files/Licensing_Regulations.pdf` | Gazette of India Extraordinary PDF (Part III - Sec. 4) | `F.No. 2-15015/30/2010` · Pub: `2011-08-01` · Eff: `2011-08-05` | `d8d11c6b79f9f0453b43f86b833b0dd9240adeeea7e3a4b22114b47e2d116612` | `verified` |
| `FOSCOS_KOB_ELIGIBILITY` | FoSCoS Kind of Business (KoB) Eligibility Criteria | `https://foscos.fssai.gov.in/assets/docs/KindofBusinessEligibilityLatest.pdf` | Official FoSCoS Portal PDF | Not specified in PDF | `5eb0bac9cc610e2cbab297a2c8225eeec070394a43401dca28da78f6d0fe1763` | `verified` |
| `FSSAI_REGULATIONS_PORTAL` | FSSAI Regulations Index Page | `https://www.fssai.gov.in/cms/food-safety-and-standards-regulations.php` | Client-rendered SPA HTML Shell | N/A | `be57dc7b95932abc0dccfcb52994d5759051743e3cba5ae301dd61e38aa45f5e` | `pending` |

## 2. Threshold Verification Finding
- Secondary web search snippets claimed 2026 threshold changes (`₹1.5 Crore` / `₹50 Crore`), which were **rejected** because they could not be verified in the official `.gov.in` documents.
- The live official `KindofBusinessEligibilityLatest.pdf` on `foscos.fssai.gov.in` confirms:
  - **Basic Registration (Form A)**: Annual turnover up to **₹12 Lakhs** (and production capacity ≤ 100 kg/ltr per day for general food, or ≤ 500 litres milk/day for dairy).
  - **State License (Form B)**: Turnover **> ₹12 Lakhs up to ₹20 Crores** (non-Schedule 1).
  - **Central License (Form B)**: Turnover **> ₹20 Crores**, Importers, or Schedule 1 categories.

## 3. Extracted Provisions (`data/official_sources/fssai/processed_rules/fssai_rules.json`)
- `FSSAI_RULE_001` (`verified`): Reg. 1.2.1(4) & 2.1.1(1) — Petty Food Manufacturer & Basic Registration (Form A).
- `FSSAI_RULE_002` (`verified`): Reg. 2.1.2(4) & 2.1.3 — State/UT Licensing Authority (Form B).
- `FSSAI_RULE_003` (`verified`): Reg. 2.1.2(3) & FoSCoS Matrix — Central Licensing (> ₹20 Crores / Importers).
- `FSSAI_RULE_004` (`verified`): Reg. 2.1.3 — Mandatory supporting documents & declarations.
- `FSSAI_RULE_005` (`pending`): Single-unit inter-state B2B dispatch vs multi-state physical premises nuance — explicitly marked `VERIFICATION PENDING` until full Schedule 1 amendment history is retrieved.
- `FSSAI_RULE_006` (`partially_verified`): Dairy KoB capacity matrix — marked `PARTIALLY VERIFIED` when dual KOB (dairy + repacking) is present.

## 4. Known Limitations
- `fssai.gov.in/cms/food-safety-and-standards-regulations.php` serves a client-rendered SPA shell (`754` bytes) to non-browser HTTP clients, so individual subsequent Gazette amendment PDFs were not bulk-enumerated from that index page. Any unverified provision (`FSSAI_RULE_005`) is strictly surfaced as `VERIFICATION PENDING` in the UI and exported Readiness Pack rather than fabricated as `VERIFIED`.
- VyaparSaathi never submits applications to FoSCoS and never claims regulatory approval.
