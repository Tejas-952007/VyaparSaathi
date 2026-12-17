(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.VyaparEvidence = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const VALID_SHA256 = /^[a-f0-9]{64}$/i;
  const VALID_GOV_URL = /^https:\/\/([a-z0-9-]+\.)?(fssai\.gov\.in|egazette\.gov\.in)\//i;

  function isValidRuleEvidence(rule) {
    if (!rule || typeof rule !== 'object') return false;
    if (!rule.source_url || !VALID_GOV_URL.test(rule.source_url)) return false;
    if (!rule.document_sha256 || !VALID_SHA256.test(rule.document_sha256)) return false;
    if (!rule.official_excerpt || !rule.official_excerpt.trim()) return false;
    return true;
  }

  function resolveEvidenceStatus(rules) {
    if (!Array.isArray(rules) || rules.length === 0) {
      return {
        code: 'VERIFICATION_PENDING',
        label: 'VERIFICATION PENDING',
        notes: 'No local official regulatory rule matched or source unavailable.'
      };
    }

    let hasUnresolved = false;
    let hasPending = false;
    let hasPartial = false;

    for (const r of rules) {
      const validCryptoAndUrl = isValidRuleEvidence(r);
      if (r.verification_status === 'unresolved') {
        hasUnresolved = true;
      } else if (r.verification_status === 'pending' || !validCryptoAndUrl) {
        hasPending = true;
      } else if (r.verification_status === 'partially_verified') {
        hasPartial = true;
      }
    }

    if (hasUnresolved) {
      return {
        code: 'UNRESOLVED',
        label: 'UNRESOLVED',
        notes: 'Conflicting or insufficient regulatory evidence requires authority/Mitra clarification.'
      };
    }
    if (hasPending) {
      return {
        code: 'VERIFICATION_PENDING',
        label: 'VERIFICATION PENDING',
        notes: 'One or more supporting provisions lack a verified official source URL or SHA-256 checksum.'
      };
    }
    if (hasPartial) {
      return {
        code: 'PARTIALLY_VERIFIED',
        label: 'PARTIALLY VERIFIED',
        notes: 'Official source retrieved, but multi-category or business-specific applicability needs review.'
      };
    }
    return {
      code: 'VERIFIED',
      label: 'VERIFIED',
      notes: 'All supporting provisions verified against locally cached official FSSAI/FoSCoS PDFs.'
    };
  }

  function selectSupportingRuleIds(facts, decisionStatus) {
    const ids = [];
    if (!facts || decisionStatus === 'NEEDS_INFO') return ids;

    if (facts.idmatch === 'mismatch') {
      ids.push('FSSAI_RULE_004');
      return ids;
    }

    const isDairy = facts.activity === 'dairy';
    const isCapacityGated = facts.activity === 'manufacturer' || isDairy;
    const capExceedsBasic = isDairy ? facts.capacity > 500 : (isCapacityGated && facts.capacity > 100);
    const dairyCentralCap = isDairy && facts.capacity > 50000;

    if (facts.scope === 'import_export' || facts.turnover > 2000 || dairyCentralCap) {
      ids.push('FSSAI_RULE_003');
      if (isDairy) ids.push('FSSAI_RULE_006');
    } else if (facts.turnover > 12 || capExceedsBasic || facts.scope === 'interstate') {
      ids.push('FSSAI_RULE_002');
      if (facts.scope === 'interstate') ids.push('FSSAI_RULE_005');
      if (isDairy) ids.push('FSSAI_RULE_006');
    } else {
      ids.push('FSSAI_RULE_001');
      if (isDairy) ids.push('FSSAI_RULE_006');
    }

    if (facts.premises === 'missing') {
      ids.push('FSSAI_RULE_004');
    }
    return ids;
  }

  function buildEvidenceBundle(facts, decisionStatus, ruleStore, whyApplies) {
    const ruleIds = selectSupportingRuleIds(facts, decisionStatus);
    const matchedRules = ruleIds
      .map(id => (ruleStore && ruleStore[id]) ? ruleStore[id] : null)
      .filter(Boolean);

    const statusObj = resolveEvidenceStatus(matchedRules);
    const primary = matchedRules[0] || null;

    return {
      evidence_status: statusObj.code,
      evidence_label: statusObj.label,
      verification_notes: statusObj.notes,
      supporting_rule_ids: ruleIds,
      matched_rules: matchedRules,
      primary_rule: primary,
      why_applies: whyApplies || '',
      source_title: primary ? primary.source_title : null,
      source_url: primary ? primary.source_url : null,
      notification_number: primary ? primary.notification_number : null,
      regulation: primary ? primary.regulation : null,
      schedule: primary ? primary.schedule : null,
      clause: primary ? primary.clause : null,
      official_excerpt: primary ? primary.official_excerpt : null,
      publication_date: primary ? primary.publication_date : null,
      effective_date: primary ? primary.effective_date : null,
      retrieval_date: primary ? primary.retrieval_date : null,
      document_sha256: primary ? primary.document_sha256 : null
    };
  }

  return {
    isValidRuleEvidence,
    resolveEvidenceStatus,
    selectSupportingRuleIds,
    buildEvidenceBundle
  };
});
