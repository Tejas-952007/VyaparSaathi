#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const ev = require('../evidence.js');

const ROOT = path.resolve(__dirname, '..');
const rulesJson = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data/official_sources/fssai/processed_rules/fssai_rules.json'), 'utf8')
);
const manifestJson = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data/official_sources/fssai/source_manifest.json'), 'utf8')
);
const rules = rulesJson.rules;

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`PASS: ${name}`);
}

// 1. Verified Basic Registration evidence
test('1. Verified Basic Registration evidence', () => {
  const b = ev.buildEvidenceBundle(
    { turnover: 10, capacity: 65, activity: 'manufacturer', scope: 'local', premises: 'present', idmatch: 'match' },
    'APPLICABLE',
    rules,
    'Basic FBO test'
  );
  assert.equal(b.evidence_status, 'VERIFIED');
  assert.deepEqual(b.supporting_rule_ids, ['FSSAI_RULE_001']);
  assert.equal(b.notification_number, 'F.No. 2-15015/30/2010');
});

// 2. Verified State License evidence
test('2. Verified State License evidence', () => {
  const b = ev.buildEvidenceBundle(
    { turnover: 42, capacity: 180, activity: 'manufacturer', scope: 'local', premises: 'present', idmatch: 'match' },
    'APPLICABLE',
    rules,
    'State license test'
  );
  assert.equal(b.evidence_status, 'VERIFIED');
  assert.deepEqual(b.supporting_rule_ids, ['FSSAI_RULE_002']);
});

// 3. Verified Central License evidence
test('3. Verified Central License evidence', () => {
  const b = ev.buildEvidenceBundle(
    { turnover: 2200, capacity: 1200, activity: 'manufacturer', scope: 'local', premises: 'present', idmatch: 'match' },
    'UNRESOLVED',
    rules,
    'Central license test'
  );
  assert.equal(b.evidence_status, 'VERIFIED');
  assert.deepEqual(b.supporting_rule_ids, ['FSSAI_RULE_003']);
});

// 4. Missing official source
test('4. Missing official source returns VERIFICATION_PENDING', () => {
  const b = ev.buildEvidenceBundle(
    { turnover: 10, capacity: 65, activity: 'manufacturer', scope: 'local', premises: 'present', idmatch: 'match' },
    'APPLICABLE',
    null,
    'No store'
  );
  assert.equal(b.evidence_status, 'VERIFICATION_PENDING');
});

// 5. Invalid or unavailable source URL
test('5. Non-government source URL never returns VERIFIED', () => {
  const badRule = { ...rules.FSSAI_RULE_001, source_url: 'https://unofficial-blog.example/fssai' };
  assert.equal(ev.isValidRuleEvidence(badRule), false);
  assert.equal(ev.resolveEvidenceStatus([badRule]).code, 'VERIFICATION_PENDING');
});

// 6. Unverified clause
test('6. Unverified / pending clause returns VERIFICATION_PENDING', () => {
  assert.equal(ev.resolveEvidenceStatus([rules.FSSAI_RULE_005]).code, 'VERIFICATION_PENDING');
});

// 7. Partially verified / conflicting multi-category rule
test('7. Dairy dual-KOB rule returns PARTIALLY_VERIFIED', () => {
  const b = ev.buildEvidenceBundle(
    { turnover: 2200, capacity: 1200, activity: 'dairy', scope: 'interstate', premises: 'present', idmatch: 'match' },
    'UNRESOLVED',
    rules,
    'Dairy dual KOB'
  );
  assert.equal(b.evidence_status, 'PARTIALLY_VERIFIED');
});

// 8. Missing business facts
test('8. Missing business facts (NEEDS_INFO) returns VERIFICATION_PENDING', () => {
  const b = ev.buildEvidenceBundle(
    { turnover: 0, scope: 'unknown', premises: 'unknown', idmatch: 'unknown' },
    'NEEDS_INFO',
    rules,
    ''
  );
  assert.equal(b.evidence_status, 'VERIFICATION_PENDING');
  assert.deepEqual(b.supporting_rule_ids, []);
});

// 9. Unresolved business activity
test('9. Unresolved rule status returns UNRESOLVED', () => {
  const unresolvedRule = { ...rules.FSSAI_RULE_001, verification_status: 'unresolved' };
  assert.equal(ev.resolveEvidenceStatus([unresolvedRule]).code, 'UNRESOLVED');
});

// 10. Incorrect or missing checksum
test('10. Missing or invalid SHA-256 checksum never returns VERIFIED', () => {
  const badHashRule = { ...rules.FSSAI_RULE_001, document_sha256: 'not-a-valid-sha256' };
  assert.equal(ev.isValidRuleEvidence(badHashRule), false);
  assert.equal(ev.resolveEvidenceStatus([badHashRule]).code, 'VERIFICATION_PENDING');
});

// 11. Downloaded PDFs on disk match manifest SHA-256 byte-for-byte
test('11. Manifest SHA-256 matches actual downloaded PDF bytes', () => {
  for (const src of manifestJson.sources) {
    if (src.verification_status === 'verified') {
      const bytes = fs.readFileSync(path.join(ROOT, src.local_document_path));
      const actualHash = crypto.createHash('sha256').update(bytes).digest('hex');
      assert.equal(actualHash, src.document_sha256, `Hash mismatch for ${src.source_id}`);
    }
  }
});

console.log(`\nAll ${passed} evidence verification tests passed.`);
