#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ev = require('../evidence.js');

const ROOT = path.resolve(__dirname, '..');
const rules = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data/official_sources/fssai/processed_rules/fssai_rules.json'), 'utf8')
).rules;

function evalDecision(facts) {
  const isDairy = facts.activity === 'dairy';
  const isCapacityGated = facts.activity === 'manufacturer' || isDairy;
  if (!facts.turnover || facts.turnover <= 0 || facts.scope === 'unknown' || facts.premises === 'unknown') {
    return { status: 'NEEDS_INFO', evidence: ev.buildEvidenceBundle(facts, 'NEEDS_INFO', rules, 'Missing facts') };
  }
  if (isCapacityGated && facts.turnover <= 12 && (!facts.capacity || facts.capacity <= 0)) {
    return { status: 'NEEDS_INFO', evidence: ev.buildEvidenceBundle(facts, 'NEEDS_INFO', rules, 'Missing capacity') };
  }
  if (facts.idmatch === 'mismatch') {
    return { status: 'UNRESOLVED', pathway: 'Human Mitra', evidence: ev.buildEvidenceBundle(facts, 'UNRESOLVED', rules, 'ID mismatch') };
  }
  const dairyCentral = isDairy && facts.capacity > 50000;
  const capExceedsBasic = isDairy ? facts.capacity > 500 : (isCapacityGated && facts.capacity > 100);
  if (facts.scope === 'import_export' || facts.turnover > 2000 || dairyCentral) {
    return { status: 'UNRESOLVED', pathway: 'Central License', evidence: ev.buildEvidenceBundle(facts, 'UNRESOLVED', rules, 'Central Schedule 1') };
  }
  if (facts.turnover > 12 || facts.scope === 'interstate' || capExceedsBasic) {
    const st = facts.premises === 'missing' ? 'CONDITIONAL' : 'APPLICABLE';
    return { status: st, pathway: 'State License', evidence: ev.buildEvidenceBundle(facts, st, rules, 'State License') };
  }
  const st = facts.premises === 'missing' ? 'CONDITIONAL' : 'APPLICABLE';
  return { status: st, pathway: 'Basic Registration', evidence: ev.buildEvidenceBundle(facts, st, rules, 'Basic Registration') };
}

const cases = [
  ['1. Small food retailer (₹8L, local)', { turnover: 8, capacity: 0, activity: 'retailer', scope: 'local', premises: 'present', idmatch: 'match' }, 'APPLICABLE', 'Basic Registration', 'VERIFIED', ['FSSAI_RULE_001']],
  ['2. Small restaurant (₹18L, local)', { turnover: 18, capacity: 0, activity: 'restaurant', scope: 'local', premises: 'present', idmatch: 'match' }, 'APPLICABLE', 'State License', 'VERIFIED', ['FSSAI_RULE_002']],
  ['3. Home-based food business (₹10L, 65 kg/d)', { turnover: 10, capacity: 65, activity: 'manufacturer', scope: 'local', premises: 'present', idmatch: 'match' }, 'APPLICABLE', 'Basic Registration', 'VERIFIED', ['FSSAI_RULE_001']],
  ['4. Food manufacturer exceeding 100 kg/d (₹11L, 250 kg/d)', { turnover: 11, capacity: 250, activity: 'manufacturer', scope: 'local', premises: 'present', idmatch: 'match' }, 'APPLICABLE', 'State License', 'VERIFIED', ['FSSAI_RULE_002']],
  ['5. Repacker/relabeller missing rent NOC (₹16L)', { turnover: 16, capacity: 90, activity: 'repacker', scope: 'local', premises: 'missing', idmatch: 'match' }, 'CONDITIONAL', 'State License', 'VERIFIED', ['FSSAI_RULE_002', 'FSSAI_RULE_004']],
  ['6. Dairy business (₹10L, 300 L/d <= 500 L/d)', { turnover: 10, capacity: 300, activity: 'dairy', scope: 'local', premises: 'present', idmatch: 'match' }, 'APPLICABLE', 'Basic Registration', 'PARTIALLY_VERIFIED', ['FSSAI_RULE_001', 'FSSAI_RULE_006']],
  ['7. Importer (₹15L, import_export)', { turnover: 15, capacity: 0, activity: 'retailer', scope: 'import_export', premises: 'present', idmatch: 'match' }, 'UNRESOLVED', 'Central License', 'VERIFIED', ['FSSAI_RULE_003']],
  ['8. Multi-state/interstate business (₹42L, interstate)', { turnover: 42, capacity: 180, activity: 'manufacturer', scope: 'interstate', premises: 'present', idmatch: 'match' }, 'APPLICABLE', 'State License', 'VERIFICATION_PENDING', ['FSSAI_RULE_002', 'FSSAI_RULE_005']],
  ['9. Business with missing turnover', { turnover: 0, capacity: 65, activity: 'manufacturer', scope: 'local', premises: 'present', idmatch: 'match' }, 'NEEDS_INFO', undefined, 'VERIFICATION_PENDING', []],
  ['10. Manufacturer with unknown production capacity', { turnover: 10, capacity: 0, activity: 'manufacturer', scope: 'local', premises: 'present', idmatch: 'match' }, 'NEEDS_INFO', undefined, 'VERIFICATION_PENDING', []],
  ['11. Conflicting documents (PAN/Aadhaar mismatch)', { turnover: 24, capacity: 110, activity: 'manufacturer', scope: 'local', premises: 'present', idmatch: 'mismatch' }, 'UNRESOLVED', 'Human Mitra', 'VERIFIED', ['FSSAI_RULE_004']]
];

for (const [label, facts, expStatus, expPathway, expEv, expIds] of cases) {
  const res = evalDecision(facts);
  assert.equal(res.status, expStatus, `${label}: status`);
  if (expPathway) assert.equal(res.pathway, expPathway, `${label}: pathway`);
  assert.equal(res.evidence.evidence_status, expEv, `${label}: evidence`);
  assert.deepEqual(res.evidence.supporting_rule_ids, expIds, `${label}: rule ids`);
  console.log(`PASS: ${label}`);
}

// 12. Unverified regulatory evidence safe failure
const unverified = ev.buildEvidenceBundle(
  { turnover: 10, capacity: 65, activity: 'manufacturer', scope: 'local', premises: 'present', idmatch: 'match' },
  'APPLICABLE',
  { FSSAI_RULE_001: { ...rules.FSSAI_RULE_001, document_sha256: null } },
  'Test unverified'
);
assert.equal(unverified.evidence_status, 'VERIFICATION_PENDING');
console.log('PASS: 12. Unverified regulatory evidence never returns VERIFIED');
