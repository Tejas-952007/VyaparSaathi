# VyaparSaathi AI

Voice-first Government Interface Navigator for Indian MSMEs (FSSAI Food Business Registration & Licensing), built for **EY Techathon 7.0 — Challenge III (AI for Every Business)**.

## Key Features
- **Voice-First Multilingual Intake (`मराठी`, `हिन्दी`, `Hinglish`, `English`)**: Guided Q&A that asks for missing business facts before determining any regulatory pathway, with spoken audio responses via `/api/tts` (and optional Bhashini API proxy in `server.py`).
- **Deterministic FSSAI Rules Engine (`app.js`, `evidence.js`)**: Evaluates Petty Registration (`Form A`), State License (`Form B`), Central License (`Schedule 1`), dairy/manufacturing capacity limits, and missing document states without LLM guesswork.
- **Official Government Evidence (`data/official_sources/fssai/`)**: Grounds decisions in locally cached official `.gov.in` PDFs (`Licensing_Regulations_2011.pdf` and `KindofBusinessEligibilityLatest.pdf`) with real SHA-256 checksums, verbatim legal excerpts, and explicit `VERIFICATION PENDING` states for unverified clauses (`FSSAI_RULE_005`).
- **Deliverables & Safe Failure**: Icon-led document checklist (`Applicable`, `Conditional`, `Inapplicable`, `Unresolved`), printable FoSCoS draft preview (no auto-submit), Human Food Safety Mitra escalation slip, and JSON Readiness Pack export.

## Quick Start
```bash
PORT=8080 python3 server.py
```
Open `http://127.0.0.1:8080` in Google Chrome.

*(Optional)* To use live Bhashini Dhruva API keys:
```bash
BHASHINI_INFERENCE_KEY="your_key" PORT=8080 python3 server.py
```

## Run Tests
```bash
node tests/test_evidence.js
node tests/test_fix3_validation.js
```

## Documentation & Audit Reports
- `docs/FSSAI_EVIDENCE_AUDIT.md` — Official `.gov.in` source manifest, SHA-256 checksums, and clause extraction.
- `docs/FIX3_REGULATORY_VALIDATION.md` — 12-case regulatory accuracy & safe-failure validation.
- `docs/FIX4_DEMO_READINESS_REPORT.md` — Performance timings, error handling, and demo readiness status.
