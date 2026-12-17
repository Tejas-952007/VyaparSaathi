# VyaparSaathi AI

**Voice-first FSSAI Regulatory Navigator for Indian MSMEs** — built for **EY Techathon 7.0 (Challenge III: AI for Every Business)**.

Speak in **Marathi, Hindi, Hinglish, or English**. VyaparSaathi collects missing business facts through guided voice Q&A, applies deterministic FSSAI rules grounded in official `.gov.in` PDFs, and prepares a document checklist, printable FoSCoS draft, or Food Safety Mitra escalation brief — without ever auto-submitting.

---

## UI Showcase

| Desktop — Voice-First Landing (`1440×900`) | Desktop — Navigator & Official Evidence |
|---|---|
| ![VyaparSaathi Hero](docs/screenshots/ui_hero_desktop.png) | ![VyaparSaathi Workbench](docs/screenshots/ui_workbench_verified.png) |

<details>
<summary>View Mobile UI (390×844)</summary>
<br>
<img src="docs/screenshots/fix4_mobile.png" alt="VyaparSaathi Mobile UI" width="360">
</details>

---

## Architecture

| Layer | File(s) | Responsibility |
|---|---|---|
| **Voice & Proxy Server** | `server.py` | Zero-dependency Python 3 server providing `/api/tts` (keyless Marathi, Hindi, English audio) and optional Bhashini Dhruva ULCA proxy (`/api/bhashini/*`). |
| **Evidence Verifier** | `evidence.js` | Validates `.gov.in` URLs and 64-char SHA-256 checksums; separates verbatim **Official Legal Text** from plain-language **AI Explanations**; enforces `VERIFIED`, `PARTIALLY VERIFIED`, `VERIFICATION PENDING`, or `UNRESOLVED`. |
| **Deterministic Engine & UI** | `index.html`, `app.js` | Guided Q&A (`Needs Business Info`), Read-Back Confirmation Gate, 6 demo scenarios, document validation, printable FoSCoS draft, Human Mitra escalation, and JSON Readiness Pack export. |
| **Official Knowledge Base** | `data/official_sources/fssai/` | Locally cached `Licensing_Regulations_2011.pdf` (`F.No. 2-15015/30/2010`) and `KindofBusinessEligibilityLatest.pdf` (`foscos.fssai.gov.in`) with computed SHA-256 manifest. |

---

## 6 Judge Demo Scenarios

| # | Scenario | Expected Outcome | Evidence Status |
|---|---|---|---|
| 1 | **Applicable** (`₹10L` Papad, Pune) | FSSAI Basic Registration (`Form A`) | `VERIFIED` (`FSSAI_RULE_001`) |
| 2 | **Fact Shift** (`₹42L` + Inter-State) | Shifts to State License (`Form B`); asks premises clarification | `VERIFICATION PENDING` (`FSSAI_RULE_002`, `005`) |
| 3 | **Missing Docs** (`₹16L`, no Rent NOC) | `CONDITIONAL` — flags missing Premises Rent Agreement / NOC | `VERIFIED` (`FSSAI_RULE_002`, `004`) |
| 4 | **Unmet Basic Limit** (`₹11L`, `250 kg/day`) | Exceeds `≤ 100 kg/day` limit → routes to State License | `VERIFIED` (`FSSAI_RULE_002`) |
| 5 | **Ambiguous Dual KOB** (`₹22 Cr` Dairy + Repacking) | `UNRESOLVED` — Central License + officer KOB clarification | `PARTIALLY VERIFIED` (`FSSAI_RULE_003`, `006`) |
| 6 | **Human Mitra Escalation** (PAN/Aadhaar mismatch) | `UNRESOLVED` — generates Food Safety Mitra Help Slip | `VERIFIED` (`FSSAI_RULE_004`) |

---

## Quick Start

```bash
PORT=8080 python3 server.py
```

Open `http://127.0.0.1:8080` in **Google Chrome**.

*(Optional)* Connect live Bhashini Dhruva credentials:
```bash
BHASHINI_INFERENCE_KEY="your_key" PORT=8080 python3 server.py
```

---

## Verification & Audit Reports

Run automated test suites:
```bash
node tests/test_evidence.js
node tests/test_fix3_validation.js
```

Audit & validation documentation:
- [FSSAI Evidence Audit](docs/FSSAI_EVIDENCE_AUDIT.md) — Official `.gov.in` source manifest, SHA-256 checksums, and clause extraction.
- [Fix #3 Regulatory Validation](docs/FIX3_REGULATORY_VALIDATION.md) — 12-case category & safe-failure test matrix.
- [Fix #4 Demo Readiness Report](docs/FIX4_DEMO_READINESS_REPORT.md) — Performance timings, failure recovery, and readiness status.
