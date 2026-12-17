# Fix #3 — Regulatory Accuracy & End-to-End Demo Validation

**Date:** 2026-12-17  
**Project:** VyaparSaathi AI (Voice-First FSSAI Regulatory Navigator)  

## 1. Regulatory Audit Findings & Bugs Fixed
Audited `data/official_sources/fssai/source_manifest.json`, `data/official_sources/fssai/processed_rules/fssai_rules.json`, and the extracted text of `Licensing_Regulations_2011.pdf` (`F.No. 2-15015/30/2010`) and `KindofBusinessEligibilityLatest.pdf` (`foscos.fssai.gov.in`):

1. **Bug Fixed — Dairy Capacity Threshold (`app.js`, `evidence.js`)**: Previously applied `> 100 kg/day` to all categories including `dairy`. Corrected to **≤ 500 L/day** for Basic Registration, **501–50,000 L/day** for State License, and **> 50,000 L/day** for Central License per `KindofBusinessEligibilityLatest.pdf` and Reg. 1.2.1(4)(b)(ii).
2. **Bug Fixed — Unknown Production Capacity (`app.js`)**: Previously allowed `manufacturer` or `dairy` with `turnover <= 12` and unknown/zero `capacity` to fall through. Now holds in `NEEDS_INFO` and prompts for daily production capacity before deciding Basic Registration.
3. **Bug Fixed — Retailer & Restaurant Categories (`index.html`, `app.js`)**: Added explicit `retailer` and `restaurant` options so non-manufacturing businesses are evaluated by turnover/scope without applying manufacturing capacity limits.
4. **Multi-State Operations (`FSSAI_RULE_005`)**: `KindofBusinessEligibilityLatest.pdf` confirms FBOs operating in 2+ States/UTs require a Head Office Central License; single-state B2B inter-state dispatch remains explicitly marked `VERIFICATION PENDING`.

## 2. Decision Logic & Safe-Failure Test Results (`tests/test_fix3_validation.js`)

| # | Test Case | Input Facts | Expected | Actual | Supporting Rule(s) | Status |
|---|---|---|---|---|---|---|
| 1 | Small food retailer | `₹8L`, `retailer`, `local`, docs `present` | `APPLICABLE` · Basic (`VERIFIED`) | `APPLICABLE` · Basic (`VERIFIED`) | `FSSAI_RULE_001` | **PASS** |
| 2 | Small restaurant | `₹18L`, `restaurant`, `local`, docs `present` | `APPLICABLE` · State (`VERIFIED`) | `APPLICABLE` · State (`VERIFIED`) | `FSSAI_RULE_002` | **PASS** |
| 3 | Home-based food business | `₹10L`, `65 kg/d`, `manufacturer`, `local` | `APPLICABLE` · Basic (`VERIFIED`) | `APPLICABLE` · Basic (`VERIFIED`) | `FSSAI_RULE_001` | **PASS** |
| 4 | Manufacturer > 100 kg/day | `₹11L`, `250 kg/d`, `manufacturer`, `local` | `APPLICABLE` · State (`VERIFIED`) | `APPLICABLE` · State (`VERIFIED`) | `FSSAI_RULE_002` | **PASS** |
| 5 | Repacker missing rent NOC | `₹16L`, `90 kg/d`, `repacker`, `missing` | `CONDITIONAL` · State (`VERIFIED`) | `CONDITIONAL` · State (`VERIFIED`) | `FSSAI_RULE_002`, `FSSAI_RULE_004` | **PASS** |
| 6 | Dairy business (≤ 500 L/d) | `₹10L`, `300 L/d`, `dairy`, `local` | `APPLICABLE` · Basic (`PARTIALLY_VERIFIED`) | `APPLICABLE` · Basic (`PARTIALLY_VERIFIED`) | `FSSAI_RULE_001`, `FSSAI_RULE_006` | **PASS** |
| 7 | Importer | `₹15L`, `retailer`, `import_export` | `UNRESOLVED` · Central (`VERIFIED`) | `UNRESOLVED` · Central (`VERIFIED`) | `FSSAI_RULE_003` | **PASS** |
| 8 | Multi-state / inter-state | `₹42L`, `180 kg/d`, `interstate` | `APPLICABLE` · State (`VERIFICATION_PENDING`) | `APPLICABLE` · State (`VERIFICATION_PENDING`) | `FSSAI_RULE_002`, `FSSAI_RULE_005` | **PASS** |
| 9 | Missing turnover | `turnover: 0`, `local`, `present` | `NEEDS_INFO` (`VERIFICATION_PENDING`) | `NEEDS_INFO` (`VERIFICATION_PENDING`) | None (`[]`) | **PASS** |
| 10 | Unknown production capacity | `₹10L`, `capacity: 0`, `manufacturer` | `NEEDS_INFO` (`VERIFICATION_PENDING`) | `NEEDS_INFO` (`VERIFICATION_PENDING`) | None (`[]`) | **PASS** |
| 11 | Conflicting ID documents | `₹24L`, `idmatch: mismatch` | `UNRESOLVED` · Human Mitra (`VERIFIED`) | `UNRESOLVED` · Human Mitra (`VERIFIED`) | `FSSAI_RULE_004` | **PASS** |
| 12 | Unverified regulatory evidence | `document_sha256: null` | `VERIFICATION_PENDING` (never `VERIFIED`) | `VERIFICATION_PENDING` | `FSSAI_RULE_001` (invalid) | **PASS** |

## 3. End-to-End Demo & Voice Verification
- **Evidence Suite (`node tests/test_evidence.js`)**: `11/11 PASS` (includes byte-for-byte SHA-256 verification of downloaded PDFs).
- **Fix #3 Suite (`node tests/test_fix3_validation.js`)**: `12/12 PASS`.
- **Syntax & Copy Checks**: `node --check evidence.js`, `node --check app.js`, and `copy-lint.mjs` (`0 FAIL, 0 WARN`).
- **Voice TTS (`POST /api/tts`)**: Verified `200 audio/mpeg` for Marathi (`22,080 B`), Hindi (`22,464 B`), and English (`17,664 B`).
- **Browser Initial State (Headless Chrome)**: Verified `Needs Business Info`, `Official Government Evidence`, `VERIFICATION PENDING`, `FoSCoS Draft Application`, and `Human Food Safety Mitra` render cleanly.

## 4. Known Limitations
- `FSSAI_RULE_005` (single-unit inter-state B2B dispatch vs multi-state physical premises) remains `VERIFICATION PENDING` until full Schedule 1 amendment PDFs are retrieved from the SPA-gated `fssai.gov.in` index.
- Microphone speech-to-text (`SpeechRecognition`) requires a live browser audio context (not testable in headless Chrome), though the text/utterance parser and `/api/tts` audio output are verified.
- No live portal submission or approval claim is ever made.
